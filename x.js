/* «Живая энергосистема»: интерфейс режима «✦ Со схемой». Режим «Текущая» этот файл не затрагивает. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const n0=x=>Math.round(x).toLocaleString('ru-RU'),mwt=x=>f(x,x>=10?1:2);
const word=(n,a,b,c)=>{const m=Math.abs(n)%100,k=m%10;return m>10&&m<20?c:k==1?a:k>1&&k<5?b:c};
const skv=n=>n+' '+word(n,'скважина','скважины','скважин');
let F='root',scenes=[],raf=0,shownKey='';

/* ---------- модель ---------- */
const W=()=>sum(roots(),bmw)||1;
const cellsUnder=b=>{const l=boards(b);return D.cells.filter(c=>l.includes(c.s))};
const wellCell=(b,n)=>D.cells.find(x=>x.s==b&&x.n==n);
const isCrit=o=>CRIT.test(o);
const title=c=>c.to.length?c.to.map(short).join(', '):c.obj[0]||c.name;
function node(id){
if(id=='root')return{id,t:'Каражанбас',kind:'root',mw:W(),cs:D.cells};
if(id[0]=='b'){const b=id.slice(2);if(!D.tree[b])return null;return{id,b,t:short(b),kind:/КРУН|ЗРУ/.test(b)?'krun':'ps',mw:bmw(b),cs:cellsUnder(b)}}
const i=id.lastIndexOf('|'),b=id.slice(2,i),c=D.tree[b]?.c[+id.slice(i+1)];if(!c)return null;
const w=wellCell(b,c.n);return{id,b,c,w,t:title(c),kind:'cell',mw:c.mw,cs:w?[w]:[]}}
const parent=id=>{if(id=='root')return null;if(id[0]=='c')return'b:'+id.slice(2,id.lastIndexOf('|'));const p=D.tree[id.slice(2)]?.p;return p?'b:'+p:'root'};
const trail=id=>{const l=[];for(let x=id;x;x=parent(x))l.unshift(x);return l};
function kids(n){
if(n.kind=='root')return roots().map(b=>node('b:'+b));
if(n.kind=='cell')return[];
const x=D.tree[n.b],sub=[...new Set(x.c.flatMap(c=>c.to))];
return[...sub.map(k=>({...node('b:'+k),via:D.tree[k].via||[...new Set(x.c.filter(c=>c.to.includes(k)).map(c=>c.n))].join(', ')})),...x.c.map((c,i)=>c.to.length?null:node('c:'+n.b+'|'+i)).filter(Boolean)]}
const oilOf=n=>sum(n.cs,oil),wellsOf=n=>sum(n.cs,c=>c.w.length);
const critOf=n=>n.kind=='cell'?n.c.obj.filter(isCrit):[...new Set(crit(n.cs))];

/* очереди: тот же расчёт, что в «Отключениях» */
function cut(target){
const cells=new Set(),steps=[],by={};let acc=0;
const add=(b,n,set)=>{const c=D.tree[b]?.c.find(c=>c.n==n),w=wellCell(b,n);if(w)set.add(w);c?.to.forEach(t=>D.tree[t].c.forEach(x=>add(t,x.n,set)))};
for(const[i,q]of D.queues.entries()){if(acc>=target-.05)break;let mw=0;const mine=new Set(),rows=q.rows.map(r=>{const s=new Set();r.cells.forEach(n=>add(r.k,n,s));s.forEach(c=>{mine.add(c);cells.add(c)});mw+=r.mw||0;
if(r.k&&D.tree[r.k]){const top=root(r.k);by[top]=(by[top]||0)+(r.mw||0)}
return{r,cs:[...s]}});acc+=mw;steps.push({i,mw,acc,rows,cs:[...mine],notes:q.notes})}
return{acc,steps,cells:[...cells],by}}

/* ---------- холсты ---------- */
function scene(cv,draw){const g=cv.getContext('2d'),s={cv,g,draw,w:0,h:0};scenes.push(s);return s}
function fit(s){const w=s.cv.offsetWidth,h=s.cv.offsetHeight,d=Math.min(devicePixelRatio||1,2),k=h>2500?1:d;if(w==s.w&&h==s.h)return;s.w=w;s.h=h;s.cv.width=w*k;s.cv.height=h*k;s.g.setTransform(k,0,0,k,0,0)}
function loop(t){scenes=scenes.filter(s=>s.cv.isConnected);if(!scenes.length){raf=0;return}
const T=RM.matches?0:t/1000;for(const s of scenes){fit(s);const r=s.cv.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)continue;s.g.clearRect(0,0,s.w,s.h);s.draw(s.g,T,s.w,s.h)}
raf=requestAnimationFrame(loop)}
const run=()=>{if(!raf&&scenes.length)raf=requestAnimationFrame(loop)};
const css=v=>getComputedStyle(document.querySelector('.xr')||H).getPropertyValue(v).trim();
const bez=(p,t)=>{const u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;return[a*p[0]+b*p[2]+c*p[4]+d*p[6],a*p[1]+b*p[3]+c*p[5]+d*p[7]]};
function cable(g,p,width,color,T,count,speed,seed=0){
g.lineCap='round';g.strokeStyle=color;
const path=()=>{g.beginPath();g.moveTo(p[0],p[1]);g.bezierCurveTo(p[2],p[3],p[4],p[5],p[6],p[7]);g.stroke()};
g.globalAlpha=.13;g.lineWidth=width*2.6;path();g.globalAlpha=.42;g.lineWidth=width;path();
g.fillStyle=color;const r=Math.max(1.6,width*.32);
for(let i=0;i<count;i++){const t=(T*speed+i/count+seed)%1;
for(let j=0;j<4;j++){const tt=t-j*.018;if(tt<0)break;const[x,y]=bez(p,tt);g.globalAlpha=(1-j*.26)*.95;g.beginPath();g.arc(x,y,r*(1-j*.17),0,7);g.fill()}
const[x,y]=bez(p,t);g.globalAlpha=.16;g.beginPath();g.arc(x,y,r*3,0,7);g.fill()}
g.globalAlpha=1}

