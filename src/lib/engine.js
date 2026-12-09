import { SHAPE_IDS, SHAPE_D } from './shapes.js'
// Whiteboard engine: canvas drawing, selection, undo, images, export.
// React owns the UI; this owns the pixels. ui = { zoom, tool, toast, save }.
let CLIP=null // copied objects survive switching pages
export function createBoard(cv, ta, ui) {
const ctx=cv.getContext('2d');
let page=null,vx=0,vy=0,z=1,tool='select',dark=false,ptrs=new Map(),pasteN=0,laser=[],lastSi='',lastSc='',active=null,sel=new Set(),undo=[],redo=[],editing=null,edSnap='',mode=null,drag=null,space=false,st,q=0;
const ac=new AbortController(),on=(t,f)=>addEventListener(t,f,{signal:ac.signal});
const imgEls={},SH=SHAPE_IDS,SP={},uid=()=>Math.random().toString(36).slice(2,9),clamp=(a,b,v)=>Math.max(a,Math.min(b,v));
const TOUCH=typeof matchMedia!='undefined'&&matchMedia('(pointer: coarse)').matches?1.8:1; // bigger handles for fingers
const INK='#111827',DEF={c:INK,bg:'',k:4,ls:'solid',edge:'sharp',o:100,ff:'sans',b:false,i:false,s:24,al:'',dir:'auto',cu:false};
const FF={sans:'system-ui,-apple-system,"Segoe UI",sans-serif',serif:'Georgia,"Times New Roman",serif',mono:'ui-monospace,Menlo,Consolas,monospace',hand:'"Segoe Print","Bradley Hand","Comic Sans MS",cursive'};
const isRtl=o=>o.dir=='rtl'||(o.dir!='ltr'&&/[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/.test(o.v||''));
const fnt=o=>`${o.i?'italic ':''}${o.b?'bold ':''}${o.s}px ${FF[o.ff]||FF.sans}`;
const inkOf=c=>c===INK&&dark?'#ededed':c; // the default ink flips to light on the dark canvas
const dirty=()=>{clearTimeout(st);st=setTimeout(save,500)};
async function save(){clearTimeout(st);if(!page)return;page.updated=Date.now();const r=raster((w,h)=>Math.min(1,300/Math.max(w,h)),20);page.thumb=r?r.c.toDataURL('image/jpeg',.7):'';page.view={x:vx,y:vy,z};await ui.save(page)}
function setTool(t){tool=t;cv.style.cursor=t=='select'?'default':t=='hand'?'grab':t=='text'?'text':'crosshair';if(t!='select'&&!editing)sel=new Set();ui.tool(t);redraw()}
/* ---------- geometry ---------- */
function bb(o){if(o.p){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of o.p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return{x:a,y:b,w:c-a,h:d-b}}return{x:o.x,y:o.y,w:o.w,h:o.h}}
const ctr=o=>{const b=bb(o);return[b.x+b.w/2,b.y+b.h/2]};
const rot=(x,y,cx,cy,a)=>{const c=Math.cos(a),s=Math.sin(a),dx=x-cx,dy=y-cy;return[cx+dx*c-dy*s,cy+dx*s+dy*c]};
function rbb(o){const b=bb(o);if(!o.r)return b;const[cx,cy]=ctr(o),P=[[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]].map(([x,y])=>rot(x,y,cx,cy,o.r)),X=P.map(a=>a[0]),Y=P.map(a=>a[1]);return{x:Math.min(...X),y:Math.min(...Y),w:Math.max(...X)-Math.min(...X),h:Math.max(...Y)-Math.min(...Y)}}
function union(os){if(!os.length)return null;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const o of os){const r=rbb(o);a=Math.min(a,r.x);b=Math.min(b,r.y);c=Math.max(c,r.x+r.w);d=Math.max(d,r.y+r.h)}return{x:a,y:b,w:c-a,h:d-b}}
const selBox=()=>union(page.objs.filter(o=>sel.has(o.id)));
const PAD=6,HND=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
const skipH=(hx,hy,e)=>(!hx&&e.w*z<64)||(!hy&&e.h*z<64); // side handles vanish when the box is too small to fit them
const plusPos=(e,s)=>s=='t'?[e.x+e.w/2,e.y-20/z]:s=='b'?[e.x+e.w/2,e.y+e.h+20/z]:s=='l'?[e.x-20/z,e.y+e.h/2]:[e.x+e.w+20/z,e.y+e.h/2];
// The little + buttons on a selected shape: which side is under the pointer?
function plusAt(o,x,y){if(!(SH.includes(o.t)||o.t=='note'))return null;const b=bb(o),p=PAD/z,e={x:b.x-p,y:b.y-p,w:b.w+2*p,h:b.h+2*p},[cx,cy]=ctr(o),[lx,ly]=rot(x,y,cx,cy,-(o.r||0));
  for(const s of['t','r','b','l']){const[px,py]=plusPos(e,s);if(Math.hypot(lx-px,ly-py)<10*TOUCH/z)return s}return null}
const single=()=>sel.size==1?page.objs.find(o=>sel.has(o.id)):null;
// Which handle (if any) is under the pointer: 'rot', [hx,hy] for the 8 resize handles, or null.
function handleAt(o,x,y){const b=bb(o),p=PAD/z,[cx,cy]=ctr(o),[lx,ly]=rot(x,y,cx,cy,-(o.r||0)),e={x:b.x-p,y:b.y-p,w:b.w+2*p,h:b.h+2*p},t=9*TOUCH/z;
  if(o.t=='line'||o.t=='arrow')return null;
  if(Math.hypot(lx-cx,ly-(e.y-44/z))<t)return'rot';
  for(const[hx,hy]of HND)if(!skipH(hx,hy,e)&&Math.abs(lx-(e.x+(hx+1)/2*e.w))<t&&Math.abs(ly-(e.y+(hy+1)/2*e.h))<t)return[hx,hy];return null}
// Resize from any side or corner, in the object's own rotated frame, keeping the opposite side fixed.
function resizeH(d,x,y){let ns=0;const a=d.a,[hx,hy]=d.h,b0=bb(a),[cx,cy]=ctr(a),r=a.r||0,[lx,ly]=rot(x,y,cx,cy,-r);
  let nw=b0.w,nh=b0.h;
  if(hx)nw=Math.max(4,hx>0?lx-d.pad-b0.x:b0.x+b0.w-(lx+d.pad));
  if(hy)nh=Math.max(4,hy>0?ly-d.pad-b0.y:b0.y+b0.h-(ly+d.pad));
  if(a.t=='img'&&hx&&hy){const k=Math.max(nw/b0.w,nh/b0.h);nw=b0.w*k;nh=b0.h*k}
  ns=a.s;if(a.t=='text'){if(hy){const k=clamp(.2,8,nh/b0.h);ns=clamp(8,400,Math.round(a.s*k));if(hx)nw=Math.max(40,b0.w*k);nh=textH({...a,s:ns,w:nw})}else nh=textH({...a,w:nw})}
  const nx=hx<0?b0.x+b0.w-nw:b0.x,ny=hy<0?b0.y+b0.h-nh:b0.y,[mx,my]=rot(nx+nw/2,ny+nh/2,cx,cy,r),X=mx-nw/2,Y=my-nh/2,o=d.o;
  if(a.p)o.p=a.p.map(([px,py])=>[X+(b0.w?(px-b0.x)/b0.w:.5)*nw,Y+(b0.h?(py-b0.y)/b0.h:.5)*nh]);else{o.x=X;o.y=Y;o.w=nw;o.h=nh;if(a.t=='text')o.s=ns}}
function hover(e){if(tool!='select'||editing)return;const so=single();let c='default';if(so){const[x,y]=pt(e),h=handleAt(so,x,y);if(plusAt(so,x,y))c='pointer';if(h)c=h=='rot'?'grab':h[0]&&h[1]?(h[0]==h[1]?'nwse-resize':'nesw-resize'):h[0]?'ew-resize':'ns-resize'}cv.style.cursor=c}
const seg=(x,y,[ax,ay],[bx,by])=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;const t=l?clamp(0,1,((x-ax)*dx+(y-ay)*dy)/l):0;return Math.hypot(x-ax-t*dx,y-ay-t*dy)};
function hit(o,x,y,pad){
  if(o.r){const[cx,cy]=ctr(o);[x,y]=rot(x,y,cx,cy,-o.r)}
  if(o.p){const r=pad+o.k*(o.t=='hl'?2:.5);for(let i=0;i<o.p.length;i++)if(seg(x,y,o.p[i],o.p[i+1]||o.p[i])<=r)return true;return false}
  const b=bb(o),p=pad+o.k/2;if(!(x>=b.x-p&&x<=b.x+b.w+p&&y>=b.y-p&&y<=b.y+b.h+p))return false;
  if(SH.includes(o.t)&&!o.f&&!o.bg){const e=p*2;return!(x>b.x+e&&x<b.x+b.w-e&&y>b.y+e&&y<b.y+b.h-e)}
  return true}
