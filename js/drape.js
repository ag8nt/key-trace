// Curtain background for the Key Trace section: a WebGL cloth that sways in a breeze, reacts to the mouse and can be grabbed.
// Ported from the DrapeBackground component (kokonutui, MIT, @dorianbaffier) to plain JS. Colors come from --drape-lit and --drape-shade, so the theme switch recolors it.
// shortcut: no React, so the options are the three constants below; turn WIND to 0 for a still curtain.
(()=>{
const WIND=1,PLEAT=34,INTERACTIVE=true;
const root=document.getElementById('kt'),canvas=document.getElementById('drape');if(!root||!canvas)return;
const gl=canvas.getContext('webgl',{antialias:true}),probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
if(!gl||!probe)return;
// Simulation, in px and seconds, stepped at a fixed rate so it behaves the same at any refresh rate.
const STEP=1/60,GRAVITY=980,DAMPING=.986,ITERATIONS=4,COLUMNS=46,MIN_CELL=16,GATHER=.8,PLEAT_PERIOD=4,HAND_RADIUS=120,HAND_PUSH=7,HAND_DRAG=2.4,BEND=.35,FOCAL=1400,REST=.02;
// Links between neighbours hold the weave; skip-one links give it body, so it folds in curves instead of creasing.
function createLinks(cols,rows,rest){const links=[],lengths=[],stiffness=[];
 const link=(a,b,l,s)=>{links.push(a,b);lengths.push(l);stiffness.push(s)};
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*cols+i;
  if(i+1<cols&&j>0)link(a,a+1,rest,1);if(j+1<rows)link(a,a+cols,rest,1);
  if(i+2<cols&&j>0)link(a,a+2,rest*2,BEND);if(j+2<rows)link(a,a+cols*2,rest*2,BEND)}
 return{links,lengths,stiffness}}
function createCloth(width,height,pleat){
 const rest=Math.max(MIN_CELL,width*1.16/COLUMNS/GATHER),spacing=rest*GATHER,cols=Math.ceil(width*1.16/spacing)+1,rows=Math.ceil(height*1.12/rest)+1;
 const left=(width-(cols-1)*spacing)/2,top=-rest*.5,pos=new Float32Array(cols*rows*3),pinned=new Uint8Array(cols*rows),pins=new Float32Array(cols*3);
 // Folds a little uneven, as a hand-gathered curtain hangs.
 const folds=Array.from({length:cols},(_,i)=>{let ph=0;for(let c=0;c<i;c++)ph+=Math.PI*2/PLEAT_PERIOD*(1+.3*Math.sin(c*.9));return pleat*Math.sin(ph)*(.8+.2*Math.cos(i*.37))});
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=(j*cols+i)*3,z=folds[i];pos[k]=left+i*spacing;pos[k+1]=top+j*rest;pos[k+2]=z;if(j===0){pinned[i]=1;pins.set([pos[k],pos[k+1],z],i*3)}}
 const{links,lengths,stiffness}=createLinks(cols,rows,rest);
 return{cols,rows,rest,pos,prev:pos.slice(),pinned,pins,links:Uint32Array.from(links),lengths:Float32Array.from(lengths),stiffness:Float32Array.from(stiffness)}}
const accel=[0,0,0];
// Gravity, the breeze and the hand, acting on a point at (x, y).
function accelerate(x,y,f){const{time,wind,hand}=f;accel[0]=0;accel[1]=GRAVITY;accel[2]=0;
 if(wind>0){const gust=Math.sin(x*.006+time*.9)*.6+Math.sin(x*.013-time*1.7+y*.004)*.4,swell=.6+.4*Math.sin(time*.35);
  accel[2]+=gust*swell*wind*260*(y/600);accel[0]+=Math.sin(time*.5+y*.003)*wind*30}
 if(hand.on){const dx=x-hand.x,dy=y-hand.y,d2=dx*dx+dy*dy;
  if(d2<HAND_RADIUS*HAND_RADIUS){const fall=1-Math.sqrt(d2)/HAND_RADIUS,s=fall*fall;accel[2]+=s*HAND_PUSH*1000;accel[0]+=s*hand.vx*HAND_DRAG*60;accel[1]+=s*hand.vy*HAND_DRAG*60}}
 return accel}
// Verlet step: move every free point under its forces.
function integrate(c,f){const{pos,prev,pinned}=c,dt2=STEP*STEP;let motion=0;
 for(let n=0;n<pinned.length;n++){if(pinned[n])continue;const k=n*3,x=pos[k],y=pos[k+1],z=pos[k+2],[ax,ay,az]=accelerate(x,y,f);
  const vx=(x-prev[k])*DAMPING,vy=(y-prev[k+1])*DAMPING,vz=(z-prev[k+2])*DAMPING;
  prev[k]=x;prev[k+1]=y;prev[k+2]=z;pos[k]=x+vx+ax*dt2;pos[k+1]=y+vy+ay*dt2;pos[k+2]=z+vz+az*dt2;
  motion+=Math.abs(vx)+Math.abs(vy)+Math.abs(vz)}
 return motion/pinned.length}
