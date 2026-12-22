from pathlib import Path
import numpy as np, json, math, struct, zlib, sys, time
P=Path(__file__).resolve().parent
root=P.parent
out=root/'data'
pi=np.pi
def sat(v):return np.minimum(1.,np.maximum(v,0.))
def ease(v):
 v=sat(v);return v*v*(3.-2.*v)
def vec(*args):return np.stack(np.broadcast_arrays(*args),axis=-1)
def unit(a):return a/np.maximum(1e-12,np.linalg.norm(a,axis=-1,keepdims=True))
def ball(d,w):return np.exp(-(d/w)**2)
def makepng(a):
 def u32(n):return struct.pack('>I',n)
 def block(tag,buf):return u32(len(buf))+tag+buf+u32(zlib.crc32(tag+buf))
 h,w,c=a.shape
 return bytes.fromhex('89504e470d0a1a0a')+block(b'IHDR',u32(w)+u32(h)+bytes([8,2,0,0,0]))+block(b'IDAT',zlib.compress(b''.join(b'\0'+row.tobytes() for row in a),5))+block(b'IEND',b'')
def pad(b,fill=b'\0'):return b+fill*((-len(b))%4)
def le(n):return struct.pack('<I',n)
class GLB:
 def __init__(self):
  self.views=[];self.buf=bytearray();self.access=[];self.materials=[];self.meshes=[];self.nodes=[];self.images=[];self.pieces={};self.total=0
 def view(self,raw,target=None):
  obj={'buffer':0,'byteOffset':len(self.buf),'byteLength':len(raw)}
  if target:obj['target']=target
  self.views.append(obj);self.buf.extend(pad(raw));return len(self.views)-1
 def accessor(self,a,idx=False):
  t=5126
  if idx:t=5123 if a.max()<65535 else 5125
  a=a.astype({5123:'<u2',5125:'<u4',5126:'<f4'}[t]);assert np.isfinite(a).all()
  self.access.append(dict(bufferView=self.view(a.tobytes(),34963 if idx else 34962),componentType=t,count=len(a),type=['','SCALAR','VEC2','VEC3','VEC4'][a.shape[1]],min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist()))
  return len(self.access)-1
 def mat(self,name,maps):
  i=len(self.images)
  for im,kind in zip(maps,['Colour','AO roughness metalness','Micro-normal']):
   self.images.append(dict(name=name+' | '+kind,mimeType='image/png',bufferView=self.view(im.tobytes() if im.ndim==1 else makepng(im))))
  self.materials.append(dict(name=name,pbrMetallicRoughness=dict(baseColorTexture={'index':i},metallicRoughnessTexture={'index':i+1}),normalTexture={'index':i+2},occlusionTexture={'index':i+1}))
  return len(self.materials)-1
 def add(self,group,mat,pt,n,uv,tri):
  ar=self.pieces.setdefault(group,{}).setdefault(mat,[])
  ar.append((pt.reshape(-1,3),unit(n.reshape(-1,3)),uv.reshape(-1,2),tri.reshape(-1,3)))
 def save(self):
  for group,arrays in self.pieces.items():
   prim=[]
   for mat,arr in arrays.items():
    coords,norm,uv,idx=zip(*arr)
    tri=np.concatenate([i+shift for i,shift in zip(idx,np.cumsum([0]+list(map(len,coords))))])
    self.total+=len(tri)
    pos=np.concatenate(coords)*.001;n=np.concatenate(norm);uv=np.concatenate(uv)
    # Tangent frame of each UV island, including handedness for the underside
    pa,pb,pc=pos[tri].transpose(1,0,2);ua,ub,uc=uv[tri].transpose(1,0,2)
    a,b=pb-pa,pc-pa;lu,lv=ub-ua,uc-ua
    sig=np.sign(lu[:,0]*lv[:,1]-lu[:,1]*lv[:,0])[:,None]
    du=unit(a*lv[:,1,None]-b*lu[:,1,None])*sig
    dv=unit(b*lu[:,0,None]-a*lv[:,0,None])*sig
    U=np.zeros_like(n);V=np.zeros_like(n)
    for j in tri.T:np.add.at(U,j,du);np.add.at(V,j,dv)
    U-=n*np.sum(n*U,axis=1)[:,None]
    bad=np.linalg.norm(U,axis=1)<1e-6
    U[bad]=np.cross(n[bad],np.eye(3)[np.argmin(np.abs(n[bad]),axis=1)])
    U=unit(U);sg=np.where(np.sum(np.cross(n,U)*V,axis=1)>=0,1.,-1.)
    tang=np.c_[U,sg]
    assert (np.linalg.norm(n,axis=1)>.9999).all(),group
    # Cavity attenuation in recessed areas where the fins, socket or collar hide the studio.
    y=pos[:,1]*1000;rr=np.hypot(pos[:,0],pos[:,2])*1000
    if group.startswith('05'):
     shade=1-.71*sat((18.5-rr)/1.1)*sat((42.-y)/5.7)-.41*ball(y-20.25,.76)
    elif group.startswith('04'):
     shade=.93-.64*sat((10-rr)/3)*sat((39.-y)/3.)-.24*ball(y-37.3,.22)
    elif group.startswith('03'):
     shade=.26+.30*ease((y-26.)/10.)
    elif group.startswith('01'):
     shade=1-.45*ball(y-20.45,.7)-.35*ball(y-10.4,.4)-.25*ball(y-5.1,.35)-.25*ball(y-6.59,.42)-.48*sat((16-rr)/4.)
    elif group.startswith('02'):
     shade=1-.42*ball(y-18.91,.48)-.28*ball(y-10.55,.4)
    elif group.startswith('Kiln'):
     shade=1-.38*ball(y-7.5,1.6)-.38*ball(y-88,1.4)
    elif group.startswith('Lantern'):
     shade=1-.46*sat((15-rr)/6)*sat((abs(y-22.5)-6)/10)
    elif group.startswith('Wayfinder'):
     shade=1-.32*ball(y-15.3,.92)
    elif group.startswith('Split'):
     shade=1-.32*ball(y-15,.7)-.29*ball(y-5,.78)-.29*ball(y-25,.78)
    elif group.startswith('Bridge'):
     shade=1-.32*sat((pos[:,2]*1000-13)/3.8)*sat((18.8-rr)/1.55)*sat((15-abs(y-18))*.5)
    else:shade=np.ones_like(rr)
    shade=np.clip(shade,.12,1.)
    attr=dict(COLOR_0=self.accessor(vec(shade,shade,shade)),POSITION=self.accessor(pos),NORMAL=self.accessor(n))
    if 'normalTexture' in self.materials[mat]:attr.update(TANGENT=self.accessor(tang),TEXCOORD_0=self.accessor(uv))
    prim.append(dict(attributes=attr,indices=self.accessor(tri.reshape(-1,1),True),material=mat))
   self.nodes.append(dict(name=group,mesh=len(self.meshes)));self.meshes.append(dict(name=group,primitives=prim))

  roots=[]
  for rec in db['shellParts']+db['internals']:
   key=rec['id']
   alias={'wayfinder':'Wayfinder','kiln':'Kiln','lantern':'Lantern','bridge':'Bridge','split':'Split','emitter-ashfall-03':'Crown'}.get(key,key)
   children=[i for i,n in enumerate(self.nodes) if n['name'].split()[0]==alias or alias=='Crown' and n['name'][:2].isdigit()]
   assert children,key
   roots.append(len(self.nodes))
   self.nodes.append(dict(name=rec['name'],children=children,extras=rec))
  bladeID=next(i for i,n in enumerate(self.nodes) if n['name'].startswith('Blade |'))
  self.nodes[bladeID].update(translation=[0,.2655,0],scale=[1,.00001,1])
  self.nodes.append(dict(name='Ashfall',children=roots+[bladeID]))
  anims=[]
  for name,dur,steps in [('Ignite',.45,[.00001,.063,.28,.57,.84,.971,1]),('Retract',.36,[1,.895,.65,.41,.18,.046,.00001])]:
   coords=self.accessor(np.linspace(0,dur,len(steps))[:,None])
   values=self.accessor(np.array([[1,n,1] for n in steps]))
   for v in self.views[-2:]:v.pop("target",None)
   anims.append(dict(name=name,samplers=[dict(input=coords,output=values,interpolation='LINEAR')],channels=[dict(sampler=0,target=dict(node=bladeID,path='scale'))]))
  g=dict(asset={'version':'2.0','generator':'Ashfall | The Fourth Mark'},scenes=[dict(nodes=[len(self.nodes)-1])],scene=0,nodes=self.nodes,meshes=self.meshes,buffers=[dict(byteLength=len(self.buf))],bufferViews=self.views,accessors=self.access,images=self.images,textures=[{'source':i} for i in range(len(self.images))],materials=self.materials,animations=anims)
  js=pad(json.dumps(g,separators=(',',':')).encode(),b' ')
  data=le(len(js))+b'JSON'+js+le(len(self.buf))+b'BIN\0'+self.buf
  (root/'library.glb').write_bytes(b'glTF'+le(2)+le(len(data)+12)+data)
  print('Built',self.total,'triangles',len(data),'bytes',flush=True)
