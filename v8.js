U.ver=U.ver||'o';let BASE=null,shown='';
const gkuOf=()=>false;
const sxi=(b,n)=>U.ver=='x'?D.x?.info[b+'|'+n]:null;
function applyVer(){if(!D?.x)return;if(!BASE||BASE.of!==D)BASE={of:D,tree:D.tree,cells:D.cells,miss:D.miss,date:D.date};
if(shown==U.ver&&BASE.done===D)return;shown=U.ver;BASE.done=D;D.tree=BASE.tree;D.cells=BASE.cells;D.miss=BASE.miss;D.date=BASE.date+(U.ver=='x'?' · со схемой':'');if(U.ver!='x')return;
const T=JSON.parse(JSON.stringify(BASE.tree)),C=JSON.parse(JSON.stringify(BASE.cells));
for(const b in D.x.via)if(T[b])T[b].via=D.x.via[b]+' (по схеме)';
for(const k in D.x.add){const i=k.lastIndexOf('|'),b=k.slice(0,i),n=k.slice(i+1);let c=C.find(c=>c.s==b&&String(c.n)==n);
if(!c){let t=T[b].c.find(x=>x.n==n);if(!t){t={n,name:'яч. '+n+' (по схеме)',mw:0,obj:['по схеме: МВт в расходе общей строкой'],om:[null],to:[]};T[b].c.push(t)}const like=C.find(x=>x.s==b);c={s:b,n:t.n,name:t.name,mw:t.mw,wmw:t.mw,obj:[],w:[],cdn:like?like.cdn:zr(root(b)),imp:false};C.push(c)}c.w.push(...D.x.add[k])}
addBoards(T);D.tree=T;D.cells=C;D.miss=D.x.still}
const cn0=cn;cn=(b,c)=>{const n=cn0(b,c),i=sxi(b,c.n);if(!i||!i.d.length)return n;const old=n.k;
n.k=()=>[...(old?old():[]),...i.d.map((d,j)=>({id:'sx'+b+c.n+j,t:d,s:'по схеме'+(i.r?' · реклоузер':''),v:null,wr:1}))];return n};
const wt=wellTable;wellTable=c=>{const i=sxi(c.s,c.n);if(!i)return wt(c);let h=wt(c);for(const w of c.w){const p=i.t[(w[0].match(/^\d+/)||[w[0]])[0]],tag=[p,w[5]?'ячейка по схеме':''].filter(Boolean).join(' · ');if(tag)h=h.replace(`<b>${w[0]}</b>`,`<b>${w[0]}</b> <small>${tag}</small>`)}
return (i.d.length?`<p><small>По схеме${i.r?' · есть реклоузер':''}: ${i.d.join(' · ')}</small></p>`:'')+h};
const av=anView;anView=()=>{const h=av();if(U.ver!='x')return h;return h+`<div class="card"><h3>Расхождения схемы и Well Status: ${D.x.diff.length} скважин</h3><small>В расчётах оставлена ячейка из Well Status. Нужно подтверждение цехов.</small>${tb(['Скважина','Well Status','Схема','Нефть, т/сут'],D.x.diff.map(d=>`<tr><td><b>${d[0]}</b></td><td>${short(d[1])}, яч. ${d[2]}</td><td>${short(d[3])}, яч. ${d[4]}</td><td>${f(d[5],1)}</td></tr>`).join(''))}</div>`};
const rd=render;let last='';render=function(){applyVer();rd();if(D.x)$('.top .brand').insertAdjacentHTML('afterend',`<span class="seg ver">${chips('ver',[['o','Текущая'],['x','✦ Со схемой']])}</span>`);live()};
addEventListener('click',e=>{if(e.target.closest('[data-k=ver]'))S=[]},true);
// анимация: только при смене вкладки, режима или версии
function live(){const key=[U.v,U.ver,U.cm,U.pm].join();if(key==last||!window.anime||matchMedia('(prefers-reduced-motion:reduce)').matches)return;last=key;
anime({targets:'#app .g>.card,#app .kc,#app .rk:nth-child(-n+24),#app .card.q',opacity:[0,1],translateY:[22,0],scale:[.97,1],delay:anime.stagger(35),duration:550,easing:'easeOutCubic'});
document.querySelectorAll('#app .k>b,#app .big,#app .dn>div').forEach(el=>{const node=el.firstChild;if(!node||node.nodeType!=3)return;const s=node.textContent,m=s.match(/^(\d+)(,(\d+))?/);if(!m)return;const v=+m[0].replace(',','.'),d=m[3]?m[3].length:0,o={v:0};anime({targets:o,v,duration:1100,easing:'easeOutExpo',update:()=>node.textContent=o.v.toFixed(d).replace('.',',')+s.slice(m[0].length),complete:()=>node.textContent=s})});
anime({targets:'#app .atlas polygon,#app .atlas .ap',opacity:[0,1],delay:anime.stagger(60),duration:600,easing:'linear'});
anime({targets:'#app .pb,#app .oil i',scaleX:[0,1],delay:anime.stagger(20),duration:800,easing:'easeOutQuart'})}
addEventListener('pointermove',e=>{const c=e.target.closest?.('.card,.rk,.nd,.kc');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});

// КРУНы из схемы заполнения: МВт только из файла расхода (ячейки, которые их питают)
const NEW=[['КРУН №1 ДНС-2','ПС Ппг',['50','49']],['КРУН №2 ДНС-2','ПС Ппг',['1','48']],['КРУН ОЗПВ','ПС Ппг',['14','36']],
['КРУН ГКУ ГЗУ-12','КРУН №1 Запад',['5','16']],['КРУН ГКУ ГЗУ-16','КРУН №2 Ппг',['5','12']],['КРУН ГКУ ГЗУ-27','КРУН №3 Ппг',['4','14']],['КРУН ГКУ ГЗУ-30','ПС Восток-1',['7','21']],['КРУН ГКУ ГЗУ-31','КРУН №1 Восток-2',['7','10']],['КРУН ГКУ ГЗУ-32','ПС Восток-2',['104','204']],['КРУН ГКУ ГЗУ-33','КРУН №1 Птв',['8','11']],['КРУН ГКУ ГЗУ-34','КРУН №2 Птв',['6','9']]];
function addBoards(T){for(const [name,p,ns] of NEW){if(!T[p]||T[name])continue;let cells=[];
const feed=T[p].c.filter(c=>ns.includes(String(c.n))&&!c.to.length);
feed.forEach(c=>{c.to=[name];cells.push({n:'ввод от яч. '+c.n,name:c.name,mw:c.mw,obj:[...c.obj],om:[...(c.om||[])],to:[]})});
if(!feed.length&&name.endsWith('ГЗУ-30')){T[p].c.forEach(c=>c.obj.forEach((o,i)=>{if(/ГКУ ГЗУ-30/.test(o))cells.push({n:'В-'+(cells.length+1),name:o,mw:c.om?.[i]||0,obj:[o],om:[c.om?.[i]],to:[]})}));
ns.forEach(n=>T[p].c.push({n,name:'яч. '+n+' (по схеме)',mw:0,obj:[],om:[],to:[name]}))}
if(cells.length)T[name]={p,c:cells,via:ns.join(', ')+' (по схеме)'}}}
