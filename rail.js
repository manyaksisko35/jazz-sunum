(function(){
var items=[['timeline','Timeline'],['twins','Twins'],['sampling','Sampling'],['jazzrap','Jazz rap'],['legends','Legends'],['madlib','Madlib and DOOM'],['kendrick','Kendrick'],['listen','Listening lab'],['close','Close']];
var nav=document.createElement('nav');nav.className='rail';nav.setAttribute('aria-label','Page sections');
var dots={};
items.forEach(function(it){
  if(!document.getElementById(it[0]))return;
  var a=document.createElement('a');a.href='#'+it[0];a.setAttribute('data-l',it[1]);a.setAttribute('aria-label',it[1]);
  nav.appendChild(a);dots[it[0]]=a;
});
document.body.appendChild(nav);
if(!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){
  var d=dots[e.target.id];if(!d)return;
  if(e.isIntersecting){Object.keys(dots).forEach(function(k){dots[k].classList.remove('on')});d.classList.add('on')}
})},{rootMargin:'-45% 0px -50% 0px'});
Object.keys(dots).forEach(function(k){io.observe(document.getElementById(k))});
})();
