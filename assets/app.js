(function(){
var root=document.documentElement.getAttribute('data-root')||'';
var idx=null,loading=null;
function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function load(){if(idx)return Promise.resolve(idx);if(!loading)loading=fetch(root+'search-index.json').then(function(r){return r.json()}).then(function(j){
 j.forEach(function(e){e.nt=' '+norm(e.t)+' ';e.nx=' '+norm(e.x||'')+' '});idx=j;return j}).catch(function(){idx=[];return idx});return loading}
function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function stem(w){if(w.length>4&&/ies$/.test(w))return w.slice(0,-3)+'i';if(w.length>4&&/es$/.test(w))return w.slice(0,-2);if(w.length>3&&/s$/.test(w))return w.slice(0,-1);return w}
function words(q){return norm(q).split(' ').filter(Boolean).map(stem)}
function count(h,w){var n=0,i=0,k=w.length>3?' '+w:' '+w+' ';while(n<5&&(i=h.indexOf(k,i))>=0){n++;i+=k.length}return n}
function score(e,w){var sc=0,tp=e.nt.indexOf(' '+w.join(' '))>=0;
 for(var j=0;j<w.length;j++){var t=count(e.nt,w[j]);if(t)sc+=100+(e.nt.indexOf(' '+w[j]+' ')>=0?20:0);else{var c=count(e.nx,w[j]);if(!c)return 0;sc+=10+c*2}}
 if(w.length>1&&tp)sc+=150;if(w.length>1&&e.nx.indexOf(' '+w.join(' '))>=0)sc+=30;
 return sc+(e.l===2?15:0)}
function run(q,max){var w=words(q);if(!w.length)return{w:w,r:[]};
 function go(w){var r=[];for(var i=0;i<idx.length;i++){var s=score(idx[i],w);if(s)r.push([s,i])}r.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]});return r}
 var r=go(w);if(!r.length&&w.length>1){var j=[w.join('')];var r2=go(j);if(r2.length){r=r2;w=j}}
 return{w:w,n:r.length,r:r.slice(0,max).map(function(x){return idx[x[1]]})}}
function hit(tok,w){var n=norm(tok);if(!n)return false;for(var i=0;i<w.length;i++)if(w[i].length>3?n.indexOf(w[i])===0:n===w[i])return true;return false}
var TOK=/[\p{L}\p{N}]+/gu;
function hl(s,w){var o='',last=0,m;TOK.lastIndex=0;while((m=TOK.exec(s))){if(hit(m[0],w)){o+=esc(s.slice(last,m.index))+'<mark>'+esc(m[0])+'</mark>';last=m.index+m[0].length}}return o+esc(s.slice(last))}
function snip(x,w){if(!x)return'';var m,pos=-1;TOK.lastIndex=0;while((m=TOK.exec(x))){if(hit(m[0],w)){pos=m.index;break}}
 var st=0,en=160;if(pos>=0){st=Math.max(0,pos-60);en=st+160}
 if(st>0){var sp=x.indexOf(' ',st);if(sp>=0&&sp<pos)st=sp+1}
 if(en<x.length){var sp2=x.lastIndexOf(' ',en);if(sp2>st+80)en=sp2}
 return(st>0?'\u2026':'')+hl(x.slice(st,en),w)+(en<x.length?'\u2026':'')}
