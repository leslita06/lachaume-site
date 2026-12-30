(function(){
  var b=document.body;
  // Couleur (version colorée)
  try{ if(localStorage.getItem('lc-theme')==='couleur'||location.hash==='#couleur'||/[?&]theme=couleur/.test(location.search)) b.classList.add('couleur'); }catch(e){}
  document.querySelectorAll('[data-theme]').forEach(function(x){x.addEventListener('click',function(){b.classList.toggle('couleur');try{localStorage.setItem('lc-theme',b.classList.contains('couleur')?'couleur':'sobre')}catch(e){}})});
  // En-tête
  function onScroll(){ if(window.scrollY>40) b.classList.add('scrolled'); else b.classList.remove('scrolled'); }
  onScroll(); window.addEventListener('scroll',onScroll,{passive:true});
  var burger=document.querySelector('.burger');
  if(burger) burger.addEventListener('click',function(){b.classList.toggle('menu-open');burger.setAttribute('aria-expanded',b.classList.contains('menu-open'))});
  document.querySelectorAll('.mnav a').forEach(function(a){a.addEventListener('click',function(){b.classList.remove('menu-open')})});
  // Héros : diaporama lent
  var slides=[].slice.call(document.querySelectorAll('.hero .slide')), dots=[].slice.call(document.querySelectorAll('.hero .dots i')), cur=0;
  if(slides.length>1){ setInterval(function(){ slides[cur].classList.remove('on'); dots[cur]&&dots[cur].classList.remove('on'); cur=(cur+1)%slides.length; slides[cur].classList.add('on'); dots[cur]&&dots[cur].classList.add('on'); },6500); }
  // Apparitions
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');e.target.classList.add('seen');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08}):null;
  document.querySelectorAll('.rv,.reveal-img,.tl').forEach(function(el){ if(io&&!reduce) io.observe(el); else el.classList.add('in','seen'); });
  // Parallaxe
  var px=[].slice.call(document.querySelectorAll('[data-px]'));
  var heroImgs=[].slice.call(document.querySelectorAll('.hero .slide img'));
  var fill=document.querySelector('.timeline .line-fill'), tlBox=document.querySelector('.timeline');
  var ticking=false;
  function frame(){
    ticking=false; var vh=window.innerHeight, y=window.scrollY;
    if(!reduce){
      heroImgs.forEach(function(im){ im.style.translate='0 '+(y*0.28)+'px'; });
      px.forEach(function(el){ var r=el.parentNode.getBoundingClientRect(); if(r.bottom<0||r.top>vh) return; var k=parseFloat(el.getAttribute('data-px'))||0.12; var c=(r.top+r.height/2-vh/2); el.style.transform='translate3d(0,'+(-c*k)+'px,0)'; });
    }
    if(fill&&tlBox){ var r=tlBox.getBoundingClientRect(); var p=Math.min(1,Math.max(0,(vh*0.6-r.top)/r.height)); fill.style.height=(p*100)+'%'; }
  }
  window.addEventListener('scroll',function(){ if(!ticking){ticking=true;requestAnimationFrame(frame);} },{passive:true});
  window.addEventListener('resize',frame); frame();
  // Boutique : filtres
  var grid=document.querySelector('[data-shop]');
  if(grid){
    var cards=[].slice.call(grid.querySelectorAll('.card')), state={cat:'tout',price:'all',sort:'pop'};
    var count=document.querySelector('[data-count]'), empty=document.querySelector('.empty');
    function apply(){
      var n=0;
      cards.forEach(function(c){ var p=+c.dataset.price, okc=state.cat==='tout'||c.dataset.cat.split(' ').indexOf(state.cat)>-1;
        var okp=state.price==='all'||(state.price==='lt100'&&p<100)||(state.price==='100-200'&&p>=100&&p<=200)||(state.price==='gt200'&&p>200);
        var show=okc&&okp; c.classList.toggle('hide',!show); if(show) n++; });
      var sorted=cards.slice().sort(function(a,b){ if(state.sort==='asc') return a.dataset.price-b.dataset.price; if(state.sort==='desc') return b.dataset.price-a.dataset.price; return a.dataset.i-b.dataset.i; });
      sorted.forEach(function(c){grid.appendChild(c)});
      if(count) count.textContent=n+(n>1?' créations':' création');
      if(empty) empty.style.display=n?'none':'block';
    }
    document.querySelectorAll('[data-cat]').forEach(function(ch){ if(ch.tagName!=='BUTTON') return; ch.addEventListener('click',function(){ document.querySelectorAll('.chip[data-cat]').forEach(function(x){x.classList.remove('on')}); ch.classList.add('on'); state.cat=ch.dataset.cat; apply(); history.replaceState(null,'','#'+state.cat); }); });
    var ps=document.querySelector('[data-pricef]'); if(ps) ps.addEventListener('change',function(){state.price=ps.value;apply()});
    var ss=document.querySelector('[data-sort]'); if(ss) ss.addEventListener('change',function(){state.sort=ss.value;apply()});
    var h=location.hash.replace('#',''); var pre=document.querySelector('.chip[data-cat="'+h+'"]'); if(pre){ pre.click(); }
    apply();
  }
  // Fiche produit
  var prod=document.querySelector('[data-product]');
  if(prod){
    var data=JSON.parse(prod.getAttribute('data-product'));
    var main=prod.querySelector('.gallery .main img');
    prod.querySelectorAll('.thumbs button').forEach(function(t){ t.addEventListener('click',function(){ prod.querySelectorAll('.thumbs button').forEach(function(x){x.classList.remove('on')}); t.classList.add('on'); main.style.opacity=0; setTimeout(function(){main.src=t.dataset.src;main.style.opacity=1},180); }); });
    var sel={}; var priceEl=prod.querySelector('[data-price]'), fromEl=prod.querySelector('[data-fromlabel]'), wa=prod.querySelector('[data-wa]');
    function upd(){
      var v=data.variants.find(function(v){ return data.options.every(function(o,i){ return !sel[i]||v.o[i]===sel[i]; }); });
      var all=data.options.every(function(o,i){return sel[i]});
      if(v&&all){ priceEl.textContent=v.p.toLocaleString('fr-FR')+' €'; fromEl.textContent='Prix TTC'; }
      var label=data.title+(all?' — '+data.options.map(function(o,i){return sel[i]}).join(', '):'');
      wa.href='https://wa.me/'+data.wa+'?text='+encodeURIComponent('Bonjour, je souhaite commander : '+label+'.');
    }
    prod.querySelectorAll('.opt').forEach(function(o,i){ o.querySelectorAll('button').forEach(function(btn){ btn.addEventListener('click',function(){ o.querySelectorAll('button').forEach(function(x){x.classList.remove('on')}); btn.classList.add('on'); sel[i]=btn.dataset.v; upd(); }); }); var f=o.querySelector('button'); if(f){f.classList.add('on'); sel[i]=f.dataset.v;} });
    upd();
  }
  // Formulaires de demande
  document.querySelectorAll('form.req').forEach(function(f){
    f.addEventListener('submit',function(ev){ ev.preventDefault(); if(!f.reportValidity()) return;
      var lines=[]; [].slice.call(f.elements).forEach(function(el){ if(el.name&&el.value) lines.push((el.dataset.l||el.name)+' : '+el.value); });
      var subj=f.dataset.subject||'Demande';
      f.classList.add('sent');
      var mail='mailto:contact@lachaume.com?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(lines.join('\n'));
      var a=f.querySelector('[data-mail]'); if(a) a.href=mail;
      setTimeout(function(){ window.location.href=mail; },300);
    });
  });
})();
