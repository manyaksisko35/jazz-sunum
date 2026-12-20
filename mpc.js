(function(){
var box=document.querySelector('#sampling .photo.mpcbox');if(!box)return;
var root=document.documentElement,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function lite(){return root.classList.contains('lite')}
var cv=null,api=null,loading=null,visible=false;
function boot(){
  if(lite()){sprite();return loading}
  if(loading)return loading;
  loading=import('./vendor/mask3d.js').then(function(m){
    if(!m.webglOK())throw new Error('nowebgl');
    cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');box.appendChild(cv);
    return m.createMpc(cv,{url:'models/mpc-one-plus.glb',dracoPath:'vendor/draco/',still:reduce});
  }).then(function(a){
    api=a;(window.requestIdleCallback||function(f){setTimeout(f,200)})(function(){
      if(lite())return;spin();a.renderOnce();cv.classList.add('on');box.classList.add('live');if(visible&&!reduce)a.start()});return a;
  }).catch(function(){if(cv)cv.remove();cv=null;sprite();return null});
  return loading;
}
var sp=false,sc=null,sx=null,fr=[],NF=24,ang=0,shown=-1,ticking=false,lastT=0,drag=null;
function draw(){var i=((Math.round(ang)%NF)+NF)%NF,im=fr[i];if(!im||!im.complete||!im.naturalWidth||i===shown)return;shown=i;sx.clearRect(0,0,sc.width,sc.height);sx.drawImage(im,0,0,sc.width,sc.height)}
function tick(){if(ticking||!sc)return;ticking=true;lastT=performance.now();requestAnimationFrame(function f(n){
  if(!visible||!sc){ticking=false;return}
  var dt=Math.min(.05,(n-lastT)/1000);lastT=n;
  if(!drag){if(T>.85&&!reduce)ang+=dt*2;else if(T<.3&&ang!==0)ang=0}
  draw();requestAnimationFrame(f)})}
function sprite(){if(sp||reduce&&false)return;sp=true;
  sc=document.createElement('canvas');sc.width=600;sc.height=492;sc.setAttribute('aria-hidden','true');sx=sc.getContext('2d');box.appendChild(sc);
  for(var i=0;i<NF;i++){var im=new Image();im.decoding='async';im.src='img/mpc-spin/'+(i<10?'0':'')+i+'.webp';fr.push(im)}
  fr[0].onload=function(){draw();sc.classList.add('on');box.classList.add('live')};
  sc.addEventListener('pointerdown',function(e){drag={x:e.clientX,a:ang};try{sc.setPointerCapture(e.pointerId)}catch(_){}});
  sc.addEventListener('pointermove',function(e){if(drag){ang=drag.a-(e.clientX-drag.x)/18;draw()}});
  var up=function(){drag=null};sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',up);
  if(visible)tick()}
var sec=document.getElementById('sampling'),sr=box.parentNode,sl=sec&&sec.querySelector('.sl'),stage=sec.querySelector('.sstage'),intro=sec.querySelector('.sintro span'),cardsEl=sl?sl.querySelectorAll('.card'):[],lead=sl?sl.querySelectorAll('h2,.lead'):[],T=0,fx=false;
function cl(x){return x<0?0:x>1?1:x}
function ez(x){x=cl(x);return x*x*(3-2*x)}
function setFx(){var on=innerWidth>860&&innerHeight>=600;if(on===fx&&(!on||sec.style.getPropertyValue('--run')))return;fx=on;sec.classList.toggle('fx',on);
  if(on)sec.style.setProperty('--run',Math.round(Math.min(innerHeight*1.5,1300))+'px');
  else{box.style.transform='';if(intro)intro.style.cssText='';[].forEach.call(lead,function(e){e.style.opacity=''});[].forEach.call(cardsEl,function(e){e.style.opacity='';e.style.translate=''})}}
function fly(){setFx();if(!fx){T=1;return}
  var r=sec.getBoundingClientRect(),run=sec.offsetHeight-innerHeight,P=cl(-r.top/run);
  var a=ez(P/.42),w=innerWidth,q=sr.getBoundingClientRect(),st=stage.getBoundingClientRect();
  var dx=(w/2)-(q.left+q.width/2),dy=(st.top+st.height/2)-(q.top+q.height/2)-q.height*.06,s0=Math.min(1.45,(w*.46)/q.width);
  T=a;
  box.style.transform='translate3d('+((1-a)*dx).toFixed(1)+'px,'+((1-a)*dy).toFixed(1)+'px,0) scale('+(1+(s0-1)*(1-a)).toFixed(3)+')';
  if(intro){var f=ez((P-.1)/.28);intro.style.opacity=(1-f).toFixed(3);intro.style.transform='translateY('+(-f*60).toFixed(1)+'px) scale('+(1-f*.18).toFixed(3)+')'}
  var lo=ez((P-.3)/.2).toFixed(2);[].forEach.call(lead,function(e){e.style.opacity=lo});
  [].forEach.call(cardsEl,function(e,i){var c=ez((P-.5-i*.13)/.13);e.style.opacity=c.toFixed(2);e.style.translate='0 '+((1-c)*36).toFixed(1)+'px'})}
function spin(){fly();if(!api)return;api.setSpin(T>.85?1:0)}
var tk=false;addEventListener('resize',fly);fly();addEventListener('scroll',function(){if(tk||!visible)return;tk=true;requestAnimationFrame(function(){tk=false;spin()})},{passive:true});
function down(){if(api)api.stop();if(cv)cv.classList.remove('on');box.classList.remove('live')}
addEventListener('lite',function(){down();sprite()});
new IntersectionObserver(function(es){if(es[0].isIntersecting){boot();this.disconnect()}},{rootMargin:'700px 0px'}).observe(box);
new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(sp&&visible){fly();tick()}if(!api||lite())return;if(visible&&!reduce){spin();api.start()}else api.stop()},{threshold:.05}).observe(box);
})();
