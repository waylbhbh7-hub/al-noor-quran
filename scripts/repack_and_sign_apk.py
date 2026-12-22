#!/usr/bin/env python3
"""
Repack and re-sign the existing AlNoor Android APK with the latest web build in dist/.
Preserves the compiled binary AndroidManifest.xml, resources.arsc, classes.dex, and icons,
replaces assets/www/ with fresh dist/ files (rewriting local root paths to relative ./ paths
so Android WebView file:///android_asset/www/index.html loads every asset offline),
4-byte aligns resources.arsc, and signs with BOTH:
  - v1 JAR signature (META-INF/MANIFEST.MF, ALNOOR.SF, ALNOOR.RSA)
  - v2 APK Signature Scheme v2 (APK Sig Block 42, ID 0x7109871a, RSA-PKCS1-v1_5 SHA-256)
using the existing scripts/alnoor-release.keystore certificate & key.
"""
import base64
import hashlib
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import zipfile

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BASE_APK = os.path.join(ROOT_DIR, 'public', 'AlNoor-Quran.apk')
DIST_DIR = os.path.join(ROOT_DIR, 'dist')
KEYSTORE = os.path.join(ROOT_DIR, 'scripts', 'alnoor-release.keystore')
KEYSTORE_PASS = os.environ.get('ALNOOR_KS_PASS', 'AlNoor2026Secure')

CHUNK_SIZE = 1024 * 1024  # 1 MiB
APK_SIG_BLOCK_V2_ID = 0x7109871a
APK_SIG_PADDING_ID = 0x42726577
SIG_ALGO_RSA_PKCS1_V1_5_SHA256 = 0x0103
APK_SIG_BLOCK_MAGIC = b'APK Sig Block 42'
ZIP_EPOCH = (1980, 1, 1, 0, 0, 0)


def lp(data: bytes) -> bytes:
    """uint32 little-endian length-prefixed bytes."""
    return struct.pack('<I', len(data)) + data


def b64_sha256(data: bytes) -> str:
    return base64.b64encode(hashlib.sha256(data).digest()).decode('ascii')


def format_manifest_entry(name: str, digest_b64: str) -> bytes:
    # Standard JAR manifest format with CRLF line endings
    text = f'Name: {name}\r\nSHA-256-Digest: {digest_b64}\r\n\r\n'
    return text.encode('utf-8')


