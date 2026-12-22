# Closed machined subassemblies. Units in mm, positive Y points to the tip.
mount='01 | Coupling'
lathe(mount,steel,[(17,0),(17,1.16),(16.60,1.55),(16.60,1.9),(17,2.23),(17,3.75),(17.8,4.48),(17.8,4.96),(16.86,5.2),(16.86,6.69),(18.24,6.69),(18.91,7.36),(18.91,8.06),(18.60,8.32),(18.60,8.65),(18.94,8.86),(18.94,9.9),(18.55,10.31),(17.75,10.31),(17.75,19.56),(18.8,19.56),(19.18,19.93),(19.18,20.8),(16.7,20.8),(16.7,22.1),(14.4,22.1),(14.4,14.0),(10.9,14.0),(10.9,.71),(11.58,0)],b=.065,N=144)
lathe(mount,brass,[(17.3,5.05),(17.98,5.32),(17.98,6.15),(17.58,6.46),(16.9,6.46),(16.9,5.05)],N=144)
lathe(mount,dark,[(16.61,1.52),(16.63,1.55),(16.63,1.9),(16.6,1.92),(16.3,1.92),(16.3,1.52)],N=112,sub=2)
# The hand-cut brass record, with denser sampling only in the engraved area.
def band():
 t=np.r_[np.linspace(-pi,-.36,57)[:-1],np.linspace(-.36,.36,195),np.linspace(.36,pi,57)[1:]][None,:]
 coords=fillet([(18.44,10.52),(19.13,10.52),(19.62,11.01),(19.62,18.45),(19.13,18.94),(18.44,18.94),(18.44,19.3),(17.78,19.3),(17.78,10.35),(18.44,10.35)],.092)
 coords=np.concatenate((coords[:9],np.array([[19.62,y,1.,0.] for y in np.linspace(11.22,18.23,67)]),coords[9:]))
 r,y,nr,ny=(coords[:,j,None] for j in range(4))
 a,b=tallies(19.6*t,y)
 depth=(sat(1-a)**1.08*.365+sat(1-b)**1.13*.152+.041*(ball(y-11.78,.069)+ball(y-17.70,.069)))*(nr>.85)
 pos=pol(r-depth,y,t)
 # Compute radial relief derivatives in the unwrapped metal surface.
 n=pol(nr,ny,t)
 dzx=-np.gradient(depth,19.60*t[0],axis=1)
 dzy=-np.gradient(depth,axis=0)/np.maximum(.035,np.gradient(y,axis=0))
 n=unit(n+vec(-dzx*np.cos(t),-dzy,dzx*np.sin(t)))
 uv=vec(t/(2*pi)+.5,.5+(y-14.75)/13)
 g.add('02 | Tally band',oath,pos,n,uv,grid(*pos.shape[:2]))
band()
# The heat exchanger and internal optical barrel.
barrel='03 | Cooling jacket'
lathe(barrel,dark,[(14.0,14.1),(14.25,14.6),(14.25,26.2),(15.79,26.2),(15.79,31.7),(15.4,32.1),(14.8,32.1),(14.8,34.4),(14.41,34.78),(12.47,34.78),(12.47,26.7),(10.9,26.7),(10.9,14.1)],N=128)
lathe(barrel,steel,[(16.05,20.9),(16.49,21.27),(16.49,24.9),(16.05,25.39),(14.32,25.39),(14.32,20.9)],N=112)
for k in range(5):
 h=26.95+k*1.58
 lathe(barrel,brass if k%2==0 else steel,[(15.25,h),(16.38,h),(16.65,h+.21),(16.65,h+.73),(16.4,h+.96),(15.25,h+.96)],N=108,sub=2,uv0=.13+.08*k)
