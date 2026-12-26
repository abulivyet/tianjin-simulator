"""Rebuild fabric.json from the included map extract with Shapely 2.1 and NumPy."""
import json,sys,math,random,numpy as np,gzip
with gzip.open('checks/extract8.json.gz') as file:d=json.load(file)
from shapely import *
from shapely.affinity import rotate
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
from collections import Counter
from math import sin,cos,atan2,hypot,pi
rng=random.Random(20261225)
r=rng.random
def parts(g,t='Polygon'):
 if g.is_empty:return
 if g.geom_type==t:yield g
 elif hasattr(g,'geoms'):
  for h in g.geoms:yield from parts(h,t)
def ring(g):
 return [round(x,2) for pt in list(g.coords)[:-1] for x in pt]
def fmt(g):
 return [ring(g.exterior)]+[ring(b) for b in g.interiors]
def eye(x,z):return (-1682+.8*x+.6*z,-2404-.6*x+.8*z)
east,west,sites=json.load(open('checks/banks8.json'))
river=Polygon(east+west[::-1]).buffer(0)
edge=box(-2370,-2440,1230,1020).intersection(Polygon([eye(x,z) for x,z in [(-5400,452),(5400,452),(5400,6200),(-5400,6200)]]))
skip=[box(-1278,-1489,-1000,-950),box(-1005,-1760,-848,-1595),box(-331,-470,570,553),box(-440,198,-313,530),box(-880,-450,-331,-43),Point(-750,-15).buffer(42)]
# Room for the arc of the station platforms and existing model.
skip.append(Polygon([(90,-485),(115,-531),(491,-366),(465,-320)]))
reserved=unary_union(skip)
bridges=unary_union([rotate(box(x-119,z-21,x+119,z+21),-a,(x,z),use_radians=True) for name,x,z,a in sites])
approaches=unary_union([rotate(box(x-L,z-W,x+L,z+W),-a,(x,z),use_radians=True) for (_,x,z,a),(L,W) in zip(sites,[(140,26),(177,13),(108,22),(100,10),(149,17),(108,19),(116,21),(116,19)])])
bridges=bridges.union(approaches)
available=edge.difference(reserved)
asphalt=available.difference(river.buffer(23))
blocks=available.difference(river.buffer(30)).difference(bridges)
greens=[]
for p,gs in d['landcover']:
 if p.get('class') not in ['grass','wood'] or p.get('subclass')=='recreation_ground':continue
 for g in gs:
  if len(g)>3:greens.append(Polygon(g).buffer(0))
park=unary_union(greens).intersection(blocks)
width={'motorway':24,'trunk':21,'primary':17,'secondary':14,'tertiary':10,'minor':6.8,'service':4.6,'path':2.6,'rail':3.5}
seen=set()
roads=[]
for p,gs in d['transportation']:
 w=width.get(p['class'])
 if not w or p.get('brunnel')=='tunnel':continue
 for g in gs:
  if len(g)<2:continue
  for l in parts(LineString(g).intersection(asphalt),'LineString'):
   if l.length<2:continue
   if w==2.6 and not l.intersects(park):continue
   l=l.simplify(.55)
   key=(w,l.normalize().wkb)
   if key in seen:continue
   seen.add(key)
   roads.append((w,l))
# Place a garden axis through the mapped green space, leaving out paved areas.
axis=LineString([(-624,-24),(-642,95),(-650,159)])
paths=[axis,LineString([(-773,33),(-642,95),(-479,61)]),Point(-642,95).buffer(37).exterior]
for f in paths:
 for l in parts(f.intersection(park),'LineString'):roads.append((3.1,l))
roads.sort(key=lambda a:-a[0])
pave=unary_union([l.buffer(w*.5+(.55 if w<4 else 2.7),quad_segs=2,join_style=2) for w,l in roads])
fields=blocks.difference(pave)
park=park.intersection(fields).buffer(0)
lots=fields.difference(park).difference(Point(-642,95).buffer(39)).buffer(-1.3,quad_segs=2,join_style=2)
lots=lots.simplify(.38)
prepare(lots)
mapped=[];build=[];k=Counter();inland=river.exterior
def push(poly,H=0,native=False):
 p=orient(poly.simplify(.55),sign=-1)
 x,z=p.centroid.coords[0];u,v=p.representative_point().coords[0]
 t=inland.distance(p.centroid)
 a=p.area;w=2*a/p.length
 if w<3 or a<82:return
 h=H
 if h<=5:
  if a<230 or (t<125 and z< -330):h=3.6*rng.randint(2,4)
  elif a<550 or (x< -940 and -1650<z< -390 and x> -1500):h=3.45*rng.randint(3,7)
  elif t<175:h=3.6*rng.randint(4,10)
  else:h=3.35*rng.randint(5,17)+(40 if r()<.16 and a>750 else 0)
 else:k['knownHeight']+=1
 if native:mapped.append(p)
 k['map' if native else 'fill']+=1
 build.append([ring(p.exterior),round(h,1),round(u,2),round(v,2),int(t),int(native)])
