// Signed-distance models, sampled once into small 8-bit volumes. From the
// repository root: node scripts/ascii/bake.mjs <form>
// Copy the printed dim and lo into src/ascii/forms.ts, then run stills.mjs.
import fs from 'node:fs';import zlib from 'node:zlib';
const {min,max,abs,sqrt,hypot,sin,cos,exp,PI}=Math;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}, smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,c,r)=>{x-=c[0];y-=c[1];z-=c[2];const a=hypot(x/r[0],y/r[1],z/r[2]),b=hypot(x/r[0]/r[0],y/r[1]/r[1],z/r[2]/r[2]);return b<1e-6?-min(...r):a*(a-1)/b};
const cone=(x,y,z,a,ra,b,rb)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];const px=x-a[0],py=y-a[1],pz=z-a[2];
  const t=clamp((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz),0,1);return hypot(px-dx*t,py-dy*t,pz-dz*t)-mix(ra,rb,t)};
// Catmull-Rom tube: points [x,y,z,r]
const spline=(P,n=6)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[max(i-1,0)],b=P[i],c=P[i+1],d=P[min(i+2,P.length-1)];
  for(let j=0;j<n;j++){const t=j/n;o.push([0,1,2,3].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))}}o.push(P.at(-1));return o};
const tube=(S,grow=0)=>{let lo=[9,9,9],hi=[-9,-9,-9];for(const s of S)for(let k=0;k<3;k++){lo[k]=min(lo[k],s[k]-s[3]);hi[k]=max(hi[k],s[k]+s[3])}
  return(x,y,z)=>{const bx=max(lo[0]-x,x-hi[0],0),by=max(lo[1]-y,y-hi[1],0),bz=max(lo[2]-z,z-hi[2],0),b=hypot(bx,by,bz);if(b>.25)return b;
  let d=9;for(let i=0;i<S.length-1;i++){const a=S[i],c=S[i+1];const v=cone(x,y,z,a,a[3]+grow,c,c[3]+grow);if(v<d)d=v}return d}};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const waves=(n,k,sx=1,sy=1,sz=1)=>{const W=[];for(let i=0;i<n;i++){const u=rnd()*2-1,a=rnd()*2*PI,s=sqrt(1-u*u);W.push([s*cos(a)*k*sx,u*k*sy,s*sin(a)*k*sz,rnd()*2*PI])}
  const m=sqrt(2/n);return(x,y,z)=>{let f=0;for(const w of W)f+=sin(x*w[0]+y*w[1]+z*w[2]+w[3]);return f*m}};
const onto=(f,P,lift=0)=>P.map(p=>{let[x,y,z,r]=p;for(let i=0;i<60;i++){const e=.004,d=f(x,y,z)-lift;const gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e),l=hypot(gx,gy,gz)||1;x-=gx/l*d*.7;y-=gy/l*d*.7;z-=gz/l*d*.7}return[x,y,z,r]});

/* ---------- heart, anterior view: viewer's left is the patient's right ---------- */
const muscle=(x,y,z)=>{
  let lv=cone(x,y,z,[.17,.06,-.16],.52,[.47,-.70,.10],.235);
  lv=smin(lv,ell(x,y,z,[.36,-.22,-.05],[.47,.60,.46]),.12);
  let rv=cone(x,y,z*1.06,[-.23,-.10,.16],.44,[.32,-.62,.20],.225);
  rv=smin(rv,cone(x,y,z,[-.12,-.02,.24],.35,[.09,.44,.27],.185),.16);
  return smin(lv,rv,.07)};
const auri=waves(24,26);
const atria=(x,y,z)=>{
  let ra=ell(x,y,z,[-.60,.12,-.05],[.33,.42,.36]);
  const c=auri(x,y,z)*.016;
  let rau=cone(x,y,z,[-.52,.36,.20],.17,[-.25,.50,.30],.085)+c;          // right auricle, laps the aortic root
  let la=ell(x,y,z,[.10,.36,-.46],[.50,.32,.28]);
  let lau=cone(x,y,z,[.50,.36,-.06],.14,[.40,.47,.20],.075)+c;           // left auricle, beside the pulmonary trunk
  return min(smin(ra,rau,.06),smin(la,lau,.08))};
