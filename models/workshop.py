def plain(name,base,metal,rough,glow=(0,0,0)):
 g.materials.append(dict(name=name,pbrMetallicRoughness={'baseColorFactor':[*base,1.0],'metallicFactor':metal,'roughnessFactor':rough},emissiveFactor=list(glow)))
 return len(g.materials)-1
def dyed(name,ref,tint,metal=1.,rough=1.):
 m=dict(g.materials[ref]);m['name']=name
 m['pbrMetallicRoughness']=dict(m['pbrMetallicRoughness'],baseColorFactor=[*tint,1.],metallicFactor=metal,roughnessFactor=rough)
 g.materials.append(m);return len(g.materials)-1
bronze=dyed('Hammered bronze',brass,[.79,.58,.48])
tread=dyed('Burnished leather edge',leather,[1.,.90,.82],0.,.85)
twine=plain('Waxed linen',[.100,.054,.027],0,.68)
enamel=plain('Bridge enamel',[.375,.009,.004],.28,.19,[.044,.001,0])
gem=plain('Rubat core',[.023,.25,.52],.31,.126,[.003,.102,.25])
gem2=plain('Rubat cleave',[.032,.39,.57],.22,.18,[.006,.21,.47])
trace=plain('Ionic trace',[.04,.48,.78],.21,.24,[.013,.47,.94])
bladeMat=plain('Blue blade',[.36,.75,1.],0,.08,[.54,.858,1.])
def bandlet(label,mat,h,k,r,base,c=.19,N=96,u=.17,be=.045):
 lathe(label,mat,[(base,h),(r-c,h),(r,h+c),(r,k-c),(r-c,k),(base,k)],N=N,b=be,uv0=u,sub=2)
def fastener(label,a,y,r,diam=1.55):
 tr=pinframe(a,y,r)
 lathe(label,dark,[(diam,-.47),(diam,.03),(diam*.90,.21),(.015,.21),(.015,-.50)],orient=tr,N=28,sub=2,b=.039,scale=.087)
 lathe(label,bright,[(diam*.81,.16),(diam*.81,.29),(diam*.66,.39),(diam*.38,.39),(diam*.31,.21),(diam*.31,.16)],orient=tr,N=36,b=.032,sub=2,scale=.081,deform=socket)
def plate(label,mat,cx,cy,cz,width,height,depth,rounding,bevel,angle=0,xf=None):
 # Rounded rectangle with a small rolled lip around its perimeter.
 loops=[];tex=[]
 for z0,ins in [(0,bevel),(.65*bevel,.15*bevel),(bevel,0),(depth-bevel,0),(depth-.25*bevel,.33*bevel),(depth,bevel),(depth,1.18*bevel)]:
  line=[]
  for corner in range(4):
   theta=np.linspace(corner*pi/2,(corner+1)*pi/2,8)
   a=[1,-1,-1,1][corner]*(width/2-rounding)
   b=[1,1,-1,-1][corner]*(height/2-rounding)
   edge=rounding-ins
   line.extend(zip(a+edge*np.cos(theta),b+edge*np.sin(theta)))
  line=np.array(line+[line[0]])
  tex.append(line*[.023,.023]+[.5+.008*z0,.5+.007*z0])
  p=vec(line[:,0]*np.cos(angle)-line[:,1]*np.sin(angle)+cx,line[:,0]*np.sin(angle)+line[:,1]*np.cos(angle)+cy,cz+z0)
  loops.append(p)
 p=np.array(loops);norm=normals(p,True,False)
 norm[0]=[0,0,-1]
 norm[-1]=[0,0,1]
 if xf:p=xf(p,1);norm=xf(norm,0)
 g.add(label,mat,p,norm,np.array(tex),grid(*p.shape[:2]))
 for j in [0,-1]:
  pt=p[j,:-1];ns=norm[j,:-1];uv=tex[j][:-1];ii=np.arange(1,len(pt)+1)
  f=np.stack((ii*0,ii,np.roll(ii,-1)),axis=1)
  g.add(label,mat,np.vstack((pt.mean(axis=0),pt)),np.vstack((ns[0],ns)),np.vstack((uv.mean(axis=0),uv)),f if j<0 else f[:,::-1])
def rz(a):
 def trans(pt,s):
  x,y,z=pt[...,0],pt[...,1],pt[...,2]
  return vec(x*np.cos(a)+z*np.sin(a),y,z*np.cos(a)-x*np.sin(a))
 return trans
