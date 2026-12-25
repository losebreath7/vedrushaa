"""Run once per minute as the hosting user. Python 3.6+, no extra packages."""
import fcntl, hashlib, json, os, re, shutil, subprocess, tempfile, time, zipfile
from pathlib import Path
from urllib.request import Request, urlopen

repo = 'losebreath7/vedrushaa'
root = Path.home() / 'www' / 'test2.prozrenie.studio'
state = Path.home() / '.vedrushaa-sync'
manifest = state / 'manifest.json'
allowed = set('bin css html jpg jpeg js json mp3 mp4 png svg ttf txt webp woff woff2 gif avif webm ico pdf mjs'.split())
admin = b'<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=https://vedrushaa.vercel.app/admin/"><a href="https://vedrushaa.vercel.app/admin/">Vedrushaa Admin</a>'

def get(url, timeout=25):
    return urlopen(Request(url,headers={'User-Agent':'Vedrushaa-sync/1'}),timeout=timeout)

def head():
    try:
        rev = subprocess.check_output(['git','ls-remote','--exit-code','https://github.com/'+repo+'.git','refs/heads/main'],timeout=25,env=dict(os.environ,GIT_TERMINAL_PROMPT='0')).decode().split()[0]
    except (OSError,subprocess.SubprocessError,IndexError):
        with get('https://api.github.com/repos/'+repo+'/commits/main') as response:
            rev = json.load(response)['sha']
    if not re.fullmatch('[a-f0-9]{40}',rev):
        raise ValueError('Unexpected commit')
    return rev

def put(p,data):
    p.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=str(p.parent),delete=False) as t:
        t.write(data)
    os.chmod(t.name,0o644 if root in p.parents else 0o600)
    os.replace(t.name,str(p))

def target(name):
    if not name or any(part.startswith('.') or not part for part in name.split('/')) or '\\' in name:
        raise ValueError(name)
    p=root/name
    if p.resolve()!=p or p.is_symlink() or (p.exists() and not p.is_file()):
        raise ValueError('Unsafe destination: '+name)
    return p

def digest(data):
    return hashlib.sha256(data).hexdigest()

def content():
    with get('https://vedrushaa.vercel.app/api/content') as r:
        if r.geturl()!='https://vedrushaa.vercel.app/api/content': raise ValueError('Unexpected API redirect')
        data=json.loads(r.read(80000000).decode())
    if not all(isinstance(data.get(k),list) for k in ('teachers','reviews')): raise ValueError('Invalid content')
    public={'teachers':data['teachers'],'reviews':[x for x in data['reviews'] if x.get('visible') is not False]}
    blob=json.dumps(public,ensure_ascii=False).encode()
    p=target('vedrushaa-content.json')
    if not p.exists() or p.read_bytes()!=blob: put(p,blob)

def deploy(z,rev,old):
    files={}
    for info in z.infolist():
        parts=info.filename.split('/',2)
        if len(parts)!=3 or parts[1]!='dist' or info.is_dir(): continue
        name=parts[2]
        if name.startswith('admin/'): continue
        target(name)
        if (info.external_attr>>16)&0o170000==0o120000: raise ValueError('Symlink')
        if name.split('.')[-1].lower() not in allowed and not name.endswith('LICENSE'): raise ValueError(name)
        if name=='vedrushaa-content.json' or name in files: raise ValueError(name)
        files[name]=info
    if not {'index.html','main.js','reviews.js','team.js','feedback.json'}<=set(files): raise ValueError('Incomplete dist')
    files['admin/index.html']=None
    def read(name):
        if name=='admin/index.html': return admin
        data=z.read(files[name])
        if name in ('reviews.js','team.js'): data=data.replace(b"'/api/content'",b"'/vedrushaa-content.json'")
        return data
    hashes={n:digest(read(n)) for n in files}
    previous=old.get('files',{})
    changes=[n for n in files if not target(n).exists() or digest(target(n).read_bytes())!=hashes[n]]
    retired=[n for n in previous.keys()-files.keys() if target(n).exists() and digest(target(n).read_bytes())==previous[n]]
    backup=state/'backups'/(time.strftime('%Y%m%d-%H%M%S')+'-'+rev[:10])
    for n in changes+retired:
        p=target(n)
        if p.exists():
            (backup/n).parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(str(p),str(backup/n))
    try:
        for n in sorted(changes,key=lambda n:n=='index.html'): put(target(n),read(n))
        for n in retired: target(n).unlink()
        put(manifest,json.dumps(dict(commit=rev,files=hashes)).encode())
    except Exception:
        for n in changes+retired:
            p=target(n)
            if (backup/n).exists(): put(p,(backup/n).read_bytes())
            elif p.exists() and digest(p.read_bytes())==hashes.get(n): p.unlink()
        raise
    print(time.ctime(),rev,len(changes),'updated',len(retired),'archived')

def run():
    if not root.is_dir() or root.resolve()!=root: raise ValueError('Check site directory '+str(root))
    state.mkdir(mode=0o700,exist_ok=True)
    if state.resolve()!=state: raise ValueError('Unsafe state directory')
    os.chmod(str(state),0o700)
    lock=(state/'lock').open('w')
    try: fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
    except BlockingIOError:return
    os.umask(0o022)
    try: content()
    except Exception as e:
        print(time.ctime(),'Content refresh failed',e)
        if not target('vedrushaa-content.json').exists(): raise
    rev=head()
    old=json.loads(manifest.read_text()) if manifest.exists() else {}
    if rev==old.get('commit') and target('index.html').exists(): return
    with tempfile.TemporaryFile(dir=str(state)) as f:
        with get('https://codeload.github.com/'+repo+'/zip/'+rev,120) as r: shutil.copyfileobj(r,f)
        with zipfile.ZipFile(f) as z:
            if z.comment.decode()!=rev: raise ValueError('Wrong archive')
            deploy(z,rev,old)

if __name__=='__main__': run()
