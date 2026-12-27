// ───────── motor 3D mínimo sobre WebGL2 ─────────
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)}};
const hex=c=>{if(Array.isArray(c))return c;c=C(c)||c;const n=parseInt(c.slice(1).length===3?c.slice(1).replace(/./g,'$&$&'):c.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
class Scene3D{
  constructor(height,{yaw=.7,pitch=.5,dist=4.2,target=[0,0,0],spin=.12,label='Escena 3D'}={}){
    Object.assign(this,{yaw,pitch,dist,target,spin,bufs:{},tags:[]});this.cv=h('canvas',{tabIndex:0,'aria-label':label+'. Arrastra o usa las flechas para girar.'});this.el=h('div.gl',{style:{height:height+'px'}},this.cv);
    const gl=this.gl=this.cv.getContext('webgl2',{antialias:true,alpha:true});
    if(!gl){this.el.replaceChildren(h('p.box','Este navegador no tiene WebGL2 activo, así que la vista 3D no se puede mostrar. El resto de la lección funciona igual.'));return}
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));return o};
    const p=this.p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec3 c;uniform mat4 m;uniform float ps;out vec3 vn,vc;void main(){gl_Position=m*vec4(a,1.);gl_PointSize=ps/gl_Position.w;vn=n;vc=c;}`));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec3 vn,vc;out vec4 o;uniform int k;uniform vec3 eye;void main(){vec3 c=vc;if(k==0){vec3 n=normalize(vn);if(dot(n,eye)<0.)n=-n;float l=.5+.42*max(0.,dot(n,normalize(vec3(.4,.85,.5))))+.14*max(0.,dot(n,eye));c*=l;}if(k==2){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;c*=1.-.35*d;}o=vec4(c,1.);}`));
    gl.linkProgram(p);this.u={};for(const k of['m','ps','k','eye'])this.u[k]=gl.getUniformLocation(p,k);
    let drag=null;const pts=new Map();
    this.cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];this.spin=0;this.cv.setPointerCapture(e.pointerId)});
    this.cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;if(pts.size===2){const o=[...pts].find(x=>x[0]!==e.pointerId)[1],q=pts.get(e.pointerId);const a=Math.hypot(q[0]-o[0],q[1]-o[1]),b=Math.hypot(e.clientX-o[0],e.clientY-o[1]);this.dist*=a/(b||1)}else if(drag){this.yaw-=(e.clientX-drag[0])*.008;this.pitch=Math.max(-1.5,Math.min(1.5,this.pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY]}pts.set(e.pointerId,[e.clientX,e.clientY]);this.dirty=1});
    const up=e=>{pts.delete(e.pointerId);drag=null};this.cv.addEventListener('pointerup',up);this.cv.addEventListener('pointercancel',up);
    this.cv.addEventListener('wheel',e=>{if(document.activeElement!==this.cv)return;e.preventDefault();this.dist*=e.deltaY>0?1.08:.93;this.dirty=1},{passive:false});
    this.cv.addEventListener('keydown',e=>{const k={ArrowLeft:[.1,0],ArrowRight:[-.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){e.preventDefault();this.spin=0;this.yaw+=k[0];this.pitch+=k[1];this.dirty=1}if(e.key==='+')this.dist*=.9;if(e.key==='-')this.dist*=1.1});
    if(calm())this.spin=0;this.dirty=1;loop(this.el,(dt,t)=>{if(this.tick)this.tick(dt,t);if(this.spin){this.yaw+=this.spin*dt;this.dirty=1}const s=this.cv.clientWidth+'x'+this.cv.clientHeight;if(s!==this.sz){this.sz=s;this.dirty=1}if(this.dirty){this.dirty=0;this.draw()}});
    themeHooks.add(()=>{this.rebuild&&this.rebuild();this.dirty=1});onLeave(()=>gl.getExtension('WEBGL_lose_context')?.loseContext());
  }
  /** kind 0 triángulos, 1 líneas, 2 puntos; data: [x,y,z,nx,ny,nz,r,g,b]* */
  set(name,kind,data,size=14){const gl=this.gl;if(!gl)return;let b=this.bufs[name];if(!b){b=this.bufs[name]={vao:gl.createVertexArray(),vb:gl.createBuffer()};gl.bindVertexArray(b.vao);gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}}
    gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);Object.assign(b,{kind,n:data.length/9,size});this.dirty=1}
  matrix(){const w=this.cv.clientWidth||1,H=this.cv.clientHeight||1,cp=Math.cos(this.pitch),e=[this.target[0]+this.dist*cp*Math.sin(this.yaw),this.target[1]+this.dist*Math.sin(this.pitch),this.target[2]+this.dist*cp*Math.cos(this.yaw)];
    const z=V3.norm(V3.sub(e,this.target)),x=V3.norm(V3.cross([0,1,0],z)),y=V3.cross(z,x);this.eye=z;const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const f=1/Math.tan(.42)*Math.min(1,w/H/1.05),n=.05,F=60;const v=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-d(x,e),-d(y,e),-d(z,e),1],p=[f*H/w,0,0,0,0,f,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0];
    const m=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=p[k*4+r]*v[c*4+k];m[c*4+r]=s}return m}
  draw(){const gl=this.gl,d=Math.min(2,devicePixelRatio||1),w=this.cv.clientWidth,H=this.cv.clientHeight;if(!w||gl.isContextLost())return;if(this.cv.width!==Math.round(w*d)||this.cv.height!==Math.round(H*d)){this.cv.width=Math.round(w*d);this.cv.height=Math.round(H*d)}
    gl.viewport(0,0,this.cv.width,this.cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(this.p);const m=this.matrix();gl.uniformMatrix4fv(this.u.m,false,m);gl.uniform3fv(this.u.eye,this.eye);
    for(const k in this.bufs){const b=this.bufs[k];gl.uniform1i(this.u.k,b.kind);gl.uniform1f(this.u.ps,b.size*d*H/110);gl.bindVertexArray(b.vao);gl.drawArrays([gl.TRIANGLES,gl.LINES,gl.POINTS][b.kind],0,b.n)}
    for(const t of this.tags){const [x,y,z]=t.p,W=m[3]*x+m[7]*y+m[11]*z+m[15],X=(m[0]*x+m[4]*y+m[8]*z+m[12])/W,Y=(m[1]*x+m[5]*y+m[9]*z+m[13])/W;t.e.style.left=(X*.5+.5)*w+'px';t.e.style.top=(.5-Y*.5)*H+'px';t.e.style.display=W>0&&Math.abs(X)<1.05&&Math.abs(Y)<1.05?'':'none'}}
  tag(p,text,href){const e=h(href?'a.tag':'span.tag',{href},text);this.el.append(e);const t={p,e};this.tags.push(t);this.dirty=1;return t}
  clearTags(){this.tags.forEach(t=>t.e.remove());this.tags=[]}
}
const G3={
  tri(o,a,b,c,col,n){n=n||V3.norm(V3.cross(V3.sub(b,a),V3.sub(c,a)));for(const p of[a,b,c])o.push(...p,...n,...col)},
  box(o,[x,y,z],[a,b,c],col){const P=(i,j,k)=>[x+(i?a:-a)/2,y+(j?b:-b)/2,z+(k?c:-c)/2];
    for(const [q,n] of[[[P(1,0,0),P(1,1,0),P(1,1,1),P(1,0,1)],[1,0,0]],[[P(0,0,1),P(0,1,1),P(0,1,0),P(0,0,0)],[-1,0,0]],[[P(0,1,0),P(0,1,1),P(1,1,1),P(1,1,0)],[0,1,0]],[[P(0,0,1),P(0,0,0),P(1,0,0),P(1,0,1)],[0,-1,0]],[[P(0,0,1),P(1,0,1),P(1,1,1),P(0,1,1)],[0,0,1]],[[P(1,0,0),P(0,0,0),P(0,1,0),P(1,1,0)],[0,0,-1]]]){this.tri(o,q[0],q[1],q[2],col,n);this.tri(o,q[0],q[2],q[3],col,n)}},
  line(o,a,b,col){o.push(...a,0,1,0,...col,...b,0,1,0,...col)},pt(o,p,col){o.push(...p,0,1,0,...col)},
  wire(o,[x,y,z],s,col){const c=[];for(let i=0;i<8;i++)c.push([x+(i&1?s:-s)/2,y+(i&2?s:-s)/2,z+(i&4?s:-s)/2]);for(let i=0;i<8;i++)for(const b of[1,2,4])if(!(i&b))this.line(o,c[i],c[i|b],col)},
  surface(o,f,n,lo,hi,colf){const H=[];for(let i=0;i<=n;i++){H[i]=[];for(let j=0;j<=n;j++){const x=lo+(hi-lo)*i/n,z=lo+(hi-lo)*j/n;H[i][j]=[x,f(x,z),z]}}
    const N=(i,j)=>{const a=H[Math.max(0,i-1)][j],b=H[Math.min(n,i+1)][j],c=H[i][Math.max(0,j-1)],d=H[i][Math.min(n,j+1)];return V3.norm(V3.cross(V3.sub(d,c),V3.sub(b,a)))};const nn=H.map((r,i)=>r.map((_,j)=>N(i,j)));
    const v=(i,j)=>o.push(...H[i][j],...nn[i][j],...colf(...H[i][j]));for(let i=0;i<n;i++)for(let j=0;j<n;j++){v(i,j);v(i+1,j);v(i+1,j+1);v(i,j);v(i+1,j+1);v(i,j+1)}}};
