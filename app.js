(function(){
  var WA='918080387267';
  function $(i){return document.getElementById(i)}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  // open or closed (IST)
  var st=$('status');
  if(st){var now=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'})),m=now.getHours()*60+now.getMinutes(),open=(m>=480&&m<750)||(m>=1020&&m<1350);
    var ns=$('navStatus');if(ns){ns.className='nav__status '+(open?'is-open':'is-closed');ns.querySelector('span').textContent=open?('Open now · until '+(m<750?'12:30 PM':'10:30 PM')):(m<480?'Opens today at 8:00 AM':(m<1020?'Opens again at 5:00 PM':'Closed · opens 8:00 AM'))}
    st.textContent=open?'Open now · 8–12:30 and 5–10:30':(m<480?'Opens today at 8:00 AM':(m<1020?'Opens again at 5:00 PM':'Closed now · opens at 8:00 AM'))}
  // cart, kept in localStorage so the menu page and the home page share it
  var cart={};try{cart=JSON.parse(localStorage.getItem('sic_cart')||'{}')||{}}catch(e){cart={}}
  function save(){try{localStorage.setItem('sic_cart',JSON.stringify(cart))}catch(e){}}
  function count(){var n=0;for(var k in cart)n+=cart[k].q;return n}
  var cartEl=$('cart'),mtEl=$('mtCart');
  function rows(){var names=Object.keys(cart),total=0;var h=names.map(function(k){total+=cart[k].p*cart[k].q;return '<div class="row-i"><span class="m-text">'+esc(k)+'</span><button type="button" data-n="'+esc(k)+'" data-d="-1" aria-label="Remove one">\u2212</button><b class="m-text">'+cart[k].q+'</b><button type="button" data-n="'+esc(k)+'" data-d="1" aria-label="Add one">+</button></div>'}).join('');return {h:h,total:total,n:names.length}}
  function render(){var n=count(),r=rows();$('pillN').textContent=n;$('pillL').textContent=n?('WhatsApp order \u00b7 '+n+(n===1?' item':' items')):'Order on WhatsApp';
    if(cartEl)cartEl.innerHTML=r.n?r.h+'<div class="tot m-text-5"><span>Approx. total</span><span>\u20b9'+r.total+'</span></div>':'<p class="m-text-4">Your order is empty. Add items from the menu or the signature plates.</p>';
    if(mtEl){mtEl.innerHTML=r.n?r.h+'<div class="tot"><span>Approx. total</span><span>\u20b9'+r.total+'</span></div>':'<p class="mt__empty">Nothing yet. Tap Add on any dish and it lands here.</p>';var sb=$('mtSend');if(sb)sb.textContent=n?('Send '+n+(n===1?' item':' items')+' on WhatsApp'):'Order on WhatsApp'}}
  document.addEventListener('click',function(e){var b=e.target.closest('.add-to');if(!b)return;var n=b.dataset.n,p=parseInt(b.dataset.p,10);
    cart[n]=cart[n]||{p:p,q:0};cart[n].q++;save();render();
    var l=b.querySelector('.m-btn__label')||b,t=l.textContent;l.textContent='Added';b.classList.add('is-added');setTimeout(function(){l.textContent=t;b.classList.remove('is-added')},900)});
  [cartEl,mtEl].forEach(function(el){if(el)el.addEventListener('click',function(e){var b=e.target.closest('button[data-n]');if(!b)return;var k=b.dataset.n;cart[k].q+=parseInt(b.dataset.d,10);if(cart[k].q<1)delete cart[k];save();render()})});
  var sendB=$('mtSend');if(sendB)sendB.addEventListener('click',function(){var names=Object.keys(cart),L=['Hi SIC! I would like to order:'];
    if(!names.length){L=['Hi SIC! I have a question about the menu.']}else{var t=0;names.forEach(function(k){t+=cart[k].p*cart[k].q;L.push('- '+k+' x '+cart[k].q)});L.push('Approx. total: Rs '+t)}
    window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(L.join('\n')),'_blank','noopener')});
  // menu tree: switch category
  var leaves=[].slice.call(document.querySelectorAll('.mt__leaf'));
  leaves.forEach(function(l){l.addEventListener('click',function(){leaves.forEach(function(x){x.setAttribute('aria-pressed','false')});l.setAttribute('aria-pressed','true');
    [].forEach.call(document.querySelectorAll('.mt__panel'),function(p){p.hidden=(p.id!=='mt-'+l.dataset.cat)});
    if(window.matchMedia('(max-width:899.98px)').matches){var pn=document.getElementById('mt-'+l.dataset.cat);if(pn){var y=pn.getBoundingClientRect().top+window.scrollY-80;window.scrollTo({top:y,behavior:'smooth'})}}})});
  render();
  // WhatsApp order form
  var f=$('orderForm');
  if(f){var d=$('fDate');if(d)d.min=new Date().toISOString().split('T')[0];
    f.addEventListener('submit',function(e){e.preventDefault();var name=$('fName').value.trim();if(!name){$('fName').focus();return}
      var L=['Hi SIC! I would like to place an enquiry/order.','Name: '+name,'Type: '+$('fType').value],dt=$('fDate').value,p=$('fPeople').value,nt=$('fNote').value.trim();
      if(dt)L.push('Date: '+dt);if(p)L.push('People/quantity: '+p);var names=Object.keys(cart);
      if(names.length){L.push('Items:');var t=0;names.forEach(function(k){t+=cart[k].p*cart[k].q;L.push('- '+k+' x '+cart[k].q)});L.push('Approx. total: Rs '+t)}
      if(nt)L.push('Notes: '+nt);window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(L.join('\n')),'_blank','noopener')})}
})();

/* nav scroll-spy */
(function(){var links=[].slice.call(document.querySelectorAll('#nav .nav__list a[href*="#"]'));if(!links.length||!('IntersectionObserver' in window))return;
var map={};links.forEach(function(l){var id=(l.getAttribute('href').split('#')[1]||'');if(id)map[id]=l;});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.remove('is-active')});var l=map[e.target.id];if(l)l.classList.add('is-active');}});},{rootMargin:'-45% 0px -50% 0px'});
Object.keys(map).forEach(function(id){var s=document.getElementById(id);if(s)io.observe(s);});})();

/* scroll story: dosa */
(function(){var s=document.getElementById('craft');if(!s)return;
var temp=document.getElementById('crTemp'),gauge=document.getElementById('crGauge'),file=document.getElementById('crFile');
var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm){s.dataset.ph='3';return}
var tick=false;
function T(p){return p<.25?28+(p/.25)*82:p<.5?110+((p-.25)/.25)*110:p<.75?220-((p-.5)/.25)*8:212-((p-.75)/.25)*25}
function upd(){tick=false;var r=s.getBoundingClientRect(),vh=window.innerHeight,p=Math.max(0,Math.min(1,-r.top/(r.height-vh)));
 s.style.setProperty('--p',p.toFixed(4));var pl=document.getElementById('pill');if(pl){var on=r.top<vh*.5&&r.bottom>vh*.5;pl.style.opacity=on?'0':'';pl.style.pointerEvents=on?'none':''}var ph=Math.min(3,Math.floor(p*4));if(s.dataset.ph!==String(ph)){s.dataset.ph=String(ph);if(file)file.textContent='FILE 0'+(ph+1)+' / 04'}
 var t=Math.round(T(p));if(temp)temp.textContent=t;if(gauge)gauge.style.width=Math.min(100,t/2.3)+'%'}
function req(){if(!tick){tick=true;requestAnimationFrame(upd)}}
window.addEventListener('scroll',req,{passive:true});window.addEventListener('resize',req);upd()})();