const top=(x,y)=>[...page.objs].reverse().find(o=>hit(o,x,y,6/z));
function shift(o,dx,dy){if(o.p)o.p=o.p.map(([a,b])=>[a+dx,b+dy]);else{o.x+=dx;o.y+=dy}}
function wrap(o){ctx.font=fnt(o);const mw=o.t=='note'?o.w-24:SH.includes(o.t)?o.w*.8:o.w,r=[];for(const para of(o.v||'').split('\n')){let l='';for(const w of para.split(' ')){const t=l?l+' '+w:w;if(ctx.measureText(t).width>mw&&l){r.push(l);l=w}else l=t}r.push(l)}return r}
const textH=o=>wrap(o).length*o.s*1.3+8;
function scaleObj(o,a,B,sx,sy){if(a.p)o.p=a.p.map(([px,py])=>[B.x+(px-B.x)*sx,B.y+(py-B.y)*sy]);else{o.x=B.x+(a.x-B.x)*sx;o.y=B.y+(a.y-B.y)*sy;o.w=a.w*sx;o.h=a.h*sy}if(o.t=='text')o.h=textH(o)}

/* ---------- drawing ---------- */
const imgOf=o=>imgEls[o.i]||(imgEls[o.i]=Object.assign(new Image(),{src:page.imgs[o.i],onload:()=>redraw()}));
const hostOf=u=>{try{return new URL(u).hostname}catch{return u}};
function label(c,o,col){const L=wrap(o),lh=o.s*1.3;c.setLineDash([]);c.font=fnt(o);c.direction=isRtl(o)?'rtl':'ltr';c.textAlign='center';c.textBaseline='top';c.fillStyle=col;L.forEach((l,i)=>c.fillText(l,o.x+o.w/2,o.y+(o.h-L.length*lh)/2+i*lh))}
function draw(c,o){
  c.save();if(o.r){const[cx,cy]=ctr(o);c.translate(cx,cy);c.rotate(o.r);c.translate(-cx,-cy)}
  const A=(o.o??100)/100,col=inkOf(o.c),t=o.t,n=t=='note';c.strokeStyle=c.fillStyle=col;c.lineWidth=o.k;c.lineCap=c.lineJoin='round';c.globalAlpha=A;
  const dash=()=>{if(o.ls=='dash')c.setLineDash([o.k*3+4,o.k*2+4]);else if(o.ls=='dot')c.setLineDash([.1,o.k*2+3])};
  if(t=='pen'||t=='hl'){if(t=='hl'){c.globalAlpha=.35*A;c.lineWidth=o.k*4;c.lineCap='butt'}const p=o.p;c.beginPath();c.moveTo(p[0][0],p[0][1]);if(p.length==1)c.lineTo(p[0][0]+.01,p[0][1]);for(let i=1;i<p.length-1;i++)c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);if(p.length>1)c.lineTo(p[p.length-1][0],p[p.length-1][1]);c.stroke()}
  else if(t=='line'||t=='arrow'){const[[ax,ay],[bx,by]]=o.p,D={t:[0,-1],b:[0,1],l:[-1,0],r:[1,0]},dd=Math.max(30,Math.hypot(bx-ax,by-ay)*.4);
    // shortcut: curves bend by the anchor side only (a rotated shape's tilt is ignored)
    const c1=o.cu&&o.a0?[ax+D[o.a0][0]*dd,ay+D[o.a0][1]*dd]:[ax,ay],c2=o.cu&&o.a1?[bx+D[o.a1][0]*dd,by+D[o.a1][1]*dd]:[bx,by];
    dash();c.beginPath();c.moveTo(ax,ay);if(o.cu)c.bezierCurveTo(c1[0],c1[1],c2[0],c2[1],bx,by);else c.lineTo(bx,by);c.stroke();
    if(t=='arrow'){c.setLineDash([]);const f=o.cu&&(c2[0]!=bx||c2[1]!=by)?c2:[ax,ay],a=Math.atan2(by-f[1],bx-f[0]),h=10+o.k*2;c.beginPath();c.moveTo(bx-h*Math.cos(a-.5),by-h*Math.sin(a-.5));c.lineTo(bx,by);c.lineTo(bx-h*Math.cos(a+.5),by-h*Math.sin(a+.5));c.stroke()}}
  else if(SH.includes(t)){let P2=null;c.beginPath();
    if(t=='rect'){if(o.edge=='round'&&c.roundRect)c.roundRect(o.x,o.y,o.w,o.h,Math.min(24,Math.min(Math.abs(o.w),Math.abs(o.h))*.25));else c.rect(o.x,o.y,o.w,o.h)}
    else if(t=='ell')c.ellipse(o.x+o.w/2,o.y+o.h/2,Math.abs(o.w/2),Math.abs(o.h/2),0,0,7);
    else if(t=='tri'){c.moveTo(o.x+o.w/2,o.y);c.lineTo(o.x+o.w,o.y+o.h);c.lineTo(o.x,o.y+o.h);c.closePath()}
    else{P2=new Path2D();P2.addPath(SP[t]||(SP[t]=new Path2D(SHAPE_D[t])),new DOMMatrix([o.w/100,0,0,o.h/100,o.x,o.y]))}
    const fc=o.bg||(o.f?o.c:'');if(fc){c.save();c.globalAlpha=(o.bg?.4:.2)*A;c.fillStyle=inkOf(fc);P2?c.fill(P2):c.fill();c.restore()}dash();P2?c.stroke(P2):c.stroke();if(o.v&&o!==editing)label(c,o,o.tc?inkOf(o.tc):col)}
  else if(t=='embed'){c.beginPath();if(c.roundRect)c.roundRect(o.x,o.y,o.w,o.h,12);else c.rect(o.x,o.y,o.w,o.h);c.fillStyle=dark?'#1b1d24':'#f6f7f9';c.fill();c.lineWidth=2;c.strokeStyle=dark?'#4a4f61':'#c9ced9';c.stroke();
    c.fillStyle=dark?'#9aa3b8':'#6b7385';c.font='15px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o.u?hostOf(o.u):'Empty Web-Embed',o.x+o.w/2,o.y+o.h/2)}
  else if(t=='img'){const i=imgOf(o);if(i.complete&&i.naturalWidth)c.drawImage(i,o.x,o.y,o.w,o.h);else{c.fillStyle='#e5e7eb';c.fillRect(o.x,o.y,o.w,o.h)}}
  else if(t=='note'||t=='text'){
    if(n){c.globalAlpha=.3*A;c.fillRect(o.x,o.y,o.w,o.h);c.globalAlpha=A;c.lineWidth=1;c.strokeRect(o.x,o.y,o.w,o.h);c.beginPath();c.rect(o.x,o.y,o.w,o.h);c.clip()}
    if(o!==editing){const rtl=isRtl(o),al=o.al||(rtl?'right':'left'),pd=n?12:0,tx=al=='center'?o.x+o.w/2:al=='right'?o.x+o.w-pd:o.x+pd;c.font=fnt(o);c.direction=rtl?'rtl':'ltr';c.textBaseline='top';c.textAlign=al;c.fillStyle=n?(dark?'#e5e7eb':'#1f2937'):col;wrap(o).forEach((l,i)=>c.fillText(l,tx,o.y+(n?12:4)+i*o.s*1.3))}}
  c.restore()}
