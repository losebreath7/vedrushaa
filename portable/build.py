"""Build a PHP handover directory outside the checkout. No credentials in Git."""
import argparse, json, os, secrets, shutil
from pathlib import Path

here = Path(__file__).resolve().parent
repo = here.parent
parser = argparse.ArgumentParser()
parser.add_argument('export',type=Path,help='Private JSON from the signed-in editor')
parser.add_argument('destination',type=Path,help='New directory outside the repository')
args=parser.parse_args()
target=args.destination.resolve()
if target.is_relative_to(repo) or target.exists():
    raise SystemExit('Choose a new directory outside the repository.')
data=json.loads(args.export.read_text(encoding='utf8'))
if not all(k in data for k in ('pricing','teachers','reviews')) or not data['teachers']:
    raise SystemExit('Missing content')
if any('pricing' in t for t in data['teachers']):
    raise SystemExit('Use the private admin export, not the public feed')
os.umask(0o077)
target.mkdir(parents=True)
store=target/'vedrushaa-private'
store.mkdir()
(store/'content.json').write_text(json.dumps({k:data[k] for k in ('teachers','reviews','pricing')},ensure_ascii=False,separators=(',',':')),encoding='utf8')
(store/'activation.txt').write_text(secrets.token_urlsafe(32)+'\n',encoding='ascii')
(store/'.htaccess').write_text('Require all denied\n')
shutil.copyfile(here/'validate.php',store/'validate.php')
shutil.copyfile(here/'README.md',target/'README.md')
root=target/'public_html'
shutil.copytree(repo/'dist',root)
shutil.copyfile(here/'school.php',root/'school.php')
def patch(name,old,new):
    file=root/name
    source=file.read_text(encoding='utf8')
    if source.count(old)!=1:
        raise SystemExit(f'Expected one {old} in {name}')
    file.write_text(source.replace(old,new),encoding='utf8')
patch('admin/index.html','<html lang="ru">','<html lang="ru" data-storage="php">')
for f in ('reviews.js','team.js'):
    patch(f,"'/api/content'","'/school.php'")
patch('index.html','team.js?v=currency1','team.js?v=portable1')
print('Created',target)
for path in [root,*root.rglob('*')]:
    path.chmod(0o755 if path.is_dir() else 0o644)
