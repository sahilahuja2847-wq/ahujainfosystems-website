/* v4.3 motion layer — Ahuja Infosystems. No libraries. Honours reduced motion. */
(function(){
var R=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
/* scroll progress */
var bar=document.createElement('div');bar.className='aprog';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
var tick=false;function prog(){var h=document.documentElement,m=h.scrollHeight-h.clientHeight;bar.style.transform='scaleX('+(m>0?h.scrollTop/m:0)+')';tick=false}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(prog)}},{passive:true});prog();
/* CCTV OSD in hero: live IST clock, camera number from page */
var hero=document.querySelector('.hero');
if(hero){
  var cams=['CAM 01','CAM 02','CAM 03','CAM 04','CAM 05','CAM 06','CAM 07','CAM 08'];
  var n=0;for(var i=0;i<location.pathname.length;i++)n=(n+location.pathname.charCodeAt(i))%8;
  var o=document.createElement('div');o.className='osd';o.setAttribute('aria-hidden','true');
  o.innerHTML='<span><b>'+cams[n]+'</b> <span class="loc">· SONIPAT HR</span></span><span class="rec"><i></i><b>REC</b> <span class="t"></span></span>';
  hero.appendChild(o);var t=o.querySelector('.t');
  var f=function(){try{t.textContent=new Date().toLocaleString('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).replace(',','')}catch(e){t.textContent=new Date().toLocaleTimeString()}};
  f();setInterval(f,1000);
}
if(R)return;
/* headline word rise (keeps inner spans/links, splits text nodes only) */
document.querySelectorAll('.hero h1').forEach(function(h){
  var k=0;
  (function walk(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(c){
      if(c.nodeType===3){
        var frag=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function(w){
          if(!w)return;if(/^\s+$/.test(w)){frag.appendChild(document.createTextNode(w));return}
          var o=document.createElement('span');o.className='hw';var s=document.createElement('span');s.textContent=w;if(c.parentNode!==h){s.className='g';c.parentNode.classList.add('gp')}s.style.setProperty('--i',k++);o.appendChild(s);frag.appendChild(o);
        });
        c.parentNode.replaceChild(frag,c);
      }else if(c.nodeType===1&&!/^(SVG|IMG|BR)$/i.test(c.tagName))walk(c);
    });
  })(h);
  h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());
});
/* count-up stats */
var cnt=document.querySelectorAll('.stats b');
if(cnt.length&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);
    var el=e.target,txt=el.textContent,m=txt.match(/[\d,.]+/);if(!m)return;
    var end=parseFloat(m[0].replace(/,/g,'')),dec=(m[0].split('.')[1]||'').length,t0=performance.now(),d=1400;
    (function step(now){var p=Math.min(1,(now-t0)/d),v=end*(1-Math.pow(1-p,3));
      el.textContent=txt.replace(m[0],v.toLocaleString('en-IN',{minimumFractionDigits:dec,maximumFractionDigits:dec}));
      if(p<1)requestAnimationFrame(step);else el.textContent=txt;})(t0);
  })},{threshold:.6});
  cnt.forEach(function(b){io.observe(b)});
}
/* hero picture parallax */
var shot=document.querySelector('.hero .shot3d');
if(shot){addEventListener('scroll',function(){var y=scrollY;if(y<900)shot.style.translate='0 '+(y*0.12).toFixed(1)+'px'},{passive:true})}
if(!fine)return;
/* magnetic buttons */
document.querySelectorAll('.btn').forEach(function(b){
  b.classList.add('mag');
  b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px)'});
  b.addEventListener('mouseleave',function(){b.style.transform=''});
});
/* AI lock-on cursor: reticle follows; hovering a card or button draws a detection box around it */
var ret=document.createElement('div');ret.className='lk-ret';ret.setAttribute('aria-hidden','true');
var box=document.createElement('div');box.className='lk-box';box.setAttribute('aria-hidden','true');
box.innerHTML='<i></i><i></i><i></i><i></i><span class="lk-tag"></span>';
document.body.appendChild(ret);document.body.appendChild(box);
var tag=box.querySelector('.lk-tag'),mx=-99,my=-99,rx=-99,ry=-99,target=null,bx={x:0,y:0,w:0,h:0},cur={x:0,y:0,w:0,h:0};
var SEL='.card,.btn,.nwc,.bnr,.pkg,.hud-card,.deal3,.mdeal,.pcard3,.cat3,.solc,.ait,.kcopy,.kqr,.flyer';
function label(el){
  var h=el.querySelector&&el.querySelector('h3,b,strong');var s=(h?h.textContent:el.textContent||'').replace(/\s+/g,' ').trim();
  if(s.length>26)s=s.slice(0,25)+'…';var c=(92+((s.length*7)%8))+'.'+(s.length%10);
  return (el.classList.contains('btn')?'ACTION':'OBJECT')+' · '+s+'<em>'+c+'%</em>';
}
document.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;
  var t=e.target.closest&&e.target.closest(SEL);
  if(t!==target){target=t;if(t){tag.innerHTML=label(t);box.classList.add('on');ret.classList.add('hide')}else{box.classList.remove('on');ret.classList.remove('hide')}}
},{passive:true});
document.addEventListener('mouseleave',function(){ret.classList.add('hide');box.classList.remove('on');target=null});
(function loop(){
  rx+=(mx-rx)*.25;ry+=(my-ry)*.25;ret.style.transform='translate('+rx.toFixed(1)+'px,'+ry.toFixed(1)+'px)';
  if(target){var r=target.getBoundingClientRect();bx={x:r.left,y:r.top,w:r.width,h:r.height}}
  cur.x+=(bx.x-cur.x)*.22;cur.y+=(bx.y-cur.y)*.22;cur.w+=(bx.w-cur.w)*.22;cur.h+=(bx.h-cur.h)*.22;
  box.style.transform='translate('+cur.x.toFixed(1)+'px,'+cur.y.toFixed(1)+'px)';box.style.width=cur.w.toFixed(1)+'px';box.style.height=cur.h.toFixed(1)+'px';
  requestAnimationFrame(loop);
})();
})();
