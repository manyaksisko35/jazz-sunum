(function(){
var slots=[].slice.call(document.querySelectorAll('.m3slot'));if(!slots.length)return;
var root=document.documentElement,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function lt(){return root.classList.contains('lite')}
var mx=0;addEventListener('pointermove',function(e){mx=(e.clientX/innerWidth-.5)*2},{passive:true});

/* ---- fallback: pre-rendered sprite sheets (weak devices / no WebGL) ---- */
var spriteOn=false;
function sprites(){
  if(spriteOn)return;spriteOn=true;
  var N=21,COLS=7,MAXY=.85,SZ={trumpet:[450,333],mic:[262,262],phones:[350,259],turntable:[450,333],boombox:[450,333]};
  var items=[],running=false,last=0,t0=performance.now();
  slots.forEach(function(el){var k=el.getAttribute('data-kind'),sz=SZ[k];if(!sz)return;items.push({el:el,k:k,w:sz[0],h:sz[1],img:null,ok:false,vis:false,cv:null,cx:null,idx:-1,born:0,seed:Math.random()*6,loading:false})});
  function load(it){if(it.loading)return;it.loading=true;var im=new Image();im.decoding='async';
    im.onload=function(){it.img=im;it.ok=true;it.cv=document.createElement('canvas');it.cv.width=it.w;it.cv.height=it.h;it.cv.setAttribute('aria-hidden','true');it.el.appendChild(it.cv);it.cx=it.cv.getContext('2d');if(it.vis)start()};
    im.src='img/props/'+it.k+'.webp'}
  function draw(it,now){if(!it.born)it.born=now;
    var a=Math.min(1,(now-it.born)/1000),e=1-Math.pow(1-a,3),t=(now-t0)/1000,y=reduce?0:Math.sin(t*.5+it.seed)*.75+mx*.35;y=y<-MAXY?-MAXY:y>MAXY?MAXY:y;
    var idx=Math.round((y+MAXY)/(2*MAXY)*(N-1));if(idx===it.idx&&a>=1)return;it.idx=idx;
    var w=it.w,h=it.h,sx=(idx%COLS)*w,sy=Math.floor(idx/COLS)*h,s=(.55+.45*e)*(1+Math.sin(a*Math.PI)*.1);
    it.cx.clearRect(0,0,w,h);it.cx.globalAlpha=Math.min(1,e*1.4);it.cx.drawImage(it.img,sx,sy,w,h,w*(1-s)/2,h*(1-s)/2,w*s,h*s)}
  function frame(now){if(!running)return;requestAnimationFrame(frame);if(now-last<33)return;last=now;var any=false;
    items.forEach(function(it){if(it.vis){any=true;if(it.ok)draw(it,now)}});if(!any)running=false}
  function start(){if(running)return;running=true;last=0;requestAnimationFrame(frame)}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var it=items.filter(function(i){return i.el===e.target})[0];if(!it)return;it.vis=e.isIntersecting;if(it.vis){if(it.ok)start();else load(it)}})},{rootMargin:'80px 0px'});
  items.forEach(function(it){io.observe(it.el)});
}

/* ---- main: real 3D models (GLB), full refresh rate ---- */
var api=null,cv=null,tried=false,vis=new Map();
function boot(){
  if(tried)return;tried=true;
  if(lt()){sprites();return}
  import('./vendor/mask3d.js').then(function(mod){
    if(!mod.webglOK()){sprites();return}
    cv=document.createElement('canvas');cv.width=cv.height=16;
    api=mod.createProps(cv,slots.map(function(el){return {el:el,kind:el.getAttribute('data-kind')}}),{still:reduce,dracoPath:'vendor/draco/'});
    vis.forEach(function(v,el){api.setVisible(el,v)});
  }).catch(function(){api=null;sprites()});
}
var io=new IntersectionObserver(function(es){es.forEach(function(e){vis.set(e.target,e.isIntersecting);if(api)api.setVisible(e.target,e.isIntersecting)})},{rootMargin:'60px 0px'});
slots.forEach(function(s){io.observe(s)});
new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){boot();this.disconnect()}},{rootMargin:'900px 0px'}).observe(slots[0]);
addEventListener('lite',function(){
  if(api){api.dispose();api=null}
  slots.forEach(function(el){[].forEach.call(el.querySelectorAll('canvas'),function(c){c.remove()})});
  sprites();
});
})();