/* созвездие: центр → подстанции. cutBy = сколько МВт снимается с каждой */
function constellation(cutBy){
const T=W(),l=roots().map(b=>({b,mw:bmw(b)})).sort((a,b)=>b.mw-a.mw),max=l[0]?.mw||1,n=l.length;
/* крупные и мелкие чередуются по кругу, чтобы подписи не наезжали */
const ord=[];l.forEach((x,i)=>i%2?ord.push(x):ord.unshift(x));
const off=sum(Object.values(cutBy||{}),x=>x);
return`<div class="x-star${n>8?' dense':''}"><canvas></canvas><div class="x-core${cutBy&&off?' hit':''}"><b data-count="${cutBy?T-off:T}" data-d="1">${f(cutBy?T-off:T,1)}</b><span>МВт ${cutBy?'останется':'сейчас'}</span></div>${ord.map((x,i)=>{const a=-Math.PI/2+(i+.5)*2*Math.PI/n,c=cutBy?Math.min(1,(cutBy[x.b]||0)/x.mw):0,size=Math.round(58+50*Math.sqrt(x.mw/max));
return`<button class="x-orb${c?' hit':''}" data-z="go" data-id="b:${esc(x.b)}" data-mw="${x.mw}" data-cut="${c}" style="--a:${a};--s:${size}px;--c:${ZC[zr(x.b)]||'#38bdf8'};--i:${i}"><i style="--p:${(c*100).toFixed(1)}%"></i><b>${cutBy&&c?'−'+f(cutBy[x.b],1):f(x.mw,1)}</b><span>${esc(short(x.b))}</span></button>`}).join('')}</div>`}
function starScene(){const el=document.querySelector('.x-star');if(!el)return;const cv=el.querySelector('canvas'),orbs=[...el.querySelectorAll('.x-orb')],max=Math.max(...orbs.map(o=>+o.dataset.mw));
scene(cv,(g,T,w,h)=>{const cx=w/2,cy=h/2;
g.strokeStyle=css('--x-line');g.lineWidth=1;for(const k of[.34,.66,1]){g.beginPath();g.ellipse(cx,cy,(w/2-62)*k,(h/2-58)*k,0,0,7);g.stroke()}
orbs.forEach((o,i)=>{const x=o.offsetLeft+o.offsetWidth/2,y=o.offsetTop+o.offsetHeight/2,mw=+o.dataset.mw,c=+o.dataset.cut,dx=x-cx,dy=y-cy;
const p=[cx,cy,cx+dx*.45-dy*.16,cy+dy*.45+dx*.16,cx+dx*.72-dy*.08,cy+dy*.72+dx*.08,x,y];
const col=c>.5?css('--x-red'):o.style.getPropertyValue('--c');
cable(g,p,2+9*mw/max,col,T,Math.max(c>=.999?0:1,Math.round((2+5*mw/max)*(1-c))),.12+.2*mw/max,i*.137)})})}

/* шина: вертикальная магистраль и отводы к строкам */
function busScene(){const el=document.querySelector('.x-bus');if(!el)return;const cv=el.querySelector('canvas'),rows=[...el.querySelectorAll('.x-row')];if(!rows.length)return;
const max=Math.max(...rows.map(r=>+r.dataset.mw),.001);
scene(cv,(g,T,w)=>{const tx=14,end=w,ys=rows.map(r=>r.offsetTop+r.offsetHeight/2),last=ys[ys.length-1],em=css('--x-em'),dim=css('--x-dim');
cable(g,[tx,0,tx,last/3,tx,last*2/3,tx,last],6,em,T,Math.max(3,Math.round(last/130)),60/Math.max(last,200));
rows.forEach((r,i)=>{const y=ys[i],mw=+r.dataset.mw,p=[tx,y-26,tx,y,tx+4,y,end,y];
if(mw>0.0005)cable(g,p,1.5+6*mw/max,r.classList.contains('crit')?css('--x-amber'):em,T,1+Math.round(2*mw/max),.35+.55*mw/max,i*.213);else{g.strokeStyle=dim;g.lineWidth=1.5;g.setLineDash([4,5]);g.beginPath();g.moveTo(tx,y);g.lineTo(end,y);g.stroke();g.setLineDash([])}})})}

