const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const tokens = getComputedStyle(root);
const duration = name => parseFloat(tokens.getPropertyValue(name));
const easing = name => tokens.getPropertyValue(name).trim();
const expo = () => easing('--ease-out-expo');
const spring = () => easing('--ease-spring');
const durationS = () => duration('--dur-s');

export function transitionPage(update) {
  if (reduce.matches || !document.startViewTransition || root.classList.contains('brand-flight')) return update();
  const transition = document.startViewTransition(update);
  transition.ready.catch(() => {});
}

function intro() {
  const main = document.querySelector('#main');
  const mode = root.dataset.intro;
  if (!mode) return;
  const overlay = document.querySelector('.cinema-intro');
  if (scrollY > 2 || document.hidden) {
    delete root.dataset.intro;
    return;
  }
  const returning = mode === 'micro';
  try {
    sessionStorage.setItem('divzplit-marketing-intro','1');
  } catch { /* Storage is optional in private browsing. */ }
  const headerBrand = document.querySelector('.site-header .brand');
  const badge = overlay.querySelector('.intro-icon');
  const word = overlay.querySelector('.intro-word');
  const mark = overlay.querySelector('.intro-brand');
  const total = duration(returning ? '--intro-micro' : '--intro-time');
  const handoff = total * (returning ? .32 : .68);
  const listeners = new AbortController();
  const options = {signal:listeners.signal,capture:true,passive:true};
  let timer, deadline, transition, phoneArrival;
  function finish(event) {
    clearTimeout(timer);
    clearTimeout(deadline);
    listeners.abort();
    transition?.skipTransition();
    if (event) phoneArrival?.cancel();
    root.classList.remove('brand-flight','brand-arrived','micro-flight');
    delete root.dataset.intro;
    if (document.activeElement === document.body && !location.hash) main.focus({preventScroll:true});
  }
  for (const type of ['pointerdown','click','touchstart','wheel','scroll','keydown','pagehide']) window.addEventListener(type,finish,options);
  document.addEventListener('visibilitychange',finish,options);
  reduce.addEventListener('change',finish,options);
  if (returning) mark.animate({opacity:[0,1]},handoff);
  else {
    [...badge.children].forEach((layer,i) => layer.animate([
      {opacity:0,transform:`translate3d(${(i-1)*38}px,${18-i*12}px,-180px) rotateX(40deg) rotateY(-26deg) scale(.8)`},
      {opacity:1,transform:'translateZ(0) scale(1.04)',offset:.8},
      {opacity:1,transform:'none'}
    ],{duration:total*.29,delay:total*.13+i*duration('--stagger'),fill:'both',easing:expo()}));
    [...word.children].forEach((letter,i) => letter.animate({
      transform:['translateY(105%) scale(.94)','translateY(0) scale(1)'],
      opacity:[0,1],filter:['blur(8px)','blur(0px)']
    },{duration:total*.19,delay:total*.36+i*35,fill:'both',easing:i===word.children.length-1?spring():expo()}));
  }

  timer = setTimeout(() => {
    const time = total - handoff;
    const field = overlay.querySelector('.intro-field');
    field.animate({clipPath:['circle(150vmax at 50% 50%)','circle(0px at 50% 50%)']},{duration:time,easing:expo(),fill:'both'});
    overlay.querySelector('.intro-glow').animate({opacity:[1,0]},{duration:time*.55,fill:'both'});
    field.animate({opacity:[1,.8,0]},{duration:time,fill:'both'});
    if (!returning) phoneArrival = document.querySelector('.phone-anchor').animate({
      transform:['perspective(900px) translateY(36px) rotateX(8deg)','none']
    },{duration:time,easing:expo()});
    const from = mark.getBoundingClientRect();
    const to = headerBrand.getBoundingClientRect();
    if (document.startViewTransition) {
      root.classList.add('brand-flight');
      root.classList.toggle('micro-flight',returning);
      transition = document.startViewTransition(() => {
        if (overlay.isConnected) root.classList.add('brand-arrived');
      });
      transition.ready.catch(() => {});
    } else {
      mark.animate({transform:['none',`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px) scale(${to.width/from.width},${to.height/from.height})`],opacity:[1,1,0]},
        {duration:time,easing:expo(),fill:'both'});
    }
  },handoff);
  deadline = setTimeout(finish,total);
}

function headline() {
  const title = document.querySelector('.caption h1');
  if (reduce.matches || !title) return;
  const words = title.textContent.split(' ');
  title.replaceChildren();
  words.forEach((value,i) => {
    const word = document.createElement('span');
    word.className = 'hero-word';
    word.textContent = value;
    if (i) title.append(' ');
    title.append(word);
    word.animate({clipPath:['inset(0 0 90% 0)','inset(0 0 -12% 0)'],transform:['translateY(.16em)','none'],filter:['blur(3px)','none']},
      {duration:duration('--dur-m'),delay:i*duration('--stagger'),easing:expo()});
  });
}