function relax(c,grab){const{pos,pinned,links,lengths,stiffness,pins}=c;
 for(let it=0;it<ITERATIONS;it++){
  for(let l=0;l<lengths.length;l++){const a=links[l*2],b=links[l*2+1],ka=a*3,kb=b*3,dx=pos[kb]-pos[ka],dy=pos[kb+1]-pos[ka+1],dz=pos[kb+2]-pos[ka+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1,diff=(d-lengths[l])/d;
   if(stiffness[l]<1&&diff>0)continue; // bend links only resist being squeezed, so folds stay soft
   const wa=1-pinned[a],wb=1-pinned[b],s=diff*stiffness[l]/(wa+wb);
   pos[ka]+=dx*s*wa;pos[ka+1]+=dy*s*wa;pos[ka+2]+=dz*s*wa;pos[kb]-=dx*s*wb;pos[kb+1]-=dy*s*wb;pos[kb+2]-=dz*s*wb}
  if(grab){const k=grab.index*3;pos[k]=grab.x;pos[k+1]=grab.y}
  for(let i=0;i<c.cols;i++)pos.set(pins.subarray(i*3,i*3+3),i*3)}}
// Interleaved position and normal for every point, for the GPU.
function writeVertices(c,out){const{cols,rows,pos}=c;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const n=j*cols+i,l=(j*cols+Math.max(i-1,0))*3,r=(j*cols+Math.min(i+1,cols-1))*3,u=(Math.max(j-1,0)*cols+i)*3,d=(Math.min(j+1,rows-1)*cols+i)*3;
  const ax=pos[r]-pos[l],ay=pos[r+1]-pos[l+1],az=pos[r+2]-pos[l+2],bx=pos[d]-pos[u],by=pos[d+1]-pos[u+1],bz=pos[d+2]-pos[u+2];
  let nx=by*az-bz*ay,ny=bz*ax-bx*az,nz=bx*ay-by*ax;const len=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=len;ny/=len;nz/=len;
  const o=n*6;out[o]=pos[n*3];out[o+1]=pos[n*3+1];out[o+2]=pos[n*3+2];out[o+3]=nx;out[o+4]=ny;out[o+5]=nz}}
const VERTEX=`
attribute vec3 aPos;
attribute vec3 aNormal;
uniform vec2 uSize;
uniform float uFocal;
varying vec3 vNormal;
void main() {
  float s = uFocal / (uFocal + aPos.z);
  vec2 p = uSize * 0.5 + (aPos.xy - uSize * 0.5) * s;
  gl_Position = vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, clamp(aPos.z / 4000.0, -1.0, 1.0), 1.0);
  vNormal = aNormal;
}`;
// Soft wrapped light from the top left and a satin sheen, blended between two theme colors.
const FRAGMENT=`
precision mediump float;
uniform vec3 uLit;
uniform vec3 uShade;
varying vec3 vNormal;
void main() {
  vec3 n = normalize(vNormal);
  if (n.z > 0.0) n = -n;
  vec3 light = normalize(vec3(-0.45, -0.55, -0.7));
  float diffuse = max(dot(n, light), 0.0);
  float wrap = diffuse * 0.8 + 0.2;
  float sheen = pow(max(dot(reflect(-light, n), vec3(0.0, 0.0, -1.0)), 0.0), 18.0);
  float t = clamp(wrap * wrap + sheen * 0.15, 0.0, 1.0);
  gl_FragColor = vec4(mix(uShade, uLit, t), 1.0);
}`;
function compile(type,src){const s=gl.createShader(type);if(!s)return null;gl.shaderSource(s,src);gl.compileShader(s);return s}
function createRenderer(){const program=gl.createProgram(),vs=compile(gl.VERTEX_SHADER,VERTEX),fs=compile(gl.FRAGMENT_SHADER,FRAGMENT);
 if(!(program&&vs&&fs))return null;gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
 gl.useProgram(program);const vb=gl.createBuffer(),ib=gl.createBuffer(),aPos=gl.getAttribLocation(program,'aPos'),aNormal=gl.getAttribLocation(program,'aNormal');
 gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.enableVertexAttribArray(aPos);gl.enableVertexAttribArray(aNormal);
 gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aNormal,3,gl.FLOAT,false,24,12);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 return{uSize:gl.getUniformLocation(program,'uSize'),uFocal:gl.getUniformLocation(program,'uFocal'),uLit:gl.getUniformLocation(program,'uLit'),uShade:gl.getUniformLocation(program,'uShade'),
  setMesh(cols,rows){const idx=new Uint16Array((cols-1)*(rows-1)*6);let o=0;
   for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const a=j*cols+i;idx.set([a,a+1,a+cols,a+1,a+cols+1,a+cols],o);o+=6}
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);return idx.length}}}
// Any CSS color as 0-1 RGB, via a 1px canvas.
function toRgb(color){probe.clearRect(0,0,1,1);probe.fillStyle=color;probe.fillRect(0,0,1,1);const[r,g,b]=probe.getImageData(0,0,1,1).data;return[r/255,g/255,b/255]}

