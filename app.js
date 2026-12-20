(function(){
'use strict';
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

/* ---------- split headings into words ---------- */
$$('h2,.tlfoot p,.end .big').forEach(function(h){
  if(h.querySelector('.w'))return;
  var i=0;
  h.innerHTML=h.textContent.split(/\s+/).filter(Boolean).map(function(w){return '<span class="w"><span style="--i:'+(i++)+'">'+w.replace(/&/g,'&amp;')+'</span></span>'}).join(' ');
  h.classList.add('rvh');
});

/* ---------- reveal on scroll ---------- */
var auto=[['.tl li','rv'],['.row','rl'],['.card','rv'],['.big','rv'],['.it','rl'],['.kd li','rv'],['.pair','rv'],['.step','rv'],['.hands div','rv'],['.src li','rv'],['.lead','rv'],['.tlfoot img','rl'],['.twins img','rr'],['.samp .photo','rr'],['.jr .stage','rv'],['.album .ph','rr'],['.hero2','rv'],['.end img','rr']];
auto.forEach(function(p){$$(p[0]).forEach(function(el,i){el.classList.add(p[1]);el.style.setProperty('--d',((i%4)*0.08)+'s')})});
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);if(e.target.hasAttribute('data-count'))count(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'}):null;
$$('.rv,.rl,.rr,.rvh,[data-count]').forEach(function(el){io?io.observe(el):el.classList.add('in')});

/* ---------- count-up years ---------- */
function count(el){var to=+el.getAttribute('data-count');if(reduce){el.textContent=to;return}
  var from=to-45,t0=performance.now();(function f(t){var k=Math.min(1,(t-t0)/1300),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(f)})(t0)}
$$('.yr,.tl .y').forEach(function(el){var m=el.textContent.trim().match(/^(\d{4})$/);if(m){el.setAttribute('data-count',m[1]);if(io)io.observe(el)}});

/* ---------- hero equalizer bars ---------- */
var eqbg=$('.hero .eqbg');if(eqbg){var h='';for(var b=0;b<48;b++){h+='<i style="animation-duration:'+(0.7+Math.random()*1.1).toFixed(2)+'s;animation-delay:-'+(Math.random()*2).toFixed(2)+'s"></i>'}eqbg.innerHTML=h}

/* ---------- floating records in the green room ---------- */
var mad=$('.mad');if(mad){[[6,6,150],[84,14,110],[10,48,90],[88,58,170],[44,90,100],[70,84,80]].forEach(function(r,i){var d=document.createElement('div');d.className='rec';d.style.cssText='left:'+r[0]+'%;top:'+r[1]+'%;width:'+r[2]+'px;height:'+r[2]+'px;animation-delay:-'+i*1.3+'s;animation-duration:'+(6+i)+'s';mad.appendChild(d)})}

/* ---------- progress bar, parallax, cursor glow, tilt ---------- */
var prog=$('.progress'),glow=$('.glow'),par=$$('[data-par]'),ticking=false;
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){
  var h=document.documentElement,max=h.scrollHeight-h.clientHeight;if(prog)prog.style.transform='scaleX('+(max>0?h.scrollTop/max:0)+')';
  if(!reduce)par.forEach(function(el){var r=el.getBoundingClientRect(),c=r.top+r.height/2-innerHeight/2;el.style.transform='translateY('+(c*-(+el.getAttribute('data-par')))+'px)'});
  ticking=false})}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
if(fine&&!reduce){
  document.body.classList.add('hasglow');
  addEventListener('pointermove',function(e){glow.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'},{passive:true});
  $$('.card,.tl li,.big,.hands div,.kd li').forEach(function(el){el.classList.add('tilt');
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform='perspective(700px) rotateX('+(-y*9).toFixed(2)+'deg) rotateY('+(x*11).toFixed(2)+'deg) translateY(-4px)'});
    el.addEventListener('pointerleave',function(){el.style.transform=''})});
}

/* ---------- audio: 30-second previews from the iTunes Search API ---------- */
var T={
 blakey:{q:'Art Blakey Jazz Messengers Stretching',n:/stretching/i,a:/blakey/i},
 digable:{q:'Digable Planets Rebirth of Slick Cool Like Dat',n:/rebirth of slick/i,a:/digable/i},
 evans:{q:'Bill Evans Nardis Montreux Jazz Festival',n:/nardis/i,a:/bill evans/i,alb:/montreux/i},
 raid:{q:'Madvillain Raid Madvillainy',n:/^raid/i,a:/madvillain|madlib/i,alb:/^madvillainy$/i},
 byrd:{q:'Donald Byrd Stepping Into Tomorrow',n:/stepping into tomorrow/i,a:/byrd/i,alb:/stepping into tomorrow/i},
 madlib:{q:'Madlib Stepping Into Tomorrow Shades of Blue',n:/stepping into tomorrow/i,a:/madlib/i,alb:/shades of blue/i},
 ironside:{q:'Quincy Jones Ironside theme',n:/ironside/i,a:/quincy jones/i},
 allcaps:{q:'Madvillain All Caps Madvillainy',n:/^all caps/i,a:/madvillain|madlib/i,alb:/^madvillainy$/i},
 jazzthing:{q:'Gang Starr Jazz Thing',n:/jazz thing/i,a:/gang starr/i},
 verses:{q:'A Tribe Called Quest Verses from the Abstract',n:/verses from the abstract/i,a:/tribe called quest/i,alb:/low end theory/i},
 rockit:{q:'Herbie Hancock Rockit',n:/^rockit/i,a:/herbie hancock/i,alb:/future shock/i},
 walls:{q:'Kendrick Lamar These Walls',n:/these walls/i,a:/kendrick/i,alb:/pimp a butterfly/i}
};
var bad=/karaoke|tribute|cover|instrumental|remix|made famous|originally performed|lullaby|8-bit/i;
var info={},cur=null,seq=null;
function pick(k,list){var t=T[k],c=list.filter(function(r){return r.previewUrl&&t.n.test(r.trackName)&&t.a.test(r.artistName)});
  var good=c.filter(function(r){return !bad.test(r.trackName+' '+r.collectionName)});if(good.length)c=good;
  if(t.alb){var al=c.filter(function(r){return t.alb.test(r.collectionName)});if(al.length)c=al}
  return c[0]||null}