# Wayfinder pommel with a quartered compass at its heel and a pilot's notch near the key.
cap='Wayfinder | Dome'
lathe(cap,steel,[(10.3,.04),(12.2,.04),(13.7,.56),(14.8,1.28),(15.8,2.36),(16.5,3.78),(16.95,5.5),(16.95,6.43),(16.4,6.9),(16.4,8.0),(17.73,8.0),(18.45,8.75),(18.45,13.1),(17.38,14.19),(17.38,14.95),(16.3,14.95),(16.3,17.93),(17.3,18.42),(17.3,20.66),(16.95,21),(.10,21),(.10,1.3),(10.3,1.3)],N=136,uv0=.35)
lathe(cap,brass,[(10.48,0),(12.34,0),(14.3,.72),(16.2,2.32),(17.38,4.07),(17.71,5.65),(17.71,6.57),(17.34,6.95),(16.35,6.95),(16.,5.6),(12.1,1.12),(10.48,1.12)],N=128,b=.115)
bandlet(cap,bronze,14.67,16.55,17.74,16.12,.29)
bandlet(cap,brass,17.2,17.8,16.96,16.14,.10)
bandlet(cap,dark,7.1,7.66,16.86,16.22,.08)
bandlet(cap,brass,.84,1.38,9.83,9.23,.09)
bandlet(cap,dark,.98,1.45,9.21,.06,.08)
# Matching metal ribs stop the end from rolling. Tapered index insert points toward the switch.
for i in range(18):
 tr=rz(i*pi/9)
 if i:
  plate(cap,bronze,0,10.99,18.25,3.28,4.71,.79,.64,.17,xf=tr)
 else:
  plate(cap,dark,0,11,18.34,4.13,4.77,.59,.62,.13,xf=tr)
  plate(cap,brass,0,10.98,18.88,1.1,3.86,.35,.37,.10,angle=-.29,xf=tr)
# Flush inlaid compass rosette on the pommel end, facing down the Y axis
for i in range(8):
 t=i*pi/4;size=8.65 if i%2==0 else 5.13
 pts=np.array([[0,.84,1.25],[-1.9,.85,2.66],[0,.92,size],[1.9,.85,2.66],[0,.68,3.36]])
 pts=rz(t)(pts,1)
 face=np.array([[4,1,0],[4,2,1],[4,3,2],[4,0,3]])
 for j,ind in enumerate(face):
  tri=pts[ind]
  if np.cross(tri[1]-tri[0],tri[2]-tri[0])[1]>0:tri=tri[::-1]
  n=unit(np.cross(tri[1]-tri[0],tri[2]-tri[0]))
  g.add(cap,brass if j<2 else bronze,tri,np.tile(n,(3,1)),tri[:,[0,2]]/18+.5,np.array([0,1,2]))
lathe(cap,brass,[(.05,.5),(1.40,.5),(1.78,.89),(1.78,1.02),(.05,1.02)],N=48)
# Kiln wrap. Build a continuous coiled strip, with rolled margins and intermittent stitches.
handle='Kiln | Ferrules'
lathe(handle,dark,[(16.95,0),(17.4,.49),(17.4,5.9),(16.77,6.48),(16.77,89.48),(17.4,90.08),(17.4,95.57),(16.96,96),(14.17,96),(14,96-.22),(14,.22),(14.17,0)],N=112)
for h in [0,87.84]:
 bandlet(handle,steel,h+.28,h+7.89,18.42,16.54,.57,N=128)
 bandlet(handle,brass,h+1.2,h+2.17,18.63,18.22,.15)
 bandlet(handle,brass,h+6.0,h+6.96,18.63,18.22,.15)
 bandlet(handle,bronze,h+2.40,h+5.73,18.53,18.22,.13)
 for i in range(4):fastener(handle,i*pi/2+.14,h+4.12,18.51,1.23)
wrap='Kiln | Overlapping strips'
pitch=10.6
steps=np.linspace(-.55,8.56,1300)[None,:]
theta=(steps-.038)*2*pi
v=np.array([0,.018,.041,.062,.082,.108,.13,.16,.19,.244,.32,.4,.49,.58,.69,.8,.88,.91,.928,.951,.969,.99,1])[:,None]
t=steps+v
y0=t*pitch+(.07*np.sin(theta*4+t*1.2)+.05*np.sin(theta*9-t*.8))-.18+6.20
y=np.clip(y0,6.38,89.61)
radius=17.11+.97*ease(v/.119)*ease((1-v)/.13)+.25*ball(v-.159,.035)+.21*ball(v-.864,.039)
r=radius+.14*ball(v-.27,.23)+.064*np.sin(theta*5.+t*4.3)+.041*np.cos(theta*11+t*1.7)
p=pol(r,y0,theta);n=normals(p);p[:,:,1]=y
uv=vec(steps*.97+.36,(y0*.0094)+.042)
for a,b,mat in [(0,5,tread),(5,17,leather),(17,len(v)-1,tread)]:
 pts=p[a:b+1];tri=grid(*pts.shape[:2])
 # Keep sections completely enclosed by the ferrules, trimming outside faces.
 ygrid=y0[a:b+1].reshape(-1)[tri]
 tri=tri[(ygrid.min(axis=1)>5.6)&(ygrid.max(axis=1)<90.45)]
 used,loc=np.unique(tri,return_inverse=True)
 g.add(wrap,mat,pts.reshape(-1,3)[used],n[a:b+1].reshape(-1,3)[used],uv[a:b+1].reshape(-1,2)[used],loc)