candidates=[]
for props,gs in d['building']:
 for g in gs:
  if len(g)<3:continue
  p=Polygon(g).buffer(0)
  if p.area<98 or not lots.intersects(p):continue
  key=p.normalize().wkb
  if key in seen:continue
  seen.add(key)
  for c in parts(p if lots.contains(p) else p.intersection(lots)):
   if c.area>108 and c.area>p.area*.47 and c.area<24000:candidates.append((c,props.get('render_height',5)))
# Some tiles contain duplicate footprints. Prefer the larger uncut shape.
bins={}
for p,h in sorted(candidates,key=lambda a:-a[0].area):
 x,z,u,v=p.bounds
 cells=[(i,j) for i in range(int(x//55),int(u//55)+1) for j in range(int(z//55),int(v//55)+1)]
 if any(p.intersection(q).area>1 for cell in cells for q in bins.get(cell,[])):continue
 for c in cells:bins.setdefault(c,[]).append(p)
 push(p,h,True)
taken=unary_union([p.buffer(4,quad_segs=1,join_style=2) for p in mapped])
for block in parts(lots):
 if block.area<500:continue
 # GEOS' envelope is numerically unstable for almost-zero cutline slivers.
 hull=block.convex_hull.simplify(.16)
 if hull.geom_type!='Polygon':continue
 with np.errstate(invalid='ignore',divide='ignore'):
  rect=hull.minimum_rotated_rectangle
 assert rect.is_valid and rect.area>0 and math.isfinite(rect.area)
 points=list(rect.exterior.coords)
 (_,x,z)=max((hypot(u-x,v-z),u-x,v-z) for (x,z),(u,v) in zip(points,points[1:]))
 a=atan2(z,x)
 # Only intersect the buffered footprint set once per street block.
 fill=rotate(block.difference(taken),-a,(0,0),use_radians=True)
 for f in parts(fill):
  if f.area<450:continue
  x,z,X,Z=f.bounds
  near=river.distance(block.centroid)<210
  step=(30+10*r()) if near else (39+18*r())
  nx=max(1,round((X-x)/step));nz=max(1,round((Z-z)/(step*.79)))
  sx=(X-x)/nx;sz=(Z-z)/nz
  prepare(f)
  for i in range(nx):
   for j in range(nz):
    u=x+i*sx;v=z+j*sz
    if sx<10 or sz<9:continue
    b=box(u+1+r()*2,v+1+r()*3,u+sx-1.4-r()*4,v+sz-2.5-r()*5)
    if not f.intersects(b):continue
    q=b if f.contains(b) else max(parts(b.intersection(f)),key=lambda p:p.area,default=None)
    if q is None or q.area<max(117,b.area*.36):continue
    push(rotate(q,a,(0,0),use_radians=True))
# Trees confined to gardens or the outer pavement margin, clear of street crossings.
trees=[];grid=set()
def tree(p,w):
 x,z=p.coords[0]
 if (int(x//4),int(z//4)) in grid:return
 grid.add((int(x//4),int(z//4)))
 trees.append([round(x,1),round(z,1),round(w,1)])
places=park.difference(Point(-642,95).buffer(31))
for f in parts(places):
 if f.area<100:continue
 x,z,X,Z=f.bounds
 for i in range(int((X-x)*(Z-z)/87)):
  p=Point(rng.uniform(x,X),rng.uniform(z,Z))
  if f.contains(p):tree(p,4+r()*7.8)
border=blocks.difference(unary_union([l.buffer(w*.5+.36,quad_segs=2) for w,l in roads]))
prepare(border)
for w,l in roads:
 if w<6 or l.length<15 or inland.distance(l)>675:continue
 for side in [-1,1]:
  offset=l.offset_curve(side*(w*.5+1.65))
  for j in range(6,int(offset.length)-5,14 if w>=10 else 22):
   p=offset.interpolate(j)
   if border.contains(p):tree(p,5.5+4*r())
parks=[fmt(p.simplify(.55)) for p in parts(park) if p.area>64]
result={'build':build,'parks':parks,'roads':[[w,[round(x,2) for pt in l.coords for x in pt]] for w,l in roads],'trees':trees,'counts':dict(k)}
print(k,len(roads),'roads',round(sum(l.length for w,l in roads)),'m',len(parks),'parks',len(trees),'trees')
json.dump(result,open('fabric.json','w'),separators=(',',':'))