const redraw=()=>q||(q=requestAnimationFrame(()=>{q=0;paint()}));
function paint(){
  if(!page)return;reroute();const D=cv.width/(cv.clientWidth||1),W=cv.clientWidth,H=cv.clientHeight;
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=dark?'#121212':'#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.setTransform(D*z,0,0,D*z,D*vx,D*vy);
  if(z>.4){ctx.fillStyle=dark?'#2a2d36':'#d1d5db';const s=40,r=1.2/z;for(let x=Math.floor(-vx/z/s)*s;x<(W-vx)/z;x+=s)for(let y=Math.floor(-vy/z/s)*s;y<(H-vy)/z;y+=s)ctx.fillRect(x-r/2,y-r/2,r,r)}
  page.objs.forEach(o=>draw(ctx,o));
  if(laser.length){const now=performance.now(),L=900;laser=laser.filter(p=>now-p.t<L);ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='#ff2d2d';ctx.shadowBlur=14;ctx.strokeStyle=ctx.fillStyle='#ff3b30';
    for(let i=1;i<laser.length;i++){const a=laser[i-1],b=laser[i];if(b.s)continue;const age=1-(now-b.t)/L;ctx.globalAlpha=Math.max(0,age);ctx.lineWidth=(2+4*age)/z;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
    const h=laser[laser.length-1];if(h){const age=1-(now-h.t)/L;ctx.globalAlpha=Math.max(0,age);ctx.beginPath();ctx.arc(h.x,h.y,(3+3*age)/z,0,7);ctx.fill()}
    ctx.restore();if(laser.length)redraw()}
  if(drag&&drag.hot&&(mode=='shape'||mode=='endpoint')){const t=page.objs.find(v=>v.id==drag.hot);if(t){ctx.save();ctx.fillStyle='#fff';ctx.strokeStyle='#3b82f6';ctx.lineWidth=1.5/z;
    for(const s of['t','r','b','l']){const[ax,ay]=anchorPt(t,s);ctx.beginPath();ctx.arc(ax,ay,5/z,0,7);ctx.fill();ctx.stroke()}ctx.restore()}}
  ctx.save();ctx.strokeStyle='#3b82f6';ctx.lineWidth=1.5/z;ctx.setLineDash([6/z,4/z]);
  const so=single(),pd=PAD/z;
  (so&&so!==editing?[so]:[]).forEach(o=>{
    if(o===so&&(o.t=='line'||o.t=='arrow')){ctx.save();ctx.setLineDash([]);ctx.fillStyle='#fff';for(const[x,y]of o.p){ctx.beginPath();ctx.arc(x,y,6*TOUCH/z,0,7);ctx.fill();ctx.stroke()}ctx.restore();return}
    ctx.save();if(o.r){const[cx,cy]=ctr(o);ctx.translate(cx,cy);ctx.rotate(o.r);ctx.translate(-cx,-cy)}
    const b=bb(o),e={x:b.x-pd,y:b.y-pd,w:b.w+2*pd,h:b.h+2*pd};ctx.strokeRect(e.x,e.y,e.w,e.h);
    if(o===so){ctx.setLineDash([]);const hs=9*TOUCH/z,kx=e.x+e.w/2,ky=e.y-44/z;ctx.beginPath();ctx.moveTo(kx,e.y);ctx.lineTo(kx,ky);ctx.stroke();ctx.fillStyle='#fff';
      ctx.beginPath();ctx.arc(kx,ky,5*TOUCH/z,0,7);ctx.fill();ctx.stroke();
      for(const[hx,hy]of HND){if(skipH(hx,hy,e))continue;const px=e.x+(hx+1)/2*e.w-hs/2,py=e.y+(hy+1)/2*e.h-hs/2;ctx.fillRect(px,py,hs,hs);ctx.strokeRect(px,py,hs,hs)}
      if(SH.includes(o.t)||o.t=='note')for(const s of['t','r','b','l']){const[px,py]=plusPos(e,s),r=9*TOUCH/z;ctx.fillStyle='#dbeafe';ctx.beginPath();ctx.arc(px,py,r,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(px-r/2,py);ctx.lineTo(px+r/2,py);ctx.moveTo(px,py-r/2);ctx.lineTo(px,py+r/2);ctx.stroke()}}
    ctx.restore()});
  const B=selBox();ctx.fillStyle='#3b82f6';if(B&&sel.size>1){const p=PAD/z,kx=B.x+B.w/2,ky=B.y-p-24/z,h=10*TOUCH/z;ctx.setLineDash([6/z,4/z]);ctx.strokeRect(B.x-p,B.y-p,B.w+2*p,B.h+2*p);ctx.setLineDash([]);
    ctx.beginPath();ctx.moveTo(kx,B.y-p);ctx.lineTo(kx,ky);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(kx,ky,5*TOUCH/z,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#3b82f6';ctx.fillRect(B.x+B.w-h/2,B.y+B.h-h/2,h,h)}
  if(mode=='marquee'&&drag.mx!=null){ctx.setLineDash([]);ctx.globalAlpha=.12;ctx.fillRect(drag.x,drag.y,drag.mx-drag.x,drag.my-drag.y);ctx.globalAlpha=1;ctx.strokeRect(drag.x,drag.y,drag.mx-drag.x,drag.my-drag.y)}
  ctx.restore();ui.zoom(Math.round(z*100));emit()}

/* ---------- editing state ---------- */
function finish(s){if(JSON.stringify(page.objs)!==s){undo.push(s);if(undo.length>100)undo.shift();redo=[];dirty()}}
const restore=s=>{page.objs=JSON.parse(s);sel=new Set([...sel].filter(i=>page.objs.some(o=>o.id==i)));dirty();redraw()};
const doUndo=()=>{commitEdit();if(!undo.length)return;redo.push(JSON.stringify(page.objs));restore(undo.pop())};
const doRedo=()=>{commitEdit();if(!redo.length)return;undo.push(JSON.stringify(page.objs));restore(redo.pop())};
function apply(f){const s=JSON.stringify(page.objs);page.objs.forEach(o=>sel.has(o.id)&&f(o));finish(s);redraw()}
function del(){if(!sel.size)return;const s=JSON.stringify(page.objs);page.objs=page.objs.filter(o=>!sel.has(o.id));sel=new Set();finish(s);redraw()}
function dup(){if(!sel.size)return;const s0=JSON.stringify(page.objs),n=cloneObjs(page.objs.filter(o=>sel.has(o.id)),24,24);page.objs.push(...n);sel=new Set(n.map(o=>o.id));finish(s0);redraw()}
function edit(o,s0){editing=o;edSnap=s0;setTool('select');sel=new Set([o.id]);const n=o.t=='note',sh=SH.includes(o.t);ta.hidden=false;
  Object.assign(ta.style,{left:o.x*z+vx+'px',top:o.y*z+vy+'px',width:o.w*z+'px',height:Math.max(o.h,o.s*1.6)*z+'px',fontFamily:FF[o.ff]||FF.sans,fontSize:o.s*z+'px',fontWeight:o.b?'700':'400',fontStyle:o.i?'italic':'normal',textAlign:o.al||'start',lineHeight:'1.3',color:n?(dark?'#e5e7eb':'#1f2937'):inkOf(o.c),padding:`${(n?12:4)*z}px ${(n?12:0)*z}px 0 ${(n?12:0)*z}px`,background:'transparent',transform:`rotate(${o.r||0}rad)`,transformOrigin:'50% 50%'});
  if(sh)Object.assign(ta.style,{left:(o.x+o.w*.1)*z+vx+'px',width:o.w*.8*z+'px',textAlign:'center',padding:'0'});
  ta.dir=o.dir||'auto';ta.value=o.v||'';ta.focus();if(sh)fitTa(o);redraw()}
function fitTa(o){ta.style.height='0px';const h=ta.scrollHeight;ta.style.height=h+'px';ta.style.top=(o.y+o.h/2)*z+vy-h/2+'px'}
function commitEdit(){if(!editing)return;const o=editing;editing=null;o.v=ta.value;ta.hidden=true;
  if(o.t=='text'){if(!o.v.trim()){page.objs=page.objs.filter(x=>x!==o);sel=new Set()}else o.h=textH(o)}
  finish(edSnap);redraw()}
ta.oninput=()=>{if(editing&&SH.includes(editing.t))fitTa(editing)};ta.onblur=commitEdit;ta.onkeydown=e=>{if(e.key=='Escape')ta.blur()};

/* ---------- pointer input ---------- */
const pt=e=>{const r=cv.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;return[(sx-vx)/z,(sy-vy)/z,sx,sy]};
function erase(x,y){const n=page.objs.length;page.objs=page.objs.filter(o=>!hit(o,x,y,8/z));if(page.objs.length!=n)sel=new Set([...sel].filter(i=>page.objs.some(o=>o.id==i)))}
cv.onpointerdown=e=>{
  if(e.button>1)return;ptrs.set(e.pointerId,[e.clientX,e.clientY]);if(ptrs.size>2)return;
  if(ptrs.size==2){cv.setPointerCapture(e.pointerId);if(mode&&mode!='pinch'&&drag&&drag.snap!=null){page.objs=JSON.parse(drag.snap);sel=new Set([...sel].filter(i=>page.objs.some(o=>o.id==i)))}commitEdit();mode='pinch';const[a,b]=[...ptrs.values()];drag={cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,dist:Math.hypot(a[0]-b[0],a[1]-b[1])||1};redraw();return}
  commitEdit();active=null;cv.setPointerCapture(e.pointerId);
  const[x,y,sx,sy]=pt(e);drag={x,y,wx:x,wy:y,lx:sx,ly:sy,snap:JSON.stringify(page.objs)};
  if(e.button==1||tool=='hand'||space){mode='pan';return}
  const mk=(f)=>{const o={id:uid(),...DEF,...f};if(o.t=='note'&&o.c==INK)o.c='#eab308';page.objs.push(o);drag.o=o;return o};
  if(tool=='select'){
    const so=single(),B=selBox();
    if(so){
      if(so.p&&(so.t=='line'||so.t=='arrow'))for(const i of[0,1])if(Math.hypot(x-so.p[i][0],y-so.p[i][1])<12*TOUCH/z){mode='endpoint';drag.o=so;drag.i=i;return}
      const pl=plusAt(so,x,y);if(pl){addConnected(so,pl);return}
      const h=handleAt(so,x,y);if(h){drag.o=so;if(h=='rot')mode='rotate';else{mode='hresize';drag.h=h;drag.a=JSON.parse(JSON.stringify(so));drag.pad=PAD/z}return}}
    else if(B&&sel.size>1){const orig=()=>page.objs.filter(o=>sel.has(o.id)).map(o=>JSON.parse(JSON.stringify(o)));
      if(Math.hypot(x-(B.x+B.w/2),y-(B.y-(PAD+24)/z))<10*TOUCH/z){mode='grotate';drag.gc=[B.x+B.w/2,B.y+B.h/2];drag.a0=Math.atan2(y-drag.gc[1],x-drag.gc[0]);drag.orig=orig();return}
      if(Math.hypot(x-(B.x+B.w),y-(B.y+B.h))<14*TOUCH/z){mode='resize';drag.B=B;drag.orig=orig();return}}
    const o=top(x,y);
    if(o){const grp=page.objs.filter(v=>v===o||(o.g&&v.g==o.g)).map(v=>v.id);if(e.shiftKey)sel.has(o.id)?grp.forEach(i=>sel.delete(i)):grp.forEach(i=>sel.add(i));else if(!sel.has(o.id))sel=new Set(grp);mode='move'}
    else{if(!e.shiftKey)sel=new Set();mode='marquee'}
  }else if(tool=='eraser'){mode='erase';erase(x,y)}
  else if(tool=='laser'){mode='laser';laser.push({x,y,t:performance.now(),s:1})}
  else if(tool=='pen'||tool=='hl'){mk({t:tool,p:[[x,y]]});mode='draw'}
  else if(tool=='line'||tool=='arrow'){const m0=magnet(x,y);mk({t:tool,p:[[x,y],[x,y]],...(m0?{b0:m0.t.id,a0:m0.side}:{})});drag.hot=m0&&m0.t.id;mode='shape'}
  else if(SH.includes(tool)||tool=='embed'){mk({t:tool,x,y,w:0,h:0,...(tool=='embed'?{u:''}:{})});mode='shape'}
  else if(tool=='text'||tool=='note'){const n=tool=='note';mk({t:tool,k:1,x:n?x-100:x,y:n?y-100:y,w:n?200:260,h:n?200:0,s:n?Math.max(14,DEF.s-4):DEF.s,v:''});mode='text'}
  redraw()};
cv.onpointermove=e=>{
  if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(mode=='pinch'){const[a,b]=[...ptrs.values()];if(b){const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,dist=Math.hypot(a[0]-b[0],a[1]-b[1])||1,r=cv.getBoundingClientRect();vx+=cx-drag.cx;vy+=cy-drag.cy;zoomAt(cx-r.left,cy-r.top,dist/drag.dist);drag.cx=cx;drag.cy=cy;drag.dist=dist}return}
  if(!mode){hover(e);return}const[x,y,sx,sy]=pt(e),d=drag;
  if(!d.ub&&['rotate','hresize','resize','grotate','move'].includes(mode)){d.ub=1;unbind()}
  if(mode=='pan'){vx+=sx-d.lx;vy+=sy-d.ly}
  else if(mode=='move'){const dx=x-d.wx,dy=y-d.wy;page.objs.forEach(o=>sel.has(o.id)&&shift(o,dx,dy))}
  else if(mode=='resize'){let a=Math.max(.05,(x-d.B.x)/(d.B.w||1)),b=Math.max(.05,(y-d.B.y)/(d.B.h||1));if(d.orig.length==1&&d.orig[0].t=='img')b=a;d.orig.forEach(s=>scaleObj(page.objs.find(v=>v.id==s.id),s,d.B,a,b))}
  else if(mode=='laser')laser.push({x,y,t:performance.now()});
  else if(mode=='grotate'){const[cx,cy]=d.gc,st=Math.PI/12;let a=Math.atan2(y-cy,x-cx)-d.a0;const n=Math.round(a/st)*st;if(e.shiftKey||Math.abs(a-n)<.06)a=n;
    d.orig.forEach(src=>{const o=page.objs.find(v=>v.id==src.id);if(!o)return;Object.assign(o,JSON.parse(JSON.stringify(src)));unbindOne(o);const[ox,oy]=ctr(o),[nx,ny]=rot(ox,oy,cx,cy,a);shift(o,nx-ox,ny-oy);o.r=(o.r||0)+a})}
  else if(mode=='rotate'){const[cx,cy]=ctr(d.o),st=Math.PI/12;let a=Math.atan2(y-cy,x-cx)+Math.PI/2;const n=Math.round(a/st)*st;if(e.shiftKey||Math.abs(a-n)<.06)a=n;d.o.r=a}
  else if(mode=='hresize')resizeH(d,x,y);
  else if(mode=='endpoint'){const o=d.o,m=magnet(x,y,o['b'+(1-d.i)]);o.p[d.i]=[x,y];if(m){o['b'+d.i]=m.t.id;o['a'+d.i]=m.side;d.hot=m.t.id}else{delete o['b'+d.i];delete o['a'+d.i];d.hot=null}}
  else if(mode=='draw'){const l=d.o.p[d.o.p.length-1];if(Math.hypot(x-l[0],y-l[1])>1.5/z)d.o.p.push([x,y])}
  else if(mode=='shape'){const o=d.o;if(o.p){const m=magnet(x,y,o.b0);o.p[1]=[x,y];if(m){o.b1=m.t.id;o.a1=m.side;d.hot=m.t.id}else{delete o.b1;delete o.a1;d.hot=null}}else{o.w=x-d.x;o.h=y-d.y}}
  else if(mode=='marquee'){d.mx=x;d.my=y;const r={x:Math.min(d.x,x),y:Math.min(d.y,y),w:Math.abs(x-d.x),h:Math.abs(y-d.y)};sel=expand(new Set(page.objs.filter(o=>{const b=rbb(o);return b.x<r.x+r.w&&b.x+b.w>r.x&&b.y<r.y+r.h&&b.y+b.h>r.y}).map(o=>o.id)))}
  else if(mode=='erase')erase(x,y);
  if(['move','resize','hresize','rotate','grotate'].includes(mode))reroute();
  d.wx=x;d.wy=y;d.lx=sx;d.ly=sy;redraw()};
cv.onpointerup=cv.onpointercancel=e=>{
  ptrs.delete(e.pointerId);if(mode=='pinch'){if(ptrs.size<2)mode=null;return}
  const m=mode,d=drag;mode=null;if(!m)return;
  if(m=='shape'){const o=d.o,drop=()=>page.objs=page.objs.filter(v=>v!==o);
    if(o.p){if(Math.hypot(o.p[1][0]-o.p[0][0],o.p[1][1]-o.p[0][1])<3)drop()}
    else{if(o.w<0){o.x+=o.w;o.w=-o.w}if(o.h<0){o.y+=o.h;o.h=-o.h}if(o.w<3&&o.h<3){if(o.t=='embed'){o.w=480;o.h=320}else drop()}if(o.t=='embed'&&page.objs.includes(o)){sel=new Set([o.id]);setTool('select')}}}
  if(m=='text'){edit(d.o,d.snap);return}
  if(m=='marquee'||m=='pan'||m=='laser'){redraw();return}
  finish(d.snap);redraw()};
cv.ondblclick=e=>{const[x,y]=pt(e),o=top(x,y)||target(x,y);if(o&&(o.t=='text'||o.t=='note'||SH.includes(o.t)))edit(o,JSON.stringify(page.objs));else if(o&&o.t=='embed'&&o.u){active=o.id;redraw()}};
function zoomAt(mx,my,f){const nz=clamp(.1,5,z*f);vx=mx-(mx-vx)*nz/z;vy=my-(my-vy)*nz/z;z=nz;redraw()}
cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*.01));else{vx-=e.deltaX;vy-=e.deltaY;redraw()}},{passive:false});
function fit(){const B=union(page.objs),W=cv.clientWidth,H=cv.clientHeight;if(!B){z=1;vx=W/2;vy=H/2}else{z=clamp(.1,2,Math.min(W/(B.w+120),H/(B.h+120)));vx=W/2-(B.x+B.w/2)*z;vy=H/2-(B.y+B.h/2)*z}redraw()}
function size(){const D=devicePixelRatio||1,r=cv.getBoundingClientRect();cv.width=Math.round(r.width*D);cv.height=Math.round(r.height*D);redraw()}
const ro=new ResizeObserver(size);ro.observe(cv.parentElement);

