(function(){
var mask=document.querySelector('.album .ph.mask');if(!mask)return;
var alb=mask.closest('.album');alb.classList.add('doomalb');
var cv=document.createElement('canvas');cv.className='bolts';alb.appendChild(cv);
var fl=document.createElement('div');fl.className='doomflash';alb.appendChild(fl);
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
  var mr=mask.getBoundingClientRect(),ar=alb.getBoundingClientRect();
  var cx=mr.left-ar.left+mr.width/2,cy=mr.top-ar.top+mr.height*.4;
  var n=1+Math.floor(Math.random()*3);
  for(var i=0;i<n;i++){
    var sx=(tx!=null?tx:cx)+(Math.random()-.5)*W*.7,ex=(tx!=null?tx:cx)+(Math.random()-.5)*mr.width*.9,ey=(ty!=null?ty:cy)+(Math.random()-.5)*mr.height*.5;
    var segs=[];bolt(sx,-10,ex,ey,Math.max(60,H*.35),segs);
    bolts.push({s:segs,born:performance.now(),life:380+Math.random()*220,w:1.5+Math.random()*2});
  }
  alb.classList.remove('hit');void alb.offsetWidth;alb.classList.add('hit');
  if(!raf)raf=requestAnimationFrame(draw);
}
function draw(now){
  ctx.clearRect(0,0,W,H);
  bolts=bolts.filter(function(b){return now-b.born<b.life});
  bolts.forEach(function(b){
    var k=1-(now-b.born)/b.life,fl2=(now-b.born<70)?1:(Math.random()<.35?.3:1);
    var a=Math.max(0,k)*fl2;
    ctx.lineCap='round';ctx.shadowColor='#5CFF8A';ctx.shadowBlur=28;
    ctx.strokeStyle='rgba(92,255,138,'+a*.8+')';ctx.lineWidth=b.w*3.2;stroke(b.s);
    ctx.shadowBlur=10;ctx.strokeStyle='rgba(235,255,240,'+a+')';ctx.lineWidth=b.w;stroke(b.s);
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
size();addEventListener('resize',size);
if(!reduce){
  new IntersectionObserver(function(es){es.forEach(function(e){
    var v=e.isIntersecting;if(v&&!visible){visible=true;size();setTimeout(function(){strike();setTimeout(strike,170)},250);clearTimeout(timer);timer=setTimeout(storm,2600)}
    else if(!v){visible=false;clearTimeout(timer)}
  })},{threshold:.45}).observe(alb);
  function pt(e){var r=alb.getBoundingClientRect();strike(e.clientX-r.left,e.clientY-r.top)}
  mask.addEventListener('pointerenter',pt);mask.addEventListener('click',pt);
}
})();