# Small sunk waxed thread stitches along the raised edge.
for j in range(307):
 f=j/36.-.15
 ax=(f-.038)*2*pi;yy=(f+.21)*pitch+6.02+.07*np.sin(ax*4+(f+.21)*1.2)+.05*np.sin(ax*9-(f+.21)*.8)
 if not 8.38<yy<87.56:continue
 xu=np.linspace(-1,1,7)[None,:];va=np.linspace(-pi,pi,7)[:,None]
 u=ax+.056*xu
 h=yy+.10*xu+.094*np.sin(va)
 rad=18.245+.073*np.sin(u*5+(f+.21)*4.3)+.04*np.cos(u*11+(f+.21)*1.7)+.09*np.cos(va)-.28*xu**4
 pos=pol(rad,h,u)
 g.add(wrap,twine,pos,normals(pos,False,True),vec(xu*.2+.5,va/7+.5),grid(*pos.shape[:2]))
# Lantern cage. Three open windows and three narrow bronze support ribs.
cage='Lantern | Crystal sockets'
for j in (0,1):
 def socket_ring(mat,path,N=104):
  if j:path=[(r,45-y) for r,y in path[::-1]]
  lathe(cage,mat,path,N=N,b=.07,uv0=.27+.21*j)
 socket_ring(steel,[(16.94,0),(17.9,.95),(17.9,1.61),(17.12,2.40),(17.12,4.98),(17.78,5.77),(17.78,6.35),(16.86,7.22),(14.33,7.22),(14,6.98),(14,.3),(14.31,0)])
 socket_ring(bronze,[(16.27,1.86),(18.42,1.86),(18.8,2.24),(18.8,4.77),(18.43,5.13),(16.27,5.13)])
 socket_ring(brass,[(18.5,2.76),(18.93,2.98),(18.93,3.93),(18.73,4.12),(18.5,4.12)])
 socket_ring(brass,[(14.11,7.2),(15.3,7.2),(15.56,7.51),(15.56,8.2),(15.2,8.4),(14.11,8.4)])
 socket_ring(trace,[(14.12,8.4),(14.7,8.4),(14.7,8.62),(14.12,8.62)],96)
 for i in range(6):fastener(cage,i*pi/3+.09,41.55 if j else 3.45,18.80,1.01)
for i in range(3):
 ang=pi+i*pi*2/3
 xf=rz(ang)
 plate(cage,bronze,0,22.5,15.71,5.42,35.9,3.28,1.49,.52,xf=xf)
 plate(cage,steel,0,22.5,17.92,3.72,31.8,.72,1.15,.17,xf=xf)
 plate(cage,brass,0,22.5,18.42,.88,15.71,.51,.4,.125,xf=xf)
 for hy in [9.92,35.08]:
  fastener(cage,ang,hy,18.66,1.46)
 # Parallel shield rods give the window depth without obscuring its centre.
 for side in (-1,1):
  plate(cage,bright,4.07*side,22.5,14.92,1.45,31.8,1.54,.57,.29,xf=xf)
  for yy in (10.5,34.5):plate(cage,brass,4.07*side,yy,15.48,1.96,3.65,2.26,.7,.25,xf=xf)
# Natural double terminated stone, hand-offset facet rings and differing planes.
rng=np.random.default_rng(713)
rings=[]
for radius,y,t,dy in [(1.28,10.36,.13,.15),(5.27,13.77,-.08,.60),(7.17,18.1,.15,1.34),(6.86,25.79,.22,1.70),(5.39,30.22,.04,.5),(1.2,34.72,.14,.15)]:
 a=np.arange(8)*pi/4+t+rng.uniform(-.1,.1,8)
 rings.append(pol(radius+rng.uniform(-.31,.31,8),y+rng.uniform(-dy,dy,8),a))
for k in range(len(rings)-1):
 for m in range(8):
  pts=np.array([rings[k][m],rings[k][(m+1)%8],rings[k+1][m],rings[k+1][(m+1)%8]])
  for ix in [[0,1,2],[1,3,2]]:
   tri=pts[ix];normal=unit(np.cross(tri[1]-tri[0],tri[2]-tri[0]))
   g.add('Lantern | Rubat',int(rng.choice([gem,gem,gem,gem2,gem2,trace])),tri,np.tile(normal,(3,1)),np.array([[.12,.12],[.7,.2],[.37,.82]]),np.array([0,1,2]))