lathe(barrel,brass,[(15.01,34.28),(15.73,34.52),(15.73,35.39),(15.33,35.81),(12.15,35.81),(12.15,34.88),(14.93,34.88)],N=144)
optic='04 | Emitter throat'
lathe(optic,steel,[(11.2,27.4),(12.26,27.4),(12.26,35.8),(14.3,35.85),(14.95,36.27),(14.95,36.91),(14.54,37.29),(12.52,37.29),(12.52,36.42),(11.94,36.42),(11.94,37.54),(11.60,37.96),(10.2,37.96),(10.2,36.6),(9.45,36.6),(9.45,29.01),(11.2,29.01)],N=144)
lathe(optic,brass,[(9.7,37.13),(10.08,37.43),(10.08,38.38),(9.66,38.82),(8.92,38.82),(8.48,38.36),(8.48,37.15)],N=128)
lathe(optic,dark,[(8.89,29.2),(9.4,29.7),(9.4,37.1),(8.4,37.4),(8.4,38.26),(8.12,38.49),(7.42,38.49),(7.06,38.08),(7.06,37.33),(7.52,37.33),(7.52,34.67),(6.68,34.67),(6.68,29.2)],N=128)
lathe(optic,brass,[(7.21,35.5),(7.49,35.5),(7.49,36.12),(7.22,36.12)],N=96,sub=2)
lathe(optic,dark,[(6.77,17.2),(10.72,17.2),(10.72,24.6),(8.8,24.6),(8.8,29.13),(6.33,29.13),(6.33,21.2),(6.77,21.2)],N=96)
# Brass interrupted turbine ring with recessed passages around the aperture.
def turbine():
 # Oblique cooling ports with a sunken brass backing, separated by raised blued-steel ribs.
 lathe(optic,brass,[(12.49,37.22),(14.47,37.22),(14.47,37.40),(14.27,37.54),(12.8,37.54),(12.49,37.43)],N=144,b=.038)
 for i in range(24):
  d=(i+.5)*pi/12
  ang=np.array([-.104,-.099,-.089,-.076,-.052,0,.052,.076,.089,.099,.104])
  r=np.array([12.72,12.78,12.90,13.14,13.89,14.10,14.19,14.26])
  x,t=np.meshgrid(r,ang);t+=d+(x-13.4)*.046
  pos=pol(x,37.40+.53*ease((x-12.72)/.21)*ease((14.26-x)/.21)*ease((.104-abs(ang[:,None]))/.031),t)
  uv=vec((x-12.65)*.023+i*.039,ang[:,None]*.212+.5)
  g.add(optic,steel,pos,normals(pos),uv,grid(*pos.shape[:2]))

turbine()
head='05 | Crown vanes'
pins='06 | Recessed retainers'
accent='07 | Brass tracery'
def pinframe(ang,cy,cz):
 def xf(pt,shift):
  x=pt[...,0];y=pt[...,1]+cz*shift;z=pt[...,2]
  return vec(x*np.cos(ang)+y*np.sin(ang),cy*shift-z,y*np.cos(ang)-x*np.sin(ang))
 return xf
def socket(r,y,t):
 f=sat((1.18-r)/.4)
 rr=r*(1+f*.135*np.cos(6*t))
 return pol(rr,y,t)
