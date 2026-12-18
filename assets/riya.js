/* Riya - Ahuja Infosystems website assistant. All contact goes through this chat. */
(function(){
var API='/api/riya.php',K='riya_chat_v1';
var st;try{st=JSON.parse(sessionStorage.getItem(K))||null}catch(e){st=null}
if(!st)st={sid:Math.random().toString(36).slice(2)+Date.now().toString(36),msgs:[]};
function save(){try{sessionStorage.setItem(K,JSON.stringify(st))}catch(e){}}
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function linkify(s){return esc(s).replace(/(https:\/\/ahujainfosystems\.in[^\s<)]*)/g,'<a href="$1">$1</a>')}
var btn=document.createElement('button');btn.className='ry-btn';btn.type='button';btn.setAttribute('aria-label','Chat with Riya, our assistant');
btn.innerHTML='<span class="ry-av" aria-hidden="true">R</span><span class="ry-lbl">Chat with Riya<small>Prices, quotes, orders</small></span>';
var P=document.createElement('section');P.className='ry-panel';P.setAttribute('role','dialog');P.setAttribute('aria-label','Chat with Riya');
P.innerHTML='<div class="ry-hd"><span class="ry-av" aria-hidden="true">R</span><div><b>Riya · Ahuja Infosystems</b><small>Online · replies in seconds</small></div><button class="ry-x" type="button" aria-label="Close chat">×</button></div>'+
'<div class="ry-log" aria-live="polite"></div><div class="ry-chips"></div>'+
'<form class="ry-f"><label class="sr" for="ryIn" style="position:absolute;left:-9999px">Message</label><textarea id="ryIn" rows="1" placeholder="Type in Hindi or English…" maxlength="1000"></textarea><button type="submit" aria-label="Send"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>'+
'<div class="ry-ft">AI assistant · chats are read by our team · <a href="mailto:ahujainfosystems2847@gmail.com" style="color:#7DD3FC">email us</a></div>';
document.body.appendChild(btn);document.body.appendChild(P);
var log=P.querySelector('.ry-log'),chips=P.querySelector('.ry-chips'),ta=P.querySelector('textarea'),form=P.querySelector('form'),sendB=form.querySelector('button');
function add(role,text,q){var d=document.createElement('div');d.className='ry-m '+(role==='riya'?'r':'u');d.innerHTML=linkify(text);if(q&&/^\/api\/quote\.php\?q=[0-9a-f-]+$/.test(q)){var b=document.createElement('a');b.className='ry-q';b.href=q;b.target='_blank';b.rel='noopener';b.textContent='📄 View / download quotation (PDF or image)';d.appendChild(b)}log.appendChild(d);log.scrollTop=log.scrollHeight}
function render(){log.innerHTML='';if(!st.msgs.length)add('riya','Namaste! Main Riya hoon, Ahuja Infosystems se. CCTV, WiFi, door lock ya kisi bhi setup ka price chahiye? Bataiye kya lagwana hai.');st.msgs.forEach(function(m){add(m.role,m.text,m.q)});
 chips.innerHTML=st.msgs.length?'':['4 camera ghar ke liye','Shop/office CCTV','Factory ya warehouse','Site visit book karni hai'].map(function(c){return '<button type="button">'+c+'</button>'}).join('')}
chips.addEventListener('click',function(e){if(e.target.tagName==='BUTTON')send(e.target.textContent)});
var busy=false;
function send(text){text=(text||'').trim();if(!text||busy)return;busy=true;sendB.disabled=true;chips.innerHTML='';
 st.msgs.push({role:'user',text:text});save();add('user',text);ta.value='';
 var ty=document.createElement('div');ty.className='ry-m r ry-typing';ty.innerHTML='<i></i><i></i><i></i>';log.appendChild(ty);log.scrollTop=log.scrollHeight;
 fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sid:st.sid,page:location.pathname+' — '+document.title,messages:st.msgs.slice(-12).map(function(m){return{role:m.role,text:m.text}})})})
 .then(function(r){return r.json()}).then(function(j){ty.remove();var t=(j&&j.reply)||'Sorry, please try again in a moment.';if(j&&j.sid)st.sid=j.sid;st.msgs.push({role:'riya',text:t,q:(j&&j.quote_url)||''});save();add('riya',t,(j&&j.quote_url)||'')})
 .catch(function(){ty.remove();add('riya','Network issue. Please try again, or email ahujainfosystems2847@gmail.com.')})
 .then(function(){busy=false;sendB.disabled=false;ta.focus()});}
form.addEventListener('submit',function(e){e.preventDefault();send(ta.value)});
ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(ta.value)}});
function open(pre){render();P.classList.add('on');btn.setAttribute('aria-expanded','true');if(pre)send(pre);else setTimeout(function(){ta.focus()},200)}
function close(){P.classList.remove('on');btn.setAttribute('aria-expanded','false');btn.focus()}
btn.addEventListener('click',function(){P.classList.contains('on')?close():open()});
P.querySelector('.ry-x').addEventListener('click',close);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&P.classList.contains('on'))close()});
/* any "chat" link on the site opens Riya, with its message if it has one */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-riya],a[href^="#chat"],a[href*="wa.me/"],a[href^="tel:"]');if(!a)return;
 e.preventDefault();var t=a.getAttribute('data-riya')||'';var h=a.getAttribute('href')||'';if(!t&&h.indexOf('text=')>-1){try{t=decodeURIComponent(h.split('text=')[1].split('&')[0].replace(/\+/g,' '))}catch(x){}}open(t)});
window.openRiya=open;
if(location.hash==='#chat')open();
})();