function load(k){
  var url='https://itunes.apple.com/search?media=music&entity=song&limit=25&term='+encodeURIComponent(T[k].q);
  function done(j){info[k]=pick(k,(j&&j.results)||[]);ui(k)}
  function jsonp(){return new Promise(function(res,rej){var cb='itcb_'+k+'_'+Date.now(),s=document.createElement('script');window[cb]=function(j){delete window[cb];s.remove();res(j)};s.onerror=function(){s.remove();rej()};s.src=url+'&callback='+cb;document.head.appendChild(s)})}
  return fetch(url).then(function(r){return r.json()}).catch(jsonp).then(done).catch(function(){info[k]=null;ui(k)});
}
function stepEl(k){return $('.step[data-key="'+k+'"]')}
function ui(k){var el=stepEl(k);if(!el)return;var p=info[k],s=$('.src',el),lab=$('.disc i',el);
  el.classList.remove('nopv');
  if(p){s.textContent='Preview: '+p.trackName+' · '+p.artistName+(p.collectionName?' · '+p.collectionName:'');
    if(p.artworkUrl100)lab.style.backgroundImage='url('+p.artworkUrl100.replace('100x100','300x300')+')';}
  else{s.textContent='No preview found. This record opens the full track on YouTube.'}}
function fmt(s){s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function stop(k){var el=stepEl(k);if(!el)return;var a=el._a;if(a){a.pause()}el.classList.remove('playing')}
function stopAll(){Object.keys(T).forEach(stop);document.getElementById('dock').classList.remove('on');cur=null;$$('.pair.running').forEach(function(p){p.classList.remove('running')})}
function play(k,done){
  var el=stepEl(k),p=info[k];
  if(!p){window.open($('.yt',el).href,'_blank','noopener');return}
  Object.keys(T).forEach(function(o){if(o!==k)stop(o)});
  var a=el._a;if(!a){a=el._a=new Audio();a.preload='none';a.src=p.previewUrl;
    a.addEventListener('timeupdate',function(){$('.bar i',el).style.width=(a.currentTime/(a.duration||30)*100)+'%';$('.time',el).textContent=fmt(a.currentTime)+' / '+fmt(a.duration||30)});
    a.addEventListener('ended',function(){el.classList.remove('playing');$('.bar i',el).style.width='0';if(el._done){var d=el._done;el._done=null;d()}else{document.getElementById('dock').classList.remove('on')}});
    a.addEventListener('error',function(){el.classList.remove('playing');$('.src',el).textContent='This preview could not play. Use Open on YouTube.'})}
  el._done=done||null;
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){el.classList.remove('playing')});
  el.classList.add('playing');cur=k;
  document.getElementById('dockt').textContent=p.trackName+' · '+p.artistName;document.getElementById('dock').classList.add('on');
}
function toggle(k){var el=stepEl(k);if(el.classList.contains('playing')){stop(k);document.getElementById('dock').classList.remove('on');$$('.pair.running').forEach(function(x){x.classList.remove('running')})}else{$$('.pair.running').forEach(function(x){x.classList.remove('running')});play(k)}}
$$('.step[data-key]').forEach(function(el){var k=el.getAttribute('data-key');
  $('.pbtn',el).addEventListener('click',function(){toggle(k)});
  $('.bar',el).addEventListener('click',function(e){var a=el._a;if(!a||!a.duration)return;var r=this.getBoundingClientRect();a.currentTime=(e.clientX-r.left)/r.width*a.duration});
  el.classList.add('nopv');$('.src',el).textContent='Finding the preview…'});
$$('.pairbtn').forEach(function(b){b.addEventListener('click',function(){
  var pair=b.closest('.pair'),ks=$$('.step',pair).map(function(s){return s.getAttribute('data-key')});
  if(pair.classList.contains('running')){stopAll();return}
  stopAll();pair.classList.add('running');
  play(ks[0],function(){if(!pair.classList.contains('running'))return;play(ks[1],function(){pair.classList.remove('running');document.getElementById('dock').classList.remove('on')})});
})});
document.getElementById('dockb').addEventListener('click',stopAll);
Object.keys(T).forEach(load);
})();