const body=(x,y,z)=>smin(muscle(x,y,z),atria(x,y,z),.035);
const T={
  ao:spline([[-.06,.22,.06,.19],[-.13,.52,.10,.195],[-.17,.80,.07,.175],[-.08,1.03,-.03,.165],[.12,1.10,-.16,.155],[.30,.97,-.32,.145],[.34,.72,-.42,.14],[.33,.40,-.52,.135],[.30,-.1,-.62,.13]]),
  bc:spline([[-.10,1.06,-.02,.075],[-.17,1.26,0,.072],[-.25,1.46,.02,.07],[-.30,1.6,.02,.07]]),
  cc:spline([[.03,1.14,-.10,.06],[.03,1.32,-.08,.055],[.0,1.5,-.06,.053],[-.01,1.62,-.06,.053]]),
  sc:spline([[.17,1.12,-.18,.062],[.23,1.28,-.18,.06],[.31,1.43,-.17,.06],[.38,1.55,-.17,.06]]),
  pt:spline([[.08,.38,.27,.18],[.13,.58,.25,.18],[.22,.76,.12,.17],[.30,.85,-.04,.15],[.48,.94,-.16,.12],[.68,1.0,-.24,.105],[.86,1.05,-.30,.10]]),
  rp:spline([[.26,.80,-.04,.13],[.05,.78,-.16,.125],[-.30,.76,-.20,.12],[-.62,.72,-.22,.11],[-.86,.68,-.24,.10],[-.98,.66,-.24,.10]]),
  sv:spline([[-.55,.30,-.04,.15],[-.53,.60,-.02,.135],[-.50,.90,-.02,.13],[-.48,1.14,-.02,.13],[-.47,1.3,-.02,.13]]),
  iv:spline([[-.50,-.05,-.20,.14],[-.47,-.32,-.24,.115],[-.45,-.50,-.26,.11],[-.44,-.75,-.26,.11]]),
  v1:spline([[.5,.40,-.42,.09],[.74,.50,-.42,.075],[.95,.55,-.42,.075],[1.05,.57,-.42,.075]]),
  v2:spline([[.5,.32,-.46,.09],[.74,.30,-.46,.075],[.95,.29,-.46,.075],[1.05,.29,-.46,.075]]),
  v3:spline([[-.3,.38,-.5,.09],[-.7,.42,-.46,.075],[-1.0,.44,-.44,.075]]),
  v4:spline([[-.3,.3,-.5,.09],[-.7,.22,-.48,.075],[-1.0,.18,-.46,.075]]),
};
// open lumens: [tube, plane point, plane normal]
const cuts={bc:[[-.24,1.43,.02],[-.32,.95,.1]],cc:[[.0,1.47,-.06],[0,1,.1]],sc:[[.31,1.42,-.17],[.5,.85,.1]],pt:[[.70,1.0,-.24],[1,.3,-.1]],rp:[[-.84,.68,-.24],[-1,-.1,0]],sv:[[-.48,1.12,-.02],[0,1,.1]],iv:[[-.45,-.52,-.26],[0,-1,.05]],v1:[[.84,.53,-.42],[1,.15,0]],v2:[[.84,.29,-.46],[1,0,0]],v3:[[-.90,.43,-.44],[-1,0,0]],v4:[[-.90,.19,-.46],[-1,0,0]]};
const TF=Object.entries(T).map(([k,S])=>{const f=tube(S),c=cuts[k];if(!c)return[f];const l=hypot(...c[1]);return[f,c[0],c[1].map(v=>v/l)]});
const great=(x,y,z)=>{let d=9,hollow=-9;for(const[f,p,n]of TF){let v=f(x,y,z);if(p){const h=(x-p[0])*n[0]+(y-p[1])*n[1]+(z-p[2])*n[2];if(v<.2){v=max(v,h);if(h>-.14)v=max(v,-(f(x,y,z)+.032))}}d=smin(d,v,.045)}return d};
// coronary paths, drawn on the front (z>0) or back and pulled onto the myocardium
const surf=(x,y,z)=>smin(muscle(x,y,z),atria(x,y,z),.10);
const C=(P,s=surf,n=5)=>spline(onto(s,spline(P,n),.012),2);
const cor=()=>{const m=muscle;return{
  rca:C([[-.16,.36,.44,.044],[-.27,.24,.5,.044],[-.36,.08,.5,.043],[-.44,-.12,.42,.042],[-.46,-.30,.28,.040],[-.38,-.46,.08,.038],[-.22,-.50,-.16,.036],[-.02,-.46,-.36,.034]]),
  conus:C([[-.26,.26,.5,.026],[-.14,.22,.6,.022],[-.02,.17,.6,.016]],m),
  marg:C([[-.45,-.26,.3,.030],[-.26,-.36,.45,.027],[-.02,-.52,.45,.023],[.18,-.66,.4,.016]],m),
  rvb:C([[-.38,.02,.5,.026],[-.24,-.06,.6,.022],[-.08,-.18,.6,.015]],m),
  pda:C([[-.02,-.46,-.36,.032],[.12,-.58,-.40,.030],[.28,-.74,-.30,.024],[.42,-.88,-.15,.016]],m),
  lad:C([[.25,.40,.34,.046],[.27,.26,.42,.046],[.26,.08,.46,.044],[.28,-.12,.44,.041],[.34,-.34,.42,.037],[.42,-.56,.36,.032],[.46,-.76,.32,.026],[.50,-.95,.14,.018]],m),
  d1:C([[.26,.12,.46,.031],[.40,.02,.36,.029],[.53,-.16,.24,.024],[.62,-.36,.1,.016]],m),
  d2:C([[.29,-.16,.44,.028],[.42,-.28,.35,.026],[.54,-.46,.24,.020],[.60,-.62,.14,.014]],m),
  cx:C([[.25,.40,.34,.044],[.38,.33,.24,.042],[.54,.24,.06,.040],[.66,.16,-.14,.037],[.64,.08,-.38,.033],[.48,.02,-.56,.028]]),
  om1:C([[.62,.18,-.06,.030],[.68,.0,-.08,.028],[.71,-.22,-.08,.024],[.68,-.44,-.06,.015]],m),
  om2:C([[.65,.1,-.32,.028],[.68,-.14,-.32,.026],[.65,-.4,-.26,.018]],m),
}};
function heart(){const K=cor();delete K.rvb;const A=Object.values(K).map(S=>tube(S.map(p=>[p[0],p[1],p[2],max(p[3]*.74,.019)])));
  return{lo:[-1.0,-1.08,-.80],hi:[1.0,1.56,.68],f(x,y,z){let d=smin(body(x,y,z),great(x,y,z),.03);let a=9;if(d<.25)for(const f of A)a=min(a,f(x,y,z));return[min(d,a),a-d]}}}
