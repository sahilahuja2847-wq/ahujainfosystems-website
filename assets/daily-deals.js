/* Today's 10 deals: picked from the AI quote maker catalogue, new set every day at midnight IST */
(function(){
var WA='917010000793',OFF=0.06,grid=document.getElementById('ddGrid');
function istNow(){var d=new Date();return new Date(d.getTime()+d.getTimezoneOffset()*60000+330*60000)}
function key(d){return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function rng(seed){return function(){seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}}
var inr=function(n){return '₹'+Math.round(n).toLocaleString('en-IN')};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
fetch('/assets/catalog.json').then(function(r){return r.json()}).then(function(c){
  var now=istNow(),r=rng(key(now)),P=c.products.filter(function(p){return p.price>=500});
  var groups={};P.forEach(function(p){(groups[p.group]=groups[p.group]||[]).push(p)});
  var pick=[],G=Object.keys(groups).sort(function(){return r()-.5});
  G.forEach(function(g){var a=groups[g];pick.push(a[Math.floor(r()*a.length)])});
  var rest=P.filter(function(p){return pick.indexOf(p)<0}).sort(function(){return r()-.5});
  pick=pick.concat(rest).slice(0,10);
  grid.innerHTML=pick.map(function(p,i){
    var deal=p.price*(1-OFF),t='Hi Ahuja Infosystems, I want today’s deal:\n'+p.name+(p.model?' ('+p.model+')':'')+'\nDeal price '+inr(deal)+' incl. GST\nQty: 1\nMy city: ';
    return '<article class="dd"><div class="im"><img src="'+esc(p.img).replace('-sm.webp','.webp')+'" alt="'+esc(p.name)+'" loading="lazy" width="600" height="600"><span class="off">6% OFF</span><span class="no">#'+(i+1)+'</span></div>'+
    '<div class="bd"><h3>'+esc(p.name)+'</h3><p class="md">'+esc([p.model,p.note].filter(Boolean).join(' · '))+'</p>'+
    '<div class="pr"><b>'+inr(deal)+'</b><s>'+inr(p.price)+'</s></div><span class="sv">You save '+inr(p.price-deal)+'</span></div>'+
    '<div class="act"><a class="btn" href="https://wa.me/'+WA+'?text='+encodeURIComponent(t)+'" target="_blank" rel="noopener">Buy on WhatsApp</a><a class="btn ghost" href="/shop/p/'+esc(p.id)+'/">Details</a></div></article>';
  }).join('');
  grid.setAttribute('aria-busy','false');
  document.getElementById('ddD').textContent=now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
}).catch(function(){grid.innerHTML='<p class="kmut">Deals could not load. Please refresh, or open the <a href="/quote/">quote maker</a>.</p>'});
var T=document.getElementById('ddT');
(function tick(){var n=istNow(),m=new Date(n);m.setHours(24,0,0,0);var s=Math.max(0,Math.floor((m-n)/1000));
T.textContent=[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(function(x){return String(x).padStart(2,'0')}).join(':');setTimeout(tick,1000)})();
})();