# Switch barrel. Double collars, contact plate and red domed enamel.
key='Bridge | Housing'
lathe(key,steel,[(16.95,0),(17.8,.81),(17.8,2.03),(17.35,2.54),(17.35,3.97),(17.97,4.6),(17.97,5.54),(17.42,6.12),(17.42,29.9),(18.03,30.57),(18.03,31.2),(17.34,32.04),(17.34,33.38),(17.82,33.92),(17.82,35.21),(16.97,36),(14.17,36),(14,36-.22),(14,.22),(14.17,0)],N=144)
for h in (2.85,32.35):
 bandlet(key,brass,h,h+.84,17.72,17.30,.11,N=116)
for i in range(1,10):
 a=i*pi/5
 plate(key,dark,0,18,17.07,2.4,18.95,.47,.85,.09,xf=rz(a))
 plate(key,bronze if i in (1,9) else steel,0,18,17.25,1.32,16.55,.52,.61,.128,xf=rz(a))
for a in (pi/2,-pi/2,pi):
 for yy in [8.63,27.35]:fastener(key,a,yy,17.3,1.21)
plate(key,dark,0,18,15.20,15.6,29.8,3.56,3.17,.64)
plate(key,brass,0,18,18.50,14.28,28.93,1.54,2.93,.35)
plate(key,steel,0,18,19.99,11.86,26.42,.72,2.01,.19)
for q in (-1,1):
 for h0 in (6.88,29.16):
  tr=pinframe(0,h0,20.66)
  def shift(pt,c):
   return tr(pt,c)+np.array([q*4.14*c,0,0])
  lathe(key,bright,[(.11,-.19),(.76,-.19),(.94,.1),(.67,.32),(.11,.32)],N=18,sub=2,b=.038,orient=shift)
  plate(key,dark,q*4.14,h0,20.94,1.17,.23,.12,.109,.025,angle=.74*q)
for j in range(3):
 plate(key,brass,0,23.26+j*1.71,20.53,7.23-1.4*j,.94,1.16,.40,.22)
for i in (-1,1):
 plate(key,bronze,i*6.18,14.29,19.44,1.84,12.05,2.48,.84,.38)
tr=pinframe(0,14.29,20.62)
lathe(key,brass,[(5.29,-.41),(5.47,.02),(5.47,.86),(5.04,1.66),(4.38,1.66),(4.05,1.27),(4.05,.26),(3.85,-.41)],N=92,b=.074,orient=tr,scale=.029)
lathe(key,dark,[(4.04,.23),(4.12,.59),(4.12,1.15),(3.86,1.37),(3.6,1.37),(.10,.71),(.10,.22)],orient=tr,N=76)
lathe('Bridge | Red Stud',enamel,[(3.16,.32),(3.61,.78),(3.61,1.67),(3.33,1.97),(2.62,2.23),(1.5,2.42),(.018,2.48),(.018,.32)],orient=tr,N=88,b=.17)
# Two complementary spun halves with a hairline separation.
neck='Split | Joined collars'
lathe(neck,steel,[(16.94,0),(18.31,.95),(18.31,2.82),(17.5,3.51),(14.88,4.31),(14.31,4.91),(14.31,25.2),(15.05,25.76),(17.5,26.5),(18.31,27.41),(18.31,29.06),(16.96,30),(14.17,30),(14,30-.22),(14,.22),(14.17,0)],N=128)
for upper in [0,1]:
 def halves(mat,path):
  if upper:path=[(r,30-y) for r,y in path[::-1]]
  lathe(neck,mat,path,N=132,b=.083,uv0=.32+upper*.38,offset=.46*upper)
 halves(brass,[(14.4,5.62),(15.09,6.10),(15.67,6.78),(15.67,7.75),(15.21,8.22),(15.21,8.57),(15.79,9.13),(15.79,12.43),(15.5,12.66),(15.5,13.05),(15.79,13.35),(15.79,14.7),(15.50,14.86),(14.13,14.86),(14.13,5.62)])
 halves(dark,[(14.24,4.84),(15.18,4.21),(15.18,5.57),(14.24,5.74)])
 halves(bronze,[(14.9,8.0),(15.39,8.0),(15.39,8.75),(14.9,8.75)])
 halves(brass,[(18.24,1.35),(18.52,1.63),(18.52,2.11),(18.24,2.32)])
for i in range(6):
 a=i*pi/3
 plate(neck,steel,0,15.,15.47,2.,3.69,.63,.81,.13,xf=rz(a))
 fastener(neck,a,15.,16.01,.75)
lathe('Blade | Blue',bladeMat,[(.05,0),(6.78,0),(6.78,867.72),(6.29,870.28),(4.79,872.51),(2.56,873.99),(.03,874.5),(.03,0)],N=64,b=.08)
