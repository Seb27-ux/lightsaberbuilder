# Interchangeable parts indexed from the hilt's lower face, +Y in millimetres.
glass=plain('Survey glass',[.087,.21,.23],.3,.095)
g.materials[glass].update(alphaMode='BLEND',doubleSided=True)
g.materials[glass]['pbrMetallicRoughness']['baseColorFactor'][-1]=.205
cord=dyed('Woven braid',leather,[.39,.48,.65],0,.98)
rubber=dyed('Grip rubber',leather,[.16,.20,.26],0,.83)
alloy=dyed('Satin alloy',bright,[.99,.94,.89],1.,1.)
copper=dyed('Wound copper',brass,[1.,.49,.4])
def band(m,y0,y1,r,r0=None,c=.16,N=88):
 bandlet(label,m,y0,y1,r,r0 if r0 else r-1.6,min(c,(y1-y0)*.33),N=N,u=.045+((y0*.081)%.68),be=min(.066,.2*(y1-y0)))
def post(m,y,r,w,h,th,ang=0,x=0,roll=0,corner=.5,bevel=.12):
 plate(label,m,x,y,r,w,h,th,min(corner,min(w,h)*.48),min(bevel,th*.39,min(w,h)*.18),angle=roll,xf=rz(ang))
def pin(ang,y,r,diam=1.3):fastener(label,ang,y,r,diam)
def spin(m,path,**kw):lathe(label,m,path,**kw)
def ring(n,phase=0):return np.arange(n)*2*pi/n+phase
def copyfrom(name,cut,keep):
 for m,arrays in g.pieces[name].items():
  for part in arrays:
   if keep(m,*part):g.add(cut,m,*part)
# A compact flat engine-turned heel with an inset grille and two scored lines.
label='ferry | Disc'
spin(alloy,[(13.6,0),(16.1,0),(18.45,2.35),(18.45,4.36),(18,4.8),(18,5.77),(18.45,6.18),(18.45,7.46),(18.,7.93),(18.,8.82),(18.45,9.24),(18.45,11.77),(17.44,12.82),(16.56,12.82),(16.56,16.45),(17,16.93),(17,18),(.03,18),(.03,2.1),(13.6,2.1)])
for z in [4.84,7.97]:band(dark,z,z+.81,18.07)
band(brass,13,16.15,17.88,16.45,.34)
band(bronze,1,2.15,13.52,11.13)
band(dark,1.44,2.44,11.22,.04)
def under(p,c):return vec(p[...,0],-p[...,2],p[...,1])
for x in range(-8,9,2):
 plate(label,steel,x,0,-1.65,1.18,(109-x*x)**.5*2,.89,.56,.18,xf=under)
for a in ring(6,.34):pin(a,10.61,18.23,.97)
# A stout scalloped foot with heavy fluting and recessed captive bolts.
label='mooring | Keel'
spin(steel,[(9,0),(17.86,0),(20.88,2.99),(20.88,6.5),(18.1,9.6),(17.74,15.61),(16.38,17.35),(16.38,21.41),(17.44,22.52),(17.44,25.46),(16.97,26),(.02,26),(.02,4.0),(9,4.0)])
band(bronze,.38,4.26,8.98,5.26,.48)
band(dark,2.4,4.05,5.24,.05)
band(brass,3.41,4.46,21.08,20.74)
band(bronze,15.15,21.01,19.4,16.11,.72)
band(brass,16.9,17.83,19.6,19.21)
band(dark,21.08,22.37,17.72,16.2)
for a in ring(12):
 post(steel,9.56,17.34,6.52,10.78,3.82,a,corner=1.62,bevel=.6)
 post(dark,10.3,21.04,3.64,6.49,.23,a,corner=1.78)
 pin(a,11.86,21.18,1.54)
for a in ring(6,.24):pin(a,19.29,19.33,.93)
# Flight Braid. Broad interlaced leather bands with relief over and under each crossing.
label='flight | Braid'
spin(dark,[(17,0),(17.33,.4),(17.33,4),(15.74,5.76),(15.74,85.23),(17.33,87),(17.33,90.65),(17,91),(14.17,91),(14,91-.22),(14,.22),(14.17,0)])
band(cord,4.9,86.1,16.48,15.5,.31)
for off in [0,83.47]:
 band(alloy,off+.31,off+6.73,18.6,15.51,.55)
 band(steel,off+1.22,off+5.14,18.79,18.44,.26)
 band(brass,off+5.51,off+6.54,18.72,18.21)
 for a in ring(6):
  post(bronze,off+3.14,18.65,7.42,2.58,.54,a,corner=1.)
  pin(a,off+3.14,19.02,.98)