/** Barras 3D de una matriz de números */
function bars3D(mat,{height=300,rows,cols,hot}={}){const s=new Scene3D(height,{yaw:.6,pitch:.75,dist:4.6,label:'Matriz en 3D'});const R=mat.length,K=mat[0].length;
  const go=()=>{if(!s.gl)return;s.clearTags();const o=[];let mx=1;mat.forEach(r=>r.forEach(v=>{if(isFinite(v)&&v!=null)mx=Math.max(mx,v)}));const d=2.6/Math.max(R,K);mat.forEach((r,i)=>r.forEach((v,j)=>{if(v==null||!isFinite(v))return;const H=.02+v/mx*1.3;G3.box(o,[(j-(K-1)/2)*d,H/2-.4,(i-(R-1)/2)*d],[d*.86,H,d*.86],hot&&hot(i,j)?hex('s2'):mix(hex('blue2'),hex('s1'),.25+.75*v/mx))}));s.set('b',0,o);
    if(cols)cols.forEach((c,j)=>s.tag([(j-(K-1)/2)*d,-.4,(R/2+.35)*d],c));if(rows)rows.forEach((c,i)=>s.tag([-(K/2+.35)*d,-.4,(i-(R-1)/2)*d],c))};s.rebuild=go;go();return s.el}
