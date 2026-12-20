(function(){
var img=document.querySelector('.hero img');if(!img)return;
var wrap=document.createElement('div');wrap.className='vwrap';img.parentNode.insertBefore(wrap,img);wrap.appendChild(img);
var hint=document.createElement('div');hint.className='vhint';hint.textContent='Drag the record to scratch';wrap.appendChild(hint);
img.draggable=false;img.style.animation='none';
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var IDLE=reduce?0:40,angle=0,vel=IDLE,drag=false,last=0,lastT=0,t0=performance.now();
var ac=null,gain,filt,tone,toneG,started=false;
function audio(){
  if(ac){if(ac.state==='suspended')ac.resume();return}
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ac=new AC();
  var len=ac.sampleRate*2,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
  for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
  var src=ac.createBufferSource();src.buffer=buf;src.loop=true;
  filt=ac.createBiquadFilter();filt.type='bandpass';filt.Q.value=2.2;filt.frequency.value=800;
  gain=ac.createGain();gain.gain.value=0;
  src.connect(filt);filt.connect(gain);gain.connect(ac.destination);src.start();
  tone=ac.createOscillator();tone.type='sawtooth';tone.frequency.value=150;
  toneG=ac.createGain();toneG.gain.value=0;
  var lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;
  tone.connect(lp);lp.connect(toneG);toneG.connect(ac.destination);tone.start();
}
function sound(v){
  if(!ac)return;var a=Math.abs(v),now=ac.currentTime;
  var g=drag?Math.min(.7,a/700):0;
  gain.gain.setTargetAtTime(g,now,.02);
  filt.frequency.setTargetAtTime(Math.min(6000,500+a*4.5),now,.02);
  toneG.gain.setTargetAtTime(drag?Math.min(.12,a/5000):0,now,.02);
  tone.frequency.setTargetAtTime(90+a*0.9,now,.02);
}
function ang(e){var r=img.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI}
img.addEventListener('pointerdown',function(e){
  drag=true;wrap.classList.add('grab');audio();
  try{img.setPointerCapture(e.pointerId)}catch(_){}
  last=ang(e);lastT=performance.now();vel=0;e.preventDefault();
});
img.addEventListener('pointermove',function(e){
  if(!drag)return;
  var a=ang(e),d=a-last;if(d>180)d-=360;if(d<-180)d+=360;
  var now=performance.now(),dt=Math.max(1,now-lastT)/1000;
  angle+=d;vel=vel*.6+(d/dt)*.4;last=a;lastT=now;
  wrap.classList.add('used');
});
function up(){if(!drag)return;drag=false;wrap.classList.remove('grab');if(Math.abs(vel)>1500)vel=vel>0?1500:-1500}
img.addEventListener('pointerup',up);img.addEventListener('pointercancel',up);img.addEventListener('lostpointercapture',up);
var heroVis=true,raf=0;
function wake(){if(!raf&&heroVis&&!document.hidden){t0=performance.now();raf=requestAnimationFrame(loop)}}
if('IntersectionObserver' in window)new IntersectionObserver(function(es){heroVis=es[0].isIntersecting;wake()}).observe(wrap);
document.addEventListener('visibilitychange',wake);
function loop(now){raf=0;if(!heroVis&&!drag||document.hidden)return;
  var dt=Math.min(.05,(now-t0)/1000);t0=now;
  if(!drag){vel+=(IDLE-vel)*Math.min(1,dt*1.8);angle+=vel*dt}
  else if(now-lastT>60){vel*=.5}
  img.style.transform='rotate('+angle+'deg)';
  sound(vel);
  raf=requestAnimationFrame(loop);
}
wake();
})();
