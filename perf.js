(function(){
if(!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('off',!e.isIntersecting)})},{rootMargin:'80px'});
document.querySelectorAll('.hero,.marq,.mad,.lab,.kd,.end').forEach(function(el){io.observe(el)});
})();
