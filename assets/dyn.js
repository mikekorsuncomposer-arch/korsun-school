/* KORSUN dynamics (Dec 2026): headline word reveal */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var h=document.querySelector('.hero h1');if(!h)return;var d=0;
  (function walk(n){[].slice.call(n.childNodes).forEach(function(c){
    if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(t));return}var w=document.createElement('span');w.className='kw';var i=document.createElement('span');i.style.setProperty('--d',d++);i.textContent=t;w.appendChild(i);f.appendChild(w)});n.replaceChild(f,c)}
    else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})})(h);
  requestAnimationFrame(function(){requestAnimationFrame(function(){h.classList.add('kin')})});
})();
