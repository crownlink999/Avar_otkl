if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
let ask=null,full=false;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
const note=t=>{const d=document.querySelector('#dlg');d.innerHTML=`<p>${t}</p><button data-x>Закрыть</button>`;d.showModal()};
const H_=document.documentElement;
async function landscape(){
if(H_.classList.contains('land')){H_.classList.remove('land');return}
if(full){full=false;try{screen.orientation.unlock();await document.exitFullscreen()}catch(e){}return}
if(innerWidth>innerHeight)return note('Экран уже в альбомном положении.');
try{await H_.requestFullscreen();await screen.orientation.lock('landscape');full=true}catch(e){if(document.fullscreenElement)document.exitFullscreen();H_.classList.add('land')}}
addEventListener('resize',()=>{if(innerWidth>innerHeight)H_.classList.remove('land')});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)full=false});
document.addEventListener('click',async e=>{if(e.target.closest('#land'))landscape();else if(e.target.closest('#inst')){if(ask){ask.prompt();await ask.userChoice;ask=null}else note(/iphone|ipad/i.test(navigator.userAgent)?'iPhone: откройте в Safari, нажмите «Поделиться», затем «На экран Домой».':'Android: откройте в Chrome, меню ⋮, затем «Установить приложение» или «Добавить на главный экран».')}});