for sign in (1,-1):
 for i in range(6):
  y0=np.linspace(5.67,85.71,178)[None,:]
  v=np.linspace(-1,1,16)[:,None]
  t=i*pi/3+sign*(y0-6)*.079+.396*v
  rv=17.77+sign*.68*np.cos((y0-6)*.474+i*pi)-.47*v**8-.14*v**2
  p=pol(rv,y0,t)
  # parameter axes go along the hilt then across
  uv=vec(y0/95.,.12*i+v*.052+.079)
  for m,s,e in [(tread,0,2),(leather if sign==1 else cord,2,13),(tread,13,15)]:
   part=p[s:e+1]
   g.add(label,m,part,-normals(p)[s:e+1],uv[s:e+1],grid(*part.shape[:2])[:,::-1])
for a in (0,pi):pin(a,44.42,18.28,1.53)
# Signal: long cushioned rails sunk into a light alloy tube.
label='signal | Receiver'
spin(alloy,[(17,0),(17.58,.6),(17.58,7.88),(16.82,8.56),(16.82,91.44),(17.58,92.12),(17.58,99.4),(17,100),(14.17,100),(14,100-.22),(14,.22),(14.17,0)],N=128)
for y0 in [0,91.63]:
 band(steel,y0+.61,y0+7.64,18.42,16.83,.72)
 for y1 in [1.91,4.87]:band(brass,y0+y1,y0+y1+.75,18.56,18.11)
for a in ring(6):
 post(steel,50,15.52,12.71,84,2.02,a,corner=3.19,bevel=.56)
 post(rubber,50,17.31,10.32,81.33,2.16,a,corner=3.03,bevel=.7)
 for ax in [-1,1]:post(steel,50,19.27,1.01,71.12,.37,a,x=ax*3.41)
 for h in [14.22,85.78]:pin(a,h,19.33,1.38)
 post(dark,50,16.66,2.21,73.0,.4,a+pi/6,corner=.93)
 post(bronze,50,17.0,.71,65.74,.28,a+pi/6)
# Chamber alternatives use the original two lamp sockets and suspended crystal, with new housings.
for chamber in ['survey','shutter']:
 label=chamber+' | Lens mount'
 copyfrom('Lantern | Rubat',chamber+' | Rubat',lambda *args:True)
 copyfrom('Lantern | Crystal sockets',label,lambda m,p,*args: np.ptp(p[:,1])<11.79 and (p[:,1].max()<11.99 or p[:,1].min()>33.) and m not in (bright,dark))
 if chamber=='survey':
  band(glass,6.32,38.68,16.67,16.15,.18)
  for y in [6.89,35.43]:
   band(alloy,y,y+2.68,18.08,15.49,.41)
   band(steel,y+.75,y+1.41,18.2,17.84)
  for a in ring(2,1.29):
   post(steel,22.5,15.46,3.36,31.53,2.58,a,corner=1.53,bevel=.34)
   post(brass,22.5,17.44,1.38,24.36,.48,a,corner=.64)
  for a in ring(18):
   for h in [10.33,34.67]:post(alloy,h,16.52,.45,1.8 if a<1. else 1.21,.28,a)
 else:
  # Two curved shell segments parted by a pair of long sight slots.
  def sector(ang,half,m,r0,r1,bot,top):
   c=fillet([(r0,bot),(r1,bot),(r1,top),(r0,top)],.33,4)
   t=np.linspace(ang-half,ang+half,66)[None,:]
   p=pol(c[:,0,None],c[:,1,None],t)
   n=pol(c[:,2,None],c[:,3,None],t)
   uv=vec(t/(2*pi)+.5,c[:,1,None]/86.)
   g.add(label,m,p,n,uv,grid(*p.shape[:2]))
   for ix,sg in [(0,-1),(-1,1)]:
    pts=p[:-1,ix];z=t[0,ix]
    norm=np.array([np.cos(z)*sg,0,-np.sin(z)*sg])
    j=np.arange(1,len(pts)-1)
    f=np.stack([j*0,j,j+1],axis=1)
    g.add(label,m,pts,np.tile(norm,(len(pts),1)),c[:-1,:2]*.034,f if sg==1 else f[:,::-1])
  for a in [pi/2,3*pi/2]:
   sector(a,1.362,steel,14.63,18.12,6.2,38.77)
   for k in [-1,1]:
    post(copper,22.5,17.87,.99,23,.61,a+1.302*k)
    for y in [12,33]:pin(a+.82*k,y,18,1.22)
   for j in [-1,0,1]:post(dark,22.5,17.97,2.17,18.1-abs(j)*4,.49,a+.21*j,corner=1.)
  for y in [5.81,34.82]:
   band(steel,y,y+4.29,18.71,14.44,.67)
   band(brass,y+1.17,y+2.18,18.89,18.6)