function coronary(){const K=cor();const G=1.12;const twigs=[];
  const S=Object.values(K).map(P=>P.map(p=>[p[0],p[1],p[2],p[3]*1.0]));
  // septal and terminal twigs leave each artery alternately, lying on the same surface
  let i=0;for(const[k,n]of[['lad',4],['rca',2],['d1',1],['om1',1]]){const P=K[k];for(let j=1;j<=n;j++){const t=floor((j/(n+.6))*(P.length-2)),p=P[t],q=P[t+1];let dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];const l=hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
    const s=(i++%2?1:-1),e=.01,g=[muscle(p[0]+e,p[1],p[2])-muscle(p[0]-e,p[1],p[2]),muscle(p[0],p[1]+e,p[2])-muscle(p[0],p[1]-e,p[2]),muscle(p[0],p[1],p[2]+e)-muscle(p[0],p[1],p[2]-e)],gl=hypot(...g);
    const b=[(dy*g[2]-dz*g[1])/gl*s,(dz*g[0]-dx*g[2])/gl*s,(dx*g[1]-dy*g[0])/gl*s];const L=.13+.12*rnd(),r=max(.017,min(p[3]*.55,.022));
    const at=(u,v)=>[p[0]+dx*u+b[0]*v,p[1]+dy*u+b[1]*v,p[2]+dz*u+b[2]*v];const w=(rnd()-.5)*.06;
    twigs.push(spline(onto(muscle,[[...at(0,0),r],[...at(L*.45,L*.4),r*.9],[...at(L*.9+w,L*.95),r*.9],[...at(L*1.4,L*1.15),r*.8]],.012),4))}}
  // aortic root with its sinuses, cut open above
  const lm=spline([[.06,.42,.16,.052],[.16,.44,.27,.050],[.25,.40,.36,.048]]);const ro=spline([[-.08,.40,.18,.048],[-.13,.40,.30,.046],[-.16,.36,K.rca[0][2],.045]]);
  const A=[...S,...twigs,lm,ro].map(s=>tube(s));
  const root=tube(spline([[-.04,.20,.06,.12],[-.04,.32,.07,.165],[-.07,.46,.08,.165],[-.12,.64,.08,.15],[-.15,.86,.06,.15]]));
  return{lo:[-.68,-1.0,-.70],hi:[.86,.78,.68],f(x,y,z){let a=9;for(const f of A)a=smin(a,f(x,y,z),.02);let r=root(x,y,z);const h=y-.70;if(r<.2){r=max(r,h);if(h>-.3)r=max(r,-(root(x,y,z)+.034))}return[smin(a,r,.03),a-r]}}}
