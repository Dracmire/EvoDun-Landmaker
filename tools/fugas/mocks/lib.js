const TH=(window.THETA||25)*Math.PI/180,C=Math.cos(TH),S=Math.sin(TH);
const PW=336,PH=250,CX=PW/2,CY=125,K=26;
const dpr=4;
function mkctx(id){const cv=document.getElementById(id);cv.width=PW*dpr;cv.height=PH*dpr;cv.style.width='100%';cv.style.height='auto';cv.style.borderRadius='8px';cv.style.display='block';const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);return x}
function mkP(mode,D,yawDeg,cxo){cxo=cxo||0;
const ps=yawDeg*Math.PI/180,cy=Math.cos(ps),sy=Math.sin(ps),Hc=D*S;
return function(x,g,h){
const xr=x*cy-g*sy,gr=x*sy+g*cy;
if(mode==='ortho')return [CX+cxo+K*xr,CY-K*(gr*S+h*C),1,gr*C-h*S];
if(mode==='lens'){const s=D/(D+gr);return [CX+cxo+K*xr*s,CY+K*D*(Hc-h)/(D+gr)-K*Hc,s,gr]}
const d=gr*C-h*S,s=D/(D+d);return [CX+cxo+K*xr*s,CY-K*(gr*S+h*C)*s,s,d]}}
const CL={floor:'#5f6c7a',terr:'#6f7f6e',stair:'#b49b6c',wall:'#7d7168',pillar:'#8f8374',ped:'#9a8f80',stat:'#bcb4a6'};
const GND=[{x0:-3.5,x1:3.5,g0:-2,g1:5,h0:-0.25,h1:0,c:'floor',top:1},{x0:-3.5,x1:3.5,g0:5,g1:8,h0:0,h1:1,c:'terr',top:1}];
const OBJ=[
{x0:-1,x1:1,g0:4,g1:4.34,h0:0,h1:0.33,c:'stair'},
{x0:-1,x1:1,g0:4.34,g1:4.67,h0:0,h1:0.67,c:'stair'},
{x0:-1,x1:1,g0:4.67,g1:5,h0:0,h1:1,c:'stair'},
{x0:-3.5,x1:3.5,g0:8,g1:8.7,h0:1,h1:3.2,c:'wall',rel:1},
{x0:-3.5,x1:-2.5,g0:1,g1:2,h0:0,h1:3,c:'pillar',rel:1},
{x0:2.5,x1:3.5,g0:1,g1:2,h0:0,h1:3,c:'pillar',rel:1},
{x0:-3.5,x1:-2.5,g0:5.8,g1:6.8,h0:1,h1:4,c:'pillar',rel:1},
{x0:2.5,x1:3.5,g0:5.8,g1:6.8,h0:1,h1:4,c:'pillar',rel:1},
{x0:-0.6,x1:0.6,g0:6.7,g1:7.5,h0:1,h1:1.7,c:'ped',rel:1},
{x0:-0.3,x1:0.3,g0:6.95,g1:7.25,h0:1.7,h1:2.8,c:'stat',rel:1}];
const SPR=[];
function rgb(hx){return [parseInt(hx.substr(1,2),16),parseInt(hx.substr(3,2),16),parseInt(hx.substr(5,2),16)]}
function shade(hx,f,fog){const a=rgb(hx);let r=a[0]*f,g=a[1]*f,b=a[2]*f;if(fog){r+=(43-r)*fog;g+=(58-g)*fog;b+=(77-b)*fog}return 'rgb('+Math.max(0,Math.min(255,r|0))+','+Math.max(0,Math.min(255,g|0))+','+Math.max(0,Math.min(255,b|0))+')'}
function hs(a,b,c){let h=(a*374761393+b*668265263+c*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295}
function poly(c,q,fill,stroke,lw){c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||0.6;c.stroke()}}
function lerp3(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function facePt(f,u,v){return lerp3(lerp3(f[0],f[1],u),lerp3(f[3],f[2],u),v)}
function dist3(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}
function facesOf(b){const{x0,x1,g0,g1,h0,h1}=b;return [
{n:'top',nr:[0,0,1],p:[[x0,g0,h1],[x1,g0,h1],[x1,g1,h1],[x0,g1,h1]]},
{n:'front',nr:[0,-1,0],p:[[x0,g0,h0],[x1,g0,h0],[x1,g0,h1],[x0,g0,h1]]},
{n:'back',nr:[0,1,0],p:[[x1,g1,h0],[x0,g1,h0],[x0,g1,h1],[x1,g1,h1]]},
{n:'left',nr:[-1,0,0],p:[[x0,g1,h0],[x0,g0,h0],[x0,g0,h1],[x0,g1,h1]]},
{n:'right',nr:[1,0,0],p:[[x1,g0,h0],[x1,g1,h0],[x1,g1,h1],[x1,g0,h1]]}]}
const TONE={top:1,front:0.78,back:0.55,left:0.6,right:0.6};
const LGT=(()=>{const v=[-0.45,-0.55,0.7],m=Math.hypot(...v);return v.map(a=>a/m)})();
function area(q){let a=0;for(let i=0;i<q.length;i++){const p=q[i],n=q[(i+1)%q.length];a+=p[0]*n[1]-n[0]*p[1]}return a/2}
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[];for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}const up=[];for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}up.pop();lo.pop();return lo.concat(up)}
function tilesFace(P,f,tu,tv,brick,fn){const lu=dist3(f[0],f[1]),lv=dist3(f[0],f[3]);const nv=Math.max(1,Math.round(lv/tv)),nu=Math.max(1,Math.round(lu/tu));
for(let j=0;j<nv;j++){const v0=j/nv,v1=(j+1)/nv,sh=brick&&(j%2)?0.5:0;
for(let i=-1;i<nu;i++){let u0=(i+sh)/nu,u1=(i+1+sh)/nu;u0=Math.max(0,u0);u1=Math.min(1,u1);if(u1-u0<1e-4)continue;
const q=[facePt(f,u0,v0),facePt(f,u1,v0),facePt(f,u1,v1),facePt(f,u0,v1)].map(p=>P(p[0],p[1],p[2]));fn(q,i,j)}}}
function drawFace(c,P,b,fc,o,uid){
const q=fc.p.map(p=>P(p[0],p[1],p[2]));
const ar=area(q);if(ar>-0.4)return;
const dm=(q[0][3]+q[2][3])/2;
let tone=TONE[fc.n],fog=0;
if(o.style==='lit'){const nl=fc.nr[0]*LGT[0]+fc.nr[1]*LGT[1]+fc.nr[2]*LGT[2];tone=0.3+0.85*Math.max(0,nl);fog=Math.max(0,Math.min(0.55,(((q[0][3]+q[2][3])/2)+2)/16*0.55))}
const base=CL[b.c];
if(o.style==='flat'){
if(fc.n==='top'&&b.top){tilesFace(P,fc.p,1,1,false,(t,i,j)=>poly(c,t,shade(base,tone*(((i+j)&1)?0.9:1.04)),null))}
else poly(c,q,shade(base,tone),'rgba(0,0,0,0.25)',0.6);return}
const col=(t,i,j,tu)=>{const h=hs(i+uid*7,j,uid);const qh=Math.floor(h*3)/2;const f=tone*(0.9+0.14*qh);poly(c,t,shade(base,f,fog),shade(base,tone*0.55,fog),0.6)};
if(fc.n==='top'&&b.top){tilesFace(P,fc.p,1,1,false,(t,i,j)=>col(t,i,j))}
else if(b.c==='stair'||b.c==='stat'){poly(c,q,shade(base,tone,fog),shade(base,tone*0.55,fog),0.8)}
else{tilesFace(P,fc.p,0.5,0.25,true,(t,i,j)=>col(t,i,j))}}
function sprite(c,x,g,h,col,P){const q=P(x,g,h),hp=K*q[2],wp=hp*0.6,bh=hp*0.7,hr=hp*0.15;
c.fillStyle=col;c.fillRect(q[0]-wp/2,q[1]-bh,wp,bh);c.beginPath();c.arc(q[0],q[1]-bh-hr,hr,0,6.2832);c.fill();
c.strokeStyle='rgba(0,0,0,0.5)';c.lineWidth=0.8;c.strokeRect(q[0]-wp/2,q[1]-bh,wp,bh);c.fillStyle='#fff';c.fillRect(q[0]-1,q[1]-1,2,2)}
function render(c,P,o){
c.fillStyle='#1f242b';c.fillRect(0,0,PW,PH);
const k=o.k||1;
const objs=OBJ.filter(b=>o.only==='floor'?b.c==='stair':(o.only==='objects'?b.c!=='stair':true)).map(b=>b.rel&&k<1?Object.assign({},b,{g1:b.g0+(b.g1-b.g0)*k}):b);
const key=b=>P((b.x0+b.x1)/2,(b.g0+b.g1)/2,b.h1)[3];
(o.only==='objects'?[]:GND.slice()).sort((a,b)=>key(b)-key(a)).forEach((b,bi)=>{facesOf(b).forEach(fc=>{if(!o.full&&fc.n!=='top'&&fc.n!=='front')return;drawFace(c,P,b,fc,o,bi+1)})});
if(o.shadow){c.save();c.beginPath();GND.forEach(b=>{const t=[[b.x0,b.g0],[b.x1,b.g0],[b.x1,b.g1],[b.x0,b.g1]].map(p=>P(p[0],p[1],b.h1));t.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()});c.clip();
objs.forEach(b=>{if(b.c==='stair')return;const hh=b.h1-b.h0,dx=0.5*hh,dg=0.35*hh;const pts=[];[[b.x0,b.g0],[b.x1,b.g0],[b.x1,b.g1],[b.x0,b.g1]].forEach(p=>{pts.push(P(p[0],p[1],b.h0));pts.push(P(p[0]+dx,p[1]+dg,b.h0))});const hp=hull(pts.map(p=>[p[0],p[1]]));poly(c,hp,'rgba(0,0,0,0.3)',null)});c.restore()}
const L=[];
objs.forEach((b,i)=>L.push({t:'b',b,i,d:P((b.x0+b.x1)/2,(b.g0+b.g1)/2,b.h0)[3],h:b.h0}));
SPR.forEach(s=>L.push({t:'s',s,d:P(s.x,s.g,s.h)[3],h:s.h}));
L.sort((a,b)=>(b.d-a.d)||(a.h-b.h));
L.forEach(it=>{if(it.t==='b'){facesOf(it.b).forEach(fc=>{if(!o.full&&fc.n!=='top'&&fc.n!=='front')return;drawFace(c,P,it.b,fc,o,it.i+11)})}else sprite(c,it.s.x,it.s.g,it.s.h,it.s.col,P)});
if(o.guides)guides(c,P,o);

}
function ext(c,a,b,t0,t1,col){const dx=b[0]-a[0],dy=b[1]-a[1];c.strokeStyle=col;c.lineWidth=1;c.setLineDash([4,3]);c.beginPath();c.moveTo(a[0]+dx*t0,a[1]+dy*t0);c.lineTo(a[0]+dx*t1,a[1]+dy*t1);c.stroke();c.setLineDash([])}
function guides(c,P,o){
[-3.5,-1.5,1.5,3.5].forEach(x=>ext(c,P(x,-2,0),P(x,8,0),-0.2,12,'#EF9F27'));
[[-3.5,-2],[3.5,-2],[-3.5,8],[3.5,8]].forEach(p=>ext(c,P(p[0],p[1],0),P(p[0],p[1],3),-6,6,'#1D9E75'));
ext(c,P(-3.5,-2,0),P(3.5,-2,0),-4,5,'#D4537E');ext(c,P(-3.5,8,3.2),P(3.5,8,3.2),-4,5,'#D4537E')}