function sections() {
  const targets = document.querySelectorAll('.landing-overview .landing-showcase>*,.sample-expenses li,.landing-scenario-grid article,.landing-scenario-grid article p,.faq-heading,.site-footer .container');
  const native = CSS.supports('animation-timeline: view()');
  const nav = document.querySelector('#main-navigation');
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = navLinks.map(link => document.querySelector(link.hash));
  const pill = document.createElement('i');
  pill.className = 'nav-pill';
  pill.setAttribute('aria-hidden','true');
  nav.prepend(pill);
  const near = new Set();
  let activeLink, frame = 0;
  function update() {
    frame = 0;
    const line = Math.min(innerHeight*.48,390);
    const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= line);
    const link = index >= 0 && sections[index].getBoundingClientRect().bottom > 40 ? navLinks[index] : null;
    if (activeLink !== link) {
      activeLink?.removeAttribute('aria-current');
      link?.setAttribute('aria-current','location');
      activeLink = link;
    }
    pill.style.opacity = link ? '1' : '0';
    if (link) {
      const width = link.offsetWidth+16;
      pill.style.width = width+'px';
      pill.style.transform = `translate(${link.offsetLeft-8}px,-50%)`;
    }
    if (native || reduce.matches) return;
    for (const element of near) {
      const box = element.getBoundingClientRect();
      const p = Math.min(1,Math.max(0,(innerHeight-box.top)/Math.min(box.height*.85,150)));
      element.style.setProperty('--progress',p);
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting,boundingClientRect} of entries) {
      if (target.classList.contains('plan-photo')) {
        if (isIntersecting) {
          const template=target.querySelector('template');
          template.replaceWith(template.content);
          observer.unobserve(target);
        }
      } else if (isIntersecting) near.add(target);
      else {
        near.delete(target);
        target.style.setProperty('--progress',boundingClientRect.top < 0 ? 1 : 0);
      }
    }
    schedule();
  });
  for (const node of targets) {
    node.dataset.enter = '';
    if (!native) observer.observe(node);
  }
  document.querySelectorAll('.plan-photo').forEach(photo=>observer.observe(photo));
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  document.addEventListener('landing-language-changed',schedule);
  document.fonts.ready.then(schedule);
  schedule();
}

function pointers() {
  const stage = document.querySelector('.stage');
  const phone = stage.querySelector('.scene-device');
  const cta = document.querySelector('.hero-download .play-link');
  const card = document.querySelector('.sample-expenses');
  let x=0,y=0,targetX=0,targetY=0,frame=0;
  function tick() {
    x += (targetX-x)*.18;
    y += (targetY-y)*.18;
    phone.style.setProperty('--pitch',y.toFixed(2)+'deg');
    phone.style.setProperty('--yaw',x.toFixed(2)+'deg');
    frame = Math.abs(x-targetX)+Math.abs(y-targetY)>.03 ? requestAnimationFrame(tick) : 0;
  }
  function tilt(a,b) { targetX=a;targetY=b;if (!frame) frame=requestAnimationFrame(tick); }
  function reset() {
    cta.style.removeProperty('translate');
    if (reduce.matches || !finePointer.matches) {
      cancelAnimationFrame(frame);
      frame=x=y=targetX=targetY=0;
      phone.style.removeProperty('--pitch');
      phone.style.removeProperty('--yaw');
    } else tilt(0,0);
  }
  for (const element of [stage,cta,card]) {
    element.addEventListener('pointermove',event=>{
      if (!finePointer.matches || reduce.matches || event.pointerType==='touch') return;
      const r=element.getBoundingClientRect();
      const u=(event.clientX-r.left)/r.width, v=(event.clientY-r.top)/r.height;
      if (element===stage) tilt((u-.5)*16,(.5-v)*12);
      if (element===cta) cta.style.translate=`${(u-.5)*7}px ${(v-.5)*5}px`;
      if (element===card) {
        card.style.setProperty('--mx',u*100+'%');
        card.style.setProperty('--my',v*100+'%');
      }
    });
    element.addEventListener('pointerleave',reset);
  }
  reduce.addEventListener('change',reset);
  finePointer.addEventListener('change',reset);
}

function faqFallback() {
  if (CSS.supports('interpolate-size: allow-keywords') && CSS.supports('selector(details::details-content)')) return;
  for (const item of document.querySelectorAll('.faq-item')) {
    const answer=item.querySelector('.faq-answer');
    let transition;
    item.querySelector('summary').addEventListener('click',event=>{
      if (reduce.matches) return;
      event.preventDefault();
      const opening=transition ? item.dataset.opening !== 'true' : !item.open;
      const current=item.open ? getComputedStyle(answer).gridTemplateRows : '0px';
      transition?.cancel();
      item.open=true;
      item.dataset.opening=String(opening);
      transition=answer.animate({gridTemplateRows:[current,opening?answer.firstElementChild.scrollHeight+'px':'0px']},{duration:durationS(),easing:expo()});
      transition.onfinish=()=>{item.open=opening;transition=null;};
    });
  }
}

export function setupCinema() {
  if (!Element.prototype.animate) return;
  intro();
  headline();
  sections();
  pointers();
  faqFallback();
  // Native chapter links retain smooth scrolling and keyboard/history behavior.
  document.querySelectorAll('.nav-links a[href^="#"],footer a[href^="#"]').forEach(link=>{
    link.addEventListener('click',e=>{
      if (!document.startViewTransition || reduce.matches || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      transitionPage(()=>{location.hash=link.hash;document.querySelector(link.hash)?.scrollIntoView({behavior:'instant'});});
    });
  });
}
