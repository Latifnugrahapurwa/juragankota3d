import bpy,math,os
from math import sin,cos,pi,sqrt
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
def reset():
 global V,F,A,S
 V=[];F=[];A=[];S=[]
def face(m,points,smooth=False):
 start=len(V);V.extend(points);F.append(tuple(range(start,len(V))));A.append(m);S.append(smooth)
def box(m,x,y,z,w,h,d,r=0):
 v=[(x+xx*w*.5*cos(r)-yy*h*.5*sin(r),y+xx*w*.5*sin(r)+yy*h*.5*cos(r),z+zz*d*.5) for zz in (-1,1) for xx,yy in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 for ids in [[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[3,0,4,7],[1,2,6,5]]:face(m,[v[i] for i in ids])
def loft(m,rows,n=28,amp=0):
 start=len(V)
 for y,w,d,z in rows:
  for i in range(n):
   a=2*pi*i/n;t=1+amp*sin(a*12+y*3);V.append((w*sin(a)*t,y,z+d*cos(a)*t))
 for j in range(len(rows)-1):
  for i in range(n):
   a=start+j*n+i;b=start+j*n+(i+1)%n
   F.append((a,b,b+n,a+n));A.append(m);S.append(True)
def output(name,rounding=0):
 mesh=bpy.data.meshes.new(name);mesh.from_pydata([(x,-z,y) for x,y,z in V],[],F);mesh.update()
 obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
 names=list(dict.fromkeys(A))
 for a in names:mesh.materials.append(bpy.data.materials.get(a) or bpy.data.materials.new(a))
 uv=mesh.uv_layers.new(name='UVMap')
 for f,m,s in zip(mesh.polygons,A,S):
  f.material_index=names.index(m);f.use_smooth=s
  ax=max(range(3),key=lambda k:abs(f.normal[k]))
  for i in f.loop_indices:
   x,y,z=mesh.vertices[mesh.loops[i].vertex_index].co
   u,v=[(-y,z),(x,z),(x,y)][ax];scale=3 if name=='atelier' else .72
   uv.data[i].uv=(u*scale,v*scale)
 if rounding:
  import bmesh
  bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001);bm.to_mesh(mesh);bm.free()
  mod=obj.modifiers.new('soft edges','BEVEL');mod.width=rounding;mod.segments=2;mod.limit_method='ANGLE';mod.use_clamp_overlap=True;mod.harden_normals=True
 reset()
reset()
def house(kind):
 isshop=kind=='arcade';w=1.26 if isshop else 1.45;d=.94
 top=2.73 if isshop else 1.69
 bottom=.16 if isshop else .55
 box('paving',0,.069,0,w*2.25,.138,2.57)
 for x in [-w,-w/2,0,w/2,w]:box('timber',x,.41,0,.13,.76,1.76)
 box('plaster' if isshop else 'lacquer',0,(top+bottom)/2,0,2*w,top-bottom,d*2)
 for y in [bottom,bottom+.097,top-.17,top-.04,top+.06]:box('timber',0,y,0,2*w+.18,.066,2*d+.16)
 for side in [-1,1]:
  for j in range(5):
   xx=(j-2)*w*.45
   box('timber',xx,(top+bottom)*.5,d*side,.064,top-bottom,.088)
   low=1.59 if isshop else bottom+.22
   box('glass',xx,(top+low-.23)/2,(d+.015)*side,.42,top-low-.23,.036)
   for dx in [-.235,0,.235]:box('timber',xx+dx,(top+low-.23)/2,(d+.05)*side,.027,top-low-.165,.042)
   for y in [low,top-.22,top-.43]:box('trim',xx,y,(d+.068)*side,.48,.027,.033)
   if isshop:
    box('glass',xx,.714,side*.962,.445,1.04,.048)
    box('timber',xx,.404,side*.997,.445,.399,.04)
   for k in range(4):box('brass',xx+(k-1.5)*.094,top-.116,side*1.01,.07,.07,.046,.785)
  for j in range(3):
   z=(j-1)*.58;box('timber',side*(w+.01),top-.72,z,.045,.81,.49)
   for n in range(8):box('trim',side*(w+.04),top-1+n*.078,z,.044,.025,.42)
 for j in range(4):
  box('timber',0,bottom-.06-j*(bottom-.115)/4,1.02+j*.153,.82,.136,.175)
 for s in [-1,1]:
  for j in range(9):
   x=s*(.5+j*.112)
   box('timber',x,bottom+.16,1.153,.038,.31,.042)
  box('brass',s*.94,bottom+.32,1.153,1.01,.04,.052)
  box('timber',s*.94,bottom,1.08,1.05,.11,.33)
 if isshop:
  for j in range(15):
   x=(j-7)*.186
   face('red' if j%2 else 'cream',[(x-.093,1.26,1.53),(x+.093,1.26,1.53),(x+.093,1.57,.96),(x-.093,1.57,.96)])
   box('red' if j%2 else 'cream',x,1.21,1.53,.186,.13,.028)
  for x in [-1.28,1.28]:box('timber',x,.76,1.38,.065,1.25,.068)
 for t in range(2 if kind!='arcade' else 1):
  W=(w+.31)*(.65 if t else 1);D=1.29*(.63 if t else 1)
  y=top+.09+t*.42
  if kind=='gadang':
   def ridge(x,k,s):
    return (W*x*(1+k*.075),y+.315*k+.12*x*x+.65*abs(x)**3*k,s*D*(1-.91*k))
   for s in [-1,1]:
    for i in range(24):
     a=i/12-1;b=(i+1)/12-1
     for k in [0,.25,.5,.75]:
      pts=[ridge(a,k,s),ridge(b,k,s),ridge(b,k+.25,s),ridge(a,k+.25,s)]
      face('slate',pts[::s])
     for k in [0,1]:
      p=ridge(a,k,s);q=ridge(b,k,s)
      face('brass',[p,q,(q[0],q[1]-.051,q[2]),(p[0],p[1]-.051,p[2])])
     face('timber',[ridge(a,1,s),ridge(b,1,s),ridge(b,1,-s),ridge(a,1,-s)])
  else:
   h=.6 if isshop or t else .39
   for s in [-1,1]:
    face('tile',[(-W,y,s*D),(W,y,s*D),(W*.54,y+h,s*.085),(-W*.54,y+h,s*.085)][::s])
    face('tile',[(s*W,y,D),(s*W,y,-D),(s*W*.54,y+h,-.085),(s*W*.54,y+h,.085)][::s])
   box('timber',0,y,0,W*2,.095,D*2);box('tile',0,y+h,0,W*1.14,.104,.24)
 output(kind,.009 if isshop else .004)
for k in ['gadang','joglo','arcade']:house(k)
loft('leather',[(.002,.002,.002,0),(.002,.34,.34,0),(.028,.354,.354,0),(.07,.35,.35,0),(.093,.31,.31,0),(.13,.3,.3,0),(.14,.001,.001,0)],48)
loft('brass',[(.055,.357,.357,0),(.074,.357,.357,0),(.085,.335,.335,0)],48)
loft('silk',[(.175,.195,.146,0),(.195,.221,.155,0),(.319,.205,.15,0),(.458,.169,.132,0),(.527,.208,.14,0),(.564,.172,.134,0),(.602,.101,.103,0)],48,.034)
loft('brass',[(.398,.191,.151,0),(.435,.189,.151,0)],36)
loft('skin',[(.55,.095,.093,0),(.69,.093,.093,0),(.72,.09,.09,0)],24)
loft('skin',[(.597,.001,.001,.109),(.608,.088,.098,.109),(.63,.134,.143,.081),(.69,.198,.185,.059),(.757,.232,.222,.048),(.815,.245,.224,.04),(.855,.246,.211,.043),(.908,.25,.225,.037),(.969,.232,.217,.037),(1.031,.19,.181,.016),(1.076,.106,.121,0),(1.084,.001,.001,0)],48)
loft('hair',[(.948,.252,.242,.016),(.965,.26,.25,.016),(1.04,.231,.211,.012),(1.101,.153,.15,0),(1.13,.001,.001,0)],48,.018)
output('atelier')
bpy.ops.export_scene.gltf(filepath=os.path.abspath('assets/nusantara.glb'),export_format='GLB',export_apply=True,export_yup=True,export_animations=False,export_tangents=False)
for o in bpy.context.scene.objects: o.modifiers.clear()
bpy.ops.export_scene.gltf(filepath=os.path.abspath('assets/distant.glb'),export_format='GLB',export_apply=True,export_yup=True,export_animations=False,export_tangents=False)
