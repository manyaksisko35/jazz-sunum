(function(){
var mask=document.querySelector('.album .ph.mask');if(!mask)return;
var alb=mask.closest('.album');alb.classList.add('doomalb');
var cv=document.createElement('canvas');cv.className='bolts';alb.appendChild(cv);
var fl=document.createElement('div');fl.className='doomflash';alb.appendChild(fl);
var m3={api:null,ready:null,on:false,tried:false};
function lt(){return document.documentElement.classList.contains('lite')}
function boot3d(){
  if(lt())return Promise.resolve(null);
  if(m3.tried)return m3.ready;m3.tried=true;
  m3.ready=import('./vendor/mask3d.js').then(function(mod){
    if(!mod.webglOK())throw new Error('nowebgl');
    var c=document.createElement('canvas');c.className='m3d';c.setAttribute('aria-label','A 3D model of the MF DOOM mask. Drag to rotate it.');c.setAttribute('role','img');
    mask.appendChild(c);
    return mod.createMask(c,{url:'models/mf-doom-mask.glb',dracoPath:'vendor/draco/'}).then(function(a){m3.api=a;m3.canvas=c;(window.requestIdleCallback||function(f){setTimeout(f,200)})(function(){a.renderOnce()});return a});
  }).catch(function(){m3.api=null;return null});
  return m3.ready;
}
var tm3=[];
function later(f,ms){tm3.push(setTimeout(f,ms))}
function clr3(){tm3.forEach(clearTimeout);tm3=[]}
function toPhoto(soft){
  var c=m3.canvas;clr3();
  var fin=function(){if(c){c.classList.remove('show','hide')}mask.classList.remove('is3d','to3d');if(m3.api)m3.api.stop();m3.on=false;
    if(!soft){var im=mask.querySelector('img');if(im){mask.classList.add('back');later(function(){mask.classList.remove('back')},650)}}};
  if(soft||!c){fin();return}
  c.classList.add('hide');later(fin,340);
}
function turn3d(){
  if(m3.on)return;
  boot3d().then(function(a){
    if(!a||m3.on)return;m3.on=true;
    mask.classList.add('to3d');
    later(function(){a.resize();a.start();m3.canvas.classList.remove('hide');m3.canvas.classList.add('show');mask.classList.add('is3d');a.strike()},330);
    later(function(){toPhoto(false)},330+550+5000);
  });
}
var ctx=cv.getContext('2d'),W=0,H=0,dpr=1,bolts=[],raf=0,visible=false,timer=0;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function size(){dpr=Math.min(2,window.devicePixelRatio||1);var r=alb.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
function bolt(x1,y1,x2,y2,disp,out){
  if(disp<3){out.push([x1,y1,x2,y2]);return}
  var mx=(x1+x2)/2+(Math.random()-.5)*disp,my=(y1+y2)/2+(Math.random()-.5)*disp*.4;
  bolt(x1,y1,mx,my,disp/2,out);bolt(mx,my,x2,y2,disp/2,out);
  if(Math.random()<.22&&disp>12){var bx=mx+(Math.random()-.5)*disp*3,by=my+disp*(.8+Math.random());bolt(mx,my,bx,Math.min(H,by),disp/2.2,out)}
}
function strike(tx,ty){
  if(lt())return;
  var mr=mask.getBoundingClientRect(),ar=alb.getBoundingClientRect();
  var cx=mr.left-ar.left+mr.width/2,cy=mr.top-ar.top+mr.height*.4;
  var n=1+Math.floor(Math.random()*3);
  for(var i=0;i<n;i++){
    var sx=(tx!=null?tx:cx)+(Math.random()-.5)*W*.7,ex=(tx!=null?tx:cx)+(Math.random()-.5)*mr.width*.9,ey=(ty!=null?ty:cy)+(Math.random()-.5)*mr.height*.5;
    var segs=[];bolt(sx,-10,ex,ey,Math.max(60,H*.35),segs);
    bolts.push({s:segs,born:performance.now(),life:380+Math.random()*220,w:1.5+Math.random()*2});
  }
  alb.classList.remove('hit');void alb.offsetWidth;alb.classList.add('hit');if(m3.on&&m3.api)m3.api.strike();
  if(!raf)raf=requestAnimationFrame(draw);
}
function draw(now){
  ctx.clearRect(0,0,W,H);
  bolts=bolts.filter(function(b){return now-b.born<b.life});
  bolts.forEach(function(b){
    var k=1-(now-b.born)/b.life,fl2=(now-b.born<70)?1:(Math.random()<.35?.3:1);
    var a=Math.max(0,k)*fl2;
    ctx.lineCap='round';ctx.shadowColor='#5CFF8A';ctx.shadowBlur=12;
    ctx.strokeStyle='rgba(92,255,138,'+a*.8+')';ctx.lineWidth=b.w*3.2;stroke(b.s);
    ctx.shadowBlur=4;ctx.strokeStyle='rgba(235,255,240,'+a+')';ctx.lineWidth=b.w;stroke(b.s);
  });
  raf=bolts.length?requestAnimationFrame(draw):0;
  if(!raf)ctx.clearRect(0,0,W,H);
}
function stroke(s){ctx.beginPath();for(var i=0;i<s.length;i++){ctx.moveTo(s[i][0],s[i][1]);ctx.lineTo(s[i][2],s[i][3])}ctx.stroke()}
function storm(){
  if(!visible)return;
  strike();
  if(Math.random()<.5)setTimeout(function(){if(visible)strike()},140+Math.random()*160);
  timer=setTimeout(storm,2200+Math.random()*2600);
}
size();addEventListener('resize',size);addEventListener('lite',function(){if(m3.api)m3.api.stop()});
if(!reduce){
  new IntersectionObserver(function(es){es.forEach(function(e){
    var v=e.isIntersecting;if(v&&!visible){visible=true;size();setTimeout(function(){strike();setTimeout(strike,170)},250);setTimeout(turn3d,900);clearTimeout(timer);timer=setTimeout(storm,2600)}
    else if(!v){visible=false;clearTimeout(timer);if(m3.api)m3.api.stop();if(m3.on||tm3.length)toPhoto(true)}
  })},{threshold:.45}).observe(alb);
  new IntersectionObserver(function(es){if(es[0].isIntersecting){boot3d();this.disconnect()}},{rootMargin:'700px 0px'}).observe(alb);
  function pt(e){var r=alb.getBoundingClientRect();strike(e.clientX-r.left,e.clientY-r.top)}
  mask.addEventListener('pointerenter',pt);mask.addEventListener('click',pt);
}
})();