/* 3D: подстанции — светящиеся башни, высота = МВт */
let yaw=-.35,drag=null,dragged=false;
function city(cutBy){const T=W(),off=sum(Object.values(cutBy||{}),x=>x);
return`<div class="x-city"><canvas data-cut='${esc(JSON.stringify(cutBy||{})).replace(/'/g,'&#39;')}' role="img" aria-label="3D-модель: подстанции в виде башен, высота равна мощности"></canvas><div class="x-total${cutBy&&off?' hit':''}"><b data-count="${cutBy?T-off:T}" data-d="1">${f(cutBy?T-off:T,1)}</b><span>МВт ${cutBy?'останется':'сейчас'}</span></div><small>крутите пальцем · нажмите на башню</small></div>`}
const hero=cutBy=>`<div class="x-hero"><div class="x-mode">${[['3d','3D'],['orb','Орбита']].map(([v,l])=>`<button data-z="mode" data-v="${v}" class="${(U.x3||'3d')==v?'on':''}">${l}</button>`).join('')}</div>${(U.x3||'3d')=='3d'?city(cutBy):constellation(cutBy)}</div>`;
function cityScene(){const cv=document.querySelector('.x-city canvas');if(!cv)return;
const cut=JSON.parse(cv.dataset.cut),l=roots().map(b=>({b,mw:bmw(b),c:ZC[zr(b)]||'#38bdf8',name:short(b)})).sort((a,b)=>b.mw-a.mw),max=l[0]?.mw||1,n=l.length;
const born=performance.now()/1000;let hits=[],last=0;
const s=scene(cv,(g,T,w,h)=>{if(!drag&&T)yaw+=Math.min(.05,T-last)*.09;last=T;
const k=Math.min(w/620,h/470),cx=w/2,cy=h*.64,cos=Math.cos(yaw),sin=Math.sin(yaw),R=225,tilt=.5;
const P=(x,y,z)=>{const xr=x*cos-z*sin,zr_=x*sin+z*cos,q=1100/(1100-zr_);return[cx+xr*k*q,cy+(zr_*tilt-y*.86)*k*q,zr_]};
const poly=(pts,fill,a=1,stroke)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.globalAlpha=a;g.fillStyle=fill;g.fill();if(stroke){g.globalAlpha=1;g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}g.globalAlpha=1};
const ring=(r,y)=>Array.from({length:48},(_,i)=>P(r*Math.cos(i*Math.PI/24),y,r*Math.sin(i*Math.PI/24)));
for(const r of[90,165,R+55])poly(ring(r,0),'transparent',1,css('--x-line'));
const items=l.map((o,i)=>{const a=i*2*Math.PI/n+(i%2?.12:0),x=R*Math.cos(a),z=R*Math.sin(a),c=Math.min(1,(cut[o.b]||0)/o.mw),grow=T?1-Math.pow(1-Math.min(1,Math.max(0,(T-born-i*.07)/.8)),3):1;
return{...o,i,a,x,z,cut:c,H:(34+170*o.mw/max)*(grow||.01),d:P(x,0,z)[2]}});
items.forEach(o=>{const p0=P(0,0,0),p1=P(o.x,0,o.z),m=P(o.x*.5-o.z*.16,0,o.z*.5+o.x*.16);
cable(g,[p0[0],p0[1],m[0],m[1],m[0],m[1],p1[0],p1[1]],(1.5+6*o.mw/max)*k,o.cut>.5?css('--x-red'):o.c,T,o.cut>=.999?0:Math.max(1,Math.round((2+4*o.mw/max)*(1-o.cut))),.14+.2*o.mw/max,o.i*.137)});
const box=(x,z,r,y0,y1,col,alpha,lit)=>{const c=[[-r,-r],[r,-r],[r,r],[-r,r]],lo=c.map(([a,b])=>P(x+a,y0,z+b)),up=c.map(([a,b])=>P(x+a,y1,z+b));
[0,1,2,3].map(i=>({i,j:(i+1)%4,d:(lo[i][2]+lo[(i+1)%4][2])/2})).sort((a,b)=>a.d-b.d).slice(2).forEach((q,m)=>{const face=[lo[q.i],lo[q.j],up[q.j],up[q.i]];
const gr=g.createLinearGradient(0,up[q.i][1],0,lo[q.i][1]);gr.addColorStop(0,col);gr.addColorStop(1,'#0b1520');poly(face,gr,alpha*(m?1:.72))});
poly(up,col,alpha);if(lit)poly(up,'#ffffff',.35*alpha)};
hits=[];
[...items,{core:1,d:0}].sort((a,b)=>a.d-b.d).forEach(o=>{const base=P(o.core?0:o.x,0,o.core?0:o.z),rad=(o.core?90:62)*k,col=o.core?css('--x-em'):o.cut>.5?css('--x-red'):o.c;
const gl=g.createRadialGradient(base[0],base[1],0,base[0],base[1],rad);gl.addColorStop(0,col);gl.addColorStop(1,'transparent');g.save();g.translate(base[0],base[1]);g.scale(1,.5);g.translate(-base[0],-base[1]);g.globalAlpha=.32+(o.core&&T?.12*Math.sin(T*2):0);g.fillStyle=gl;g.fillRect(base[0]-rad,base[1]-rad,rad*2,rad*2);g.restore();g.globalAlpha=1;
if(o.core){box(0,0,30,0,26,css('--x-em'),.95,1);box(0,0,14,34+(T?5*Math.sin(T*2):0),60+(T?5*Math.sin(T*2):0),css('--x-em'),.9,1);return}
const full=o.H*(1-o.cut);if(full>1)box(o.x,o.z,23,0,full,o.c,.93,1);if(o.cut)box(o.x,o.z,23,full,o.H,css('--x-red'),.3);
/* «этажи» */
g.strokeStyle='#04101a';g.globalAlpha=.35;for(let y=14;y<full-4;y+=14){const q=[[-23,23],[23,23],[23,-23]].map(([a,b])=>P(o.x+a*(cos<0?-1:1),y,o.z+b*(cos<0?-1:1)));g.beginPath();q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}g.globalAlpha=1;
const top=P(o.x,o.H,o.z);hits.push({o,x:top[0],y0:top[1]-46*k,y1:base[1]+18*k,r:34*k,top})});
const ink=css('--x-ink'),bg=css('--x-bg'),used=[];g.textAlign='center';g.lineJoin='round';
[...hits].reverse().forEach(({o,top})=>{const fs=Math.max(11,Math.min(15,15*k)),x=Math.max(46,Math.min(w-46,top[0]));let y=top[1]-fs-12*k;
for(let t=0;t<8&&used.some(u=>Math.abs(u[0]-x)<92&&Math.abs(u[1]-y)<fs*2.3);t++)y-=fs*.8;used.push([x,y]);
const text=(s,dy,size,col)=>{g.font=`800 ${size}px Manrope,sans-serif`;g.strokeStyle=bg;g.lineWidth=4;g.strokeText(s,x,y+dy);g.fillStyle=col;g.fillText(s,x,y+dy)};
text(o.cut?'−'+f(cut[o.b],1):f(o.mw,1)+' МВт',0,fs+2,o.cut?css('--x-red'):ink);text(o.name,fs+1,fs-2,o.c)})});
const at=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*s.w/r.width,y=(e.clientY-r.top)*s.h/r.height;return[...hits].reverse().find(h=>Math.abs(x-h.x)<h.r&&y>h.y0&&y<h.y1)};
cv.onpointerdown=e=>{drag={x:e.clientX,yaw};dragged=false};
cv.onpointermove=e=>{if(drag){const d=e.clientX-drag.x;if(Math.abs(d)>6){dragged=true;cv.setPointerCapture(e.pointerId)}if(dragged)yaw=drag.yaw+d*.01}else cv.style.cursor=at(e)?'pointer':'grab'};
cv.onpointerup=e=>{const h=!dragged&&at(e);drag=null;if(h)goto('b:'+h.o.b)};
cv.onpointercancel=()=>drag=null}

