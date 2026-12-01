"""Uso: python3 configurar_ios.py /caminho/GoogleService-Info.plist"""
import plistlib
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
config = plistlib.loads(Path(sys.argv[1]).read_bytes())
if config.get('PROJECT_ID') != 'gastos-e7a73':
    raise SystemExit('O arquivo não pertence ao projeto gastos-e7a73.')
client = config['CLIENT_ID']
scheme = config['REVERSED_CLIENT_ID']
path = root / 'ios/Runner/Info.plist'
data = plistlib.loads(path.read_bytes())
data['GIDClientID'] = client
data['GIDServerClientID'] = '501266968526-3ma2f53u3bk5bgd1f044ceacj5023iru.apps.googleusercontent.com'
types = data.setdefault('CFBundleURLTypes', [])
if not any(scheme in entry.get('CFBundleURLSchemes', []) for entry in types):
    types.append({'CFBundleTypeRole': 'Editor', 'CFBundleURLSchemes': [scheme]})
path.with_suffix('.plist.bak').write_bytes(path.read_bytes())
path.write_bytes(plistlib.dumps(data))
print('Info.plist configurado. Abra o projeto no Xcode para conferir assinatura e deployment target.')
