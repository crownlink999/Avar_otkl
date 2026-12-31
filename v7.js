const clean=e=>{const c=e.cloneNode(true);c.querySelectorAll('.cp').forEach(x=>x.remove());return txt(c).trim()||e.textContent.replace('📷','').trim()};
const lead=s=>(s.match(/^-?[\d,]+/)||[s])[0];
function blockReport(el){const r={title:'',kpi:[],sec:[]};
if(el.classList.contains('rk')){const k=el.dataset.o,g=k[0]=='g'&&[...grp('krun'),...grp('ps')].find(g=>'g'+g.b==k),c=!g&&D.cells.find(c=>'c'+id(c)==k),cs=g?g.cs:[c],mw=g?bmw(g.b):c.wmw;
r.title=g?nice(g.b):`${nice(c.s)}, яч. ${c.n}`;r.kpi=[['Нефть',f(sum(cs,oil),0)+' т/сут'],['Скважин',sum(cs,c=>c.w.length)],['Мощность',f(mw)+' МВт']];
r.sec=[g?{h:'Ячейки',head:['Ячейка','Скважин','Нефть, т/сут','МВт'],rows:[...cs].sort((a,b)=>oil(b)-oil(a)).map(c=>[`${short(c.s)}, яч. ${c.n}`,c.w.length,n1(oil(c)),n1(c.wmw)])}:{h:'Скважины',head:['Скважина','ГЗУ','Нефть, т/сут','Обв., %'],rows:[...c.w].sort((a,b)=>b[3]-a[3]).map(w=>[w[0],w[1],n1(w[3]),w[4]])}];return r}
r.title=clean(el.querySelector('h3'));const t=el.querySelector('table');
if(el.classList.contains('q')){r.sec=[{h:'Что отключить',head:['Где','Ячейки / агрегаты','МВт','Нараст., МВт','Скважин','Нефть, т/сут'],rows:[...t.querySelectorAll('tr')].slice(1).map(tr=>{const c=[...tr.cells].map(txt);return[c[0],c[1]=='—'?c[2]+' ед.':c[1],lead(c[4]),c[5],c[6],c[7]]})}];r.title=clean(el.querySelector('.qh')).replace(/ *нарастающим/,' · нарастающим');return r}
if(el.querySelector('svg.atlas')){const s=summary();return{...s,title:r.title,sec:[s.sec[0]],map:true}}
if(t){const tr=[...t.querySelectorAll('tr')];r.sec=[{h:r.title,head:[...tr[0].cells].map(txt),rows:tr.slice(1).map(x=>[...x.cells].map(txt))}]}
else{const li_=[...el.querySelectorAll('.li')],l=li_.length?li_.map(x=>[txt(x.firstElementChild),txt(x.lastElementChild)]):[...el.querySelectorAll('.fh')].map(x=>[txt(x.querySelector('em'))+' · '+txt(x.querySelector('span')),txt(x.querySelector(':scope>b'))]);r.sec=[{h:r.title,head:['Объект','Значение'],rows:l}]}
return r}
const addCp=()=>{document.querySelectorAll('#app .card h3').forEach(h=>h.querySelector('.cp')||h.insertAdjacentHTML('afterbegin','<button class="cp" title="Копировать блок как фото">📷</button>'));document.querySelectorAll('#app .rk:not(.hd)>span:first-child').forEach(s=>s.querySelector('.cp')||s.insertAdjacentHTML('beforeend','<br><button class="cp" title="Копировать как фото">📷</button>'))};
new MutationObserver(addCp).observe($('#app'),{childList:true});
window.addEventListener('click',e=>{const b=e.target.closest('.cp');if(!b)return;e.stopImmediatePropagation();photo(blockReport(b.closest('.rk,.card')))},true);
