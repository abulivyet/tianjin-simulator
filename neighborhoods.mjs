import {Geo} from 'toronto/core/geo.ts'

// The foreground landmarks retain their measured footprints. The surrounding
// blocks are scenery, laid out along simplified streets from the local map.
export function neighborhoods({fixed:g,put,pose,bank,mat,rod}){
 let seed=1813
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const {abs,cos,sin,hypot,PI,max,min}=Math, sign=[-1,1]
 const stucco=['b87b62','cfb294','cdbca4','b5a795','cd9e78','9b6b54','d2ac7f','abada8'].map(c=>mat(c,5))
 const ruby=mat('f55536',0,.14,1.85,'ff4a23'),clay=mat('864034',8), tile=mat('464d52',8), cap=mat('d4c5ae',8), concrete=mat('938b7c',8)
 const glaze=mat('6d828b',6),dark=mat('233947',12,.21),bazaar=mat('744131',9)
 const warm=mat('ffe6b2',0,.12,1.37,'ffbf66'),cold=mat('bbdeff',0,.15,1.15,'9aceff')
 const asphalt=mat('484949',4),curbs=mat('a0998a',8),median=mat('d6b775'), lawn=mat('66744e',4)
 const shadow=mat('464d46',8),base=mat('72766a',8), pale=mat('b2a794',8)
 const leaf=[mat('496039',4),mat('374e35',4),mat('74874c',4)]
 // Extend both banks around the bends. The river continues between them.
 function shore(s,z){
  if(z>768)return bank(s,768)+(z-768)*.37
  if(z< -768)return bank(s,-768)+(z+768)*.54
  return bank(s,z)
 }
 function strip(a,b,c,d,y,m){
  g.use(m).quad([a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[d[0],y,d[1]])
 }
 for(let s of sign)for(let end of [-1]){
  let a=end<0?-2000:768,b=end<0?-768:2000
  const edge=(z,u)=>[shore(s,z)+s*u,z]
  function ribbon(l,r,y,m){
   let i=s>0?l:r,j=s>0?r:l
   strip(edge(b,i),edge(b,j),edge(a,j),edge(a,i),y,m)
  }
  ribbon(0,2000,2,base);ribbon(0,7,2.1,curbs);ribbon(7,31,2.02,lawn);ribbon(31,47,2.054,asphalt)
  ribbon(0,.47,2.11,warm);ribbon(38.9,39.1,2.07,median)
  let A=edge(a,0),B=edge(b,0)
  if(s<0)[A,B]=[B,A]
  g.use(concrete).quad([A[0],0,A[1]],[B[0],0,B[1]],[B[0],2.1,B[1]],[A[0],2.1,A[1]])
 }
 // Street trees with irregularly spaced crowns. Reuse the same handful of
 // lightweight meshes for distant courtyards, medians and side streets.
 const trees=leaf.map((m,i)=>{
  const t=new Geo(),a=2.8+i*.4
  t.use(tile).box(0,2,0,.42,4,.42,'yY')
  t.use(m).lathe(0,0,[[.2,2.3],[a,4],[a*.75,7.2],[.1,9]],5)
  return t
 })
 function tree(x,z,r=1){
  if(abs(z-665)<21&&abs(x)<193)return
  put(trees[Math.floor(3*rng())],pose(x,2,z,rng()*PI,r*(.77+rng()*.51)))
 }
 const segments=[]
 function street(width,...points){
  for(let i=1;i<points.length;i++){
   let [x,z]=points[i-1],[X,Z]=points[i],n=hypot(X-x,Z-z),u=(X-x)/n,v=(Z-z)/n
   segments.push({x,z,n,u,v,r:abs(width)/2})
   if(width<0)continue // continuation already built in streets()
   const p=(l,w)=>[x+u*l-v*w,z+v*l+u*w],r=width/2
   let offset=segments.length*.00025
   function paved(a,b,w,y,m,d=0){strip(p(a,d+w),p(b,d+w),p(b,d-w),p(a,d-w),y+offset,m)}
   paved(-2,n+2,r+4,2.021,curbs);paved(-1,n+1,r,2.062,asphalt)
   if(width>10)paved(0,n,.11,2.09,median)
   for(let side of sign){
    let d=(r+2)*side
    if(width>12)paved(5,n-5,1.14,2.044,lawn,d)
    for(let j=9;j<n-7;j+=12+rng()*4){
     let [a,b]=p(j,d)
     if(rng()<.77)tree(a,b)
    }
    for(let j=19;j<n-8;j+=39){
     const [a,b]=p(j,r*side)
     if(abs(b-665)<19&&abs(a)<195)continue
     g.use(tile).box(a,5.7,b,.16,7.4,.16,'yY')
     g.use(warm).box(a,9.4,b,1,.45,.85)
    }
   }
  }
 }
 street(-19,[-186,0],[-447,-18]);street(-23,[185,0],[456,-96])
 street(18,[-447,-18],[-625,-149],[-906,-284])
 street(19,[-738,100],[-625,-149],[-471,-498],[-383,-730],[-329,-989])
 street(13,[-529,-374],[-302,-291],[-216,-278])
 street(12,[-447,-18],[-407,-330],[-338,-545],[-178,-537])
 street(14,[-216,-392],[-216,-537],[-178,-537])
 street(9,[-218,-33],[-255,-151],[-407,-161])
 street(9,[-345,-11],[-326,-151],[-302,-291])
 street(12,[-186,0],[-200,178],[-229,314])
 street(10,[-341,-11],[-339,226])
 street(8,[-403,102],[-200,109],[-80,100])
 street(13,[-737,106],[-570,133],[-444,172],[-340,225],[-229,314])
 street(18,[-770,185],[-508,239],[-388,296],[-295,374],[-276,397])



 street(18,[456,-96],[656,-165],[1018,-245])
 street(19,[454,-940],[454,-394],[462,-110],[505,41],[551,199],[645,450])
 street(11,[216,-393],[451,-393])
 street(13,[216,-393],[216,-537],[106,-537])
 street(11,[226,-287],[451,-271])
 street(10,[310,-545],[310,-51])
 street(18,[694,-609],[664,-166],[733,155],[803,467],[825,580])
 street(13,[406,76],[505,41],[704,-2])
 street(12,[326,344],[464,254],[552,199],[730,160])
 street(15,[326,344],[421,613])
 street(11,[310,360],[186,440])
 for(let side of sign)for(let z=-1120;z<431;z+=15){
  if(abs(z)<423)continue
  tree(shore(side,z)+side*(13+9*rng()),z,1.08)
 }
 // Four families of housing repeated in small groups. Clay hipped roofs
 // become stepped roof gardens and mechanical penthouses at greater height.
 function building(i,far){
  let mesh=new Geo(), family=Math.floor(i/4),style=i%4
  const low=family===0,tall=family>=2,office=family===3
  let w=[32,36,41,27][style],d=[17,19,15,20][style]
  let h=[3,7,16,12,24][family]+[0,1,2,3][style]
  if(far){w+=6;d+=5}
  h*=office?3.63:3.12
  const wall=office?(style%2?glaze:dark):stucco[(i*5+family)%stucco.length]
  const trim=style%2?cap:pale,top=style%2?tile:clay
  mesh.use(wall).box(0,h/2,0,w,h,d,'yY')
  mesh.use(trim).box(0,h,0,w+.9,.73,d+.9,'y')
  if(low){
   const x=w/2+.78,z=d/2+.8,y=h+.43,H=y+3.2
   const a=[-x,y,z],b=[x,y,z],c=[x,y,-z],e=[-x,y,-z],l=[-x+5,H,0],r=[x-5,H,0]
   mesh.use(top).quad(a,b,r,l).face3(b,c,r).quad(c,e,l,r).face3(e,a,l)
   mesh.use(trim).box(0,H,0,w-8,.3,.37,'y')
  }else{
   mesh.use(office?glaze:concrete).box(-w*.11,h+1.55,0,w*.48,3,d*.65,'y')
   if(tall)mesh.use(office?cold:warm).box(0,h-.53,0,w+.55,.34,d+.55,'yY')
  }
  if(far)return mesh
  // A darker pavement strip under the building and a small walled yard.
  mesh.use(pale).box(0,.008,0,w+7,.022,d+9,'xyXzZ')
  mesh.use(shadow).box(0,.025,0,w+2,.025,d+3,'xyXzZ')
  mesh.use(low?bazaar:tile).box(0,1.82,0,w+.35,3.64,d+.51,'y')
  mesh.use(trim).box(0,3.72,0,w+.86,.39,d+.98,'y')
  if(!low)mesh.use(tile).box(w*.27,h+1.04,d*.22,3.79,1.98,3.32,'y')
  for(let s of sign){
   // A recess either side of each projecting stairwell catches side light.
   const k=style%2?s:1
   mesh.use(style%3?trim:clay).box(s*w*.31,h*.5,k*d*.5,2.2,h,1.25,'y')
   if(!low){
    mesh.use(office?dark:stucco[(i+1)%8]).box(s*w*.34,h*.48,-k*d*.5,w*.23,h*.96,3.85,'y')
    mesh.use(trim).box(s*w*.34,h*.96,-k*d*.5,w*.23+.4,.48,4.3,'y')
    if(tall)mesh.use(trim).box(s*(w*.5-.72),h*.5,0,1.75,h,d+.3,'y')
   }
  }
  if(!low)for(let f=10.2;f<h-2;f+=office?14.52:12.48)mesh.use(office?tile:trim).box(0,f,0,w+.28,.42,d+.34,'yY')
  if(tall&&style%2===0){
   mesh.use(tile).box(0,h+6,0,.28,9,.26,'y')
   mesh.use(ruby).box(0,h+10.62,0,.54,.45,.51)
  }
  return mesh
 }
 const catalog=Array.from({length:2},(_,f)=>Array.from({length:20},(_,i)=>building(i,!!f)))
 // Buildings in each district share a street orientation. Reserve the quays,
 // mapped landmarks, bridge approaches and arterial corridors before infill.
 function blocked(x,z,r){
  let a=abs(x),s=Math.sign(x)
  if(a<r+51+shore(s,z)*s||abs(z-665)<r+11&&a<183)return true
  if(x>0){
   if(x-r<440&&z>-177-r&&z<420+r||x-r<507&&z>86-r&&z<255+r)return true
  }else if(a-r<133&&z>-34-r&&z<410+r||a-r<195&&z>303-r&&z<470+r)return true
  if(a<228+r&&z<24+r&&z>-565-r)return true
  return segments.some(({x:a,z:b,u,v,n,r:w})=>{
   let l=min(n,max(0,(x-a)*u+(z-b)*v))
   return (x-a-u*l)**2+(z-b-v*l)**2<(w+r+2)**2
  })
 }
 const used=[]
 // Narrow west-bank plots run parallel to the promenade, end-on to the
 // bridge. Keep the sightline through the cross street at z=100 clear.
 for(let [x,z,k] of [[-155,51,6],[-160,147,1],[-161,191,4],[-166,238,5],[-167,280,0]]){
  used.push([x,z,23])
  put(catalog[0][k],pose(x,2,z,PI/2-.067))
  for(let j=-1;j<=1;j++)tree(x+17,z+j*11,.88)
 }
 for(let far of [0,1]){
  let spacing=far?59:48,step=far?46:34
  let h=far?1380:790
  for(let i=-Math.ceil(h/spacing);i<=h/spacing;i++)for(let j=-Math.ceil(h/step);j<=h/step;j++){
   let x=spacing*i+2*rng(),z=step*j+3*rng()
   if(z>421)continue
   if(Boolean(far)!==(max(abs(x),abs(z))>790))continue
   const d=hypot(x,z),eastLow=x>265&&z<86&&z>-600
   const village=eastLow||abs(x)<320&&z>0&&z<460
   let p=rng(),family=village?(p<.65?0:1):p<.22?0:p<.51?1:p<.77?2:p<.91?3:4
   if(far&&abs(x)<285&&z<0&&z>-1120)family=2+(2*rng()|0)
   let variant=4*family+(rng()*4|0),scale=.89+.18*rng()
   let r=(variant%4===2?22:variant%4===1?20:18)*scale+far*3
   if(blocked(x,z,r))continue
   if(used.some(([a,b,R])=>abs(x-a)<r+R+2&&abs(z-b)<(r+R)*.8))continue
   used.push([x,z,r])
   let yaw=x>0?(z>250?.21:.04):(z>212?-.22:-.074)
   if(far)yaw+=.062*(i%4)
   if(rng()<.09&&d<870){
    g.use(lawn).box(x,2.014,z,24,.026,19,'xyXzZ')
    for(let n=0;n<5;n++)tree(x+rng()*20-10,z+rng()*14-7)
   }else put(catalog[far][variant],pose(x,2,z,yaw,scale))
  }
 }
 // Infill on the closed side of residential slabs, a planted perimeter and
 // pocket parking. Keep it off the mapped streets, the bridge and open banks.
 const paper=mat('e2ddd0',8), soffit=mat('434a48',8), window=mat('365362',2,.15,.13), brick=mat('a87c66',5)
 const grass=mat('526d43',4),hedge=mat('34512e',4)
 const court=new Geo()
 court.use(paper).box(0,.078,0,23,.15,45)
 court.use(grass).box(0,.21,0,21,.18,43)
 court.use(hedge).box(10,.62,0,1.44,.87,41.85)
 court.use(curbs).box(0,.318,0,20,.08,2.32)
 court.use(curbs).box(-2,.319,0,1.9,.08,43)
 for(let z of [-10,10]){
  court.use(cap).box(3,.42,z,6,.26,6)
  for(let s of sign)for(let k of sign)court.use(clay).box(3+s*2.19,1.82,z+k*2.19,.29,2.55,.29)
  court.use(tile).lathe(3,z,[[5,2.85],[3.7,3.2],[1.89,4.26],[.16,4.97]],4)
 }
 const block=new Geo()
 block.use(brick).box(0,6.1,0,19,12,35)
 for(let y of [1,4.2,7.4,10.65])block.use(paper).box(0,y,0,19.36,.26,35.32)
 block.use(soffit).box(0,12.26,0,20,.76,36)
 block.use(concrete).box(0,12.72,0,18.76,.27,34.64)
 block.use(tile).box(-2,13.62,6,8,2.16,5.3)
 for(let k=-2;k<=2;k++)block.use(window).box(1,12.97,k*2-7,12,.31,1.79)
 for(let [x,z,yaw,r] of [[-182,-72,.02,1],[-183,-180,.025,.91],[-189,-250,.02,1],[-190,-315,.06,1],[183,-170,-.03,1],[190,-230,-.03,1],[185,-310,-.03,.89],[-150,363,-.13,.97],[142,381,.33,.87],[402,228,.18,1],[407,277,.18,1]]){
  put(block,pose(x,2,z,yaw,r))
  for(let a of sign)for(let m=-1;m<=1;m++)tree(x+13*a,z+m*12,.89)
 }
 for(let [x,z,yaw] of [[-153,-64,0],[-155,-178,0],[-162,-241,0],[-169,-316,0],[170,-278,0],[190,-380,0],[-124,191,.029],[-110,298,.05],[254,230,-1.03],[122,264,.32],[241,-99,.33],[391,40,-.57]]){
  put(court,pose(x,2,z,yaw))
  for(let j=-2;j<=2;j++)for(let s of sign)tree(x+s*8.1*cos(yaw)+j*8*sin(yaw),z+j*8*cos(yaw)-s*8.1*sin(yaw),.97+rng()*.39)
 }
 const shadowCar=mat('283439'),paint=['d2d0c4','c3c2c2','2f454e','626a79','662922','45444c'].map(k=>mat(k,0,.21))
 const parked=paint.map(m=>{
  const g=new Geo()
  g.use(shadowCar).box(0,.06,0,4.76,.09,2.16)
  g.use(m).bevelBox(0,.601,0,4.39,.956,1.831,.218)
  g.use(window).bevelBox(-.17,1.14,0,2.74,.778,1.72,.25)
  g.use(m).box(-.2,1.512,0,2.244,.125,1.426)
  return g
 })
 for(let [x,z,n] of [[-119,-67,12],[-205,-100,12],[207,92,21],[213,175,18],[-137,270,11],[197,296,14],[268,-134,16],[374,180,13]]){
  g.use(asphalt).box(x,2.024,z,16,.048,3*n)
  for(let i=0;i<n;i++){
   let u=z-n*1.5+i*3+1.5
   g.use(paper).box(x-3.6,2.06,u-1.43,5.92,.026,.085)
   if(rng()<.82)put(parked[Math.floor(rng()*parked.length)],pose(x-3.61,2.07,u,rng()>.4?PI:0))
   if(i%3===0)tree(x+6.5,u,1.07)
  }
 }
 for(let side of sign){
  for(let j=0;j<58;j++){
   let z=-479+j*8.02,x=shore(side,z)+side*51
   if(abs(z+131+69*Math.round((-131-z)/69))>7)tree(x,z,1.36)
   if(j%8>1&&abs(z)>38)tree(side*203,z,1.18)
  }
 }
 for(let [x,z] of used){
  if(abs(x)>825||abs(z)>802||abs(x)<226)continue
  g.use(base).box(x,2.01,z,36,.02,26)
  g.use(lawn).box(x,2.031,z+12,26,.032,2.34)
  for(let j=-1;j<=1;j++)tree(x+j*10,z+12,.78+rng()*.51)
 }
}
