// North of the station bend. The distant blocks are an interpretation of the
// skyline, not a cadastral survey. Keep the station apron and the clock clear.
import {Geo,rng} from 'toronto/core/geo.ts'
import {cellUV} from 'toronto/models/trees/atlas.ts'
import {bankZ} from './banks.mjs'
import {mat,put,pose} from './scene.mjs'

export function northcity(){
 const city=put(new Geo()),r=rng(17825),pick=a=>a[Math.floor(r()*a.length)],placed=[]
 const {abs,cos,sin,hypot,max}=Math
 const plaster=['efe2c8','e5be8e','e7d3ad','e9c5a0','cf9a71','d5b58e'].map(c=>mat(c,5))
 const tiles=['a44f35','b35a37','a3432c','b86746','944738','684944'].map(c=>mat(c,8))
 const wall=['b9a895','d5c9b6','cfc5b6','d4ab89','bc9986','ded7c5'].map(c=>mat(c,5))
 const offices=['88a0ac','7493a4','88a2ad','a1b1ba','8a989e'].map(c=>mat(c,6))
 const terracotta=mat('a4583f',8),pale=mat('e6d9c1',8),ivory=mat('f4e8d1'),coping=mat('c2baa7',8)
 const dusk=mat('33404b',2,.16,.2,'d18542'),warm=mat('61463c',2,.12,.83,'ffc373')
 const stone=mat('a39078',8),shop=mat('a37658',9),ink=mat('413f3f')
 const eaves=mat('deb681',0,.13,1.18,'ffb350'),crown=mat('cac8c6',0,.21,.8,'9dc7f0')
 const jade=mat('547368',0,.32),blue=mat('43667a',12,.29)
 const zinc=mat('9b9d9b',0,.22),silver=mat('d3d2cb',0,.18),ash=mat('72777c')
 const leaves=['567240','72814d','45623e','667b44'].map(c=>mat(c,4))
 const sides=[-1,1],leaf=mat('e5efb3',1),r2=rng(60312)

 // Conservative rotated lot bounds keep roads between blocks. The two circles
 // are for the separately modelled high rises along the embankment.
 function reserve(x,z,w,d,yaw){
  let c=abs(cos(yaw)),s=abs(sin(yaw)),a=c*w/2+s*d/2,b=s*w/2+c*d/2
  if(x+a> -875&&x-a< -332&&z+b> -450&&z-b< -42)return false
  if(x-a< -331||x+a>563||z-b< -468||z+b>145)return false
  if(x+a>=100&&x-a<=530&&z+b>=-740||x+a>=-132&&x-a<=110&&z+b>=-167)return false
  for(let [X,Z,R] of [[-223,-5,45],[-750,-15,50]])
   if(hypot(max(0,abs(X-x)-a),max(0,abs(Z-z)-b))<R)return false
  if(z+b>Math.min(bankZ(-1,x-a),bankZ(-1,x+a))-34)return false
  if(placed.some(([X,Z,A,B])=>abs(X-x)<A+a+3&&abs(Z-z)<B+b+3))return false
  placed.push([x,z,a,b])
  return true
 }
 function hip(g,m,x,y,z,w,d,rise){
  const W=w/2,D=d/2,k=max(.24,W-D*.78),a=[x-W,y,z+D],b=[x+W,y,z+D],
   c=[x+W,y,z-D],f=[x-W,y,z-D],l=[x-k,y+rise,z],u=[x+k,y+rise,z]
  g.use(m).quad(a,b,u,l).face3(b,c,u).quad(c,f,l,u).face3(f,a,l)
  g.use(m).box(x,y+rise,z,k*2+.26,.19,.22)
 }
 function tree(g,x,z){
  const h=3.1+r()*2.7
  g.use(ink).box(x,h/2,z,.32,h,.32,'y')
  g.use(pick(leaves)).ellipsoid([x,h+.6,z],[1.93,2.45+r(),1.82],6,4)
  const [u,v,U,V]=cellUV(r2()>.45?'maple_a':'linden_a')
  for(let j=0;j<3;j++)for(let k=0;k<7;k++){
   const a=k*.8976+r2()*.7,b=j*.67-.29+r2()*.27
   const pt=(d,t)=>[x+d*cos(a)*cos(b)-t*sin(a),h-.42+d*sin(b),z+d*sin(a)*cos(b)+t*cos(a)]
   const w=1.02+r2()*.35
   g.use(leaf).quad(pt(.28,-w),pt(3.1,-w),pt(3.1,w),pt(.28,w),[[u,v],[U,v],[U,V],[u,V]])
  }
 }
 function villa(x,z,w,d,n,yaw,style){
  const near=style!==0
  if(!reserve(x,z,w+6,d+(near?13:5),yaw))return
  const g=new Geo(),h=n*3.16+1.6,D=d*.5,W=w*.5,m=pick(plaster),tile=pick(tiles)
  g.use(m).box(0,h/2,0,w,h,d,'y')
  g.use(pick([stone,shop,coping])).box(0,1.97,0,w+.21,4,d+.21,'y')
  g.use(pale).box(0,4.06,0,w+.61,.38,d+.59).box(0,h-.2,0,w+.88,.45,d+.88)
  g.use(near?eaves:stone).box(0,h+.07,0,w+1,.16,d+1)
  hip(g,tile,0,h+.15,0,w+1.47,d+1.47,Math.min(5,d*.21))
  for(const s of sides){
   g.use(terracotta).box(s*W*.68,h+1.84,-1,1.4,4.84,1.3,'y')
   g.use(pale).box(s*W*.68,h+4.2,-1,1.69,.31,1.59)
  }
  if(near){
   const bays=Math.max(5,Math.round(w/4.1)),step=(w-.7)/bays
   for(let i=0;i<=bays;i++){
    const a=-W+.35+i*step
    g.use(pale).box(a,h/2,D,.63,h,.47,'y').box(a,4.46,D,.84,.4,.67)
    if(i===bays)break
    const X=a+step/2,L=step-.81
    g.use(i%3?warm:dusk).box(X,1.77,D+.11,L,3.53,.15,'y')
    g.use(ink).box(X,1.77,D+.23,.12,3.53,.11,'y').box(X,2.7,D+.23,L,.12,.11)
    // Half-round heads on the portico and a stone lintel above each bay.
    const arc=(k,r)=>[X-r*cos(k*Math.PI/6),2.55+r*sin(k*Math.PI/6),D+.34]
    for(let t=0;t<6;t++)
     g.use(ivory).quad(arc(t,L*.49),arc(t+1,L*.49),arc(t+1,L*.49+.23),arc(t,L*.49+.23))
    if(i%2===1&&i<bays-1){
     g.use(ivory).box(X,h+.56,D-1.67,2.29,1.93,2.41)
     g.use(dusk).box(X,h+.79,D-.446,1.56,1.17,.1)
     hip(g,tile,X,h+1.5,D-1.67,2.65,2.9,1.07)
    }
   }
   for(const s of sides){
    g.use(ivory).box(s*W,h/2,-D+.28,.31,h,.71,'y')
    for(let f=2;f<n;f++)g.use(pale).box(s*W*.63,3.15*f+1,D,w*.27,.26,1.35)
    tree(g,s*(W-1.5),D+3.56)
   }
   g.use(stone).box(0,.16,D+1.09,8,.32,2.8,'y')
   g.use(pale).box(0,4.86,D+.96,7.25,.5,2.63)
   g.use(eaves).box(0,4.55,D+2.21,7.32,.16,.19)
   for(const s of sides)g.use(ivory).cylinder([s*3,.2,D+1.95],[s*3,4.8,D+1.95],.31,.25,8,false)
   if(style>1){
    // Belvedere over one end of the villa, alternating metal and tiled roofs.
    const X=(style===3?-1:1)*(W-3.39),Z=D-3.1,t=h+5.9
    g.use(m).box(X,h+1.4,Z,6.73,7.94,6.6)
    g.use(pale).box(X,t-3.2,Z,7.01,.44,7.01).box(X,t-.43,Z,7.37,.5,7.31)
    g.use(eaves).box(X,t-.16,Z,7.52,.14,7.38)
    for(let a=-1;a<=1;a++){
     g.use(dusk).box(X+a*1.81,t-1.87,Z+3.34,1.36,2.11,.17)
     for(const s of sides)g.use(ivory).box(X+s*3.34,t-1.8,Z+a*2.12,.35,2.44,.39)
    }
    if(style===2)hip(g,tile,X,t-.08,Z,7.9,7.9,4.58)
    else{
     g.use(jade).cylinder([X,t-.09,Z],[X,t+2.1,Z],4.91,2.32,8)
     g.use(jade).cylinder([X,t+2.08,Z],[X,t+6.63,Z],2.33,.25,8)
     g.use(eaves).box(X,t+7,Z,.16,2.17,.16)
    }
   }
  }
  city.append(g,pose(x,2.09,z,yaw))
 }

 // Long fronts turn with the western river bend. The brick villas give way
 // to taller apartment blocks and blue-grey offices towards the railway.
 for(let v of [
  [-850,-79,39,21,4,-.61,1],
  [-723,62,36,21,3,-.4,1],[-658,101,42,23,3,-.24,3],
  [-598,116,47,24,4,-.14,1],[-539,119,42,22,3,0,2],
  [-479,113,44,21,3,.21,1],[-411,98,44,25,4,.31,3],

  [-158,-16,20,17,4,.37,3],[-164,-64,30,20,4,.49,1],
  [569,-184,41,23,3,-.57,1],[625,-104,42,25,5,-.93,2],
  [674,-22,47,21,4,-1.27,1],[698,60,43,21,4,-1.41,1]
 ])villa(...v)

 function tower(x,z,w,d,h,yaw,type,detail=true){
  if(!reserve(x,z,w+9,d+9,yaw))return
  let g=new Geo(),D=d/2,W=w/2,glazed=type>1,main=pick(glazed?offices:wall)
  const trim=glazed?silver:pale,edge=glazed?zinc:coping,
   line=glazed&&r()>.5?crown:eaves,core=glazed?blue:pick(wall),setback=type===3||type===1
  g.use(main).box(0,h/2,0,w,h,d,'y')
  g.use(edge).box(0,h,0,w+.61,.86,d+.61)
  g.use(setback?core:ash).box(-w*.09,h+.5,-d*.09,w*.6,setback?7:3,d*.62)
  if(detail){
   const base=h>50?8.55:4.46
   g.use(glazed?blue:shop).box(0,base/2,0,w+5,base,d+5,'y')
   g.use(trim).box(0,base,0,w+5.57,.7,d+5.57)
   g.use(line).box(0,h-.67,0,w+.82,.46,d+.82)
   if(setback){
    g.use(trim).box(-w*.09,h+4,-d*.09,w*.63,.73,d*.65)
    g.use(zinc).box(0,h+5,0,w*.29,2.12,d*.34)
   }
   // A different skyline silhouette in each block: stair heads, cooling
   // plant and narrow louvres through the ground-floor curtain wall.
   for(let i=0;i<(z< -300?1:3);i++){
    const u=(i-1)*3.76
    g.use(zinc).box(u,h+1.18,-D*.76,3.4,1.9,3.53,'y')
    g.use(ash).box(u,h+2.16,-D*.76,2.76,.18,2.75,'y')
   }
   if(x> -380&&x<100||x>535&&z> -300){
    for(let s of sides){
     for(let k=0;k<5;k++){
      let x=s*(k+.52)*(W+2)/5
      g.use(trim).box(x,base*.5,D+2.53,.55,base,.61,'y')
      g.use(k%2?warm:dusk).box(x,base*.56,D+2.56,.85,.47,.61)
     }
     g.use(trim).box(s*(W+2),base*.5,D+2.54,.95,base,.77,'y')
     g.use(zinc).box(s*4.1,2.4,D+3.69,.37,4.81,.37,'y')
    }
    g.use(glazed?zinc:pale).box(0,4.82,D+3.37,10.72,.52,2.1)
    g.use(line).box(0,4.57,D+4.41,10.74,.09,.08)
    g.use(line).box(0,base-.42,D+2.92,w+5,.18,.23)
    for(let y=base+2.7;y<h-3;y+=6.26){
     g.use(glazed?ash:edge).box(0,y,0,w+.28,.29,d+.28)
    }
   }
   if(glazed){
    g.use(core).box(W*.32,h/2+1,D,w*.33,h+2,3.2)
    for(let a of sides){
     g.use(trim).box(W*.32+a*w*.17,h/2+1.26,D+1.42,.64,h+2.51,.52)
     g.use(blue).box(W*a,h*.51,-d*.14,1.28,h,d*.27)
     g.use(edge).box(W*a,h/2,D-.45,.93,h,1.03)
    }
    if(type===3){
     for(let k=-1;k<=1;k++){
      let H=h+7-k*2.6
      g.use(silver).box(W*.32+k*1.56,H/2,D+1.92,.55,H,.72)
     }
     g.use(line).box(W*.32,h+1,D+1.68,w*.35,.41,.25)
    }else{
     for(let y=18;y<h-4;y+=15)g.use(zinc).box(0,y,0,w+.68,.63,d+.77)
    }
   }else{
    for(let a of sides){
     g.use(core).box(W*.65*a,h*.49,D,w*.25,h*.98,3,'y')
     g.use(trim).box(W*.65*a,h-.15,D,w*.25+.43,.74,3.56)
     g.use(trim).box(W*a,h/2,-d*.14,1,h,1.15)
     if(type===1)for(let y=7.5;y<h-3;y+=3.15)
      g.use(coping).quad([W*.65*a-w*.13,y,D+1.67],[W*.65*a+w*.13,y,D+1.67],
       [W*.65*a+w*.13,y+.43,D+1.67],[W*.65*a-w*.13,y+.43,D+1.67])
    }
   }
  }else{
   g.use(edge).box(-W*.56,h*.52,D,w*.15,h,1.82)
   if(r()<.4)g.use(line).box(0,h-.63,0,w+.92,.43,d+.92)
  }
  city.append(g,pose(x,2.09,z,yaw))
 }
 for(let t of [
  [-850,-204,37,32,74,-.22,2],[-782,-131,44,24,50,-.16,1],
  [-693,-116,43,26,72,-.1,1],[-584,-170,49,32,54,-.1,1],
  [-438,-161,51,35,67,.29,0],[-351,-98,33,24,42,.31,1],
  [-281,-93,49,23,33,.34,0],[-174,-128,39,26,32,.4,0],
  [-262,-214,39,35,91,.28,3],[-180,-235,50,33,75,.19,2],
  [-91,-221,49,25,31,.26,0],[-13,-206,49,26,25,.27,0],
  [57,-212,43,24,28,.15,1],[-55,-318,39,30,79,.21,2],
  [33,-359,37,28,94,.16,3],[568,-308,34,33,58,-.25,1],
  [640,-226,47,28,49,-.38,0],[699,-158,37,27,59,-.46,2],
  [716,-90,41,23,36,-1.02,1],[621,-411,48,31,88,-.16,1],
  [708,-395,41,33,96,-.16,1]
 ])tower(...t)
 for(let k=0;k<5;k++)for(let i=0;i<11;i++){
  const x=-841+i*59,z=61-k*47+Math.round(r()*5)
  villa(x,z,pick([29,32,37,41]),pick([18,20,22]),pick([2,3,3,4]),x< -580?-.13:.18,0)
 }

 villa(-72,-268,43,21,3,.09,2)
 villa(-4,-263,42,22,4,.09,1)
 villa(57,-273,35,21,3,.09,1)
 // Plates in groups, gaps between the groups. Behind the terminal the
 // horizon stays low so that the station clock still reads against sky.
 for(let row=0;row<9;row++)for(let col=0;col<21;col++){
  const x=-847+col*77+(row%2)*10,z=-233-row*70+Math.round(9*r())
  if(x>99&&x<532&&row<8||r()<.09)continue
  let type=pick([0,0,1,1,2,3]),high=(x< -117||x>530)&&row>1,
   height=high?pick([35,43,56,65,78,86,94,101,117,129]):pick([17,25,34,44,53])
  if(x>99&&x<532){height*=.6;type=0}
  let angle=x< -550?-.16:x<110?.17:-.09
  tower(x,z,pick([33,38,42,47]),pick([22,26,31]),height,angle,type,row<4)
 }

 // Service roads run behind the promenade, skirting either end of the station.
 // Planting comes last to preserve skyline positions when spacings change.
 const tar=mat('535659',4),paint=mat('d7d3bd'),lane=mat('bf9e62')
 function road(x,z,w,yaw,side=0){
  const g=new Geo()
  g.use(tar).box(0,.028,0,w,.042,10.37,'y')
  g.use(lane).box(0,.059,0,w,.018,.16,'y')
  for(let s of sides){
   g.use(coping).box(0,.102,s*5.19,w,.178,.22,'y')
   for(let i=3;i<w;i+=9)g.use(paint).box(i-w/2,.053,s*3.26,3.9,.017,.15,'y')
   if(side!==0&&side!==s)continue
   for(let i=11;i<w-3;i+=15){
    let u=i-w/2
    const X=x+cos(yaw)*u+sin(yaw)*s*8.74,Z=z-sin(yaw)*u+cos(yaw)*s*8.74
    if(placed.some(([A,B,W,H])=>abs(X-A)<W&&abs(Z-B)<H))continue
    g.use(pick(leaves)).box(u,.24,s*8.74,7.67,.44,3.12,'y')
    g.use(stone).box(u,.18,s*8.74,7.88,.3,3.27,'y')
    tree(g,u,s*8.74)
    if(i%30===11){
     g.use(ash).box(u+3.17,3.28,s*6.27,.16,6.56,.16,'y')
     g.use(silver).box(u+3.17,6.57,s*5.29,.21,.18,2.34,'y')
     g.use(eaves).box(u+3.17,6.47,s*4.12,.27,.16,.96,'y')
    }
   }
  }
  city.append(g,pose(x,2.09,z,yaw))
 }
 road(-21.5,-174,239,0,-1)
 road(91,-451,542,Math.PI/2,-1)
 road(537,-439,555,Math.PI/2,1)
 road(-137.94,-83,166,Math.PI/2,-1)


}
