# The central colour crystal is a single physical object, independent of the cage.
for name in list(g.pieces):
 if name.endswith(' | Rubat'):del g.pieces[name]
for key,n,jitter in [('spirecut',7,1),('starcut',12,.15),('twin',6,.56)]:
 label=key+' | Rubat'
 rng=np.random.default_rng(1342)
 for side in ([-1,1] if key=='twin' else [0]):
  rings=[]
  for i,(r,y,turn) in enumerate([(.05,0,0),(3.35,1.96,.17),(6.38,6.27,.28),(6.66,15.4,.24),(5.27,19.6,.11),(.05,24,.0)]):
   t=np.arange(n)*2*pi/n+turn+rng.normal(0,.04*jitter,n)
   if key=='starcut' and i in (2,3):r*=np.where(np.arange(n)%2==0,1.,.73)
   z=y+(0 if i in (0,5) else rng.uniform(-1.34,1.34,n)*jitter)
   if side==1:z=z*.83+.4
   p=pol(r*(.5 if side else 1)*rng.uniform(.947,1.03,n),z,t)
   if side:p[:,0]+=side*(2.91+(y-12)*.043)
   rings.append(p)
  for k in range(len(rings)-1):
   for j in range(n):
    strip=[rings[k][j],rings[k][(j+1)%n],rings[k+1][j],rings[k+1][(j+1)%n]]
    for f in [(0,1,2),(2,1,3)]:
     tri=np.array([strip[x] for x in f]);norm=unit(np.cross(tri[1]-tri[0],tri[2]-tri[0]))
     g.add(label,int(rng.choice([gem,gem,gem2,gem,trace])),tri,np.tile(norm,(3,1)),np.array([[.01,.01],[.87,.0],[.01,.99]]),np.array([0,1,2]))
# Optical cartridges, crowned facets with ebonite packing and brass retaining rings.
for i,key in enumerate(['adegan','pontite','beam']):
 label=key+' | Focus'
 rim=[gilt,argent,copper][i]
 optic=plain('Optical coating '+key,[[.017,.17,.24],[.12,.052,.3],[.24,.104,.04]][i],.51,.088,[[.008,.09,.114],[.053,.013,.108],[.12,.033,.002]][i])
 band(steel,1.28,11.54,8.78,6.5,.45)
 for y in [1.27,9.84]:
  band(rim,y,y+1.86,10.,7.12,.24)
  band(dark,y+.52,y+1.01,10.06,9.54)
 band(dark,3.21,9.62,9.35,8.14)
 for a in ring([20,12,9][i]):
  post(rim,6.47,9.22,[1.27,2.11,4.46][i],5.16,1.03,a,roll=.14 if i==0 else 0,corner=.45)
 band(argent,11.48,12.26,8.92,6.23)
 band(dark,12.07,12.37,7.62,6.38)
 spin(optic,[(.02,.01),(3.72,.43),(6.84,2.13),(6.84,10.76),(6.49,11.53),(5.15,12.19),(2.85,12.76),(.03,12.99)],N=84,b=.26)
 for a in ring(8):
  plate(label,bright,np.sin(a)*8.11,np.cos(a)*8.11,-12.47,.54,1.25,.29,.23,.061,angle=-a,xf=under)
 for j in range(i+1):band(rim,4.1+j*1.71,4.45+j*1.71,10.34,9.29,.08)
# High-density cassettes with staggered contacts and visible laminated conductors.
for i,key in enumerate(['diatium','ion','discharge']):
 label=key+' | Reservoir'
 rim=[brass,argent,copper][i]
 band(steel,1.66,58.6,8.32,.06,.7)
 band(dark,7.09,53.7,8.97,8.26)
 for y in [1.44,49.71]:
  band(rim,y,y+9.57,10.49,8.17,.68)
  band(steel,y+3.08,y+5.74,10.83,10.31)
  for a in ring(6):pin(a,y+4.49,10.78,.79)
  for j in (1.41,6.73,7.86):band(dark,y+j,y+j+.36,10.57,10.37,.09,60)
 for j in range(22):
  band([copper,bright,bronze][i],11.1+1.74*j,12.53+1.74*j,9.48,8.76,.31,52)
 for a in ring(4+i):
  post(dark,30.55,8.62,8.49-i,40.58,1.64,a,corner=2.)
  post([alloy,bronze,steel][i],30.55,10,6.21-i,36.93,1.01,a,corner=1.83)
  post(steel,30.55,10.87,3.44-i*.41,31.28,.28,a)
  for j in range(4+i):post(trace,19.33+j*3.09,11.03,2.4-i*.29,1.97,.26,a,corner=.47)
  post(rim,40.19,11.08,1.42,6.01,.23,a)
 band(dark,.2,1.58,7.47,.13)
 band(rim,0,.49,4.82,.12)
 band(dark,58.31,59.37,8.02,.09)
 band(gilt,59.23,60.95,5.39,.11)
 band(steel,60.47,61,3.56,.11)
