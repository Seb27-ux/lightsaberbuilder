# Solstice kit. All fittings still use the Fourth Mark's axial datum.
argent=dyed('Solstice silver',bright,[1.,.988,.98],1.,.91)
gilt=dyed('Sun gold',brass,[1.,1.,.69],1.,.76)
vinyl=dyed('Midnight inlay',leather,[.13,.16,.18],.08,.7)
label='spire | Meridian cut'
# Short recessed collimator, then the rolled lip, with a real oblique bore.
mouth(26)
spin(argent,[(16.9,0),(19.35,2.5),(19.35,6.4),(17.31,7.02),(17.31,11.54),(19.34,12.3),(19.34,19.31),(17.43,20.8),(12.32,20.8),(12.32,0)],N=156,b=.2)
band(dark,6.32,12.25,18.31,16.93,.45)
band(gilt,1.88,2.45,19.4,18.06)
band(steel,14.83,15.46,19.41)
def incline(r,y,t):
 u=ease((y-16)/31)
 return pol(r,y-u*(10.64+10.64*np.cos(t-.63)+1.2*np.sin(2*t)),t)
spin(argent,[(17.1,16.7),(19.32,16.7),(19.39,46.77),(19.21,48.21),(18.8,49),(17.66,49),(17.24,48.4),(17.24,21),(13.1,21),(13.1,19)],N=168,b=.18,deform=incline)
spin(gilt,[(16.92,44.24),(17.35,44.24),(17.35,46.02),(17.09,46.02),(16.92,45.63)],N=156,deform=incline)
for a in [0,pi]:
 post(argent,9.22,17.14,9.41,7.75,2.88,a,corner=2.4,bevel=.46)
 pin(a,9.24,20.,2.21)
 for f in [-.31,.31]:pin(a+f,17.45,19.36,1.27)
for a in [pi/2,-pi/2]:
 for m,r,w,h in [(steel,18,4.25,1.85),(gilt,19.9,3.81,1.32),(steel,21.21,2.43,.51)]:
  spin(m,[(.01,0),(w-.3,0),(w,.26),(w,h-.23),(w-.23,h),(.01,h)],orient=pinframe(a,9.21,r),N=44,sub=2)
label='meridian | Ring set'
spin(argent,[(16.94,0),(17.53,.6),(17.53,3.48),(15.24,5.48),(15.24,24.52),(17.54,26.55),(17.54,29.43),(16.98,30),(14.17,30),(14,30-.22),(14,.22),(14.17,0)])
for y in [2.63,20.31]:
 band(gilt,y,y+7.06,17.88,15.04,.55)
 for a in ring(10):post(steel,y+3.38,17.69,.85,4.16,.29,a)
for i in range(4):band(steel if i in (0,3) else argent,10.03+i*2.58,12.1+i*2.58,16.22,15.04,.31)
for a in [0,pi]:
 post(bronze,15,15.81,4.29,18.6,2.03,a,corner=1.14)
 post(gilt,15,17.78,1.74,18,1.02,a)
 for y in (6,24):pin(a,y,18.72,1.44)
label='chime | Contact plate'
spin(argent,[(16.96,0),(17.87,1.04),(17.87,8.07),(17.1,8.85),(17.1,10.37),(17.88,11.1),(17.88,35.76),(16.94,38),(14.17,38),(14,38-.22),(14,.22),(14.17,0)])
band(gilt,1.32,5.01,18.12,17.4,.32)
band(steel,8.11,11,17.72,16.98)
band(gilt,34.02,37.09,18.14,17.1,.24)
for a in ring(4,pi*.25):
 post(steel,10.89,17.62,3.87,17.42,.54,a,corner=1.8)
 post(gilt,10.84,18.01,1.82,14.3,.51,a)
 pin(a,31.7,17.81,1.21)
for m,z,r,depth in [(steel,16.6,7.24,2.72),(argent,19.29,6.87,1.34),(gilt,20.54,5.22,1.48),(dark,21.54,4.19,.62),(enamel,21.93,3.68,.93)]:
 spin(m,[(.03,0),(r-.39,0),(r,.34*depth),(r,.72*depth),(r-.31,depth),(.03,depth)],orient=pinframe(0,18,z),scale=.036,N=76)
post(bronze,29.77,17.59,3.42,11.93,1.46,corner=1.43)
post(gilt,29.66,19,1.45,12.48,.63)
for a in [pi/2,-pi/2,pi]:
 pin(a,18.91,17.61,3.02)
 for u in range(4):post(dark,24+u*1.96,17.72,7.1,.95,.29,a)
label='vesper | Lattice'
copyfrom('Lantern | Crystal sockets',label,lambda m,p,*args: np.ptp(p[:,1])<11.79 and (p[:,1].max()<11.99 or p[:,1].min()>33.) and m not in (bright,dark))
for a in [pi/2,-pi/2]:
 sector(a,1.07,argent,14.03,18.42,5.08,39.93)
 post(steel,22.5,18.02,8.34,28.15,1.18,a,corner=1.03)
 for y in [10.57,34.43]:pin(a,y,19.2,1.27)
 post(gilt,22.5,18.88,2.94,17.61,.66,a)
for a in (0,pi):
 for i in range(12):
  post(gilt,8.03+i*2.62,15.01,16.5,1.32,1.4,a+.56,corner=.52)
 for side in (-1,1):
  post(steel,22.5,17.68,2.54,33.1,1.02,a+.49*side)
  post(gilt,22.5,18.6,.83,32.44,.49,a+.49*side)
for y in [2.13,37.24]:
 band(argent,y,y+5.74,19.,14.18,.72)
 band(gilt,y+1.1,y+1.91,19.13,18.61)
label='arcade | Arches'
band(argent,0,94,16.59,14,.61)
for y in [0,84.58]:
 band(gilt,y,y+9.42,18.71,16.23,.86)
 band(steel,y+2.04,y+2.73,18.86)
 band(argent,y+6.11,y+7.41,18.82)
for a in ring(4,pi/4):
 sector(a,.34,gilt,16.43,18.21,8,86)
 post(bronze,47,18.11,2.23,63,.33,a)
 for y in [13,81]:pin(a,y,18.13,1.08)
for a in ring(4):
 sector(a,.477,vinyl,16.27,18.78,9.03,84.97)
 for y in [22.6,47,71.4]:
  post(steel,y,17.81,15.1,18.95,1.18,a,corner=7.35,bevel=.2)
  post(argent,y,18.84,13.04,16.94,.73,a,corner=6.29,bevel=.24)
  for j in [-1,0,1]:post(steel,y+5.06,19.54,.49,1.89,.12,a,x=j*1.49)
label='nadir | Balance'
spin(argent,[(12.94,.01),(18.91,.01),(20.83,1.88),(20.83,3.95),(18.08,5.21),(18.08,12.89),(20.39,13.49),(20.39,15.33),(17.03,20),(.1,20),(.1,3.1),(12.94,3.1)])
band(gilt,3.58,5.34,20.62,18.01,.41)
band(dark,5.01,13.28,19.64,17.91)
band(gilt,.66,2.81,12.87,8.31)
band(steel,2.19,3.14,8.26,.05)
for a in ring(14):
 post(steel,9.32,19.02,4.51,7.22,1.11,a,corner=.91)
 post(gilt,9.32,20.01,1.06,4.01,.36,a)
for a in ring(6):pin(a,14.57,20.36,1.12)