/* ---------- images ---------- */
async function addFiles(fs,at){
  let n=0;for(const f of fs){if(!f.type.startsWith('image/'))continue;const s0=JSON.stringify(page.objs);
    try{const u=URL.createObjectURL(f),im=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});URL.revokeObjectURL(u);
      const m=Math.min(1,2400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      const png=/png|gif|webp/.test(f.type),i=uid();page.imgs[i]=c.toDataURL(png?'image/png':'image/jpeg',.9);ui.img(page.id,i,page.imgs[i]);
      const sc=Math.min(400/z,Math.max(c.width,c.height))/Math.max(c.width,c.height),w=c.width*sc,h=c.height*sc,[cx,cy]=at||[(cv.clientWidth/2-vx)/z,(cv.clientHeight/2-vy)/z],o={id:uid(),t:'img',i,x:cx-w/2+n*30,y:cy-h/2+n*30,w,h,k:1,c:'#000'};
      page.objs.push(o);sel=new Set([o.id]);n++;finish(s0)}
    catch{ui.toast('Couldn’t read that image.')}}
  setTool('select');redraw()}
cv.parentElement.ondragover=e=>e.preventDefault();
cv.parentElement.ondrop=e=>{e.preventDefault();const[x,y]=pt(e);addFiles([...e.dataTransfer.files],[x,y])};
on('paste',e=>{if(!page||e.target.tagName=='INPUT'||e.target==ta)return;const f=[...e.clipboardData.files];if(f.length)addFiles(f);else if(CLIP){e.preventDefault();pasteObjs()}});