const renderer=createRenderer();if(!renderer)return;
const reduceMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
const forces={time:0,wind:reduceMotion?0:WIND,hand:{x:0,y:0,vx:0,vy:0,on:false},grab:null};
let width=0,height=0,cloth=null,vertices=new Float32Array(0),indexCount=0,raf=0,last=0,carry=0,quiet=0,visible=true,colorKey='';
const readColors=()=>{const cs=getComputedStyle(root),lit=cs.getPropertyValue('--drape-lit').trim(),shade=cs.getPropertyValue('--drape-shade').trim();
 if(lit+'|'+shade===colorKey)return false;colorKey=lit+'|'+shade;gl.uniform3fv(renderer.uLit,toRgb(lit));gl.uniform3fv(renderer.uShade,toRgb(shade));return true};
const draw=()=>{if(!cloth)return;writeVertices(cloth,vertices);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,indexCount,gl.UNSIGNED_SHORT,0)};
const build=()=>{const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);width=rect.width;height=rect.height;if(width<2||height<2)return;
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(renderer.uSize,width,height);gl.uniform1f(renderer.uFocal,FOCAL);
 cloth=createCloth(width,height,PLEAT);vertices=new Float32Array(cloth.cols*cloth.rows*6);indexCount=renderer.setMesh(cloth.cols,cloth.rows);
 // Let it fall and settle before the first frame, so it opens hanging.
 const settle={...forces,hand:{...forces.hand,on:false}};for(let i=0;i<180;i++){settle.time=forces.time+i*STEP;integrate(cloth,settle);relax(cloth,null)}
 draw()};
const frame=now=>{raf=0;if(!(visible&&cloth))return;carry+=last?Math.min((now-last)/1000,.1):STEP;last=now;let moved=0,steps=0;
 while(carry>=STEP&&steps<3){forces.time+=STEP;moved=integrate(cloth,forces);relax(cloth,forces.grab);carry-=STEP;steps++}
 carry=Math.min(carry,STEP);forces.hand.vx*=.8;forces.hand.vy*=.8;draw();quiet=moved<REST?quiet+1:0;
 if(forces.wind>0||forces.hand.on||forces.grab||quiet<30)raf=requestAnimationFrame(frame)};
const start=()=>{if(!raf&&visible&&!reduceMotion){last=0;quiet=0;raf=requestAnimationFrame(frame)}};
readColors();gl.clearColor(0,0,0,0);build();canvas.style.opacity='1';start();
// The section changes height with each answer, so the cloth is rebuilt to fit.
new ResizeObserver(()=>{build();start()}).observe(canvas);
// Pause when scrolled away or the tab is hidden.
let onScreen=true;const vis=()=>{visible=onScreen&&document.visibilityState==='visible';start()};
new IntersectionObserver(([e])=>{onScreen=e.isIntersecting;vis()}).observe(root);document.addEventListener('visibilitychange',vis);
// The theme switch changes data-theme; redraw at once so the color is right on the first frame.
new MutationObserver(()=>{if(readColors())draw()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
if(INTERACTIVE&&!reduceMotion){
 const local=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 // The drawn point nearest the pointer, within reach.
 const nearest=(x,y)=>{if(!cloth)return-1;let best=-1,bd=70*70;
  for(let n=cloth.cols;n<cloth.pinned.length;n++){const k=n*3,s=FOCAL/(FOCAL+cloth.pos[k+2]),px=width/2+(cloth.pos[k]-width/2)*s,py=height/2+(cloth.pos[k+1]-height/2)*s,d=(px-x)**2+(py-y)**2;if(d<bd){bd=d;best=n}}
  return best};
 root.addEventListener('pointermove',e=>{const p=local(e),h=forces.hand;
  if(forces.grab){forces.grab.x=p.x;forces.grab.y=p.y}
  else if(e.pointerType==='mouse'){if(h.on){h.vx=h.vx*.5+(p.x-h.x)*.5;h.vy=h.vy*.5+(p.y-h.y)*.5}h.on=true}
  h.x=p.x;h.y=p.y;start()});
 root.addEventListener('pointerleave',()=>{forces.hand.on=false});
 // Only empty background can be grabbed. Text, the calculator, the answer and the buttons keep working as normal.
 root.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,input,form,.chips,.left,.right,h1,.lead,header,footer'))return;
  const p=local(e),index=nearest(p.x,p.y);if(index<0)return;e.preventDefault();root.setPointerCapture(e.pointerId);forces.grab={index,...p};forces.hand.on=false;root.dataset.grabbing='';start()});
 const up=()=>{forces.grab=null;delete root.dataset.grabbing};root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up)}
})();