function item(e,w){return '<a href="'+root+e.p+'#'+e.a+'"><b>'+hl(e.t,w)+'</b><small class="meta">'+esc(e.s)+(e.c?' \u203a '+esc(e.c):'')+'</small><span class="sn">'+snip(e.x,w)+'</span></a>'}
function attach(inp,box){
 var tm=null;
 function pos(){if(box.id==='sr'&&window.innerWidth<=700){var h=inp.closest('.top');var b=h?h.getBoundingClientRect().bottom:0;box.style.top=Math.max(0,b)+'px';box.style.maxHeight=(window.innerHeight-Math.max(0,b)-8)+'px'}else{box.style.top='';box.style.maxHeight=''}}
 function close(){box.style.display='none'}
 function show(){var q=inp.value.trim();if(!q){close();return}
  load().then(function(){if(inp.value.trim()!==q)return;var o=run(q,30);
   box.innerHTML=o.r.length?o.r.map(function(e){return item(e,o.w)}).join('')+'<a class="all" href="'+root+'search.html?q='+encodeURIComponent(q)+'">See all results'+(o.n>30?' ('+o.n+')':'')+' \u2192</a>':'<div class="none">No matches</div>';
   pos();box.style.display='block';box.scrollTop=0})}
 inp.addEventListener('focus',function(){load();if(inp.value.trim())show()});
 inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(show,120)});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&inp.value.trim()){e.preventDefault();location.href=root+'search.html?q='+encodeURIComponent(inp.value.trim())}else if(e.key==='Escape'){close();inp.blur()}});
 document.addEventListener('click',function(e){if(!e.target.closest('.sw')&&!e.target.closest('.bigsearch'))close()});
 window.addEventListener('resize',function(){if(box.style.display==='block')pos()});
}
attach(document.getElementById('q'),document.getElementById('sr'));
var hq=document.getElementById('hq');if(hq)attach(hq,document.getElementById('hsr'));
var sp=document.getElementById('searchpage');
if(sp){var q0=new URLSearchParams(location.search).get('q')||'';var si=document.getElementById('sq');si.value=q0;var st=null;
 function go(){var v=si.value.trim();if(!v){sp.innerHTML='';return}
  load().then(function(){if(si.value.trim()!==v)return;var o=run(v,200);
   sp.innerHTML=o.r.length?'<p class="cnt">'+(o.n>200?'Showing 200 of '+o.n:o.n)+' result'+(o.n===1?'':'s')+'</p>'+o.r.map(function(e){return item(e,o.w)}).join(''):'<p>No matches</p>';
   if(history.replaceState)history.replaceState(null,'','?q='+encodeURIComponent(v))})}
 si.addEventListener('input',function(){clearTimeout(st);st=setTimeout(go,120)});
 si.addEventListener('keydown',function(e){if(e.key==='Enter'){clearTimeout(st);go()}});go()}
function flash(){var h=location.hash.slice(1);if(!h)return;var el;try{el=document.getElementById(decodeURIComponent(h))}catch(x){}
 if(el&&/^H[1-6]$/.test(el.tagName)){el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}
flash();window.addEventListener('hashchange',flash);
var menu=document.getElementById('menu'),scrim=document.querySelector('.scrim');
if(menu)menu.addEventListener('click',function(){document.body.classList.toggle('open')});
if(scrim)scrim.addEventListener('click',function(){document.body.classList.remove('open')});
var side=document.querySelector('.side');
if(side)side.addEventListener('click',function(e){if(e.target.closest('a'))document.body.classList.remove('open')});
var tt=document.getElementById('totop');
if(tt){tt.addEventListener('click',function(){window.scrollTo({top:0})});
 window.addEventListener('scroll',function(){tt.style.display=window.scrollY>600?'block':'none'},{passive:true})}
var links={};if(side)side.querySelectorAll('a[href^="#"]').forEach(function(a){links[a.getAttribute('href').slice(1)]=a});
var hs=document.querySelectorAll('main h2[id],main h3[id]');
if(hs.length&&'IntersectionObserver' in window&&side){
 var cur=null;
 var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){var a=links[en.target.id];if(!a)return;if(cur)cur.classList.remove('on');a.classList.add('on');cur=a;
   var d=a.closest('details');if(d)d.open=true;
   var r=a.getBoundingClientRect(),sr=side.getBoundingClientRect();if(r.top<sr.top||r.bottom>sr.bottom)a.scrollIntoView({block:'center'})}})},{rootMargin:'-60px 0px -75% 0px'});
 hs.forEach(function(h){io.observe(h)})}
})();

(function(){var b=document.getElementById('mode');function set(e){document.body.classList.toggle('examonly',e);if(b)b.textContent=e?'Exam only':'Learn + Exam';try{localStorage.setItem('examonly',e?'1':'')}catch(x){}}
var e=false;try{e=localStorage.getItem('examonly')==='1'}catch(x){}set(e);if(b)b.addEventListener('click',function(){set(!document.body.classList.contains('examonly'))});})();
(function(){function mark(){document.querySelectorAll('.tw,.dgs').forEach(function(w){
var o=w.scrollWidth>w.clientWidth+4;w.classList.toggle('scrollx',o);
if(o&&!(w.previousElementSibling&&w.previousElementSibling.classList.contains('swipe'))){var h=document.createElement('div');h.className='swipe';h.textContent='Swipe sideways to see the whole thing \u2192';w.parentNode.insertBefore(h,w);}
if(!o&&w.previousElementSibling&&w.previousElementSibling.classList.contains('swipe'))w.previousElementSibling.remove();});}
window.addEventListener('load',mark);window.addEventListener('resize',mark);})();

