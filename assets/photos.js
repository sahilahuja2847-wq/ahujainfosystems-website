/* Uses the real product photos uploaded at /photo-upload/ wherever a product image appears */
(function(){
var map=null,names=null;
function swap(root){if(!map||!names)return;(root||document).querySelectorAll('img[alt]').forEach(function(im){var id=names[im.getAttribute('alt')];if(id&&map[id]&&im.src.indexOf('/assets/products/')<0){im.src='/assets/products/'+id+'.jpg?v='+map[id];im.style.objectFit='contain';im.style.background='#fff'}})}
Promise.all([fetch('/assets/products/index.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():{}}).catch(function(){return{}}),fetch('/assets/catalog.json').then(function(r){return r.json()})]).then(function(a){
 map=a[0]||{};names={};(a[1].products||[]).forEach(function(p){names[p.name]=p.id});if(!Object.keys(map).length)return;swap();
 new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)swap(n)})})}).observe(document.body,{childList:true,subtree:true});
}).catch(function(){});
})();
