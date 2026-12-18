/* v4.2: copy buttons, print flyer, WhatsApp trial/demo forms */
(function(){
document.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){
 var t=b.closest('.kcopy').querySelector('pre').textContent;
 var ok=function(){b.textContent='Copied ✓';b.classList.add('done');setTimeout(function(){b.textContent='Copy';b.classList.remove('done')},1800)};
 if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,function(){fb(t);ok()});else{fb(t);ok()}
});});
function fb(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()}
document.querySelectorAll('[data-print]').forEach(function(b){b.addEventListener('click',function(){window.print()})});
document.querySelectorAll('.kform').forEach(function(f){f.addEventListener('submit',function(e){
 e.preventDefault();var g=function(n){var el=f.elements[n];return el?el.value.trim():''};
 var miss=['name','biz','city','phone'].filter(function(n){var el=f.elements[n];el.classList.toggle('bad',!el.value.trim());return !el.value.trim()});
 if(miss.length){f.elements[miss[0]].focus();return}
 var t='Hi Ahuja Infosystems, '+f.dataset.title+'\nProduct: '+g('app')+'\nName: '+g('name')+'\nBusiness: '+g('biz')+'\nCity: '+g('city')+'\nWhatsApp: '+g('phone');
 var u='https://wa.me/'+f.dataset.wa+'?text='+encodeURIComponent(t);
 f.querySelector('.kdone').innerHTML='Opening WhatsApp. If it did not open, <a href="'+u+'" target="_blank" rel="noopener">tap here</a>.';
 window.open(u,'_blank','noopener');
});});
})();
