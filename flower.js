const FPOS=[['ПС-110/6кВ Промбаза',200,200],['ПС Каражанбас-2',320,420],['ПС Птв',480,370],['ПС Север',610,500],['УРПС',490,665],['ПС Восток-1',880,505],['ПС Восток-2',1040,590]];
const fKids=b=>[...new Set(D.tree[b].c.flatMap(c=>c.to))].filter(k=>D.tree[k]&&D.tree[k].p==b);
const fCol=b=>/ГКУ/.test(b)?'#f59e0b':/ДНС/.test(b)?'#ef4444':/ОЗПВ/.test(b)?'#3b82f6':/ЗРУ|ППГ-[34]|Ппг-[34]/.test(b)?'#a855f7':/КРУН/.test(b)?'#14b8a6':'#64748b';
const fVia=(p,b)=>D.tree[b].via||[...new Set(D.tree[p].c.filter(c=>c.to.includes(b)).map(c=>c.n))].join(', ');
const fName=b=>short(b).replace('ПС-35/6 ','ПС ').replace('ЗРУ-6кВ ','ЗРУ ');
const fAll=b=>fKids(b).flatMap(k=>[k,...fAll(k)]);
const PCOL=['#f59e0b','#22c55e','#38bdf8','#2dd4bf','#f472b6','#a78bfa','#fb7185'];
const pr=(x,y)=>{const k=.74+.34*((y-100)/660);return[580+(x-580)*k,130+(y-100)*.82]};
const roads3d=()=>D.map.roads.replace(/([ML])([\d.]+) ([\d.]+)/g,(m,c,x,y)=>{const p=pr(+x,+y);return c+p[0].toFixed(1)+' '+p[1].toFixed(1)});
const sel=()=>U.fs??-1;
function layout(){return FPOS.filter(p=>D.tree[p[0]]).map(([b,x,y],i)=>{const l=fAll(b),[X,Y]=pr(x,y),pos={[b]:[X,Y]};
l.forEach((k,j)=>{const ring=j<7?62:100,a=(j%7)/Math.min(7,j<7?l.length:l.length-7)*2*Math.PI-Math.PI/2+(j<7?0:.45);pos[k]=[X+ring*1.25*Math.cos(a),Y+ring*.62*Math.sin(a)]});return{b,i,l,X,Y,pos,col:PCOL[i%PCOL.length]}})}
const VB='20 60 1120 700';
function viewBox(L){const s=L[sel()];return s?`${s.X-210} ${s.Y-160} 420 270`:VB}
function cockpitMap(L){const s=sel(),k=s<0?1:.42;return `<svg class="cmap" viewBox="${U.fvb||VB}" preserveAspectRatio="xMidYMid meet" data-to="${viewBox(L)}">
<defs><radialGradient id="ht"><stop offset="0" stop-color="#ef4444" stop-opacity=".95"/><stop offset=".35" stop-color="#facc15" stop-opacity=".7"/><stop offset=".65" stop-color="#22c55e" stop-opacity=".45"/><stop offset="1" stop-color="#22c55e" stop-opacity="0"/></radialGradient>${L.map(p=>`<linearGradient id="bm${p.i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${p.col}" stop-opacity=".85"/><stop offset="1" stop-color="${p.col}" stop-opacity="0"/></linearGradient>`).join('')}</defs>
<path d="${roads3d()}" class="road"/>
${U.fh?L.map(p=>[p.b,...p.l].map(n=>`<ellipse cx="${p.pos[n][0]}" cy="${p.pos[n][1]}" rx="${22+Math.sqrt(bmw(n))*22}" ry="${14+Math.sqrt(bmw(n))*13}" fill="url(#ht)" opacity=".75"/>`).join('')).join(''):''}
${L.map(p=>{const dim=s>=0&&s!=p.i;return `<g opacity="${dim?.15:1}">${p.l.map(n=>{const a=p.pos[D.tree[n].p]||[p.X,p.Y],b=p.pos[n],d=`M${a[0]} ${a[1]}Q${(a[0]+b[0])/2} ${(a[1]+b[1])/2-22*k} ${b[0]} ${b[1]}`,w=(2+Math.sqrt(bmw(n))*2.4)*k;return `<path d="${d}" stroke="${p.col}" stroke-width="${w*2.6}" opacity=".16" fill="none"/><path d="${d}" stroke="${p.col}" stroke-width="${w}" fill="none"/><path class="flow_" d="${d}" stroke="#fff" stroke-width="${w*.45}" fill="none"/>`}).join('')}
<rect x="${p.X-7*k}" y="${p.Y-(18+bmw(p.b)*9)*(s<0?1:.5)}" width="${14*k}" height="${(18+bmw(p.b)*9)*(s<0?1:.5)}" fill="url(#bm${p.i})"/>
${p.l.map(n=>`<g data-z="go" data-id="b:${n}"><circle cx="${p.pos[n][0]}" cy="${p.pos[n][1]}" r="${9*k}" fill="#0a1424" stroke="${fCol(n)}" stroke-width="${4*k}"/>${s==p.i?`<text x="${p.pos[n][0]}" y="${p.pos[n][1]+13}" class="kn">${fName(n).replace('КРУН ','')}</text>`:''}</g>`).join('')}
<g data-fs="${p.i}"><ellipse cx="${p.X}" cy="${p.Y}" rx="${28*k}" ry="${17*k}" class="pulse" stroke="${p.col}"/><ellipse cx="${p.X}" cy="${p.Y}" rx="${19*k}" ry="${12*k}" fill="#0a1424" stroke="${p.col}" stroke-width="${4*k}"/>
${s<0?`<text x="${p.X}" y="${p.Y+38}" class="pn">${fName(p.b)}</text><text x="${p.X}" y="${p.Y+55}" class="pm" fill="${p.col}">${f(bmw(p.b),1)} МВт</text>`:''}</g></g>`}).join('')}</svg>`}
function side(L){const p=L[sel()],W=sum(L,q=>bmw(q.b));
if(!p)return `<div class="ch"><small>Всё месторождение</small><b>${f(W,1)} МВт</b></div>${[...L].sort((a,b)=>bmw(b.b)-bmw(a.b)).map(q=>`<div class="cr" data-fs="${q.i}" style="--c:${q.col}"><span>${fName(q.b)}<small>КРУН: ${q.l.filter(n=>/КРУН|ЗРУ/.test(n)).length}</small></span><b>${f(bmw(q.b))}</b><i style="width:${bmw(q.b)/W*220}%"></i></div>`).join('')}`;
const rows=(b,d)=>fKids(b).map(n=>`<div class="cr t" data-z="go" data-id="b:${n}" style="--c:${fCol(n)};margin-left:${d*16}px"><span>${fName(n)}<small>яч. ${String(fVia(b,n)).replace(' (по схеме)','')}</small></span><b>${f(bmw(n))}</b></div>${rows(n,d+1)}`).join('');
return `<div class="ch" style="--c:${p.col}"><small>${fName(p.b)}</small><b>${f(bmw(p.b))} МВт</b></div>${rows(p.b,0)||'<p class="fnote">КРУНов нет</p>'}<div class="cr" data-z="go" data-id="b:${p.b}" style="--c:#64748b"><span>Ячейки напрямую</span><b>${D.tree[p.b].c.filter(c=>!c.to.length).length}</b></div>`}
function flowerView(){const L=layout();return `<div class="cock"><div class="cstage">${cockpitMap(L)}
<div class="clines"><button data-fs="-1" class="${sel()<0?'on':''}">Всё</button>${L.map(p=>`<button data-fs="${p.i}" class="${sel()==p.i?'on':''}" style="--c:${p.col}">${fName(p.b).replace(/^ПС(-110\/6кВ)? /,'').replace(' (УРПС)','')}</button>`).join('')}<button data-fh class="${U.fh?'on':''}">🔥 Тепло</button></div></div><aside class="cside">${side(L)}</aside></div>`}
function zoom(){const s=document.querySelector('.cmap');if(!s||!s.dataset.to)return;const a=s.getAttribute('viewBox').split(' ').map(Number),b=s.dataset.to.split(' ').map(Number),t0=performance.now();U.fvb=s.dataset.to;if(a.join()==b.join())return;
const step=t=>{const k=Math.min(1,(t-t0)/650),e=1-Math.pow(1-k,3);s.setAttribute('viewBox',a.map((v,i)=>v+(b[i]-v)*e).join(' '));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
new MutationObserver(zoom).observe(document.getElementById('app'),{childList:true});
addEventListener('click',e=>{if(!D||U.xv!='flower'||U.ver!='x')return;const m=e.target.closest('[data-fs]'),h=e.target.closest('[data-fh]');if(m||h){e.stopImmediatePropagation();if(m)U.fs=+m.dataset.fs;else U.fh=!U.fh;save();render();return}
if(e.target.closest('[data-z=photo]')){e.stopImmediatePropagation();photo({title:'Кто от кого питается',kpi:[],sec:[{h:'Подстанции и КРУНы',head:['КРУН','Питается от','Ячейки','МВт'],rows:FPOS.filter(p=>D.tree[p[0]]).flatMap(([b])=>fAll(b).map(k=>[fName(k),fName(D.tree[k].p),String(fVia(D.tree[k].p,k)).replace(' (по схеме)',''),n1(bmw(k))]))}]})}},true);
