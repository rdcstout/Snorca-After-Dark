"""Fetch the official Windows 2.4.2 or 2.4.3 web fixture for local and CI tests only."""
import hashlib
import io
import pathlib
import sys
import urllib.request
import zipfile

version = sys.argv[2] if len(sys.argv) > 2 else '2.4.2'
expected = {
    '2.4.2': 'a688de4c12daa38c53f3d9715853c5a4cf9b686db93a984fc877855f895cfe25',
    '2.4.3': 'c1de9bb5d0c1f97304a0f148592efb5419814b59f9ec1bc952763881c9ef58f3',
}[version]
name = f'Snapmaker_Orca_Windows_V{version}_portable.zip'
url = f'https://github.com/Snapmaker/OrcaSlicer/releases/download/v{version}/' + name
with urllib.request.urlopen(url, timeout=180) as response:
    data = response.read()
if hashlib.sha256(data).hexdigest() != expected:
    raise SystemExit('Vendor archive changed')
dest = pathlib.Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=False)
with zipfile.ZipFile(io.BytesIO(data)) as archive:
    for entry in archive.infolist():
        if '/web/flutter_web/' not in entry.filename or entry.is_dir():
            continue
        rel = pathlib.PurePosixPath(entry.filename.split('/web/flutter_web/', 1)[1])
        if rel.is_absolute() or '..' in rel.parts or '\\' in str(rel) or ':' in str(rel):
            raise SystemExit('Unsafe vendor path')
        out = dest / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        with out.open('xb') as handle:
            handle.write(archive.read(entry))
if not (dest / 'main.dart.js').is_file():
    raise SystemExit('Missing web resources')
print('Verified fixture:', dest)