g=GLB()
def grid(h,w):
 i=np.arange(w-1)[None,:]+np.arange(h-1)[:,None]*w
 return np.stack([i,i+1,i+w,i+1,i+w+1,i+w],axis=-1).reshape(-1,3)
def normals(p,cyclic=False,across=False):
 u=np.gradient(p,axis=1);v=np.gradient(p,axis=0)
 if cyclic:u[:,0]=u[:,-1]=p[:,1]-p[:,-2]
 if across:v[0]=v[-1]=p[1]-p[-2]
 return unit(np.cross(u,v))
def pol(r,y,t):return vec(r*np.sin(t),y,r*np.cos(t))
def fillet(path,b=.086,sub=3):
 a=np.array(path,dtype=float);out=[]
 for i,x in enumerate(a):
  l=a[i-1]-x;r=a[(i+1)%len(a)]-x
  dl=np.linalg.norm(l);dr=np.linalg.norm(r)
  radius=min(b,.30*dl,.30*dr)
  for t in np.linspace(0,1,sub):
   p=x+radius*((1-t)**2*l/dl+t*t*r/dr)
   v=unit(t*r/dr-(1-t)*l/dl)
   out.append([*p,v[1],-v[0]])
 return np.array(out+[out[0]])
def lathe(label,mat,path,uv0=.2,scale=.0079,b=.08,sub=3,N=112,deform=None,orient=None,offset=0):
 a=fillet(path,b,sub)
 d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(a[:,:2],axis=0),axis=1))]
 u=np.linspace(0,1,N+1)[None,:];t=(u-.5)*2*pi
 r,y,nr,ny=(a[:,j,None] for j in range(4))
 p=pol(r,y,t);n=pol(nr,ny,t)
 if label.startswith('01') and path[0]==(17,0):
  p[0]=p[-1]=pol(17,0,t)
  n[0]=n[-1]=pol(.70710678,-.70710678,t)
 if deform:
  p=deform(r,y,t);n=normals(p,True,True)
 if orient:
  p=orient(p,1.);n=orient(n,0.)
 uv=vec(u+offset,uv0+d[:,None]*scale)
 g.add(label,mat,p,n,uv,grid(*p.shape[:2]))
