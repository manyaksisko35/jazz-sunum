(function(){
var items=[['timeline','Timeline'],['twins','Twins'],['sampling','Sampling'],['jazzrap','Jazz rap'],['legends','Legends'],['madlib','Madlib and DOOM'],['kendrick','Kendrick'],['listen','Listening lab'],['close','Close']];
var nav=document.createElement('nav');nav.className='rail';nav.setAttribute('aria-label','Page sections');
var dots={},list=[],fill=document.createElement('i');fill.className='rfill';nav.appendChild(fill);
items.forEach(function(it){
  if(!document.getElementById(it[0]))return;
  var a=document.createElement('a');a.href='#'+it[0];a.setAttribute('data-l',it[1]);a.setAttribute('aria-label',it[1]);a.setAttribute('data-n',('0'+(list.length+1)).slice(-2));list.push(a);
  nav.appendChild(a);dots[it[0]]=a;
});
document.body.appendChild(nav);
function mark(d){var i=list.indexOf(d);list.forEach(function(x,k){x.classList.toggle('on',k===i);x.classList.toggle('past',k<i)});fill.style.transform='scaleY('+(list.length>1?i/(list.length-1):0)+')'}
if(!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){
  var d=dots[e.target.id];if(!d)return;
  if(e.isIntersecting)mark(d)
})},{rootMargin:'-45% 0px -50% 0px'});
Object.keys(dots).forEach(function(k){io.observe(document.getElementById(k))});
})();