const floor=Math.floor;

/* ---------- brain, front at the viewer's left ---------- */
function brain(){const W=waves(46,12.6,.9,1,1),W2=waves(20,7);
  const cere=(x,y,z)=>{const az=abs(z);
    let d=ell(x,y,az,[-.42,.10,.30],[.60,.50,.33]);                       // frontal
    d=smin(d,ell(x,y,az,[.12,.24,.31],[.66,.50,.36]),.22);                // parietal
    d=smin(d,ell(x,y,az,[.62,.02,.27],[.42,.42,.29]),.22);                // occipital
    d=smin(d,ell(x,y,az,[-.62,-.10,.24],[.32,.26,.24]),.12);              // orbital frontal
    let t=cone(x,y,az,[-.42,-.27,.42],.185,[.38,-.18,.46],.20);           // temporal
    d=smin(d,t,.05);return d};
  const syl=spline([[-.60,-.13,.62,.03],[-.36,-.10,.72,.035],[-.05,-.02,.76,.035],[.22,.08,.74,.03],[.36,.20,.70,.02]]);
  const cen=spline([[.04,.74,.10,.03],[-.02,.62,.42,.03],[-.10,.40,.62,.03],[-.16,.16,.70,.03],[-.20,.02,.74,.02]]);
  const st=tube(syl),ct=tube(cen);
  return{lo:[-1.10,-1.06,-.78],hi:[1.10,.80,.78],f(x,y,z){
    let d=cere(x,y,z),sul=0;
    if(abs(d)<.22){const az=abs(z);const f=W(x+.05*W2(x,y,z),y,z+(z>0?0:3));let g=.085*exp(-((f/.26)**2))-.022*min(abs(f),1.2);
      const fs=min(st(x,y,az),ct(x,y,az));const near=sstep(.085,.02,fs);g=mix(g,0,near);const deep=exp(-((max(fs+.03,0)/.03)**2));g=max(g,.13*deep);if(abs(f)<.23&&near<.5||deep>.40)sul=1;
      d+=g*sstep(-.16,.0,d)*.95;}
    d=smax(d,-(abs(z)-.022-.02*sstep(.1,.7,y)),.05);                       // longitudinal fissure
    if(y>-.05&&abs(z)<.08)d=d;
    let c=min(ell(x,y,abs(z),[.56,-.47,.20],[.38,.25,.30]),9);
    if(c<.15&&c>-.15){const u=y+.38*(x-.56)*.6+.12*abs(z);c+=.020*(1-cos(u*2*PI/.085))*.5*sstep(-.1,0,c)}
    let s=smin(cone(x,y,z,[.12,-.30,0],.17,[.17,-.55,0],.175),cone(x,y,z,[.20,-.62,0],.115,[.33,-1.2,0],.085),.09);
    s=max(s,-(y+1.0));
    return[min(d,c,s),1,sul&&d<min(c,s)?1:0]}}}

/* ---------- capsule, opened ---------- */
function capsule(){const a=.42,ax=[cos(a),sin(a)];const B=[];
  const grains=[];for(let i=0;i<900&&grains.length<30;i++){const u=(rnd()*2-1)*.42,v=(rnd()*2-1)*.26,w=(rnd()*2-1)*.26,r=.062+.016*rnd();if(hypot(v,w)>.22)continue;const cx=u*1.0,g=[cx,v,w,r];if(grains.every(q=>hypot(q[0]-g[0],q[1]-g[1],q[2]-g[2])>q[3]+g[3]+.045))grains.push(g)}
  const cap=(u,v,w,s,L,R)=>{ // half shell, dome towards +s, open towards the middle
    u*=s;const x=max(u-L,0),r=hypot(v,w);const solid=u>L?hypot(x,r)-R:r-R;let d=max(solid,.52-u);const inner=u>L?hypot(x,r)-(R-.045):r-(R-.045);return max(d,-inner)};
  return{lo:[-1.40,-.92,-.42],hi:[1.40,.92,.42],f(x,y,z){const u=x*ax[0]+y*ax[1],v=-x*ax[1]+y*ax[0];
    const e=.10;const u2=u*cos(e)+v*sin(e),v2=-u*sin(e)+v*cos(e),u3=u*cos(e)-v*sin(e),v3=u*sin(e)+v*cos(e);
    const A=cap(u2,v2+.02,z,1,.98,.345),b=cap(u3,v3-.02,z,-1,1.0,.312);let band=hypot(v2+.02,z)-.351;band=max(band,abs(u2-.62)-.03);
    let g=9;for(const q of grains)g=min(g,hypot(u-q[0],v-q[1],z-q[2])-q[3]);return[min(A,b,g,max(band,-(hypot(v2+.02,z)-.315))),1,b<min(A,g)?1:0]}}}