# Flush Stud. Gently cambered barrel with a sunken two-colour touch stud.
label='flush | Touch'
spin(alloy,[(16.98,0),(17.84,1),(17.84,2.81),(16.9,3.5),(16.9,5.56),(17.83,6.33),(17.83,25.48),(16.93,26.31),(16.93,28.37),(17.77,29.14),(17.77,31.14),(16.98,32),(14.17,32),(14,32-.22),(14,.22),(14.17,0)],N=120)
for y in [3.69,26.51]:
 band(steel,y,y+1.67,17.5,16.77)
 band(brass,y+.22,y+.91,17.65)
for a in [pi*.43,-pi*.43,pi]:
 post(steel,16,17.56,5.12,14.98,.84,a,corner=2.4)
 for h in [11.11,20.89]:pin(a,h,18.27,1.32)
 post(trace,16,18.29,2.29,4.1,.39,a,corner=1.08)
for m,bottom,top,r0,r1 in [(steel,-2.71,.72,1,7.16),(brass,.4,1.22,5.11,6.44),(dark,.64,1.11,.12,5.36),(enamel,1.,1.39,.015,4.67)]:
 spin(m,[(r0,bottom),(r1-.26,bottom),(r1,bottom+.2),(r1,top-.13),(r1-.16,top),(r0,top)],orient=pinframe(0,16,17.76),N=72,scale=.026)
# Tide Lever. Two pivot pins and a raised ribbed rocker.
label='tide | Pivot'
band(steel,0,39,17.74,14,.78)
for h in [.89,33.29]:
 band(bronze,h,h+4.76,18.46,17.31,.47)
 band(brass,h+1.67,h+2.46,18.66)
for a in ring(6,pi/6):
 post(dark,19.5,17.41,6.41,24.14,.91,a,corner=2.93)
 for j in [-1,1]:pin(a,19.5+j*8.95,18.21,1.18)
 post(copper,19.5,18.18,3.01,11,.63,a,corner=1.5)
post(alloy,19.5,16.13,14.25,28.19,3.4,corner=3.,bevel=.47)
post(dark,19.5,19.45,11.22,25.83,1.32,corner=2.3,bevel=.44)
for side in [-1,1]:
 post(brass,19.5,19.38,2.15,24.41,2.14,x=side*5.67,corner=1.04)
 for h in [10.31,28.69]:post(bright,h,21.29,1.39,1.42,.47,x=side*5.67,corner=.69)
post(bronze,19.5,20.64,8.79,21.55,2.09,corner=1.31,bevel=.39)
post(enamel,14.72,22.39,8.08,10.47,1.87,corner=1.32,bevel=.37)
for i in range(4):post(brass,22.65+i*1.72,22.57,6.8,.96,.78,corner=.44)
for h in [13.38,15.53]:post(trace,h,24.19,5.86,.79,.26)
# Reed. Copper windings and a slender waist flaring at the ferrules.
label='reed | Winding'
# A thin copper coil around a 28 mm clear bore.
spin(alloy,[(17,0),(17.6,.59),(17.6,2.51),(16.9,3.19),(15.3,4.61),(15.08,6.57),(14.64,10.61),(14.64,23.1),(15.06,25.88),(15.52,28.62),(16.19,29.16),(17.79,30.56),(17.79,32.18),(17,33),(14.24,33),(14,32.73),(14,.27),(14.24,0)])
band(copper,9.71,24.83,15.12,14.53,.23)
for j in range(9):
 h=10.65+j*1.51
 band(copper if j%3 else brass,h,h+1.06,15.92,14.91,.26)
for h,r in [(1.03,17.76),(3.56,16.34),(7.16,15.89),(27.09,16.26),(30.73,18.1)]:
 band(steel,h,h+1.04,r,14.59)
