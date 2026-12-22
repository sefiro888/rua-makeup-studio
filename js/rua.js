/* Rua · interacciones */
(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var root=document.documentElement,reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.remove('no-js');

  /* preloader: una vez por sesión */
  var pre=$('.pre');
  function endPre(){if(!pre||!root.classList.contains('js-pre'))return;try{sessionStorage.setItem('ruaPre','1')}catch(e){}
    pre.classList.add('out');setTimeout(function(){root.classList.remove('js-pre')},950)}
  if(root.classList.contains('js-pre')){if(reduce)endPre();else{var t0=Date.now();addEventListener('load',function(){setTimeout(endPre,Math.max(0,1500-(Date.now()-t0)))});setTimeout(endPre,3500)}}

  /* dividir titulares en palabras (respeta <em> y <br>) */
  function splitWords(el){
    var w=0;
    (function walk(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType===3){
          var frag=document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(part){
            if(!part)return;
            if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(' '));return}
            var o=document.createElement('span');o.className='sw';var i=document.createElement('span');i.textContent=part;i.style.setProperty('--w',w++);o.appendChild(i);frag.appendChild(o);
          });
          n.parentNode.replaceChild(frag,n);
        }else if(n.nodeType===1&&n.tagName!=='BR')walk(n);
      });
    })(el);
  }
  window.RuaSplit=splitWords;
  if(!reduce)$$('[data-split]').forEach(splitWords);
  var heroH=$$('.hero [data-split],.hx [data-split]');
  function showHero(){heroH.forEach(function(h){h.classList.add('split-on')})}
  if(root.classList.contains('js-pre'))setTimeout(showHero,1700);else setTimeout(showHero,120);

  /* cabecera sólida + progreso */
  var hdr=$('#hdr'),bar=$('.progress');
  function onScroll(){
    var y=scrollY;hdr.classList.toggle('solid',y>40||(panel&&panel.classList.contains('on')));
    var h=document.documentElement.scrollHeight-innerHeight;if(bar)bar.style.width=(h>0?y/h*100:0)+'%';
  }

  /* menú móvil */
  var burger=$('#burger'),panel=$('#panel');
  function setPanel(o){panel.classList.toggle('on',o);burger.setAttribute('aria-expanded',o);panel.setAttribute('aria-hidden',!o);document.body.classList.toggle('lock',o);onScroll()}
  burger.addEventListener('click',function(){setPanel(!panel.classList.contains('on'))});
  $$('#panel a').forEach(function(a){a.addEventListener('click',function(){setPanel(false)})});
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* revelado al hacer scroll */
  var rv=$$('.rv, .rv-img, .manifest [data-split]');
  if('IntersectionObserver' in window&&!reduce){
    /* un clip-path cerrado deja el área visible en cero: para .rv-img se observa su contenedor */
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;[t].concat(t._rv||[]).forEach(function(x){x.classList.add('in')});io.unobserve(t)}})},{threshold:.1,rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el,i){if(el.closest('.hero,.hx'))return;
      if(el.classList.contains('rv'))el.style.setProperty('--d',((i%4)*.09)+'s');
      if(el.classList.contains('rv-img')){var p=el.parentNode;(p._rv=p._rv||[]).push(el);io.observe(p)}else io.observe(el)});
  }else rv.forEach(function(el){el.classList.add('in')});

  /* parallax suave */
  var par=$$('[data-par]');
  if(par.length&&!reduce){
    var ticking=false;
    function runPar(){ticking=false;var vh=innerHeight;par.forEach(function(el){var r=el.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
      var p=(r.top+r.height/2-vh/2)/vh;el.style.transform='translate3d(0,'+(p*-100*parseFloat(el.dataset.par))+'%,0)'})}
    addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(runPar)}},{passive:true});runPar();
  }

  /* carrusel (hero y mitades de portada) */
  function rotator(box,dots,ms,cur){
    var sl=$$('.slide',box);if(sl.length<2||reduce)return;var i=0,t;
    function go(n){sl[i].classList.remove('on');if(dots[i])dots[i].classList.remove('on');i=(n+sl.length)%sl.length;
      sl[i].classList.add('on');if(cur)cur.textContent=(i+1<10?'0':'')+(i+1);
      if(dots[i]){void dots[i].offsetWidth;dots[i].classList.add('on')}}
    function start(){t=setInterval(function(){go(i+1)},ms)}
    dots.forEach(function(d,k){d.addEventListener('click',function(){clearInterval(t);go(k);start()})});
    start();
  }
  $$('[data-hero]').forEach(function(h){rotator(h,$$('.hero-dots button',h),6000,$('[data-cur]',h))});
  $$('.half,.cara').forEach(function(h,k){setTimeout(function(){rotator(h,[],5500)},k*1800)});

  /* testimonios */
  $$('[data-tq]').forEach(function(box){
    var q=$$('.tq',box),d=$$('.tq-dots button',box),i=0,t;
    function go(n){q[i].classList.remove('on');d[i].classList.remove('on');i=(n+q.length)%q.length;q[i].classList.add('on');d[i].classList.add('on')}
    function start(){t=setInterval(function(){go(i+1)},7000)}
    d.forEach(function(b,k){b.addEventListener('click',function(){clearInterval(t);go(k);start()})});if(!reduce)start();
  });

  /* contadores */
  $$('.st b[data-n]').forEach(function(el){
    var end=parseFloat(el.dataset.n),dec=+el.dataset.d||0,suf=el.dataset.s||'',txt=el.textContent;
    if(reduce||!('IntersectionObserver' in window))return;
    var o=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;o.disconnect();
      var t0=performance.now();(function f(t){var p=Math.min((t-t0)/1600,1),e=1-Math.pow(1-p,3),v=end*e;
        el.textContent=(dec?v.toFixed(dec).replace('.',','):Math.round(v))+(p<1?suf:'');if(p<1)requestAnimationFrame(f);else el.textContent=txt})(t0)},{threshold:.6});
    o.observe(el);
  });

  /* galería: filtros + visor */
  /* galeria: se muestran unas cuantas y un boton va sumando mas (sin recolocar las que ya estan) */
  function tt(k,v,d){return window.RuaT?window.RuaT(k,v):d}
  var gstat=[0,0];function glabels(){if(gcount)gcount.textContent=tt('gcount',{a:gstat[0],b:gstat[1]},'Mostrando '+gstat[0]+' de '+gstat[1]);if(gbtn)gbtn.innerHTML=tt('gmore',null,'Ver m\u00e1s trabajos')+'<span class="ar" aria-hidden="true"></span>'}
  addEventListener('rualang',function(){glabels()});
  var gal=$('.gallery'),galItems=gal?$$('.gi',gal):[],STEP=12,shown=STEP,filt='all',gcols=[],gmore,gcount,gbtn;
  function gn(){return innerWidth<900?2:3}
  function gmatch(g){return filt==='all'||g.dataset.c===filt}
  function grender(grow){
    var n=gn(),list=galItems.filter(gmatch),keep=list.slice(0,shown);
    if(!gcols.length||gcols.length!==n||!grow){
      gal.innerHTML='';gcols=[];gal.style.setProperty('--n',n);
      for(var i=0;i<n;i++){var c=document.createElement('div');c.className='gcol';gal.appendChild(c);gcols.push(c)}
      galItems.forEach(function(g){g.classList.toggle('hide',!gmatch(g));g.style.animation=''});
      keep.forEach(function(g,k){gcols[k%n].appendChild(g);g.classList.add('in')});
    }else{
      var from=gal.querySelectorAll('.gi').length;
      keep.slice(from).forEach(function(g,k){gcols[(from+k)%n].appendChild(g);g.classList.add('in');g.style.animation='giIn .9s var(--ease) both';g.style.animationDelay=(k*70)+'ms'});
    }
    gmore.hidden=list.length<=STEP;
    gstat=[keep.length,list.length];glabels();
    gbtn.hidden=list.length-keep.length<=0;
  }
  if(gal){
    gmore=document.createElement('div');gmore.className='gal-more';
    gcount=document.createElement('p');gcount.className='gal-count';
    gbtn=document.createElement('button');gbtn.type='button';gbtn.className='btn btn-ghost';glabels();
    gmore.appendChild(gcount);gmore.appendChild(gbtn);gal.parentNode.insertBefore(gmore,gal.nextSibling);
    gbtn.addEventListener('click',function(){shown+=STEP;grender(true)});
    grender(false);
    var gw=gn();addEventListener('resize',function(){if(gn()!==gw){gw=gn();grender(false)}});
  }
  $$('.filters button').forEach(function(b){b.addEventListener('click',function(){
    $$('.filters button').forEach(function(x){x.classList.toggle('on',x===b)});
    filt=b.dataset.f;shown=STEP;if(gal)grender(false)})});
  var gis=galItems.length?galItems:$$('.gi');
  if(gis.length){
    var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label',tt('lb',null,'Visor de imágenes'));
    lb.innerHTML='<img alt=""><p></p><button class="lb-x" type="button" aria-label="'+tt('close',null,'Cerrar')+'">×</button><button class="lb-p" type="button" aria-label="'+tt('prev',null,'Anterior')+'">‹</button><button class="lb-n" type="button" aria-label="'+tt('next',null,'Siguiente')+'">›</button>';
    document.body.appendChild(lb);var li=0,lim=$('img',lb),lp=$('p',lb);
    function vis(){return gis.filter(function(g){return !g.classList.contains('hide')})}
    function show(n){var v=vis();li=(n+v.length)%v.length;var im=$('img',v[li]);lim.src=im.src;lim.alt=im.alt;lp.textContent=$('figcaption',v[li]).textContent}
    function close(){lb.classList.remove('on');document.body.classList.remove('lock')}
    gis.forEach(function(g){g.tabIndex=0;g.addEventListener('click',function(){show(vis().indexOf(g));lb.classList.add('on');document.body.classList.add('lock')});
      g.addEventListener('keydown',function(e){if(e.key==='Enter')g.click()})});
    $('.lb-x',lb).addEventListener('click',close);lb.addEventListener('click',function(e){if(e.target===lb)close()});
    $('.lb-p',lb).addEventListener('click',function(){show(li-1)});$('.lb-n',lb).addEventListener('click',function(){show(li+1)});
    addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(li-1);if(e.key==='ArrowRight')show(li+1)});
  }

  /* reservas: panel lateral */
  var bk=$('#bk'),last;
  function openBk(cat){last=document.activeElement;bk.classList.add('on');bk.setAttribute('aria-hidden','false');document.body.classList.add('lock');tab(cat||'all');setTimeout(function(){var x=$('.bk-x',bk);x&&x.focus()},300)}
  function closeBk(){bk.classList.remove('on');bk.setAttribute('aria-hidden','true');if(!panel.classList.contains('on'))document.body.classList.remove('lock');last&&last.focus&&last.focus()}
  function tab(c){$$('.bk-tab').forEach(function(t){t.classList.toggle('on',t.dataset.tab===c)});$$('.bk-g').forEach(function(g){g.style.display=(c==='all'||g.dataset.cat===c)?'':'none'})}
  $$('[data-book-open]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();setPanel(false);openBk(b.dataset.bookOpen||'')})});
  $$('[data-book-close]').forEach(function(b){b.addEventListener('click',closeBk)});
  $$('.bk-tab').forEach(function(t){t.addEventListener('click',function(){tab(t.dataset.tab)})});
  addEventListener('keydown',function(e){if(e.key==='Escape'){if(bk.classList.contains('on'))closeBk();else if(panel.classList.contains('on'))setPanel(false)}});
  if(/#reservar/.test(location.hash))openBk();

  /* formularios: abren un mensaje listo para enviar */
  var CONTACT={wa:'',ig:'https://ig.me/m/rua_makeup23'}; // rellenar wa con el telefono (formato 34XXXXXXXXX)
  function send(text,form){
    var n=$('[data-note]',form);
    if(CONTACT.wa){window.open('https://wa.me/'+CONTACT.wa+'?text='+encodeURIComponent(text),'_blank')}
    else{try{navigator.clipboard.writeText(text)}catch(e){}window.open(CONTACT.ig,'_blank');
      if(n)n.textContent=tt('copied',null,'Hemos copiado tu mensaje. Pégalo en el chat de Instagram que se acaba de abrir.')}
  }
  var fq=$('[data-quote]');if(fq)fq.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(fq);
    send('Hola Viviana, soy '+d.get('n')+'. Nos casamos el '+(d.get('f')||'(fecha por confirmar)')+' en '+(d.get('l')||'(lugar por confirmar)')+'. Necesito maquillaje y peinado para '+d.get('p')+' persona(s). Estilo: '+(d.get('e')||'')+'. '+(d.get('m')||''),fq)});
  var fc=$('[data-club]');if(fc)fc.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(fc);
    send('Hola, soy '+d.get('n')+' ('+d.get('c')+'). Quiero que me avisen de la próxima edición de Makeup Club.',fc)});

  /* paneles expansivos: hover/clic/teclado + avance automático cuando están a la vista */
  $$('[data-panels]').forEach(function(box){
    var ps=$$('.pnl',box),i=0,t,vis=false,hov=false;
    function act(n,run){ps.forEach(function(p,k){p.classList.toggle('on',k===n);p.classList.remove('run')});i=n;
      if(run&&!reduce){void ps[n].offsetWidth;ps[n].classList.add('run')}}
    function loop(){clearTimeout(t);if(!vis||hov||reduce)return;t=setTimeout(function(){act((i+1)%ps.length,true);loop()},5500)}
    ps.forEach(function(p,k){
      p.addEventListener('mouseenter',function(){if(matchMedia('(hover:hover)').matches){hov=true;act(k,false);clearTimeout(t)}});
      p.addEventListener('click',function(){act(k,false);clearTimeout(t)});
      p.addEventListener('focus',function(){act(k,false);clearTimeout(t)});
      p.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();ps[(k+1)%ps.length].focus()}if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();ps[(k-1+ps.length)%ps.length].focus()}});
    });
    box.addEventListener('mouseleave',function(){hov=false;act(i,true);loop()});
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){act(i,true);loop()}else clearTimeout(t)},{threshold:.35}).observe(box);
  });

  /* carta: fila desplegable + foto y precio que cambian con la fila */
  $$('[data-carta]').forEach(function(c){
    var rows=$$('.cr',c),imgs=$$('.carta-vis img',c),ct=$('[data-ct]',c),cp=$('[data-cp]',c),cur=-1;
    function show(r){var n=+r.dataset.img;imgs.forEach(function(im,k){im.classList.toggle('on',k===n)});
      if(ct)ct.textContent=r.dataset.name;if(cp){var to=+r.dataset.price,from=+cp.textContent||0,t0=performance.now();
        (function f(now){var q=Math.min(1,(now-t0)/600),e=1-Math.pow(1-q,3);cp.textContent=Math.round(from+(to-from)*e);if(q<1)requestAnimationFrame(f)})(t0)}}
    rows.forEach(function(r,k){
      var b=$('.cr-head',r);
      b.addEventListener('click',function(){var open=!r.classList.contains('on');rows.forEach(function(x){x.classList.remove('on');$('.cr-head',x).setAttribute('aria-expanded','false')});
        if(open){r.classList.add('on');b.setAttribute('aria-expanded','true')}show(r)});
      r.addEventListener('mouseenter',function(){if(cur!==k){cur=k;show(r)}});
    });
  });

  /* carpetas de la galería: pestañas que cambian de carpeta y de casa */
  $$('[data-carp-sec]').forEach(function(sec){
    var tabs=$$('[data-ct]',sec),panes=$$('.carp-pane',sec);
    tabs.forEach(function(t,k){t.addEventListener('click',function(){
      tabs.forEach(function(x){x.classList.toggle('on',x===t)});panes.forEach(function(p,j){p.hidden=j!==k});
      sec.classList.toggle('z-bs',t.dataset.z==='bs');sec.classList.toggle('z-mk',t.dataset.z!=='bs')})});
  });

  /* botón flotante de reserva: aparece al pasar la cabecera, se oculta junto al pie */
  var fab=$('[data-fab]');
  if(fab){var ft=$('footer');addEventListener('scroll',function(){var y=scrollY,show=y>innerHeight*.8;
    if(ft&&ft.getBoundingClientRect().top<innerHeight)show=false;fab.classList.toggle('on',show)},{passive:true})}
  var fm=$('[data-contact]');if(fm)fm.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(fm);
    send('Hola, soy '+d.get('n')+'. Escribo para '+d.get('h')+': '+d.get('m'),fm)});
})();