/* ---------- saddle with its coordinate grid ---------- */
function saddle(){return{lo:[-1.02,-.78,-1.02],hi:[1.02,.78,1.02],f(x,y,z){const h=.56*(x*x-z*z),l=sqrt(1+(1.12*x)**2+(1.12*z)**2);let d=(abs(y-h))/l-.030;d=max(d,abs(x)-.96,abs(z)-.96);
  const g=.24,gx=abs(x/g-Math.round(x/g))*g,gz=abs(z/g-Math.round(z/g))*g;const line=min(gx,gz)<.0145;return[d,1,line?1:0]}}}

/* ---------- eye, cut in half: cornea at the viewer's left, optic nerve at the right ---------- */
function eye(){const R=.822,V=[];const arc=P=>V.push(spline(P.map(([a,b,r])=>[R*cos(a)*cos(b),R*sin(a),-R*cos(a)*sin(b),r]),5)); // up, away from the back pole
  for(const t of[1,-1]){arc([[-.02,.16,.036],[.24*t,.30,.035],[.52*t,.62,.032],[.70*t,1.10,.028],[.74*t,1.62,.022],[.66*t,2.05,.018]]);
    arc([[.24*t,.30,.026],[.60*t,.34,.024],[.96*t,.62,.020],[1.10*t,1.3,.017]]);arc([[.60*t,.80,.023],[.40*t,1.10,.020],[.34*t,1.5,.017]])}
  arc([[-.02,.16,.024],[.06,.5,.021],[.02,.86,.017]]);
  const F=V.map(S=>tube(S));const nerve=tube(spline([[.80,-.02,-.04,.13],[1.0,-.05,-.04,.115],[1.2,-.12,-.04,.11],[1.5,-.24,-.04,.11]]));
  return{lo:[-1.20,-.98,-.98],hi:[1.42,.98,.40],f(x,y,z){const r=hypot(x,y,z),rr=hypot(y,z);
    let wall=max(abs(r-.878)-.050,-.765-x);const cr=hypot(x+.66,y,z);wall=smin(wall,max(abs(cr-.445)-.028,x+.755),.02);
    const iris=max(abs(x+.735)-.030,rr-.50,.17-rr);const cil=hypot(x+.62,rr-.55)-.085;
    let nv=max(nerve(x,y,z),x-1.36,.84-r);
    let d=max(min(wall,iris,cil),z);d=min(d,nv);
    const lens=ell(x,y,z,[-.50,0,.02],[.185,.360,.33]);d=min(d,lens);
    let a=9;for(const f of F)a=min(a,f(x,y,z));a=max(a,r-.87,z);
    return[min(d,a),a-d,0]}}}

const MODELS={heart,brain,coronary,capsule,saddle,eye};
export const VOX={heart:.0195,brain:.0185,coronary:.0145,capsule:.019,saddle:.020,eye:.020};const BAND=.10;
const name=process.argv[2];const M=MODELS[name]();const v=VOX[name];
const dim=[0,1,2].map(i=>Math.ceil((M.hi[i]-M.lo[i])/v)+3);const[nx,ny,nz]=dim;const D=new Uint8Array(nx*ny*nz),G=new Uint8Array(nx*ny*nz);let i=0;const t0=Date.now();
for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++,i++){const r=M.f(M.lo[0]+(x-1)*v,M.lo[1]+(y-1)*v,M.lo[2]+(z-1)*v);D[i]=Math.round(clamp(r[0]/BAND*.5+.5,0,1)*255);
  // material: 128 tissue, 255 vessel, 0 pigment. Only kept near the surface.
  G[i]=abs(r[0])>.07?128:r[2]?0:Math.round(clamp(.5-(r[1])/.03,.5,1)*255)}
// predict along x so that gzip sees small numbers
const P=new Uint8Array(D.length*2);for(let k=0;k<D.length;k++){P[k]=k%nx?D[k]-D[k-1]:D[k];P[D.length+k]=k%nx?G[k]-G[k-1]:G[k]}
const z=zlib.gzipSync(P,{level:9});fs.writeFileSync(`src/ascii/volumes/${name}.bin`,z);console.log(name,JSON.stringify({dim,lo:M.lo.map(q=>+(q-v).toFixed(4)),voxel:v}),(z.length/1024|0)+'KB',Date.now()-t0+'ms');
