if(!U.v3){U.t='d';U.v3=1;U.v='sum';save()}
const ZC={'ЦДН-1':'#22c55e','ЦДН-2':'#0ea5e9','ЦДН-3':'#a855f7','Общие':'#f59e0b','ДНС-2':'#ef4444','ЦППН':'#14b8a6'};
const boards=b=>[b,...D.tree[b].c.flatMap(c=>c.to.flatMap(boards))];
const short=b=>nice(b).replace('КРУН-6кВ','КРУН').replace('ПС-110/6кВ ','ПС ');
const li=(a,v,attr='',c='')=>`<div class="li" ${attr}><span>${a}</span><b style="${c}">${v}</b></div>`;
const queueOf=(b,n)=>D.queues.findIndex(q=>q.rows.some(r=>r.k==b&&r.cells.includes(String(n))))+1;
function sumView(){const T=sum(roots(),bmw),zs=[...ZONES,'ЦППН','Общие'].map(z=>({z,l:roots().filter(b=>zr(b)==z)})).map(x=>({...x,v:sum(x.l,bmw)-(x.z=='ЦДН-2'?dnsMW():0)}));zs.splice(3,0,{z:'ДНС-2',l:['ПС Ппг'],v:dnsMW()});
let a=0;const cone=zs.map(x=>`${ZC[x.z]} ${a/T*100}% ${(a+=x.v)/T*100}%`).join();
let got=0,n=0;while(n<D.queues.length&&got<U.mw-.05)got+=sum(D.queues[n++].rows,r=>r.mw);
const wells=D.cells.flatMap(c=>c.w.map(w=>({w,c}))).sort((x,y)=>y.w[3]-x.w[3]),cats={};D.cons.forEach(x=>cats[x[2]]=(cats[x[2]]||0)+x[3]);const cl=Object.entries(cats).sort((x,y)=>y[1]-x[1]),open=[...O].find(k=>k.startsWith('cat:'));
const kpi=(c,t,v,s,at='')=>`<div class="card k" style="--c:${c}" ${at}><small>${t}</small><b>${v}</b><small>${s}</small></div>`;
return `<div class="g k4">${kpi('#0ea5e9','Общая нагрузка',f(T,1)+' МВт','расход за '+D.date,'data-k="v" data-v="tree"')}${kpi('#f59e0b','Ограничение',f(+U.mw,1)+' МВт','выбирается в «Отключениях»','data-k="v" data-v="plan"')}${kpi(got<U.mw-.05?'#ef4444':'#22c55e','Дают очереди',f(got)+' МВт',`очередей: ${n} · остаётся ${f(T-got,1)} МВт`,'data-k="v" data-v="plan"')}${kpi('#a855f7','Нефть на рядах',f(sum(wells,x=>x.w[3]),0)+' т/сут',`скважин ${wells.length} · Well Status`,'data-k="v" data-v="cells"')}</div>
<div class="g m2"><div class="card"><h3>Карта месторождения</h3>${atlas(0)}</div>
<div class="card"><h3>Распределение мощности</h3><div class="dn" style="background:conic-gradient(${cone})"><div>${f(T,1)}<small>МВт</small></div></div>${zs.map(x=>li(`<i style="color:${ZC[x.z]}">●</i> ${x.z}`,`${f(x.v)} МВт · ${f(x.v/T*100,0)}%`,`data-go="${x.l[0]}"`)).join('')}<small>Цех по питающей подстанции. ЦППН вместе с БКНС</small></div></div>
<div class="g m3"><div class="card"><h3>Подстанции</h3>${roots().sort((x,y)=>bmw(y)-bmw(x)).map(b=>li(short(b),f(bmw(b))+' МВт',`data-go="${b}"`)+`<div class="pb" style="--c:${ZC[zr(b)]};width:${bmw(b)/T*250}%;max-width:100%"></div>`).join('')}</div>
<div class="card"><h3>Куда уходит мощность</h3>${cl.map(([k,v])=>li(k,f(v,1)+' МВт',`data-cat="${k}"`)).join('')}</div>
<div class="card"><h3>Топ ячеек по нефти (сумма всех скважин ячейки)</h3>${[...D.cells].sort((a,b)=>oil(b)-oil(a)).slice(0,9).map(c=>li(`${short(c.s)}, яч. ${c.n} <small>${c.w.length} скв · ${f(c.wmw)} МВт</small>`,f(oil(c),0)+' т',`data-find="${c.s}" data-cell="${c.s+'#'+c.n+c.name}"`)).join('')}</div>
${[['krun','Топ КРУНов по нефти'],['ps','Топ подстанций по нефти']].map(([k,t])=>`<div class="card"><h3>${t}</h3>${grp(k).slice(0,9).map(g=>li(`${short(g.b)} <small>${g.n} скв · ${f(bmw2(g.b),1)} МВт</small>`,f(g.oil,0)+' т',`data-find="${g.b}" data-cell=""`)).join('')}</div>`).join('')}<div class="card"><h3>Топ отдельных скважин по нефти</h3>${wells.slice(0,9).map(x=>li(`№ ${x.w[0]} <small>${short(x.c.s)}, яч. ${x.c.n}</small>`,f(x.w[3],1)+' т')).join('')}</div></div>
${open?`<div class="card" id="cat"><h3>${open.slice(4)}</h3>${D.cons.filter(x=>x[2]==open.slice(4)).sort((x,y)=>y[3]-x[3]).map(x=>li(`${x[1]} <small>${x[0]}</small>`,f(x[3])+' МВт')).join('')}</div>`:''}`}
function shut(){$('#side')?.remove();$('#shade')?.remove()}
function side(b){shut();const l=boards(b),cs=D.cells.filter(c=>l.includes(c.s)).sort((x,y)=>oil(y)-oil(x)),eq=D.tree[b].c.filter(c=>!c.to.length).flatMap(c=>c.obj.filter(o=>!/^ряд/i.test(o)).map(o=>[o,c.n]));
document.body.insertAdjacentHTML('beforeend',`<div id="shade"></div><div id="side"><div class="qh"><h3>${nice(b)}</h3><button data-shut>✕</button></div>${li('Цех',zr(root(b)))}${li('Потребление',f(bmw(b))+' МВт')}${li('КРУН ниже',l.length-1)}${li('Ячеек',sum(l,x=>D.tree[x].c.length))}${li('Скважин',sum(cs,c=>c.w.length))}${li('Нефть',f(sum(cs,oil),0)+' т/сут')}<div class="row"><button class="on" style="background:var(--em)" data-go="${b}">Открыть энергосхему</button></div>
<h4>Ряды скважин</h4>${cs.map(c=>{const q=queueOf(c.s,c.n);return li(`${short(c.s)} · яч. ${c.n} <small>${c.w.length} скв · ${f(oil(c),0)} т</small>`,q?`очередь ${q} ›`:'нет в плане',q?`data-q="${q}" data-hit="${c.n}"`:'')}).join('')||'<small>нет</small>'}<h4>Оборудование</h4>${eq.map(e=>li(e[0],'яч. '+e[1])).join('')||'<small>нет</small>'}<div class="row"><button data-shut>Закрыть</button></div></div>`)}
addEventListener('click',e=>{if(!D)return;const t=e.target,p=t.closest('.ap,.pin'),q=t.closest('[data-q]'),fd=t.closest('[data-find]');
if(p){e.stopPropagation();side(p.dataset.go)}else if(q){shut();U.v='plan';U.pm='file';U.mw=2.5*q.dataset.q;save();render();const h=document.querySelectorAll('.q')[q.dataset.q-1];if(h){h.querySelectorAll('tr').forEach(tr=>{if((tr.cells[1]?.innerText||'').match(new RegExp('\\b'+q.dataset.hit+'\\b')))tr.classList.add('hit')});h.scrollIntoView()}}
else if(fd){jump(fd.dataset.find,fd.dataset.cell,$('#find')?.value||'')}
else if(t.id=='shade'||t.closest('[data-shut]'))shut();else if(t.closest('#side [data-go]'))setTimeout(shut)},true);
U.tm=U.tm||'plain';U.cm=U.cm||'hi';
const uniq=a=>[...new Set(a)],isRow=o=>/^ряд/i.test(o);
cn=function(b,c){const w=D.cells.find(x=>x.s==b&&x.n==c.n),wl=()=>[...w.w].sort((x,y)=>y[3]-x[3]).map(q=>({id:'w'+q[0],t:'скв. '+q[0],s:'ГЗУ '+q[1],o:q[3],hot:q[3]>=U.lim}));
const many=c.obj.length>1,row=w?`${w.w.length} скв · ${f(oil(w),0)} т/сут`:'';
const objs=()=>{const l=c.obj.map((o,i)=>({id:b+c.n+'o'+i,t:o,s:isRow(o)&&w?row:'объект',v:c.om?.[i],k:isRow(o)&&w?wl:null,wr:1}));if(w&&!c.obj.some(isRow))l.push({id:b+c.n+'r',t:'Ряд скважин',s:row,v:null,k:wl,wr:1});return l};
return{id:b+'#'+c.n+c.name,t:'яч. '+c.n,s:[c.obj.join(' — ')||c.name,row].filter(Boolean).join(' · '),v:c.mw,hot:w&&hi(w).length,wr:1,k:many?objs:w?wl:null}};
const under=b=>{const x=D.tree[b],kids=uniq(x.c.flatMap(c=>c.to));return[...kids.map(k=>({...bn(k),s:'КРУН / секция · через яч. '+uniq(x.c.filter(c=>c.to.includes(k)).map(c=>c.n)).join(', '),wr:1,k:()=>under(k)})),...x.c.filter(c=>!c.to.length).map(c=>cn(b,c)).sort((p,q)=>q.v-p.v)]};
const ps=b=>({...bn(b),s:'подстанция',k:()=>under1(b)});
pathTo=b=>{const p=[];for(let x=b;x;x=D.tree[x].p)p.unshift(x);if(U.tm=='zone')p.unshift(zr(p[0]));return p};
const list=l=>l.map(ps).sort((x,y)=>y.v-x.v);
treeView=function(){const top={id:'all',t:'Каражанбас',s:'всего',v:sum(roots(),bmw),k:()=>U.tm=='plain'?list(roots()):[...ZONES,'ДНС-2','ЦППН','Общие'].map(z=>{if(z=='ДНС-2')return dnsNode('ПС Ппг');const l=roots().filter(b=>zr(b)==z);return{id:z,t:z,s:z=='ЦДН-2'?'без ДНС-2':l.map(short).join(', '),v:sum(l,bmw)-(z=='ЦДН-2'?dnsMW():0),wr:1,k:()=>list(l)}})};
const cols=[[top]];let n=top,l=0;while(n&&n.k){const kids=n.k();cols.push(kids);n=kids.find(x=>x.id==S[l]);l++}
return `<div class="row"><span class="seg">${chips('tm',[['plain','Подстанции → КРУН → ячейки'],['zone','По цехам']])}</span><input id="find" placeholder="Поиск: объект (ЦИТС, АТС), яч 12, скважина"></div><div id="res"></div><div class="flow">${cols.map((c,i)=>(i?'<svg width="56"></svg>':'')+`<div class="col">${c.map(x=>`<div class="nd ${x.wr?'wr':''} ${x.id=='all'||x.id==S[i-1]?'on':''} ${x.hot?'hot':''}" data-v0="${x.v??x.o??0}" ${x.k&&i?`data-n="${x.id}" data-l="${i-1}"`:''}><span><b>${x.t}</b><small>${x.s}</small></span><strong>${x.v!=null?f(x.v)+'<small>МВт</small>':x.o!=null?f(x.o,1)+'<small>т/сут</small>':''}</strong></div>`).join('')}</div>`).join('')}</div>`};
function draw(){const cols=[...document.querySelectorAll('.flow .col')];document.querySelectorAll('.flow svg').forEach((s,i)=>{const par=cols[i].querySelector('.on'),kids=[...cols[i+1].children];if(!par)return;const mid=e=>e.offsetTop-s.parentNode.offsetTop+27,py=mid(par),tot=sum(kids,k=>+k.dataset.v0)||1;
s.setAttribute('height',Math.max(cols[i].offsetHeight,cols[i+1].offsetHeight));s.innerHTML=kids.map(k=>{const y=mid(k),on=k.classList.contains('on');return `<path d="M0 ${py}C28 ${py} 28 ${y} 56 ${y}" fill="none" stroke="var(--${on?'em':'mut'})" stroke-opacity="${on?.9:.3}" stroke-width="${Math.max(1.5,k.dataset.v0/tot*30)}"/>`}).join('')})}
new MutationObserver(draw).observe($('#app'),{childList:true});
const oldCells=cellsView;
cellsView=function(){const sw=`<div class="row"><span class="seg">${chips('cm',[['hi','Ячейки: высокодебитные'],['sum','Ячейки: общий дебит'],['krun','По КРУНам'],['ps','По подстанциям']])}</span></div>`;if(U.cm=='hi')return sw+oldCells();if(U.cm!='sum')return sw+grpView(U.cm);
const l=D.cells.filter(c=>U.cdn=='Все'||c.cdn==U.cdn).sort((a,b)=>oil(b)-oil(a));
return sw+`<div class="row"><span class="seg">${chips('cdn',['Все',...ZONES].map(v=>[v,v]))}</span><small>сверху ячейки, где суммарно больше нефти</small></div><div class="card">${tb(['Подстанция / КРУН','Ячейка','Скв.','Нефть, т/сут','т/сут на 1 МВт','МВт','Цех'],l.map(c=>`<tr data-o="s${id(c)}"><td><b>${nice(c.s)}</b></td><td>яч. ${c.n}</td><td>${c.w.length}</td><td><b>${f(oil(c),1)}</b></td><td>${c.wmw?f(oil(c)/c.wmw,0):'—'}</td><td>${f(c.wmw)}</td><td>${c.cdn}</td></tr>${O.has('s'+id(c))?`<tr><td colspan="7" class="in">${wellTable(c)}</td></tr>`:''}`).join(''))}</div>`};
document.addEventListener('input',e=>{if(e.target.id!='find')return;const n=s=>s.toLowerCase().replace(/ё/g,'е').replace(/циц/g,'цит'),q=n(e.target.value).replace(/яч\.?\s*/,'яч ').trim(),r=[];if(q.length>1)for(const b in D.tree){if(n(nice(b)).includes(q))r.push([nice(b),b,'']);for(const c of D.tree[b].c){const w=D.cells.find(x=>x.s==b&&x.n==c.n),hit=[...c.obj,c.name].find(o=>n(o).includes(q));if(hit||'яч '+c.n==q||w?.w.some(x=>n(x[0])==q))r.push([`${hit||'яч. '+c.n} <small>${nice(b)}, яч. ${c.n}</small>`,b,b+'#'+c.n+c.name])}}
$('#res').innerHTML=r.slice(0,20).map(x=>li(x[0],'›',`data-find="${x[1]}" data-cell="${x[2]}"`)).join('')||(q.length>1?'<small>Не найдено</small>':'')});
addEventListener('click',e=>{if(e.target.closest('[data-k=tm]'))S=[]},true);

const isDns=c=>!c.to.length&&c.obj.some(o=>/ДНС/.test(o)&&!/БКНС/.test(o));
function dnsMW(){return sum(D.cons.filter(x=>/ДНС/.test(x[1])&&!/БКНС/.test(x[1])),x=>x[3])}
const under0=under;
const dnsNode=b=>{const l=D.tree[b].c.filter(isDns);return{id:'dns',t:'ДНС-2',s:'объект ЦДН-2 · яч. '+l.map(c=>c.n).join(', '),v:dnsMW(),wr:1,k:()=>l.map(c=>cn(b,c)).sort((p,q)=>q.v-p.v)}};
const under1=b=>{const r=under0(b),d=D.tree[b].c.filter(isDns);if(!d.length)return r;const ids=d.map(c=>b+'#'+c.n+c.name);return[dnsNode(b),...r.filter(x=>!ids.includes(x.id))]};
