"""Gera plataformas nativas sem sobrescrever o código do aplicativo."""
from pathlib import Path
import shutil
import subprocess
import tempfile

root = Path(__file__).resolve().parent
if (root / 'android').exists() or (root / 'ios').exists():
    raise SystemExit('Plataformas já existem. Nenhuma pasta foi sobrescrita.')
with tempfile.TemporaryDirectory() as temp:
    destination = Path(temp) / 'despesas_flutter'
    subprocess.run(['flutter', 'create', '--platforms=android,ios', '--org', 'br.com.fhcalmeida', '--project-name', 'despesas_flutter', '--no-pub', str(destination)], check=True)
    for name in ['android', 'ios', '.metadata', '.gitignore']:
        source = destination / name
        if source.is_dir():
            shutil.copytree(source, root / name)
        elif source.exists():
            shutil.copy2(source, root / name)
manifest = root / 'android/app/src/main/AndroidManifest.xml'
text = manifest.read_text()
if 'android.permission.INTERNET' not in text:
    text = text.replace('<application', '<uses-permission android:name="android.permission.INTERNET"/>\n    <application', 1)
manifest.write_text(text)
print('Android e iOS gerados. Execute flutter pub get e siga o LEIA-ME.md.')