/* ---------- export ---------- */
function raster(f,pad=40){const B=union(page.objs);if(!B)return null;const w=B.w+pad*2,h=B.h+pad*2,s=f(w,h),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));const g=c.getContext('2d');g.fillStyle=dark?'#121212':'#fff';g.fillRect(0,0,c.width,c.height);g.setTransform(s,0,0,s,(pad-B.x)*s,(pad-B.y)*s);page.objs.forEach(o=>draw(g,o));return{c,w,h}}
async function saveFile(n,b){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function exp(kind){
  commitEdit();if(!page.objs.length)return ui.toast('This page is empty.');
  await Promise.all(page.objs.filter(o=>o.t=='img').map(o=>{const i=imgOf(o);return i.complete?0:new Promise(r=>i.addEventListener('load',r))}));
  const r=raster((w,h)=>Math.min(2,8000/Math.max(w,h))),name=(page.name||'page').replace(/[\\/:*?"<>|]+/g,'').trim()||'page';
  try{let b;if(kind=='png')b=await new Promise(res=>r.c.toBlob(res,'image/png'));
    else{const d=new (await import('jspdf')).jsPDF({orientation:r.w>r.h?'l':'p',unit:'px',format:[r.w,r.h]});d.addImage(r.c.toDataURL('image/jpeg',.92),'JPEG',0,0,r.w,r.h);b=d.output('blob')}
    await saveFile(name+'.'+kind,b)}catch(e){if(e?.code!='declined')ui.toast('Export failed.')}}


const TX=o=>o.t=='text'||o.t=='note'||SH.includes(o.t); // shapes carry a text label too
const REL={c:o=>o.t!='img'&&o.t!='embed',bg:o=>SH.includes(o.t),k:o=>o.p||SH.includes(o.t),ls:o=>SH.includes(o.t)||o.t=='line'||o.t=='arrow',edge:o=>o.t=='rect',o:()=>true,ff:TX,b:TX,i:TX,s:TX,al:TX,dir:TX,cu:o=>o.t=='arrow'};
function setStyle(p){Object.assign(DEF,p);if(sel.size)apply(o=>{for(const k in p)if(REL[k](o))o[k]=p[k];if(o.t=='text')o.h=textH(o)});redraw()}
function layer(d){const s0=JSON.stringify(page.objs),a=page.objs,S=o=>sel.has(o.id);
  if(d=='front')page.objs=[...a.filter(o=>!S(o)),...a.filter(S)];
  else if(d=='back')page.objs=[...a.filter(S),...a.filter(o=>!S(o))];
  else if(d=='fwd'){for(let i=a.length-2;i>=0;i--)if(S(a[i])&&!S(a[i+1]))[a[i],a[i+1]]=[a[i+1],a[i]]}
  else{for(let i=1;i<a.length;i++)if(S(a[i])&&!S(a[i-1]))[a[i],a[i-1]]=[a[i-1],a[i]]}
  finish(s0);redraw()}
const setDark=b=>{dark=b;redraw()};
function setUrl(id,raw){const o=page.objs.find(v=>v.id==id);if(!o)return;let u=raw.trim();if(u&&!/^https?:\/\//i.test(u))u='https://'+u;
  try{const L=new URL(u),h=L.hostname.replace(/^www\./,'');if(!/^https?:$/.test(L.protocol))throw 0;
    if(h=='youtube.com'&&L.pathname=='/watch'&&L.searchParams.get('v'))u='https://www.youtube.com/embed/'+L.searchParams.get('v');
    else if(h=='youtu.be')u='https://www.youtube.com/embed/'+L.pathname.slice(1)}
  catch{if(u){ui.toast('That doesn’t look like a web address.');return}}
  const s0=JSON.stringify(page.objs);o.u=u;finish(s0);redraw()}
// Tell React what the side panel and the embed overlay need (only when something changed).
function emit(){
  const so=page.objs.filter(o=>sel.has(o.id)),f=so[0],g=(k)=>so.length?(f[k]??DEF[k]):DEF[k];
  const si=JSON.stringify({show:so.length>0||['pen','hl','line','arrow','text','note',...SH].includes(tool),n:so.length,
    kinds:so.length?[...new Set(so.map(o=>o.t))]:[tool],c:g('c'),bg:g('bg'),k:g('k'),ls:g('ls'),edge:g('edge'),op:g('o'),ff:g('ff'),b:g('b'),i:g('i'),s:g('s'),al:g('al'),dir:g('dir'),cu:g('cu'),grouped:so.some(o=>o.g)});
  if(si!==lastSi){lastSi=si;ui.style(JSON.parse(si))}
  const em=page.objs.filter(o=>o.t=='embed').map(o=>({id:o.id,x:o.x,y:o.y,w:o.w,h:o.h,r:o.r||0,u:o.u||''})),sg=single(),live=em.length>0;
  const sc={vx:live?vx:0,vy:live?vy:0,z:live?z:1,active,selId:sg&&sg.t=='embed'?sg.id:null,embeds:em},ss=JSON.stringify(sc);
  if(ss!==lastSc){lastSc=ss;ui.scene(sc)}}
const BIND=[...SH,'note','text','img','embed'];
const anchorPt=(t,s)=>{const b=bb(t),[cx,cy]=ctr(t),p={t:[cx,b.y],b:[cx,b.y+b.h],l:[b.x,cy],r:[b.x+b.w,cy]}[s];return rot(p[0],p[1],cx,cy,t.r||0)};
// Magnet: near a shape, snap to the closest of its four side-middle points.
function magnet(x,y,skip){let best=null,bd=1e9;
  for(const t of page.objs){if(t.id==skip||!BIND.includes(t.t))continue;const b=bb(t),[cx,cy]=ctr(t),[lx,ly]=rot(x,y,cx,cy,-(t.r||0)),m=28/z;
    if(lx<b.x-m||lx>b.x+b.w+m||ly<b.y-m||ly>b.y+b.h+m)continue;
    for(const[s,ax,ay]of[['t',cx,b.y],['b',cx,b.y+b.h],['l',b.x,cy],['r',b.x+b.w,cy]]){const d=Math.hypot(lx-ax,ly-ay);if(d<bd){bd=d;best={t,side:s}}}}
  return best}
// The + buttons: copy the shape in that direction and join the two with an arrow.
function addConnected(o,side){const s0=JSON.stringify(page.objs),b=bb(o),gap=70,vec={r:[b.w+gap,0],l:[-(b.w+gap),0],b:[0,b.h+gap],t:[0,-(b.h+gap)]}[side],[ox,oy]=rot(vec[0],vec[1],0,0,o.r||0);
  const n=cloneObjs([o],ox,oy)[0];delete n.g;delete n.b0;delete n.b1;n.v='';
  const a={id:uid(),...DEF,k:2,ls:'solid',t:'arrow',p:[[0,0],[0,0]],b0:o.id,a0:side,b1:n.id,a1:{r:'l',l:'r',t:'b',b:'t'}[side]};
  page.objs.push(n,a);sel=new Set([n.id]);finish(s0);redraw()}
// Drop a template onto the page, centred in view. Objects without an id get one; ids inside it are remapped.
function insertObjs(list){const s0=JSON.stringify(page.objs),base=list.map(o=>({c:INK,bg:'',k:2,ls:'solid',edge:'sharp',o:100,ff:'sans',s:14,al:'',dir:'auto',...JSON.parse(JSON.stringify(o)),id:o.id||uid()})),n=cloneObjs(base,0,0),U=union(n.filter(o=>!(o.p&&o.b0)));
  const cx=(cv.clientWidth/2-vx)/z,cy=(cv.clientHeight/2-vy)/z;n.forEach(o=>shift(o,cx-(U.x+U.w/2),cy-(U.y+U.h/2)));
  page.objs.push(...n);sel=new Set(n.map(o=>o.id));finish(s0);redraw()}
const target=(x,y)=>[...page.objs].reverse().find(o=>BIND.includes(o.t)&&(()=>{const b=bb(o),[cx,cy]=ctr(o),[lx,ly]=rot(x,y,cx,cy,-(o.r||0)),p=8/z;return lx>=b.x-p&&lx<=b.x+b.w+p&&ly>=b.y-p&&ly<=b.y+b.h+p})());
// Where a line from the shape's centre toward (px,py) leaves the shape.
function edge(t,px,py){const b=bb(t),[cx,cy]=ctr(t),r=t.r||0,[lx,ly]=rot(px,py,cx,cy,-r),dx=lx-cx,dy=ly-cy,hw=b.w/2+4,hh=b.h/2+4;if(!dx&&!dy)return[cx,cy];
  const k=t.t=='ell'?1/Math.hypot(dx/hw,dy/hh):1/Math.max(Math.abs(dx)/hw,Math.abs(dy)/hh);return rot(cx+dx*k,cy+dy*k,cx,cy,r)}
// Connector ends stick to their shapes: recomputed every frame, so moving a shape drags its arrows along.
function reroute(){const get=id=>page.objs.find(v=>v.id==id);
  for(const o of page.objs){if(!o.p||(!o.b0&&!o.b1))continue;const t=[o.b0&&get(o.b0),o.b1&&get(o.b1)];if(o.b0&&!t[0]){delete o.b0;delete o.a0}if(o.b1&&!t[1]){delete o.b1;delete o.a1}
    for(const i of[0,1]){if(!t[i])continue;const oth=t[1-i]?ctr(t[1-i]):o.p[1-i];o.p[i]=o['a'+i]?anchorPt(t[i],o['a'+i]):edge(t[i],oth[0],oth[1])}}}
const unbindOne=o=>{if(o.b0&&!sel.has(o.b0)){delete o.b0;delete o.a0}if(o.b1&&!sel.has(o.b1)){delete o.b1;delete o.a1}};
const unbind=()=>page.objs.forEach(o=>{if(sel.has(o.id)&&o.p)unbindOne(o)});
const expand=S=>{const gs=new Set(page.objs.filter(o=>S.has(o.id)&&o.g).map(o=>o.g));return gs.size?new Set([...S,...page.objs.filter(o=>gs.has(o.g)).map(o=>o.id)]):S};
function group(){if(sel.size<2)return;const s0=JSON.stringify(page.objs),g=uid();page.objs.forEach(o=>{if(sel.has(o.id))o.g=g});finish(s0);redraw()}
function ungroup(){const s0=JSON.stringify(page.objs);page.objs.forEach(o=>{if(sel.has(o.id))delete o.g});finish(s0);redraw()}
function cloneObjs(list,dx,dy){const map={},gm={};list.forEach(o=>{map[o.id]=uid()});
  return list.map(o=>{const c=JSON.parse(JSON.stringify(o));c.id=map[o.id];if(c.g)c.g=gm[c.g]||(gm[c.g]=uid());
    for(const k of['b0','b1'])if(c[k])map[c[k]]?c[k]=map[c[k]]:delete c[k];shift(c,dx,dy);return c})}
function copy(){const os=page.objs.filter(o=>sel.has(o.id));CLIP={objs:JSON.parse(JSON.stringify(os)),imgs:Object.fromEntries(os.filter(o=>o.t=='img').map(o=>[o.i,page.imgs[o.i]]))};pasteN=0;ui.toast('Copied')}
function pasteObjs(){const s0=JSON.stringify(page.objs),k=++pasteN*24;
  for(const[i,d]of Object.entries(CLIP.imgs))if(d&&!page.imgs[i]){page.imgs[i]=d;ui.img(page.id,i,d)}
  const n=cloneObjs(CLIP.objs,k,k);page.objs.push(...n);sel=new Set(n.map(o=>o.id));finish(s0);redraw()}
const imageIds=()=>new Set(page.objs.filter(o=>o.t=='img').map(o=>o.i));
const snapshot=()=>{commitEdit();const ids=imageIds();return{name:page.name,objs:page.objs,imgs:Object.fromEntries(Object.entries(page.imgs).filter(([k])=>ids.has(k))),view:{x:vx,y:vy,z}}};
function load(p){p.imgs=p.imgs||{};page=p;lastSi=lastSc='';active=null;undo=[];redo=[];sel=new Set();editing=null;size();if(p.view){vx=p.view.x;vy=p.view.y;z=p.view.z}else fit();setTool('select');redraw()}
on('keydown',e=>{
  if(!page||e.target==ta||e.target.tagName=='INPUT')return;const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(k==' '){space=true;e.preventDefault()}
  else if(m&&k=='z'){e.preventDefault();e.shiftKey?doRedo():doUndo()}else if(m&&k=='y'){e.preventDefault();doRedo()}
  else if(m&&k=='d'){e.preventDefault();dup()}else if(m&&k=='g'){e.preventDefault();e.shiftKey?ungroup():group()}else if(m&&k=='c'&&sel.size)copy();else if(m&&k=='x'&&sel.size){copy();del()}else if(m&&k=='a'){e.preventDefault();sel=new Set(page.objs.map(o=>o.id));redraw()}
  else if(k=='r'&&!m&&sel.size){apply(o=>{o.r=(o.r||0)+(e.shiftKey?-1:1)*Math.PI/4})}
  else if(k=='delete'||k=='backspace'){e.preventDefault();del()}else if(k=='escape'){sel=new Set();active=null;redraw()}});
on('keyup',e=>{if(e.key==' ')space=false});
on('pagehide',()=>{if(page)save()});
return{load,save,setTool,setStyle,layer,setDark,setUrl,insertObjs,group,ungroup,snapshot,imageIds,undo:doUndo,redo:doRedo,dup,del,fit,exp,
  addFiles:fs=>addFiles(fs),zoomBy:f=>zoomAt(cv.clientWidth/2,cv.clientHeight/2,f),rename:n=>{page.name=n;dirty()},
  destroy(){ac.abort();ro.disconnect();clearTimeout(st)}}
}
