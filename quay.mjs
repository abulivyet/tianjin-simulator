import {onSteps} from './scene.mjs'
import {Geo,rng} from 'toronto/core/geo.ts'
import {cellUV} from 'toronto/models/trees/atlas.ts'

const {sin,cos,PI}=Math
const circle=(r,z,a=0,arc=2*PI,n=24)=>Array.from({length:n+1},(_,i)=>{
  const t=a+i*arc/n
  return [r*cos(t),r*sin(t),z]
})

// Additional furniture occupies the strip behind the walking path or sits
// directly on the existing parapet. The river runs towards +Z from the Eye.
export function quayDetails({put,pose,bank,mat,rod,label}){
  const random=rng(21743)
  const iron=mat('20303a',0,.48), brass=mat('bc9359',0,.58),
    light=mat('ffe6ad',0,.12,1.38,'ffaf52'), slate=mat('565957',8),
    granite=mat('bbac92',8), teal=mat('133d43',0,.16), enamel=mat('f4eed7',0,.11,.14)
  function place(mesh,s,z,d,h=2.1,yaw=0,scale=1){
    const tangent=Math.atan2(bank(s,z+1)-bank(s,z-1),2)
    put(mesh,pose(bank(s,z)+d*s,h,z,yaw+tangent,scale))
  }

  // Attach the throw line and retroreflective bands to a round life buoy.
  const buoy=new Geo()
  buoy.use(mat('ff5318',0,.03,.13,'ff3511')).tube(circle(.302,0,0,2*PI,36),.076,8,false)
  buoy.use(iron).box(0,.283,-.119,.24,.08,.114)
  for(let i=0;i<4;i++){
    const a=PI*(i*.5+.25)
    buoy.use(enamel).tube(circle(.302,0,a-.168,.336,4),.079,8,false)
    const line=Array.from({length:10},(_,j)=>{
      const t=j/9,r=.371+.081*sin(t*PI),p=a+t*PI/2
      return [r*cos(p),r*sin(p),0]
    })
    buoy.use(mat('ebd2a2')).tube(line,.013,4,false)
  }
  for(let i of [-1,1]){
    buoy.use(iron).box(i*.095,.294,-.068,.043,.176,.047)
    buoy.use(brass).box(i*.095,.374,-.006,.042,.031,.122)
  }

  // Stone piers and the cast-bronze bases of the balusters. Only piers
  // extending into the river get a recessed relief with three wave crests.
  const pier=new Geo(),collar=new Geo()
  pier.use(slate).box(0,.17,0,.85,.49,.34)
  pier.use(granite).bevelBox(0,.88,0,.69,1.09,.24,.046)
  pier.use(slate).box(0,.47,.115,.54,.075,.064).box(0,1.25,.115,.54,.075,.064)
  pier.use(granite).box(0,1.421,.05,.82,.16,.25)
  pier.use(brass).box(0,1.518,.06,.75,.036,.255)
  pier.use(light).box(0,1.33,.144,.47,.042,.036)
  for(let i=-1;i<=1;i++){
    const path=Array.from({length:9},(_,j)=>[(j-4)*.06,.91+i*.116+.045*sin(PI*j/4),.122])
    pier.use(slate).tube(path,.022,4,false)
  }
  collar.use(iron).box(0,.188,0,.146,.146,.146)
  collar.use(brass).box(0,.278,0,.133,.034,.133).box(0,1.066,0,.11,.038,.11)
  collar.use(light).box(0,1.104,0,.105,.034,.105)
  for(let s of [-1,1]){
    for(let z=-126;z<=318;z+=3){
      if(onSteps(s,z)||Math.abs(z)<48||(s===1&&z>240&&z<285))continue
      place(collar,s,z,.21)
      if(z%12===0)place(pier,s,z,-.044,0,-s*PI/2)
    }
    for(let z of s<0?[-94.5,67.5,136.5,202.5,280.5]:[-73.5,55.5,115.5,172.5,232.5,301.5]){
      place(buoy,s,z,.407,2.74,s*PI/2)
    }
  }

  // Bilingual riverside trail markers. The small wheel is a physical brass
  // emblem that picks up the warm edge light, even on the reverse side.
  function marker(s,z){
    const g=new Geo()
    g.use(slate).bevelBox(0,.1,0,.62,.2,.52,.038)
    g.use(iron).box(0,1.206,0,.145,2.15,.14)
    g.use(brass).box(0,.23,0,.218,.073,.21).box(0,1.58,0,.169,.067,.164)
    g.use(brass).bevelBox(0,2.14,0,1.78,.91,.13,.032)
    g.use(teal).bevelBox(0,2.14,0,1.73,.86,.16,.023)
    g.use(light).box(0,1.677,0,1.54,.022,.093)
    g.use(iron).box(0,2.785,0,.065,.438,.055)
    const y=2.853
    g.use(brass).tube(circle(.244,0).map(([x,h,z])=>[x,y+h,z]),.026,6,false)
    for(let j=0;j<12;j++){
      const a=j*PI/6
      rod(g,brass,[0,y,0],[.239*cos(a),y+.239*sin(a),0],.009,4)
    }
    g.use(light).cylinder([0,y,-.058],[0,y,.058],.045,.045,10)
    for(let k of [-1,1]){
      rod(g,light,[0,y,k*.037],[k*.174,2.567,k*.037],.014,5)
      const side=k===1?0:PI
      const face=(text,h,height,bg,fg)=>label(g,text,0,h,k*.088,1.68,height,side,bg,fg)
      face(k===1?'↑  天 津 之 眼':s===1?'↑  大悲院码头':'↑  天津之眼夜市',2.294,.33,'#133d43','#fff5d8')
      face('海 河   ·   HAIHE',1.985,.185,'#133d43','#e3c28b')
      g.use(brass).box(0,2.101,k*.088,.99,.013,.005)
    }
    place(g,s,z,7.035,2.1,-s*.245)
  }
  marker(-1,127.06)
  marker(1,159.81)

  function spray(g,material,species,x,y,z,w,h,angle,dx=0,dz=0){
    const [u,v,U,V]=cellUV(species),a=w*cos(angle)/2,b=w*sin(angle)/2
    g.use(material).quad([x-a+dx,y-h,z-b+dz],[x+a+dx,y-h,z+b+dz],
      [x+a,y,z+b],[x-a,y,z-b],[[u,V],[U,V],[U,v],[u,v]])
  }

  // Short mixed beds, with flowers grouped by hue and foliage spilling
  // over the outer rim instead of a single solid hedge.
  const bed=new Geo(),greens=[mat('99b16e',1),mat('b4c792',1),mat('d5dd8d',1)]
  const flowers=[mat('d92c4e'),mat('ff6b51'),mat('ffd883'),mat('f6ece0')]
  bed.use(slate).box(0,.095,0,1,.18,2.35)
  bed.use(brass).box(0,.187,0,.995,.044,2.38)
  bed.use(teal).bevelBox(0,.376,0,1.066,.327,2.43,.029)
  bed.use(granite).bevelBox(0,.563,0,1.139,.108,2.52,.024)
  bed.use(mat('382e29')).box(0,.618,0,.982,.02,2.376)
  for(let k of [-1,1]){
    for(let j=-7;j<=7;j++)bed.use(brass).box(k*.535,.36,j*.156,.012,.225,.018)
    bed.use(light).box(k*.54,.51,0,.017,.021,2.255)
  }
  for(let i=0;i<70;i++){
    const x=(random()-.5)*.87,z=(random()-.5)*2.32,h=.31+random()*.24
    for(let a of [0,PI/2])spray(bed,greens[i%3],'boxwood',x,.56+h,z,.48,h,a+random()*.42)
    if(i%2===0){
      const c=flowers[Math.floor((z+1.17)*1.67)]
      for(let k=0;k<2;k++){
        const cx=x+(random()-.5)*.136,cz=z+(random()-.5)*.152,cy=.517+h+random()*.09
        bed.use(c).ellipsoid([cx,cy,cz],[.059,.041,.057],5,3)
      }
    }
  }
  for(let k of [-1,1])for(let i=0;i<14;i++){
    spray(bed,greens[i%3],'trailing',k*.501,.82,i*.169-1.096,.32,.41+random()*.31,PI/2,k*.133)
  }
  for(let s of [-1,1]){
    for(let z of s===1?[70,103,125,165.7,178.25,213]:[70,103,125,201,213]){
      place(bed,s,z,6.98)
    }
  }

  // Two irregular forks and tapering sprays, all built from the local atlas.
  // The canopy leans over the path. Limit shoot length above the camera.
  const willow=new Geo(),bark=mat('5d4d3d',7),tips=mat('777345',7)
  willow.use(iron).box(0,.026,0,1.32,.052,1.32)
  for(let k=-5;k<=5;k++)willow.use(slate).box(k*.114,.054,0,.053,.015,1.234)
  willow.use(bark).tube([[0,0,0],[-.085,.44,.045],[.056,1.51,.084],[.28,2.42,.01],[.276,3.12,-.126],[.74,4.38,-.271]],t=>.303-.195*t,11)
  for(let j=0;j<9;j++){
    const angle=j*2.4,dx=cos(angle),dz=sin(angle),h=4.25+random()*1.54,r=1.55+random()*.94
    const top=[.575+dx*r,h,dz*r]
    willow.use(bark).tube([[.249,2.44+j*.057,.001],[.42+.73*dx,h*.71,.72*dz],[.46+dx*r*.72,h-.21,dz*r*.71],top],t=>.141-.103*t,7)
    for(let i=0;i<6;i++){
      const a=angle+(random()-.5)*1.87,reach=.45+random()*1.15
      const x=top[0]+cos(a)*reach,y=h+.29+random()*.53,z=top[2]+sin(a)*reach
      willow.use(bark).tube([top,[x-.32*cos(a),y+.2,z-.32*sin(a)],[x,y,z]],t=>.05-.037*t,5)
      for(let k=0;k<4;k++){
        const b=a+PI*k*.5,u=cos(b),v=sin(b),l=Math.min(y-2.78,1.12+random()*2.48)
        let last=[x,y,z]
        for(let m=0;m<3;m++){
          const next=[x+(.4+.127*m)*u,y-l*(m+1)/3,z+(.4+.127*m)*v]
          if(k===0)rod(willow,tips,last,next,.011-m*.003,3)
          spray(willow,greens[(j+k)%3],m<2?'locust_a':'locust_b',last[0],last[1]+.16,last[2],.63-.135*m,l/3+.39,b+1.57,next[0]-last[0],next[2]-last[2])
          last=next
        }
      }
    }
  }
  // Turn the long boughs away from the cabins seen on the two walking
  // approaches. On portrait screens the western walk starts further south.
  const planting=[
    [-1,85.1,.12,1.01],[-1,137.48,4,.95],[-1,204.48,PI,.966],
    [1,85.1,PI,1.04],[1,144.35,PI+.14,1.01],[1,175.4,0,.986],[1,222.19,PI-.14,1.02]
  ]
  for(const [s,z,yaw,size] of planting)place(willow,s,z,7.29,2.1,yaw,size)
}