/* живой переливающийся фон */
let bgc,bgl,bgu,bgt=0;
function background(){if(bgc===null)return;if(!bgc){const c=document.createElement('canvas');c.className='x-bg';c.setAttribute('aria-hidden','true');const gl=c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl){bgc=null;return}
const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform vec2 r;uniform float t;uniform vec3 a,b,c,d;void main(){vec2 u=gl_FragCoord.xy/r;vec2 q=u;q.x+=.18*sin(u.y*3.+t*.23)+.08*sin(u.y*7.-t*.31);q.y+=.16*cos(u.x*2.6-t*.19)+.07*cos(u.x*6.+t*.27);float m=smoothstep(.75,0.,distance(q,vec2(.85+.1*sin(t*.11),.9)));float n=smoothstep(.7,0.,distance(q,vec2(.05,.45+.2*cos(t*.13))));float o=smoothstep(.65,0.,distance(q,vec2(.6+.25*sin(t*.09),.02)));vec3 col=a;col=mix(col,b,m);col=mix(col,c,n);col=mix(col,d,o);col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/180.;gl_FragColor=vec4(col,1.);}'));
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){bgc=null;return}gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
bgc=c;bgl=gl;bgu=Object.fromEntries(['r','t','a','b','c','d'].map(k=>[k,gl.getUniformLocation(pr,k)]));
const step=t=>{if(!c.isConnected)return;requestAnimationFrame(step);if(t-bgt<50)return;bgt=t;paint(t/1000)};c.step=step}
if(!bgc.isConnected){document.body.prepend(bgc);requestAnimationFrame(bgc.step)}
const pal={l:['#eef3f6','#c4ece4','#d9ddfb','#fdeccd'],m:['#0b1117','#0d3b3b','#1d1e4a','#2b2012'],d:['#03060a','#08282a','#13143a','#1d1508']}[U.t]||[];
bgc.width=Math.max(2,innerWidth>>2);bgc.height=Math.max(2,innerHeight>>2);bgl.viewport(0,0,bgc.width,bgc.height);
pal.forEach((h,i)=>bgl.uniform3fv(bgu['abcd'[i]],[1,3,5].map(j=>parseInt(h.slice(j,j+2),16)/255)));paint(performance.now()/1000)}
function paint(t){bgl.uniform2f(bgu.r,bgc.width,bgc.height);bgl.uniform1f(bgu.t,RM.matches?3:t);bgl.drawArrays(bgl.TRIANGLES,0,3)}

