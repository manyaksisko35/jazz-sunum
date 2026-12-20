(function(){
var root=document.documentElement;
function lite(){if(root.classList.contains('lite'))return;root.classList.add('lite');try{sessionStorage.setItem('lite','1')}catch(e){}window.dispatchEvent(new Event('lite'))}
var weak=false;try{weak=sessionStorage.getItem('lite')==='1'||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.connection&&navigator.connection.saveData)}catch(e){}
if(weak){root.classList.add('lite')}
else{
  var n=0,sum=0,bad=0,prev=0;
  (function tick(t){
    if(prev){var d=t-prev;if(d<300&&!document.hidden){n++;sum+=d;if(n>=70){if(sum/n>27)bad++;else bad=Math.max(0,bad-1);n=0;sum=0;if(bad>=2){lite();return}}}else{n=0;sum=0}}
    prev=t;requestAnimationFrame(tick)})(0);
}
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('off',!e.isIntersecting)})},{rootMargin:'80px'});
  document.querySelectorAll('.hero,.marq,.mad,.lab,.kd,.end').forEach(function(el){io.observe(el)});
}
})();
