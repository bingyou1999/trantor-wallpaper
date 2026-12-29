from pathlib import Path
import json, zipfile
import sys
import subprocess
here = Path(__file__).resolve().parent
out = here.parents[1] / 'outputs' / 'Trantor-Renewal'
pack = here / 'pack.py'
source = out / 'Trantor.html'
variant = out / '60fps'
variant.mkdir(exist_ok=True)
fast = variant / 'Trantor-60.html'
data = source.read_bytes()
timing = b"location.hash==='#60'?60:30"
assert data.count(timing)==1
assert fast.read_bytes()==data.replace(timing,b"60").replace('川陀暮光</title>'.encode(),'川陀暮光 · 60 FPS</title>'.encode())
for folder,entry in [(out,source),(variant,fast)]:
    r=subprocess.run([sys.executable,str(pack),str(entry),str(out/'04-Reborn.png'),str(folder)],check=True,capture_output=True)
    print(entry.name,'OK',json.loads(r.stdout)['html_sha256'])
    if folder==variant:
        for filename in ('Trantor-Lively.zip', 'Trantor-WallpaperEngine.zip'):
            z = variant / filename
            z.replace(z.with_stem(z.stem + '-60fps'))
    for app in ('Lively','WallpaperEngine'):
        name='Trantor-'+app+('-60fps' if folder==variant else '')
        path=folder / (name+'.zip')
        with zipfile.ZipFile(path) as z:
            assert not z.testzip()
            html=next(n for n in z.namelist() if n.endswith('.html'))
            if app=='Lively':
                info=json.loads(z.read('LivelyInfo.json'))
                assert info['FileName']==html and info['Arguments']=='--pause-event true'
            assert z.read(html)==entry.read_bytes()
            z.extractall(here/'validated'/name)
            print(name,'checked')