def extract_key_and_cert(tmp_dir: str):
    key_pem = os.path.join(tmp_dir, 'key.pem')
    cert_pem = os.path.join(tmp_dir, 'cert.pem')
    cert_der = os.path.join(tmp_dir, 'cert.der')
    pub_der = os.path.join(tmp_dir, 'pub.der')

    subprocess.run(
        [
            'openssl', 'pkcs12', '-in', KEYSTORE,
            '-passin', f'pass:{KEYSTORE_PASS}',
            '-nocerts', '-nodes', '-out', key_pem,
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        [
            'openssl', 'pkcs12', '-in', KEYSTORE,
            '-passin', f'pass:{KEYSTORE_PASS}',
            '-clcerts', '-nokeys', '-out', cert_pem,
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        ['openssl', 'x509', '-in', cert_pem, '-outform', 'DER', '-out', cert_der],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        ['openssl', 'x509', '-in', cert_pem, '-pubkey', '-noout', '-out', os.path.join(tmp_dir, 'pub.pem')],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        ['openssl', 'pkey', '-pubin', '-in', os.path.join(tmp_dir, 'pub.pem'), '-outform', 'DER', '-out', pub_der],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    return key_pem, cert_pem, cert_der, pub_der, os.path.join(tmp_dir, 'pub.pem')


def rewrite_html_for_webview(html_bytes: bytes) -> bytes:
    """Convert root-relative URLs to relative ./ URLs so file:///android_asset/www/index.html works."""
    html = html_bytes.decode('utf-8')
    # Replace local absolute paths in src/href attributes with relative ./ paths
    html = re.sub(
        r'(src|href)="/(assets/[^"]+|data/[^"]+|icon\.svg|apple-touch-icon\.png|manifest\.webmanifest|favicon\.ico|pwa-[^"]+)"',
        r'\1="./\2"',
        html,
    )
    # Remove Service Worker registration tag inside file:// WebView (not supported on file://)
    html = re.sub(r'<script[^>]*id="vite-plugin-pwa:register-sw"[^>]*></script>', '', html)
    return html.encode('utf-8')


def rewrite_js_for_webview(js_bytes: bytes) -> bytes:
    """Make bundled local data and audio fetches relative inside file:// WebView."""
    js = js_bytes.decode('utf-8')
    js = js.replace('"/data/quran_pages.json"', '"./data/quran_pages.json"')
    js = js.replace("'/data/quran_pages.json'", "'./data/quran_pages.json'")
    js = js.replace('`/data/quran_pages.json`', '`./data/quran_pages.json`')
    js = js.replace('"/audio/adhan-', '"./audio/adhan-')
    js = js.replace("'/audio/adhan-", "'./audio/adhan-")
    js = js.replace('`/audio/adhan-', '`./audio/adhan-')
    return js.encode('utf-8')


def _encode_utf8_len(val: int) -> bytes:
    if val >= 0x80:
        return bytes([0x80 | (val >> 8), val & 0xFF])
    return bytes([val])


def _encode_utf16_len(val: int) -> bytes:
    if val >= 0x8000:
        return struct.pack('<HH', 0x8000 | (val >> 16), val & 0xFFFF)
    return struct.pack('<H', val)


def patch_axml_manifest(data: bytes) -> bytes:
    """
    Safely patches binary AndroidManifest.xml:
      1. Fixes the critical launcher typo: android.intent.action.LAUNCHER -> android.intent.category.LAUNCHER
         (without this, Android installs the APK but disables the Open button and hides the launcher icon).
      2. Updates versionName to 2.6.0 and versionCode to 26 so Android upgrades cleanly over older installs.
    """
    file_type, hdr_size, _file_size = struct.unpack('<HHI', data[0:8])
    if file_type != 0x0003:
        raise ValueError(f'Unexpected AXML file type: 0x{file_type:04x}')

    sp_type, sp_hdr, sp_size = struct.unpack('<HHI', data[hdr_size:hdr_size + 8])
    if sp_type != 0x0001:
        raise ValueError(f'Unexpected AXML string pool type: 0x{sp_type:04x}')

    str_count, style_count, flags, str_start, style_start = struct.unpack(
        '<IIIII', data[hdr_size + 8:hdr_size + 28]
    )
    if style_count != 0:
        raise ValueError('AXML style pool patching not expected here')

    is_utf8 = bool(flags & (1 << 8))
    offsets_pos = hdr_size + sp_hdr
    offsets = struct.unpack(f'<{str_count}I', data[offsets_pos:offsets_pos + 4 * str_count])
    str_base = hdr_size + str_start

    strings: list[str] = []
    for off in offsets:
        p = str_base + off
        if is_utf8:
            u16_len = data[p]; p += 1
            if u16_len & 0x80:
                u16_len = ((u16_len & 0x7F) << 8) | data[p]; p += 1
            byte_len = data[p]; p += 1
            if byte_len & 0x80:
                byte_len = ((byte_len & 0x7F) << 8) | data[p]; p += 1
            strings.append(data[p:p + byte_len].decode('utf-8'))
        else:
            u16_len = struct.unpack('<H', data[p:p + 2])[0]; p += 2
            if u16_len & 0x8000:
                lo = struct.unpack('<H', data[p:p + 2])[0]; p += 2
                u16_len = ((u16_len & 0x7FFF) << 16) | lo
            strings.append(data[p:p + u16_len * 2].decode('utf-16le'))

    # Apply targeted string fixes
    patched_strings: list[str] = []
    for s in strings:
        if s == 'android.intent.action.LAUNCHER':
            patched_strings.append('android.intent.category.LAUNCHER')
        elif s in ('2.4.0', '2.5.0'):
            patched_strings.append('2.6.0')
        else:
            patched_strings.append(s)

    # Rebuild string pool bytes cleanly
    new_offsets: list[int] = []
    blob = bytearray()
    for s in patched_strings:
        new_offsets.append(len(blob))
        if is_utf8:
            enc = s.encode('utf-8')
            u16_chars = len(s.encode('utf-16le')) // 2
            blob.extend(_encode_utf8_len(u16_chars))
            blob.extend(_encode_utf8_len(len(enc)))
            blob.extend(enc)
            blob.append(0)
        else:
            enc = s.encode('utf-16le')
            blob.extend(_encode_utf16_len(len(enc) // 2))
            blob.extend(enc)
            blob.extend(b'\x00\x00')

    # Pad string pool payload to 4-byte boundary
    while len(blob) % 4 != 0:
        blob.append(0)

    new_str_start = sp_hdr + 4 * str_count
    new_sp_size = new_str_start + len(blob)
    new_sp = bytearray()
    new_sp.extend(struct.pack('<HHI', 0x0001, sp_hdr, new_sp_size))
    new_sp.extend(struct.pack('<IIIII', str_count, 0, flags, new_str_start, 0))
    new_sp.extend(struct.pack(f'<{str_count}I', *new_offsets))
    new_sp.extend(blob)

    # Copy remaining XML chunks and update manifest versionCode attribute to 26
    rest = bytearray(data[hdr_size + sp_size:])
    pos = 0
    while pos < len(rest):
        ctype, _chdr, csize = struct.unpack('<HHI', rest[pos:pos + 8])
        if ctype == 0x0102:  # START_ELEMENT
            _ns_i, name_i, attr_start, attr_size, attr_count = struct.unpack('<iiHHH', rest[pos + 16:pos + 30])
            if 0 <= name_i < len(patched_strings) and patched_strings[name_i] == 'manifest':
                apos = pos + 16 + attr_start
                for _ in range(attr_count):
                    _a_ns, a_name, _a_raw, _a_tsize, _a_res0, a_dtype, _a_data = struct.unpack(
                        '<iiiHBBI', rest[apos:apos + 20]
                    )
                    if 0 <= a_name < len(patched_strings) and patched_strings[a_name] == 'versionCode' and a_dtype == 16:
                        struct.pack_into('<I', rest, apos + 16, 26)
                    apos += attr_size
        pos += csize

    new_total = hdr_size + len(new_sp) + len(rest)
    new_hdr = struct.pack('<HHI', file_type, hdr_size, new_total)
    return bytes(new_hdr + new_sp + rest)


def collect_entries() -> list[tuple[str, bytes, int]]:
    """
    Collect (arcname, data, compress_type) entries:
    - Android binary files & mipmap icons preserved from BASE_APK (with manifest launcher fix)
    - Fresh web assets from DIST_DIR under assets/www/ (excluding APKs & META-INF)
    """
    if not os.path.isfile(BASE_APK):
        raise FileNotFoundError(f'Base APK not found at {BASE_APK}')
    if not os.path.isdir(DIST_DIR) or not os.path.isfile(os.path.join(DIST_DIR, 'index.html')):
        raise FileNotFoundError(f'dist/ build not found at {DIST_DIR}. Run vite build first.')

    entries: list[tuple[str, bytes, int]] = []
    with zipfile.ZipFile(BASE_APK, 'r') as base_zip:
        for info in base_zip.infolist():
            name = info.filename
            if name.startswith('assets/www/') or name.startswith('META-INF/'):
                continue
            file_data = base_zip.read(name)
            if name == 'AndroidManifest.xml':
                file_data = patch_axml_manifest(file_data)
            compress = zipfile.ZIP_STORED if name == 'resources.arsc' else zipfile.ZIP_DEFLATED
            entries.append((name, file_data, compress))

    # Walk dist/ for fresh web assets
    for dirpath, _dirnames, filenames in os.walk(DIST_DIR):
        for fname in sorted(filenames):
            lower = fname.lower()
            if lower.endswith('.apk') or lower.endswith('.idsig'):
                continue
            if fname in ('registerSW.js', 'sw.js') or fname.startswith('workbox-'):
                continue
            full_path = os.path.join(dirpath, fname)
            rel_path = os.path.relpath(full_path, DIST_DIR).replace(os.sep, '/')
            if rel_path.startswith('assets/aistudio/'):
                continue
            arcname = f'assets/www/{rel_path}'
            with open(full_path, 'rb') as f:
                data = f.read()
            if rel_path == 'index.html':
                data = rewrite_html_for_webview(data)
            elif rel_path.startswith('assets/') and rel_path.endswith('.js'):
                data = rewrite_js_for_webview(data)
            # Store MP3 files uncompressed (4-byte aligned) so Android WebView can play them reliably
            compress = zipfile.ZIP_STORED if lower.endswith('.mp3') else zipfile.ZIP_DEFLATED
            entries.append((arcname, data, compress))

    # Deterministic order: AndroidManifest.xml first, resources.arsc kept cleanly aligned, sorted others
    entries.sort(key=lambda e: (0 if e[0] == 'AndroidManifest.xml' else 1 if e[0] != 'resources.arsc' else 2, e[0]))
    return entries


def build_aligned_zip(out_path: str, entries: list[tuple[str, bytes, int]]) -> None:
    """Write ZIP file with STORED entries 4-byte aligned on their payload offset."""
    with zipfile.ZipFile(out_path, 'w') as zf:
        for name, data, compress in entries:
            zi = zipfile.ZipInfo(filename=name, date_time=ZIP_EPOCH)
            zi.compress_type = compress
            zi.create_system = 3  # Unix
            zi.external_attr = 0o644 << 16
            if compress == zipfile.ZIP_STORED:
                # Compute current write position (local header is 30 + len(name_bytes))
                name_bytes = name.encode('utf-8')
                header_pos = zf.fp.tell()
                data_pos = header_pos + 30 + len(name_bytes)
                pad = (4 - (data_pos % 4)) % 4
                if pad:
                    zi.extra = b'\x00' * pad
            zf.writestr(zi, data, compress_type=compress, compresslevel=9 if compress == zipfile.ZIP_DEFLATED else None)


def build_v1_signature(entries: list[tuple[str, bytes, int]], key_pem: str, cert_pem: str, tmp_dir: str):
    manifest_parts = [b'Manifest-Version: 1.0\r\nBuilt-By: Signflinger\r\nCreated-By: Android Gradle\r\n\r\n']
    sf_entries = []

    for name, data, _ in entries:
        entry_digest = b64_sha256(data)
        mf_entry = format_manifest_entry(name, entry_digest)
        manifest_parts.append(mf_entry)
        sf_digest = b64_sha256(mf_entry)
        sf_entries.append(format_manifest_entry(name, sf_digest))

    manifest_bytes = b''.join(manifest_parts)
    manifest_digest = b64_sha256(manifest_bytes)
    sf_header = (
        'Signature-Version: 1.0\r\n'
        'Created-By: 1.0 (Android)\r\n'
        f'SHA-256-Digest-Manifest: {manifest_digest}\r\n'
        'X-Android-APK-Signed: 2\r\n\r\n'
    ).encode('utf-8')
    sf_bytes = sf_header + b''.join(sf_entries)

    sf_path = os.path.join(tmp_dir, 'ALNOOR.SF')
    rsa_path = os.path.join(tmp_dir, 'ALNOOR.RSA')
    with open(sf_path, 'wb') as f:
        f.write(sf_bytes)

    # Create PKCS#7 / CMS detached signature in DER format (Android JAR v1 compatible)
    subprocess.run(
        [
            'openssl', 'cms', '-sign',
            '-in', sf_path,
            '-signer', cert_pem,
            '-inkey', key_pem,
            '-md', 'sha256',
            '-noattr',
            '-binary',
            '-outform', 'DER',
            '-out', rsa_path,
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    with open(rsa_path, 'rb') as f:
        rsa_bytes = f.read()

    return manifest_bytes, sf_bytes, rsa_bytes


def compute_v2_digest(section1: bytes, section2: bytes, section3: bytes) -> bytes:
    """APK Signature Scheme v2 chunked SHA-256 digest (1 MiB chunks)."""
    chunk_digests = []
    for section in (section1, section2, section3):
        offset = 0
        while offset < len(section):
            chunk = section[offset:offset + CHUNK_SIZE]
            h = hashlib.sha256()
            h.update(b'\xa5')
            h.update(struct.pack('<I', len(chunk)))
            h.update(chunk)
            chunk_digests.append(h.digest())
            offset += CHUNK_SIZE

    top = hashlib.sha256()
    top.update(b'\x5a')
    top.update(struct.pack('<I', len(chunk_digests)))
    for d in chunk_digests:
        top.update(d)
    return top.digest()


def sign_v2_apk(v1_apk_path: str, out_apk_path: str, key_pem: str, cert_der_bytes: bytes, pub_der_bytes: bytes, tmp_dir: str):
    with open(v1_apk_path, 'rb') as f:
        apk_data = f.read()

    eocd_off = apk_data.rfind(b'PK\x05\x06')
    if eocd_off < 0:
        raise ValueError('Could not locate ZIP EOCD')
    cd_size, cd_off = struct.unpack('<II', apk_data[eocd_off + 12:eocd_off + 20])
    if cd_off + cd_size != eocd_off:
        raise ValueError('Unexpected ZIP layout before v2 signing')

    section1 = apk_data[:cd_off]
    section2 = apk_data[cd_off:eocd_off]
    # Replace EOCD central directory offset with the APK Sig Block start (which equals cd_off)
    section3 = apk_data[eocd_off:eocd_off + 16] + struct.pack('<I', cd_off) + apk_data[eocd_off + 20:]

    v2_digest = compute_v2_digest(section1, section2, section3)

    # Build v2 signed_data structure
    digest_entry = struct.pack('<I', SIG_ALGO_RSA_PKCS1_V1_5_SHA256) + lp(v2_digest)
    digests_seq = lp(lp(digest_entry))
    certs_seq = lp(lp(cert_der_bytes))
    attrs_seq = lp(b'')
    signed_data = digests_seq + certs_seq + attrs_seq

    # Sign raw signed_data bytes with RSA PKCS#1 v1.5 + SHA-256
    sd_path = os.path.join(tmp_dir, 'signed_data.bin')
    sig_path = os.path.join(tmp_dir, 'signed_data.sig')
    with open(sd_path, 'wb') as f:
        f.write(signed_data)
    subprocess.run(
        ['openssl', 'dgst', '-sha256', '-sign', key_pem, '-out', sig_path, sd_path],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    with open(sig_path, 'rb') as f:
        sig_bytes = f.read()

    signature_entry = struct.pack('<I', SIG_ALGO_RSA_PKCS1_V1_5_SHA256) + lp(sig_bytes)
    signatures_seq = lp(lp(signature_entry))
    signer = lp(signed_data) + signatures_seq + lp(pub_der_bytes)
    v2_block_value = lp(lp(signer))

    # Build ID-value pairs (add padding pair so block is 4096-byte aligned)
    v2_pair = struct.pack('<QI', 4 + len(v2_block_value), APK_SIG_BLOCK_V2_ID) + v2_block_value
    # Total block size = 8 + len(pairs) + 8 + 16
    base_total = 8 + len(v2_pair) + 8 + 16
    rem = base_total % 4096
    pairs_bytes = v2_pair
    if rem != 0:
        pad_needed = 4096 - rem
        if pad_needed < 12:
            pad_needed += 4096
        pad_val_len = pad_needed - 12
        pad_pair = struct.pack('<QI', 4 + pad_val_len, APK_SIG_PADDING_ID) + (b'\x00' * pad_val_len)
        pairs_bytes += pad_pair

    block_size_field = struct.pack('<Q', len(pairs_bytes) + 8 + 16)
    sig_block = block_size_field + pairs_bytes + block_size_field + APK_SIG_BLOCK_MAGIC

    # Update EOCD CD offset to account for inserted sig_block
    new_cd_off = cd_off + len(sig_block)
    new_eocd = apk_data[eocd_off:eocd_off + 16] + struct.pack('<I', new_cd_off) + apk_data[eocd_off + 20:]

    with open(out_apk_path, 'wb') as f:
        f.write(section1)
        f.write(sig_block)
        f.write(section2)
        f.write(new_eocd)


def verify_signed_apk(apk_path: str, cert_pem: str, pub_pem: str, expected_js_names: list[str], tmp_dir: str):
    # 1. Verify ZIP integrity & alignment & fresh bundle presence
    with zipfile.ZipFile(apk_path, 'r') as zf:
        bad = zf.testzip()
        if bad is not None:
            raise ValueError(f'Corrupt ZIP entry: {bad}')
        names = set(zf.namelist())
        for js in expected_js_names:
            if f'assets/www/assets/{js}' not in names:
                raise ValueError(f'Missing updated asset in APK: assets/www/assets/{js}')
        # Confirm no nested APK bloated the package
        nested = [n for n in names if n.lower().endswith('.apk')]
        if nested:
            raise ValueError(f'Unexpected nested APK(s): {nested}')

        # Verify AndroidManifest.xml has the real android.intent.category.LAUNCHER entry
        manifest_bin = zf.read('AndroidManifest.xml')
        cat_utf16 = 'android.intent.category.LAUNCHER'.encode('utf-16le')
        cat_utf8 = b'android.intent.category.LAUNCHER'
        bad_utf16 = 'android.intent.action.LAUNCHER'.encode('utf-16le')
        bad_utf8 = b'android.intent.action.LAUNCHER'
        if bad_utf16 in manifest_bin or bad_utf8 in manifest_bin:
            raise ValueError('AndroidManifest.xml still contains broken android.intent.action.LAUNCHER!')
        if cat_utf16 not in manifest_bin and cat_utf8 not in manifest_bin:
            raise ValueError('AndroidManifest.xml is missing android.intent.category.LAUNCHER!')

        # Verify resources.arsc is STORED and 4-byte aligned
        arsc_info = zf.getinfo('resources.arsc')
        if arsc_info.compress_type != zipfile.ZIP_STORED:
            raise ValueError('resources.arsc must be STORED (uncompressed)')

        # Verify v1 JAR manifest digests
        mf_bytes = zf.read('META-INF/MANIFEST.MF')
        sf_bytes = zf.read('META-INF/ALNOOR.SF')
        rsa_bytes = zf.read('META-INF/ALNOOR.RSA')

        sf_check = os.path.join(tmp_dir, 'verify.sf')
        rsa_check = os.path.join(tmp_dir, 'verify.rsa')
        with open(sf_check, 'wb') as f:
            f.write(sf_bytes)
        with open(rsa_check, 'wb') as f:
            f.write(rsa_bytes)
        subprocess.run(
            [
                'openssl', 'cms', '-verify',
                '-inform', 'DER',
                '-in', rsa_check,
                '-content', sf_check,
                '-noverify',
                '-out', os.devnull,
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )

        # Verify sample/all manifest entries match actual bytes
        mf_text = mf_bytes.decode('utf-8')
        pairs = re.findall(r'Name: ([^\r\n]+)\r\nSHA-256-Digest: ([^\r\n]+)', mf_text)
        if not pairs:
            raise ValueError('Empty MANIFEST.MF')
        for entry_name, expected_digest in pairs:
            actual_digest = b64_sha256(zf.read(entry_name))
            if actual_digest != expected_digest:
                raise ValueError(f'v1 digest mismatch for {entry_name}')

    # 2. Verify raw 4-byte alignment of resources.arsc & v2 APK Signature Block
    data = open(apk_path, 'rb').read()
    with zipfile.ZipFile(apk_path, 'r') as zf:
        arsc_info = zf.getinfo('resources.arsc')
        lh = arsc_info.header_offset
        fname_len, extra_len = struct.unpack('<HH', data[lh + 26:lh + 30])
        arsc_data_off = lh + 30 + fname_len + extra_len
        if arsc_data_off % 4 != 0:
            raise ValueError(f'resources.arsc not 4-byte aligned (offset {arsc_data_off})')

    eocd_off = data.rfind(b'PK\x05\x06')
    cd_size, cd_off = struct.unpack('<II', data[eocd_off + 12:eocd_off + 20])
    if data[cd_off - 16:cd_off] != APK_SIG_BLOCK_MAGIC:
        raise ValueError('Missing APK Sig Block 42 magic')
    block_size_end = struct.unpack('<Q', data[cd_off - 24:cd_off - 16])[0]
    block_start = cd_off - 8 - block_size_end
    block_size_start = struct.unpack('<Q', data[block_start:block_start + 8])[0]
    if block_size_start != block_size_end:
        raise ValueError('APK Sig Block size mismatch')

    pos = block_start + 8
    v2_val = None
    while pos < cd_off - 24:
        plen = struct.unpack('<Q', data[pos:pos + 8])[0]
        pid = struct.unpack('<I', data[pos + 8:pos + 12])[0]
        pval = data[pos + 12:pos + 8 + plen]
        if pid == APK_SIG_BLOCK_V2_ID:
            v2_val = pval
        pos += 8 + plen
    if v2_val is None:
        raise ValueError('Missing v2 signer block')

    # Parse first signer
    signers_len = struct.unpack('<I', v2_val[0:4])[0]
    s_len = struct.unpack('<I', v2_val[4:8])[0]
    signer = v2_val[8:8 + s_len]
    assert signers_len >= s_len + 4

    sd_len = struct.unpack('<I', signer[0:4])[0]
    signed_data = signer[4:4 + sd_len]
    rest = signer[4 + sd_len:]
    sigs_len = struct.unpack('<I', rest[0:4])[0]
    first_sig_len = struct.unpack('<I', rest[4:8])[0]
    first_sig = rest[8:8 + first_sig_len]
    sig_algo = struct.unpack('<I', first_sig[0:4])[0]
    sig_bytes_len = struct.unpack('<I', first_sig[4:8])[0]
    sig_bytes = first_sig[8:8 + sig_bytes_len]
    assert sig_algo == SIG_ALGO_RSA_PKCS1_V1_5_SHA256

    # Recompute v2 digest and verify RSA signature
    sec1 = data[:block_start]
    sec2 = data[cd_off:eocd_off]
    sec3 = data[eocd_off:eocd_off + 16] + struct.pack('<I', block_start) + data[eocd_off + 20:]
    recomputed = compute_v2_digest(sec1, sec2, sec3)

    # Extract digest from signed_data
    d_seq_len = struct.unpack('<I', signed_data[0:4])[0]
    d_item_len = struct.unpack('<I', signed_data[4:8])[0]
    d_item = signed_data[8:8 + d_item_len]
    d_len = struct.unpack('<I', d_item[4:8])[0]
    stored_digest = d_item[8:8 + d_len]
    if stored_digest != recomputed:
        raise ValueError('APK v2 digest verification FAILED')

    v_sd = os.path.join(tmp_dir, 'verify_sd.bin')
    v_sig = os.path.join(tmp_dir, 'verify_sd.sig')
    with open(v_sd, 'wb') as f:
        f.write(signed_data)
    with open(v_sig, 'wb') as f:
        f.write(sig_bytes)
    subprocess.run(
        ['openssl', 'dgst', '-sha256', '-verify', pub_pem, '-signature', v_sig, v_sd],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    print(f'Verified OK: {len(pairs)} v1 entries, v2 RSA-SHA256 signature valid, resources.arsc aligned at {arsc_data_off}, sig block {cd_off - block_start} bytes.')


def main():
    tmp_dir = tempfile.mkdtemp(prefix='alnoor_repack_')
    try:
        key_pem, cert_pem, cert_der, pub_der, pub_pem = extract_key_and_cert(tmp_dir)
        cert_der_bytes = open(cert_der, 'rb').read()
        pub_der_bytes = open(pub_der, 'rb').read()

        entries = collect_entries()
        expected_js = [
            f for f in os.listdir(os.path.join(DIST_DIR, 'assets'))
            if f.endswith('.js')
        ]

        manifest_bytes, sf_bytes, rsa_bytes = build_v1_signature(entries, key_pem, cert_pem, tmp_dir)
        all_entries = entries + [
            ('META-INF/MANIFEST.MF', manifest_bytes, zipfile.ZIP_DEFLATED),
            ('META-INF/ALNOOR.SF', sf_bytes, zipfile.ZIP_DEFLATED),
            ('META-INF/ALNOOR.RSA', rsa_bytes, zipfile.ZIP_DEFLATED),
        ]

        v1_apk = os.path.join(tmp_dir, 'app-v1.apk')
        signed_apk = os.path.join(tmp_dir, 'AlNoor-Quran.apk')
        build_aligned_zip(v1_apk, all_entries)
        sign_v2_apk(v1_apk, signed_apk, key_pem, cert_der_bytes, pub_der_bytes, tmp_dir)
        verify_signed_apk(signed_apk, cert_pem, pub_pem, expected_js, tmp_dir)

        targets = [
            os.path.join(ROOT_DIR, 'public', 'AlNoor-Quran.apk'),
            os.path.join(ROOT_DIR, 'public', 'alnoor-quran.apk'),
            os.path.join(ROOT_DIR, 'public', 'AlNoor-Quran-v2.6.0.apk'),
            os.path.join(ROOT_DIR, 'public', 'AlNoor-Quran-v2.5.0.apk'),
            os.path.join(ROOT_DIR, 'dist', 'AlNoor-Quran.apk'),
            os.path.join(ROOT_DIR, 'dist', 'alnoor-quran.apk'),
            os.path.join(ROOT_DIR, 'dist', 'AlNoor-Quran-v2.6.0.apk'),
            os.path.join(ROOT_DIR, 'dist', 'AlNoor-Quran-v2.5.0.apk'),
        ]
        for target in targets:
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copy2(signed_apk, target)

        size_bytes = os.path.getsize(signed_apk)
        print(f'=== Updated & Signed APK ready ({size_bytes / (1024 * 1024):.2f} MB) with latest dist/: {expected_js} ===')
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == '__main__':
    main()