/* ---------- экраны ---------- */
const stat=(v,d,unit,label,cls='')=>`<div class="x-stat ${cls}"><b><span data-count="${v}" data-d="${d}">${f(v,d)}</span><em>${unit}</em></b><small>${label}</small></div>`;
function story(n){const T=W(),o=oilOf(n),w=wellsOf(n),all=sum(D.cells,oil)||1,cr=critOf(n);let s;
if(n.kind=='root'){const top=roots().map(b=>node('b:'+b)).sort((a,b)=>b.mw-a.mw)[0];s=`Месторождение берёт <mark>${mwt(T)} МВт</mark>. Самый крупный потребитель — <mark>${esc(top.t)}</mark>: ${f(top.mw/T*100,0)}% всей мощности. На рядах ${skv(w)}, они дают <mark class="oil">${n0(o)} т нефти в сутки</mark>.`}
else{s=`${n.kind=='cell'?'Ячейка '+esc(n.c.n):esc(n.t)} берёт <mark>${mwt(n.mw)} МВт</mark> — ${f(n.mw/T*100,n.mw/T<.1?1:0)}% всего месторождения. `;
s+=w?`Если отключить, встанет ${skv(w)} и остановится <mark class="oil">${n0(o)} т нефти в сутки</mark> (${f(o/all*100,o/all<.1?1:0)}%).`:'Скважин на ней по Well Status нет.'}
if(cr.length)s+=` <span class="x-warn">⚠ Здесь важные объекты: ${esc(cr.slice(0,4).join(', '))}${cr.length>4?' и ещё '+(cr.length-4):''}.</span>`;
return`<p class="x-story">${s}</p>`}
function row(k,i,maxMw,maxOil,total){const o=oilOf(k),w=wellsOf(k),cr=critOf(k),cell=k.kind=='cell';
const name=k.t,sub=cell?['яч. '+k.c.n,k.c.obj.length>1?k.c.obj.slice(1).join(' · '):'',w?skv(w):''].filter(Boolean).join(' · '):[(k.kind=='krun'?'КРУН / секция':'подстанция'),k.via?'через яч. '+k.via:'',w?skv(w):''].filter(Boolean).join(' · ');
return`<button class="x-row${cr.length&&cell?' crit':''}" data-z="go" data-id="${esc(k.id)}" data-mw="${k.mw}" style="--i:${Math.min(i,14)}"><span class="x-rn"><strong>${cell?'':'<i class="x-hub"></i>'}${esc(name)}${cr.length&&cell?'<u>важный</u>':''}</strong><small>${esc(sub)}</small></span><span class="x-ro">${o?`<b>${n0(o)}</b><small>т/сут</small><i style="width:${o/maxOil*100}%"></i>`:'<small>—</small>'}</span><span class="x-rm">${k.mw>0.0005?`<b>${mwt(k.mw)}</b><small>МВт · ${f(k.mw/total*100,0)}%</small><i style="width:${k.mw/maxMw*100}%"></i>`:'<small>по схеме,<br>МВт нет</small>'}</span><span class="x-go">›</span></button>`}
function wellsView(n){const c=n.w,info=D.x?.info[n.b+'|'+n.c.n];let h='';
if(info?.d.length)h+=`<div class="x-panel"><h3>Что подключено по схеме${info.r?' · есть реклоузер':''}</h3><div class="x-tags">${info.d.map(d=>`<span>${esc(d)}</span>`).join('')}</div></div>`;
if(n.c.obj.length)h+=`<div class="x-panel"><h3>Потребители ячейки</h3><div class="x-tags">${n.c.obj.map((o,i)=>`<span class="${isCrit(o)?'crit':''}">${esc(o)}${n.c.om?.[i]!=null?` <b>${f(n.c.om[i])} МВт</b>`:''}</span>`).join('')}</div></div>`;
if(!c)return h;
const l=[...c.w].sort((a,b)=>b[3]-a[3]),max=Math.max(l[0][3],.1),big=hi(c).length;
return`<div class="x-panel"><h3>${skv(l.length)} на ячейке</h3><p class="x-hint">Чем больше круг, тем больше нефти. Золотые — высокодебитные (от ${U.lim} т/сут): ${big}.</p><div class="x-wells">${l.map((w,i)=>{const s=Math.round(62+66*Math.sqrt(Math.max(w[3],0)/max)),tag=info?.t[(String(w[0]).match(/^\d+/)||[w[0]])[0]];
return`<button class="x-well${w[3]>=U.lim?' big':''}" data-z="well" data-w="${esc(w[0])}" style="--s:${s}px;--i:${Math.min(i,30)};--wc:${w[4]}%" title="${esc([w[0],'ГЗУ '+w[1],tag].filter(Boolean).join(' · '))}"><span><b>${esc(w[0])}</b><em>${f(w[3],1)} т</em></span></button>`}).join('')}</div><div class="x-card" aria-live="polite">Нажмите на скважину, чтобы увидеть ГЗУ, жидкость и обводнённость.</div></div>`+h}
function liveView(){let n=node(F);if(!n){F='root';n=node(F)}
const k=kids(n).sort((a,b)=>b.mw-a.mw||oilOf(b)-oilOf(a)),mm=Math.max(...k.map(x=>x.mw),.001),mo=Math.max(...k.map(oilOf),1);
const cr=trail(n.id).map(id=>node(id));
return`${n.id=='root'?'':`<nav class="x-crumbs">${cr.map((c,i)=>i<cr.length-1?`<button data-z="go" data-id="${esc(c.id)}">${esc(c.t)}</button><i>›</i>`:`<span>${esc(c.t)}</span>`).join('')}</nav>`}
<section class="x-head">${n.id=='root'?hero():''}<div class="x-say">${n.id=='root'?'':`<h1>${esc(n.t)}</h1>`}${story(n)}<div class="x-stats">${stat(n.mw,n.mw>=10?1:2,'МВт','мощность')}${stat(oilOf(n),0,'т/сут','нефть на рядах','oil')}${stat(wellsOf(n),0,'скв.','скважины')}</div></div></section>
${k.length?`<h2>${n.id=='root'?'Подстанции: нажмите, чтобы войти внутрь':'Куда идёт мощность дальше'}</h2><div class="x-bus"><canvas></canvas>${k.map((x,i)=>row(x,i,mm,mo,n.mw||1)).join('')}</div>`:wellsView(n)}`}