# Thick vented expansion collar.
label='blast | Intake'
band(steel,0,25,17.67,14,.68)
for h in [.26,18.98]:
 band(alloy,h,h+5.73,20.34,17.33,1.12)
 band(steel,h+1.76,h+3.83,20.48)
 band(brass,h+2.32,h+2.96,20.67)
band(dark,5.92,19.12,18.96)
for a in ring(8):
 post(steel,12.5,17.63,13.,13.61,2.65,a,corner=2.,bevel=.57)
 for h in [9.44,12.5,15.56]:
  post(dark,h,20.21,9.08,1.93,.28,a,roll=.18,corner=.88)
  post(copper,h,20.4,7.9,.79,.21,a,roll=.18)
# Aperture cassettes, shared internal optical barrel of both heads.
def mouth(H):
 spin(dark,[(7.33,0),(12.62,0),(12.62,H-4.48),(8.57,H-4.48),(8.57,H-3.87),(7.49,H-3.87),(7.15,H-4.31),(7.15,H-9.4),(6.78,H-9.4),(6.78,1.53),(7.33,1.19)],N=112)
 band(brass,H-5.28,H-3.29,10.39,8.51,.33)
 band(steel,H-5.33,H-3.7,13.63,10.41,.29)
 band(trace,H-6.89,H-5.79,7.39,7.07)
 for a in ring(18):
  x=11.89*np.sin(a);z=11.89*np.cos(a)
  plate(label,brass,x,z,-H+3.86,1.22,2.64,.46,.42,.1,angle=-a+.3,xf=under)
# Pilot Lip: broad flaring hood with a slanted, copper-edged cut.
label='pilot | Cowl'
mouth(35)
spin(alloy,[(17,0),(18,1),(18,3.3),(16.86,4.44),(16.86,7.6),(17.52,8.26),(17.52,14.12),(16.89,15.36),(16.89,19.41),(14,22),(14,27.51),(13.42,28),(11.88,28),(11.88,0)],N=132)
for h in [4.93,6.43]:band(steel,h,h+.91,17.59)
band(copper,9.63,11.8,17.91)
for a in ring(6):
 pin(a,13.32,17.46,1.09)
def swept(r,y,t):return pol(r,y-(1+np.cos(t))*3.41*ease((y-16)/18),t)
spin(steel,[(16.41,15.47),(17.83,15.47),(18.62,16.34),(18.62,21.75),(19.12,24.09),(21.38,31.74),(21.38,33.58),(20.82,34.17),(19.38,34.17),(18.16,32.4),(15.63,23.82),(14.2,22.3),(14.2,18.62)],N=152,deform=swept)
spin(copper,[(20.7,31.62),(21.53,31.62),(21.94,32.06),(21.94,34.28),(21.18,35),(19.38,35),(18.88,34.46),(18.88,33.59),(20.7,33.59)],N=152,deform=swept)
band(brass,17.4,18.55,18.79)
for a in ring(9):post(dark,20.83,18.4,5.61,2.16,.68,a,corner=.95)
# Dock Bastion: square outer fins, layers of bright engine cooling gills.
label='bastion | Battlements'
mouth(46)
spin(steel,[(17,0),(19.88,2.74),(19.88,6.11),(18,8),(18,17.2),(19.87,19.05),(19.87,22.1),(17.61,24.2),(15.91,24.2),(15.91,39.26),(14.01,41.12),(11.93,41.12),(11.93,0)],N=126)
for h in [3.7,19.66]:band(bronze,h,h+1.52,20.06)
band(brass,8.11,16.95,18.47)
for i in range(4):band(steel,8.7+2.14*i,9.55+2.14*i,18.84)
for k in range(7):band(alloy if k%2 else bronze,24.16+k*2.21,25.35+k*2.21,16.95,15.22,.34)
band(brass,39.68,41.75,15.2,13.28,.41)
for a in ring(4):
 post(steel,31.64,14.71,16.14,28.72,6.92,a,corner=2.61,bevel=.91)
 post(alloy,32.72,21.19,12.68,25.36,1.19,a,corner=1.73,bevel=.34)
 post(dark,33.21,22.17,8.53,20.18,.42,a,corner=1.41)
 for ax in [-1,1]:post(brass,32.37,22.32,1.25,16.43,.49,a,x=ax*3.17)
 for h in [26.39,39.67]:pin(a,h,22.49,1.77)
 post(steel,33.21,22.47,2.13,5.89,.52,a,corner=.97)
 pin(a+pi/4,12.56,18.65,1.64)