def streak(x,y,ax,ay,bx,by,width):
 dx=bx-ax;dy=by-ay
 h=((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)
 progress=sat(h)
 d=((x-ax)-dx*progress)**2+((y-ay)-dy*progress)**2
 return np.sqrt(d+1.e-11)/(width*(.51+.5*np.maximum(0,np.sin(progress*pi))**.62))
def tallies(x,y):
 strokes=[(-5.64,12.45,-3.88,17.25,.345),(-2.71,12.54,-1.03,17.46,.36),(.19,12.31,1.99,17.14,.33),(5.71,12.95,4.30,16.21,.255)]
 dist=[streak(x,y,*s) for s in strokes]
 return np.minimum(np.minimum(dist[0],dist[1]),dist[2]),dist[3]
def f32(a):return np.asarray(a,dtype='float32')
def finish(name,w,h,seed,mode):
 rng=np.random.default_rng(seed)
 u=f32((np.arange(w)[None,:]+.5)/w);v=f32((np.arange(h)[:,None]+.5)/h)
 def noise(nx,ny):
  def coord(v,c):
   j=v*c;i=j.astype(int);return i%c,(i+1)%c,ease(f32(j-i))
  x,x1,a=coord(u,nx);y,y1,b=coord(v,ny)
  field=rng.standard_normal((ny,nx),dtype='float32')
  return (1-b)*(field[y,x]*(1-a)+field[y,x1]*a)+b*(field[y1,x]*(1-a)+field[y1,x1]*a)
 def N(x,y):return noise(round(x*w),round(y*h))
 grain=N(.94,.89); brush=N(.0028,.94)*.72+N(.024,.91)*.41+N(.094,.97)*.23
 oxide=N(.005,.006)*.58+N(.019,.017)*.31+N(.048,.052)*.18+N(.14,.16)*.14+N(.39,.38)*.08
 chip=N(.067,.069)*.47+N(.16,.14)*.35+N(.39,.47)*.26+grain*.23
 wear=stain=inscribe=patina=line=deep=0.
 brass=1. if mode in ['brass','oath'] else 0.
 if mode=='hide':
  def hidecells(nx,ny):
   a=u*nx+.15*N(.027,.026)+.055*N(.14,.12);b=v*ny+.10*N(.033,.027)+.061*N(.14,.18)
   x,y=np.floor(a).astype(int),np.floor(b).astype(int)
   tab=rng.uniform(.10,.9,(ny,nx,2)).astype('float32')
   one=np.full((h,w),12,dtype=np.float32);two=one.copy()
   for i in (-1,0,1):
    for j in (-1,0,1):
     loc=tab[(y+j)%ny,(x+i)%nx]
     d=f32((x+i+loc[:,:,0]-a)**2+(y+j+loc[:,:,1]-b)**2)
     two=np.minimum(two,np.maximum(d,one));one=np.minimum(one,d)
   return np.sqrt(two)-np.sqrt(one)
  d=hidecells(84,105)
  broken=ball(d,.145)
  folds=ball(hidecells(17,13),.05)*sat(.39+chip*.38+oxide*.21)
  worn=sat(oxide*.72+chip*.32+.21)
  strength=.55+.28*chip-.2*worn
  gash=broken*strength+folds
  relief=.115*grain+.116*chip-.37*gash+.135*oxide
  dx=(np.roll(relief,1,axis=1)-np.roll(relief,-1,axis=1))*.5
  dy=-np.gradient(relief,axis=0)
  n=unit(vec(dx,dy,np.ones_like(dy)))*127.5+127.5
  tint=(grain*2.25+oxide*5+chip*3.4-gash*15)
  rgb=f32([41,36,32])+tint[:,:,None]+f32([34,26,19])*worn[:,:,None]
  orm=vec(sat(1.-gash*.37),sat(.67-.17*worn+.07*grain+.04*gash),0)*255.
  def q(z):return np.clip(np.rint(z*.5)*2,0,255).astype('uint8')
  return g.mat(name,[q(rgb),q(orm),q(n)])
 if mode=='oath':

  x=(u-.5)*19.6*2*pi;y=(v-.5)*13+14.75
  a,b=tallies(x,y);dist=np.minimum(a,b)
  inscribe=sat((1.20-dist)*3.8)
  wear=ball(dist-1.19,.27)*.72+sat((abs(y-14.7)-3.07)*2.95)*.86
  line=ball(y-11.79,.06)+ball(y-17.7,.07)
  patina=.64*sat((abs(y-14.7)-2.55)*.6)+.43*sat(oxide+.25)
  deep=sat((abs(y-14.7)-3.6)*2.)
 if mode=='guard':
  x=((u*8)%1-.5)*15.87;y=17.5+v*27.
  z=abs(x);top=42.-5.2*ease((z-1.25)/5.73)
  edge=np.minimum(6.88-z,top-y)
  hole=np.sqrt((x-.22)**2+(y-23.88)**2)
  groove=streak(x,y,-4.02,26.3,-4.02,36.4,.42)
  line=sat((1.38-groove)*4.)
  wear=ball(edge-.32,.39)*.79+ball(edge-.75,.33)*.21+.49*ball(hole-2.1,.36)+ball(groove-1.42,.24)*.68
  stain=ball(hole-1.9,.35)*.49+ball(y-20.2,.5)*.37
  deep=sat((1.90-hole)*2.9)+.25*sat((.05-edge)*4.)
  # A few shallow deflections on exposed facets.
  for ix,px,py,qx,qy,bw in [(4,-2,31,4.1,35.55,.12),(4,-1.9,30.6,2,33.63,.055),(3,-5.3,35.4,-1.3,33.9,.14),(2,2,28,6.7,27.4,.15),(7,-2.4,40.8,1.7,39.8,.21),(5,-4.9,26.4,.43,27.9,.08)]:
   z1=streak(x,y,px,py,qx,qy,bw)
   mark=ball(z1,1.05)*(np.floor(u*8)==ix)
   wear=wear+mark*1.82;line=line+mark*.86
 # Additional hairline tool marks, and occasional deeper abrasions.
 scratch=np.zeros((h,w),'f')
 for i in range(int(w*h/3700)):
  cx,cy=rng.uniform([0,0],[w,h]);L=(rng.uniform(4,39) if i%6 else rng.uniform(20,102))
  a=rng.normal(0,.20) if i%3 else rng.uniform(-1.5,1.5)
  width=rng.uniform(.42,1.27);strength=rng.uniform(.12,.86)
  X=np.arange(int(cx-L-3),int(cx+L+4))[None,:];Y=np.arange(max(0,int(cy-L-3)),min(h,int(cy+L+4)))[:,None]
  m=streak(X,Y,cx-L*.5*np.cos(a),cy-L*.5*np.sin(a),cx+L*.5*np.cos(a),cy+L*.5*np.sin(a),width)
  scratch[Y,X%w]=np.maximum(scratch[Y,X%w],ball(m,1.08)*strength)
 if mode=='dark':deep=.62
 patina=sat(patina+sat(.65*oxide+.65*chip-.24)*brass)
 rubbed=sat(wear*(.73+oxide*.37+chip*.63)+scratch*.53)
 dark=sat(.9*stain+.80*inscribe+.62*line+sat(deep)*.75+patina*.23)
 tone=oxide*6.6+chip*2.4+grain*1.4+brush*2.8
 if mode=='shine':metalcol=[131,136,138]
 elif mode=='dark':metalcol=[56,54,53]
 else:metalcol=[68,73,79]
 base=f32([184,134,78] if brass else metalcol)
 exposed=f32([234,196,124] if brass else [181,181,174])
 diff=base+(exposed-base)*rubbed[:,:,None]+tone[:,:,None]
 diff=diff*(1.-.78*sat(dark)[:,:,None])
 if brass:
  verdigris=sat((patina*.85+oxide*.48+.38*chip+.17*grain-1.08)*1.7)*(1.-inscribe)
  diff+=f32([-13.,-7.,4.])*patina[:,:,None]+f32([-68.,-13.,7.])*verdigris[:,:,None]
  dark=dark+.44*verdigris
 rough=sat((.366 if brass else .395)+.051*oxide+.041*chip+.044*brush+.022*grain+.15*dark+.07*patina-rubbed*.138+.09*scratch)
 if mode=='shine':rough=sat(rough-.11)
 occl=sat(1.-sat(deep)*.58-inscribe*.48-stain*.56-.24*line+grain*.01)
 metal=sat(1.-.43*dark-.26*patina+grain*.003)
 rel=.028*grain+.027*chip+.057*brush-.34*scratch-.52*line+.027*oxide-.08*wear
 dx=(np.roll(rel,1,axis=1)-np.roll(rel,-1,axis=1))*.5
 dy=-np.gradient(rel,axis=0)
 n=unit(vec(dx,dy,np.ones_like(dy)))*127.5+127.5
 def quant(a):return np.clip(np.rint(a*.5)*2,0,255).astype('uint8')
 print(name,w,h,flush=True)
 return g.mat(name,[quant(diff),quant(vec(occl,rough,metal)*255),quant(n)])
fast='quick' in sys.argv
def palette(name,w,h,seed,mode):
 k=2 if fast else 1;cache=P/(mode+"c"+str(w//k)+'.npz')
 if cache.exists():
  return g.mat(name,np.load(cache).values())
 i=finish(name,w//k,h//k,seed,mode)
 # Cache the three encoded texture images during iteration.
 encoded=[]
 for image in g.images[-3:]:
  vi=g.views[image['bufferView']];start=vi['byteOffset'];encoded.append(bytes(g.buf[start:start+vi['byteLength']]))
 np.savez(cache,*(np.frombuffer(v,dtype='uint8') for v in encoded))
 return i

db=json.load(open(out/'Ashfall-catalogue.json'))
preset=db['presets'][0];partsData={p['slot']:p for p in db['shellParts'] if p['id'] in preset['shell'].values()}
steel=palette('Blued steel',1024,1024,71,'steel')
brass=palette('Antique brass',1024,1024,52,'brass')
dark=palette('Carbon in the throat',512,512,92,'dark')
bright=palette('Exposed fasteners',512,512,452,'shine')
oath=palette('The fourth mark',4096,512,212,'oath')
guard=palette('Scarred black steel',4096,1024,624,'guard')
exec((P/'crown.py').read_text())
leather=palette('Kiln | Oil-tanned hide',2048,2048,452,'hide')
exec((P/'workshop.py').read_text())
exec((P/'alternatives.py').read_text())
exec((P/'solstice.py').read_text())
exec((P/'inserts.py').read_text())
g.save()
