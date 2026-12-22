from pathlib import Path
import struct,json,numpy as np
f=open('library.glb','rb'); f.seek(12);sz=struct.unpack('<I',f.read(4))[0];f.read(4);db=json.loads(f.read(sz));f.read(8);origin=f.tell()
def read(a):
 item=db['accessors'][a]
 f.seek(origin+db['bufferViews'][item['bufferView']]['byteOffset'])
 return np.fromfile(f,'<f4',item['count']*3).reshape(-1,3)*1000
for el in db['nodes']:
 if 'extras' not in el or el['extras']['slot'] in ['emitter','pommel']:continue
 r=[]
 for child in el['children']:
  for p in db['meshes'][child]['primitives']:
   pos=read(p['attributes']['POSITION']);rr=np.hypot(pos[:,0],pos[:,2]);r.append((rr.min(),rr.max(),db['materials'][p['material']]['name']))
 if el['extras']['slot'] in ('switch','chamber','neck','grip'):
  assert min(x[0] for x in r)>13.95,el['extras']['id']
 print(el['extras']['id'], 'min', round(float(min(x[0] for x in r)),3),'max',round(float(max(x[1] for x in r)),3),[x[2] for x in r if x[0]<13.95 and el['extras']['slot'] in ('switch','chamber','neck','grip')])