for i in range(8):
 mid=i*pi*.25
 a=mid+.22/20.18
 tr=pinframe(a,23.88,19.54)
 lathe(pins,dark,[(2.04,-.54),(2.13,-.36),(2.13,.10),(1.93,.25),(1.68,.25),(1.58,-.28),(1.54,-.54)],N=40,b=.056,sub=2,orient=tr,scale=.068,uv0=.35+.047*i)
 lathe(pins,bright,[(1.42,-.43),(1.65,-.13),(1.65,.18),(1.44,.39),(.91,.39),(.75,.22),(.75,-.43)],N=48,b=.043,sub=2,orient=tr,scale=.058,uv0=.11+.071*i,deform=socket,offset=i*.137)
 lathe(pins,dark,[(.91,-.53),(.91,-.29),(.025,-.29),(.025,-.53)],N=24,b=.038,sub=2,orient=tr,scale=.1)
 # The guard outer surface follows the cylinder. Each lip is scalloped in elevation and chamfered twice.
 xs=np.unique(np.r_[np.linspace(-6.30,6.30,57),[-6.88,-6.83,-6.69,-6.53,6.53,6.69,6.83,6.88],np.linspace(-4.52,-3.52,10)])
 x=xs[None,:];z=abs(x);theta=mid+x/20.18
 high=42.-5.2*ease((z-1.25)/5.73)
 low=20.3+.43*ease((z-6.)/.88)
 # curved surfaces on both sides plus root and tip chamfers
 rolls=1.0-np.sqrt(np.maximum(0.,1.-sat((z-6.40)/.48)**2))
 s=.48*rolls;rows=[]
 def point(radius,Y,v=None):rows.append((radius+0*x,Y+0*x,Y+0*x if v is None else v))
 point(17.72+s,low+.06)
 point(19.36-s,low)
 point(19.49-s,low+.04)
 point(20.06-s,low+.61)
 point(20.16-s,low+.78)
 for Y in np.unique(np.r_[np.linspace(21.44,26.32,20),np.linspace(26.44,31.62,9)]):
  h=np.sqrt((x-.22)**2+(Y-23.88)**2)
  well=.99*(1-ease((h-1.9)/.48))
  pinstripe=.17*sat(1.28-abs(x+4.02)/.38)*ease((Y-26.05)/.43)
  point(20.18-s-well-pinstripe,Y)
 for f in [.21,.42,.72,1]:
  Y=31.65+(high-1.42-31.65)*f
  point(20.18-s-.17*sat(1.28-abs(x+4.02)/.38)*ease((36.2-Y)/.55),Y)
 for r,d in [(20.18,1.1),(20.13,.9),(19.98,.76),(19.30,.08),(19.1,0),(18.08,0),(17.89,.05),(17.28,.66),(17.16,.77),(17.12,1.12)]:
  point(r+(-s if r>18.5 else s),high-d)
 point(17.12+s,low+.78)
 point(17.17+s,low+.57)
 point(17.55+s,low+.14)
 rows.append(rows[0])
 r,y,v=(np.array(q)[:,0,:] for q in zip(*rows))
 # Small impact chips along the top lips, with the front face kept intact.
 if i in (0,2,5):
  r=r-(.29 if i==0 else .22)*ball((x-[2.85,0,-2.65,0,0,4.85][i]),.38)*ball(high-y-.67,.41)*ease((r-19)/.7)
 pos=pol(r,y,theta)
 n=normals(pos,False,True)
 # Blend the end-face normals along the rolled cross section.
 weight=rolls[:,:,None]
 td=vec(np.cos(theta),0,-np.sin(theta))*np.sign(x)[:,:,None]
 n=unit(n*(1-weight)+td*weight)
 uu=(i+4.5)/8+x/(2*pi*20.18)
 uv=vec(uu,(y-17.5)/27)
 # Separate strip coordinates on the tip, interior and bottom faces to prevent texture stretching.
 ids=[0,1]+[j for j in range(2,len(rows)-1) if j>5 and r[j,len(xs)//2]<19.15]
 end=ids[2]
 for l,h,mat in [(1,end,guard),(end,len(rows)-1,steel),(0,1,dark)]:
  p=pos[l:h+1];texture=uv[l:h+1]
  if mat!=guard:
   vv=np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=-1),axis=0)
   texture=vec(uu,.42+np.concatenate((np.zeros_like(vv[:1]),vv))/94)
  g.add(head,mat,p,n[l:h+1],texture,grid(*p.shape[:2]))
 for side in [0,-1]:
  loop=pos[:-1,side]
  cx=pol(18.52,28.2,theta[0,side])
  p=np.vstack([cx,loop])
  j=np.arange(1,len(p));order=np.stack([j*0,j,np.roll(j,-1)],axis=1)
  n1=td[0,side];a1,b1,c1=p[order[0]]
  if np.dot(np.cross(b1-a1,c1-a1),n1)<0:order=order[:,::-1]
  tex=vec(np.linalg.norm(p[:,[0,2]],axis=-1)/33,p[:,1]/78)
  g.add(head,steel,p,np.tile(n1,(len(p),1)),tex,order)
 # Flush-set brass wire with cut ends.
 ys=np.array([26.42,26.54,26.69,35.43,35.71,35.87])[:,None]
 off=np.array([-.213,-.165,-.105,0,.105,.165,.213])[None,:]
 radius=20.031+.185*np.sqrt(sat(1.-(off/.218)**2))*np.array([.05,.7,1,1,.7,.05])[:,None]
 p=pol(radius,ys,mid+(-4.02+off)/20.18)
 g.add(accent,brass,p,normals(p),vec(.31+.07*i+off/32,ys/72),grid(*p.shape[:2]))