function offData(t){const p=cut(t),o=sum(p.cells,oil),w=sum(p.cells,c=>c.w.length),cr=[...new Set(crit(p.cells))];return{p,o,w,cr}}
function offView(){const max=Math.floor(sum(D.queues,q=>sum(q.rows,r=>r.mw||0))*2)/2||20,t=Math.max(0,Math.min(+U.mw,max));
return`<section class="x-lever"><h1>Сколько нужно отключить?</h1><div class="x-need"><b id="x-need">${f(t,1)}</b><span>МВт</span></div><input type="range" id="x-range" min="0" max="${max}" step="0.5" value="${t}" aria-label="Сколько МВт отключить" style="--p:${t/max*100}%"><div class="x-presets">${[2.5,5,10,15,20].filter(v=>v<=max).map(v=>`<button data-z="mw" data-v="${v}" class="${v==t?'on':''}">${f(v,v%1?1:0)}</button>`).join('')}</div></section><div id="x-off">${offBody(t)}</div>`}
function offBody(t){const{p,o,w,cr}=offData(t),all=sum(D.cells,oil)||1;
const say=!p.steps.length?'Передвиньте ползунок: покажу, что именно отключать и сколько нефти это стоит.':`Отключаем <mark>${p.steps.length} ${word(p.steps.length,'очередь','очереди','очередей')}</mark> утверждённого плана и получаем <mark>${mwt(p.acc)} МВт</mark>. ${w?`Встанет ${skv(w)}, теряем <mark class="oil">${n0(o)} т нефти в сутки</mark> (${f(o/all*100,1)}%).`:'Скважины не останавливаются.'}${p.acc<t-.05?' <span class="x-warn">Всех очередей не хватает.</span>':''}${cr.length?` <span class="x-warn">⚠ Проверьте до отключения: ${esc(cr.join(', '))}.</span>`:''}`;
return`<section class="x-head">${hero(p.by)}<div class="x-say"><p class="x-story">${say}</p><div class="x-stats">${stat(p.acc,2,'МВт','наберём по расходу')}${stat(o,0,'т/сут','теряем нефти','oil')}${stat(w,0,'скв.','встанет','red')}</div></div></section>
${p.steps.length?'<h2>Порядок действий</h2>':''}<ol class="x-steps">${p.steps.map(s=>`<li style="--i:${s.i}"><div class="x-step"><em>${s.i+1}</em><span><b>${s.i+1}-я очередь · ${mwt(s.mw)} МВт</b><small>всего ${mwt(s.acc)} МВт · теряем ${n0(sum(s.cs,oil))} т/сут</small></span></div>${s.rows.map(({r,cs})=>{const c=r.k&&D.tree[r.k],first=c&&D.tree[r.k].c.findIndex(x=>r.cells.includes(String(x.n))),bad=[...new Set(crit(cs))];
return`<${c?'button data-z="go" data-id="'+esc(first>=0&&r.cells.length==1?'c:'+r.k+'|'+first:'b:'+r.k)+'"':'div'} class="x-act${bad.length?' crit':''}"><span><b>${esc(r.board||r.t)}</b><small>${esc([r.cells.length?'яч. '+r.cells.join(', '):'',r.cdn,r.note,bad.length?'⚠ '+bad.join(', '):''].filter(Boolean).join(' · '))}</small></span><span class="x-am"><b>${r.mw?mwt(r.mw):'—'}</b><small>МВт</small></span><span class="x-am oil"><b>${cs.length?n0(sum(cs,oil)):'0'}</b><small>т/сут</small></span></${c?'button':'div'}>`}).join('')}${s.notes.length?`<p class="x-hint">${s.notes.map(esc).join('<br>')}</p>`:''}</li>`).join('')}</ol>`}

/* плитка: площадь = нефть */
function treemap(l,x,y,w,h,out){if(!l.length)return out;if(l.length==1){out.push({...l[0],x,y,w,h});return out}
const tot=sum(l,a=>a.v);let acc=0,i=0;while(i<l.length-1&&acc+l[i].v/2<tot/2)acc+=l[i++].v;if(!i)acc=l[i++].v;const k=acc/tot;
if(w>=h){treemap(l.slice(0,i),x,y,w*k,h,out);treemap(l.slice(i),x+w*k,y,w*(1-k),h,out)}else{treemap(l.slice(0,i),x,y,w,h*k,out);treemap(l.slice(i),x,y+h*k,w,h*(1-k),out)}return out}
const heat=p=>p>=500?['#f5b83d','Беречь']:p>=250?['#7fb2ff','Во вторую очередь']:['#46c89a','Отключать первыми'];
function oilView(){const l=D.cells.map(c=>({c,v:oil(c)})).filter(a=>a.v>0).sort((a,b)=>b.v-a.v),T=sum(l,a=>a.v)||1;
let k=0,acc=0;while(k<l.length&&acc<T/2)acc+=l[k++].v;
const tall=innerWidth<700,VW=tall?100:200,VH=tall?170:100,tiles=treemap(l,0,0,VW,VH,[]);
return`<section class="x-say solo"><h1>Где лежит нефть</h1><p class="x-story">Половину всей нефти дают всего <mark class="oil">${k} ${word(k,'ячейка','ячейки','ячеек')}</mark> из ${l.length}. Их отключать в последнюю очередь.</p><p class="x-hint">Размер плитки — нефть за сутки. Цвет — сколько нефти теряется на каждый снятый мегаватт.</p><div class="x-legend">${[0,250,500].map(p=>`<span><i style="background:${heat(p)[0]}"></i>${heat(p)[1]}</span>`).join('')}</div></section>
<div class="x-map" style="aspect-ratio:${VW}/${VH}">${tiles.map((a,i)=>{const c=a.c,idx=D.tree[c.s].c.findIndex(x=>x.n==c.n),bad=crit([c]).length,px=a.w/VW,py=a.h/VH;
return`<button class="x-tile${px<.07||py<.07?' tiny':''}" data-z="go" data-id="${esc('c:'+c.s+'|'+idx)}" title="${esc(`${short(c.s)}, яч. ${c.n}: ${f(a.v,1)} т/сут, ${mwt(c.wmw)} МВт`)}" style="left:${a.x/VW*100}%;top:${a.y/VH*100}%;width:${px*100}%;height:${py*100}%;--c:${heat(a.v/Math.max(c.wmw,.005))[0]};--i:${Math.min(i,40)}"><b>${n0(a.v)}</b><span>${esc(short(c.s))} · яч. ${c.n}${bad?' ⚠':''}</span></button>`}).join('')}</div>`}
function geoView(){return`<section class="x-say solo"><h1>Месторождение сверху</h1><p class="x-story">Нажмите на метку подстанции или КРУН, чтобы увидеть, что от неё питается.</p><p class="x-hint">Границы цехов и места подстанций примерные.</p></section><div class="x-geo"><div>${atlas(1)}</div></div>`}

