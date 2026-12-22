from pathlib import Path
import json,base64,subprocess,sys,os,gzip
root=Path(__file__).resolve().parent
os.chdir(root)
# Point ASHFALL_MODULES at an existing installation or use npm ci here.
deps=Path(os.getenv('ASHFALL_MODULES',root/'node_modules')).resolve()
if not Path('library.glb').is_file() or '--models' in sys.argv:
 subprocess.run([sys.executable,'models/assemble.py'],check=True)
subprocess.run([str(deps/'.bin/esbuild'),'src/app.js','--bundle','--minify','--outfile=bundle.js'],env={**os.environ,'NODE_PATH':str(deps)},check=True)
def encode(b):return base64.b64encode(b).decode()
html=Path('src/page.html').read_text()
index=json.loads(Path('motion/index.json').read_text())
motion={'clips':index,'moves':{key:Path('motion',key+'.bvh').read_text() for key in index}}
html+='<script type="application/json" id="motion">'+json.dumps(motion).replace('</','<\\/')+'</script>'
for id,name in [('catalogue','Ashfall-catalogue'),('pics','cards'),('takes','takes')]:
 html+='<script type="application/json" id="'+id+'">'+Path('data/'+name+'.json').read_text().replace('</','<\\/')+'</script>'
for k in json.loads(Path('data/takes.json').read_text()):
 html+='<script type="application/octet-stream" id="wave-'+k+'">'+encode(Path('data/takes',k+'.wav').read_bytes())+'</script>'
html+='<script id="data" type="application/octet-stream">'+encode(gzip.compress(Path('library.glb').read_bytes(),compresslevel=5,mtime=0))+'</script>'
html+='<!--\n'+Path('THREE-LICENSE.txt').read_text()+'-->\n<script>'+Path('bundle.js').read_text()+'</script></body></html>'
Path('Ashfall-Forms.html').write_text(html)
print("Built",root/'Ashfall-Forms.html')