(function(){
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
var root=document.documentElement.getAttribute('data-root')||'';
var path=location.pathname.replace(/^.*\/(?=[^\/]+\/[^\/]+$)/,'');
/* text size */
var sz=parseFloat(ls('fs')||'17');document.body.style.fontSize=sz+'px';
function addTsz(){var s=document.querySelector('.side');if(!s||s.querySelector('.tsz'))return;var d=document.createElement('div');d.className='tsz';d.innerHTML='Text size <button type="button" data-d="-1">A\u2212</button><button type="button" data-d="1">A+</button>';d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;sz=Math.max(14,Math.min(26,sz+(+b.dataset.d)*1.5));document.body.style.fontSize=sz+'px';ls('fs',String(sz));});s.insertBefore(d,s.firstChild);}
addTsz();
/* zoom */
document.addEventListener('click',function(e){var im=e.target.closest('main figure img,main .dgs img');if(!im)return;var a=im.closest('a');if(a)e.preventDefault();
var o=document.createElement('div');o.className='zoomov';var i2=document.createElement('img');i2.src=im.currentSrc||im.src;i2.alt=im.alt||'';var x=document.createElement('button');x.className='zx';x.textContent='Close';var h=document.createElement('div');h.className='zh';h.textContent='Pinch or scroll to zoom and move';o.appendChild(i2);o.appendChild(x);o.appendChild(h);document.body.appendChild(o);document.body.style.overflow='hidden';
function c(){o.remove();document.body.style.overflow='';}x.addEventListener('click',c);o.addEventListener('click',function(ev){if(ev.target===o)c();});},true);
/* done ticks (chapter pages of subjects only) */
var isChap=/^(medicine|surgery|obg|paediatrics|ent|ophthalmology)\/(\d[^\/]*)\.html$/.test(path);
function doneKey(id){return 'done:'+path+'#'+id}
if(isChap){
var skip=/^(index|index of topics|verification note)$/i;
document.querySelectorAll('main h2[id]').forEach(function(h){if(skip.test(h.textContent.trim()))return;var b=document.createElement('button');b.type='button';b.className='dn';var id=h.id;function r(){var on=ls(doneKey(id))==='1';b.classList.toggle('on',on);b.textContent=on?'\u2713 Done':'Mark done';}r();b.addEventListener('click',function(){ls(doneKey(id),ls(doneKey(id))==='1'?null:'1');r();paint();});h.insertBefore(b,h.firstChild);});
/* remember place */
var hs=[].slice.call(document.querySelectorAll('main h2[id]')).filter(function(h){return !skip.test(h.textContent.trim())});
var t=null;window.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){var cur=null;for(var i=0;i<hs.length;i++){if(hs[i].getBoundingClientRect().top<120)cur=hs[i];}if(cur)ls('last',JSON.stringify({p:path,id:cur.id,t:cur.textContent.replace(/(Mark done|\u2713 Done)/,'').trim(),root:root}));},400);},{passive:true});
}
function paint(){
document.querySelectorAll('.side li a').forEach(function(a){var h=a.getAttribute('href')||'';if(h.charAt(0)==='#'){a.parentNode.classList.toggle('isdone',ls('done:'+path+h)==='1');}});
document.querySelectorAll('.toc2 li a, .side li a').forEach(function(a){var m=(a.getAttribute('href')||'').match(/^(?:\.\.\/)?(?:([a-z]+)\/)?([^\/#]+\.html)#(.+)$/);if(!m)return;var pg;var cur=path.split('/');var sub=m[1]||cur[0];pg=sub+'/'+m[2];if(!m[1]&&!/\//.test(path))return;var on=ls('done:'+pg+'#'+m[3])==='1';a.parentNode.classList.toggle('isdone',on);});
document.querySelectorAll('[data-n]').forEach(function(el){var subj=el.getAttribute('data-s'),n=+el.getAttribute('data-n'),d=0;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('done:'+subj+'/')===0&&localStorage.getItem(k)==='1')d++;}}catch(e){}
var p=el.querySelector('.prog');if(!p){p=document.createElement('div');p.className='prog';el.appendChild(p);}p.innerHTML=d+' of '+n+' questions done<i><b style="width:'+Math.min(100,Math.round(100*d/n))+'%"></b></i>';});
}
paint();
/* resume link on home */
var home=document.getElementById('resume-slot');if(home){var l=null;try{l=JSON.parse(ls('last')||'null')}catch(e){}if(l&&l.p){var a=document.createElement('a');a.className='hero';a.id='resume';a.href=l.p+'#'+l.id;a.innerHTML='Continue where you left off<small>'+l.t.replace(/</g,'&lt;')+'</small>';home.appendChild(a);}}
/* offline */
if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register(root+'sw.js').catch(function(){});}
})();