/* ---------- поиск, отчёт ---------- */
const norm=s=>String(s).toLowerCase().replace(/ё/g,'е').replace(/циц/g,'цит');
function find(q){q=norm(q).replace(/яч\.?\s*/,'яч ').trim();if(q.length<2)return[];const r=[];
for(const b in D.tree){if(norm(nice(b)).includes(q))r.push([short(b),'объект','b:'+b]);D.tree[b].c.forEach((c,i)=>{const w=wellCell(b,c.n),info=D.x?.info[b+'|'+c.n],hit=[...c.obj,c.name,...(info?.d||[])].find(o=>norm(o).includes(q)),well=w?.w.find(x=>norm(x[0])==q);
if(hit||well||'яч '+c.n==q)r.push([well?'Скважина '+well[0]:hit||'яч. '+c.n,short(b)+', яч. '+c.n,'c:'+b+'|'+i])})}
return r.slice(0,12)}
function report(){const v=U.xv,T=W();
if(v=='off'){const{p,o,w}=offData(+U.mw);return{title:'План отключения',kpi:[['Наберём',mwt(p.acc)+' МВт'],['Теряем нефти',n0(o)+' т/сут'],['Встанет скважин',String(w)]],sec:p.steps.map(s=>({h:(s.i+1)+'-я очередь',head:['Где','Ячейки','МВт','Скважин','Нефть, т/сут'],rows:s.rows.map(({r,cs})=>[r.board||r.t,r.cells.join(', ')||'—',+(r.mw||0).toFixed(2),sum(cs,c=>c.w.length),+sum(cs,oil).toFixed(1)])}))}}
if(v=='oil')return{title:'Нефть по ячейкам',kpi:[['Всего нефти',n0(sum(D.cells,oil))+' т/сут']],sec:[{h:'Ячейки',head:['Ячейка','Скважин','МВт','Нефть, т/сут'],rows:[...D.cells].sort((a,b)=>oil(b)-oil(a)).map(c=>[`${short(c.s)}, яч. ${c.n}`,c.w.length,+c.wmw.toFixed(2),+oil(c).toFixed(1)])}]};
const n=node(F),k=kids(n).sort((a,b)=>b.mw-a.mw),head=['Объект','МВт','Скважин','Нефть, т/сут'];
return{title:n.t,kpi:[['Мощность',mwt(n.mw)+' МВт'],['Нефть',n0(oilOf(n))+' т/сут'],['Скважин',String(wellsOf(n))]],sec:[k.length?{h:'Состав',head,rows:k.map(x=>[x.kind=='cell'?`яч. ${x.c.n} — ${x.t}`:x.t,+x.mw.toFixed(2),wellsOf(x),+oilOf(x).toFixed(1)])}:{h:'Скважины',head:['Скважина','ГЗУ','Нефть, т/сут','Обв., %'],rows:(n.w?.w||[]).map(w=>[w[0],w[1],w[3],w[4]])}]}}
function toExcel(){const go=()=>{const r=report();if(!r.sec.length)return toast('Нечего выгружать');const b=XLSX.utils.book_new();XLSX.utils.book_append_sheet(b,sheet(r),'Отчёт');XLSX.writeFile(b,`${r.title} ${D.date}.xlsx`.replace(/[\\/:*?"<>|]/g,' '))};
if(window.XLSX)return go();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js';s.onload=go;s.onerror=()=>toast('Для Excel нужен интернет');document.head.append(s)}

/* ---------- каркас ---------- */
const TABS=[['flower','Ромашки','✿'],['live','Поток','⚡'],['off','Отключить','⏻'],['oil','Нефть','◆'],['geo','Карта','◎'],['classic','Таблицы','☰']];
function counts(){if(RM.matches)return;document.querySelectorAll('.xr [data-count]').forEach(el=>{const v=+el.dataset.count,d=+el.dataset.d,t0=performance.now();el.textContent=f(0,d);const step=t=>{const k=Math.min(1,(t-t0)/900);el.textContent=f(v*(1-Math.pow(1-k,4)),d);if(k<1&&el.isConnected)requestAnimationFrame(step)};requestAnimationFrame(step);setTimeout(()=>{if(el.isConnected)el.textContent=f(v,d)},1100)})}
function mount(){scenes=[];cityScene();starScene();busScene();run()}
function draw(){if(!U.fl){U.fl=1;U.xv='flower';save()}if(!TABS.some(t=>t[0]==U.xv))U.xv='live';
const v=U.xv,key=[v,v=='live'?F:''].join(),fresh=key!=shownKey;shownKey=key;
const body={flower:flowerView,live:liveView,off:offView,oil:oilView,geo:geoView}[v]();
document.body.classList.add('x-on');
$('#app').innerHTML=`<div class="xr${fresh?' fresh':''}"><header class="x-top"><div class="x-brand"><i></i>Энергия <b>Каражанбаса</b><small>${esc(D.date)}</small></div><span class="seg ver">${chips('ver',[['o','Текущая'],['x','✦ Со схемой']])}</span><div class="x-tools"><button id="look" title="Тема и размер">◐</button><button data-z="photo" title="Копировать как фото">📷</button><button data-z="excel" title="Скачать Excel">📊</button><button id="reload" title="Обновить">↻</button><button id="land" title="Альбомный вид">⟳</button></div></header>
<div class="x-search"><input id="x-find" type="search" placeholder="Найти: ЦИТС, скважина, яч 12, Восток…" autocomplete="off"><div id="x-res"></div></div>
<main>${body}</main>
<nav class="x-nav">${TABS.map(([k,l,i])=>`<button data-z="tab" data-v="${k}" class="${k==v?'on':''}"><i>${i}</i>${l}</button>`).join('')}</nav></div>`;
background();mount();if(fresh)counts()}

const prev=render;
render=function(){
if(D&&D.x&&U.ver=='x'&&U.xv!='classic'){applyVer();P=plan();H.classList.remove('fs');shut();draw();return}
scenes=[];shownKey='';bgc?.remove();document.body.classList.remove('x-on');prev();
if(D?.x&&U.ver=='x')$('.top .ver')?.insertAdjacentHTML('afterend','<button class="x-back" data-z="tab" data-v="live">⚡ Живой вид</button>')};

const goto=id=>{F=id;U.xv='live';save();render();scrollTo({top:0})};
addEventListener('click',e=>{if(!D)return;
const pin=document.querySelector('.xr')&&e.target.closest('.ap');
if(pin){e.stopImmediatePropagation();return goto('b:'+pin.dataset.go)}
const t=e.target.closest('[data-z]');if(!t)return;const d=t.dataset;e.stopImmediatePropagation();
if(d.z=='go')goto(d.id);
else if(d.z=='tab'){if(d.v=='live'&&U.xv=='live')F='root';U.xv=d.v;if(d.v=='classic')U.v='sum';save();render();scrollTo({top:0})}
else if(d.z=='mode'){U.x3=d.v;save();render()}
else if(d.z=='mw'){U.mw=+d.v;save();render()}
else if(d.z=='photo'){const r=report();if(U.xv=='geo'){const s=summary();photo({...s,title:'Карта нагрузок',sec:[s.sec[0]],map:true})}else photo(r)}
else if(d.z=='excel')toExcel();
else if(d.z=='well'){const n=node(F),w=n.w.w.find(x=>String(x[0])==d.w),info=D.x?.info[n.b+'|'+n.c.n],tag=info?.t[(String(w[0]).match(/^\d+/)||[w[0]])[0]];
document.querySelectorAll('.x-well').forEach(x=>x.classList.toggle('sel',x==t));
$('.x-card').innerHTML=`<b>Скважина ${esc(w[0])}</b><span>Нефть <b>${f(w[3],1)} т/сут</b></span><span>Жидкость <b>${f(w[2],1)}</b></span><span>Обводнённость <b>${w[4]}%</b></span><span>ГЗУ <b>${esc(w[1])}</b></span>${tag?`<span>Привод <b>${esc(tag)}</b></span>`:''}${w[5]?'<span>ячейка взята из схемы</span>':''}`}},true);
addEventListener('input',e=>{const t=e.target;
if(t.id=='x-find'){const r=find(t.value);$('#x-res').innerHTML=r.map(x=>`<button data-z="go" data-id="${esc(x[2])}"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></button>`).join('')||(t.value.trim().length>1?'<p>Не найдено</p>':'')}
else if(t.id=='x-range'){U.mw=+t.value;save();$('#x-need').textContent=f(U.mw,1);t.style.setProperty('--p',U.mw/t.max*100+'%');$('#x-off').innerHTML=offBody(U.mw);document.querySelectorAll('.x-presets button').forEach(b=>b.classList.toggle('on',+b.dataset.v==U.mw));mount()}});
addEventListener('pointermove',e=>{const c=e.target.closest?.('.x-row,.x-stat,.x-act');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
addEventListener('resize',()=>{if(document.querySelector('.xr'))background()});
addEventListener('keydown',e=>{if(!document.querySelector('.xr'))return;
if(e.target.id=='x-find'&&e.key=='Enter')document.querySelector('#x-res button')?.click();
else if(e.key=='Escape'&&F!='root'&&U.xv=='live'&&!$('#dlg').open)goto(parent(F))});
})();
