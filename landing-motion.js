const experience = document.querySelector('.experience');
const stage = experience.querySelector('.stage');
const phone = stage.querySelector('.scene-device');
const backdrop = stage.querySelector('.backdrop');
const orbit = stage.querySelector('.orbit');
const photos = [...stage.querySelectorAll('.screen')];
const chapters = [...experience.querySelectorAll('.chapter')];

const header = document.querySelector('#site-header');
const setHeaderHeight = () => experience.style.setProperty('--nav-height', `${header.offsetHeight}px`);
setHeaderHeight();
if ('ResizeObserver' in window) {
  new ResizeObserver(() => {
    setHeaderHeight();
    window.ScrollTrigger?.refresh();
  }).observe(header);
}

function loadPhoto(photo) {
  const language = ['es', 'ro'].includes(document.documentElement.lang) ? document.documentElement.lang : 'en';
  if (photo.dataset.loadedLanguage === language) return;
  photo.src = `./assets/landing/${language}-${photo.dataset.sceneShot}.webp?v=immersive-1`;
  photo.dataset.loadedLanguage = language;
}
const chartTotal = stage.querySelector('[data-chart-total]');
const refreshLanguage = () => {
  photos.filter(photo => photo.dataset.loadedLanguage).forEach(loadPhoto);
  chartTotal.textContent = new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits:2}).format(478);
};
loadPhoto(photos[0]);
refreshLanguage();
document.addEventListener('landing-language-changed', refreshLanguage);

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const scope = gsap.matchMedia();
  scope.add('(prefers-reduced-motion: no-preference)', () => {
    const scroller = window.Lenis ? new Lenis({
      duration: 1.05,
      syncTouch: false,
      prevent: element => !experience.contains(element),
    }) : null;
    scroller?.on('scroll', ScrollTrigger.update);
    const tick = time => scroller?.raf(time * 1000);
    if (scroller) gsap.ticker.add(tick);
    const cleanup = setupScenes();
    return () => {
      cleanup();
      if (scroller) gsap.ticker.remove(tick);
      scroller?.destroy();
    };
  });
}

function setupScenes() {
  const tones = [
    ['#dec5fc', '#e5d7ff'], ['#f5d6ef', '#f0d7e8'], ['#dcd7ff', '#d2dcff'], ['#f6d5e8', '#f3d9ef'],
    ['#d8dcff', '#dad6fa'], ['#cdebe6', '#d8eee4'], ['#e7d4fc', '#eddaf5'], ['#e5d0fa', '#f0ddfb'],
  ];
  const imageIndex = [0, 0, 2, 3, 4, 1, 1, 0];
  const pitch = [7, 5, 1, -3, 3, 1, -6, 8];
  const yaw = [-13, 14, -8, 10, -5, 5, -12, 12];
  const roll = [-8, 7, -4, 5, -2, 0, -5, 7];
  const copies = [...stage.querySelectorAll('.copy')];
  const expenses = [...stage.querySelectorAll('.expenses')];
  const members = [...stage.querySelectorAll('.members')];
  const coins = [...stage.querySelectorAll('.coin')];
  const notices = [...stage.querySelectorAll('.notice')];
  const debts = [...stage.querySelectorAll('.debt')];
  const flash = stage.querySelector('.debt-flash');
  const settled = stage.querySelector('.settled');
  const amountLayer = stage.querySelector('.typed-amount');
  const amountText = document.querySelector('#written-amount');
  const chart = stage.querySelector('.activity-chart');
  const chartFill = chart.querySelector('span');
  const lights = stage.querySelectorAll('.light');
  const stars = [...stage.querySelectorAll('.star')];
  const state = {scroll: 0};
  const tracked = [phone, backdrop, orbit, ...lights, ...photos.filter(photo => !photo.classList.contains('screen-plans')), ...copies, ...expenses, ...members, ...coins, ...notices, ...debts, flash, settled, amountLayer, chart, chartFill, ...stars];
  let viewportWidth, scrollHeight, starts, lastFrame, previousScene;
  let previousAmount;

  function setMetrics() {
    viewportWidth = stage.clientWidth;
    const top = experience.getBoundingClientRect().top;
    starts = chapters.map(chapter => chapter.getBoundingClientRect().top - top);
    scrollHeight = Math.max(1, experience.offsetHeight - stage.offsetHeight);
    lastFrame = undefined;
  }
  function show(element, alpha, x = 0, y = 0, angle = 0, scale = 1) {
    element.style.opacity = alpha;
    if (alpha > 0) element.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${scale})`;
  }
  function reveal(local, start, end) {
    return fade(start, start + .16, local) * (1 - fade(end, end + .16, local));
  }
  function fade(start, end, value) {
    const p = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return p * p * (3 - 2 * p);
  }

  function render() {
    if (!starts) setMetrics();
    const distance = state.scroll * scrollHeight;
    if (lastFrame === distance) return;
    lastFrame = distance;
    let scene = starts.findLastIndex(start => start <= distance + .5);
    scene = Math.max(0, scene);
    const nextStart = starts[scene + 1] ?? scrollHeight;
    const local = Math.max(0, Math.min(1, (distance - starts[scene]) / Math.max(1, nextStart - starts[scene])));
    const previous = Math.max(0, scene - 1);
    const transition = fade(0, .24, local);
    const movement = Math.min(142, viewportWidth * .19);
    const narrow = viewportWidth <= 700;

    if (scene !== previousScene) {
      loadPhoto(photos[imageIndex[scene]]);
      loadPhoto(photos[imageIndex[Math.min(7, scene + 1)]]);
      previousScene = scene;
    }

    for (const [index, color] of ['--tone', '--tone-secondary'].entries()) {
      backdrop.style.setProperty(color, gsap.utils.interpolate(tones[previous][index], tones[scene][index], transition));
    }
    lights[0].style.transform = `translate(-50%,-50%) translateX(${Math.sin(state.scroll * 9) * movement * .35}px)`;
    lights[1].style.transform = `translate(-50%,-50%) translateY(${Math.cos(state.scroll * 9) * 55}px)`;
    orbit.style.transform = `translate(-50%,-50%) rotate(${state.scroll * 175}deg) scale(${1 + .21 * Math.sin(state.scroll * 11) - (scene === 7 ? .3 * fade(.12, 1, local) : 0)})`;
    orbit.style.opacity = scene === 7 ? 1 - .7 * local : .75;
    stars.forEach((star, index) => {
      star.style.transform = `translate3d(${Math.sin(state.scroll * 8 + index) * movement * .4}px,${Math.cos(state.scroll * 8 + index) * 90}px,0)`;
    });

    const scale = scene === 7 ? 1 - .42 * fade(.08, 1, local) : 1 + .046 * Math.sin(local * Math.PI);
    const tip = (start, end) => start + (end - start) * transition;
    phone.style.transform = `rotateX(${tip(pitch[previous],pitch[scene])}deg) rotateY(${tip(yaw[previous],yaw[scene])}deg) rotateZ(${tip(roll[previous],roll[scene])}deg) scale(${scale})`;
    phone.style.opacity = scene === 7 ? 1 - .38 * fade(.11,1,local) : 1;

    const currentPhoto = photos[imageIndex[scene]];
    const previousPhoto = photos[imageIndex[previous]];
    photos.forEach(photo => {
      photo.style.opacity = photo === currentPhoto ? (photo === previousPhoto || !currentPhoto.complete ? 1 : transition)
        : photo === previousPhoto ? (!currentPhoto.complete ? 1 : 1 - transition) : 0;
    });

    copies.forEach((copy, index) => {
      const shown = index === scene ? (scene === 0 ? 1 : fade(.09,.26,local))
        : index === previous ? 1 - fade(0,.1,local) : 0;
      copy.inert = index !== scene;
      show(copy, shown, 0, index === scene ? (1 - shown) * 16 : -(1 - shown) * 14);
    });

    expenses.forEach((card, index) => {
      const localTime = scene === 1 ? local : -1;
      const arrive = fade(.12 + index * .065, .44 + index * .08, localTime);
      const alpha = reveal(localTime, .11 + index * .064, .86);
      show(card, alpha, (index === 1 ? 1 : -1) * (1 - arrive) * (narrow ? 14 : 50),
        -(1 - arrive) * 125 + 8 * Math.sin(localTime * 6 + index),
        [-15, 13, -9][index] + (1 - arrive) * (index - 1) * 34, .84 + .16 * arrive);
    });

    members.forEach((card, index) => {
      const time = scene === 2 ? local : scene === 3 ? 1 : -1;
      const arrive = fade(.12 + index * .12, .31 + index * .12, time);
      const alpha = scene === 3 ? .85 * (1 - fade(.83,1,local)) : reveal(time, .12 + index * .12, .97);
      show(card, alpha, (1 - arrive) * (index === 1 ? 44 : -44), (1 - arrive) * 26, index === 1 ? -9 : 8, .6 + .4 * arrive);
    });

    const typed = scene === 3 ? fade(.19,.62,local) : 0;
    amountLayer.style.opacity = scene === 3 ? reveal(local, .11, .93) : 0;
    const amount = typed < .24 ? 0 : typed < .53 ? 4 : 48;
    if (previousAmount !== amount) {
      amountText.textContent = new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits:2}).format(amount);
      previousAmount = amount;
    }
    coins.forEach((coin, index) => {
      const time = scene === 3 ? local : -1;
      const fly = fade(.51 + index * .045, .78 + index * .04, time);
      const direction = index === 1 ? -1 : 1;
      show(coin, reveal(time, .49 + index * .05, .86),
        direction * fly * (movement + (narrow ? 1 : 35)), fly * (index === 0 ? -115 : index === 1 ? -17 : 110) - Math.sin(Math.PI * fly) * 38,
        direction * fly * 32, Math.max(.54, 1 - fly * .4));
    });

    const chartTime = scene === 4 ? local : -1;
    chart.style.opacity = reveal(chartTime, .095, .95);
    chartFill.style.setProperty('--turn', `${fade(.22,.78,chartTime) * 360}deg`);

    const debtTime = scene === 5 ? local : -1;
    const settle = fade(.36, .65, debtTime);
    debts.forEach((debt,index) => {
      const direction = index ? 1 : -1;
      show(debt, reveal(debtTime,.11,.52),
        direction * (movement + 38) * (1 - settle) - 25, direction * 38 * (1 - settle), direction * 14 * (1 - settle), .85 + settle * .15);
    });
    show(flash, reveal(debtTime,.52,.73), -19, -20, 0, .5 + settle * .82);
    settled.style.opacity = reveal(debtTime, .62, .96);

    notices.forEach((notice,index) => {
      const time = scene === 6 ? local : -1;
      const appear = fade(.15 + index * .17,.42 + index * .17,time);
      show(notice,reveal(time,.15 + index * .17,.9), (1 - appear) * (index ? -76 : 72), (1 - appear) * 35, index ? -6 : 8,.84 + .16 * appear);
    });
  }

  experience.classList.add('is-animated');
  setMetrics();
  gsap.to(state, {
    scroll: 1, ease: 'none', onUpdate: render,
    scrollTrigger: {trigger: experience, start: () => 'top top+=' + header.offsetHeight, end: 'bottom bottom', scrub: .29, onRefresh: setMetrics},
  });
  const refreshAmount = () => { previousAmount = undefined; lastFrame = undefined; render(); };
  document.addEventListener('landing-language-changed', refreshAmount);
  const refreshPhoto = () => { lastFrame = undefined; render(); };
  photos.forEach(photo => photo.addEventListener('load', refreshPhoto));
  render();
  return () => {
    experience.classList.remove('is-animated');
    document.removeEventListener('landing-language-changed', refreshAmount);
    photos.forEach(photo => photo.removeEventListener('load', refreshPhoto));
    for (const element of [...tracked, photos[0]]) {
      for (const prop of ['transform', 'opacity', '--tone', '--tone-secondary', '--turn']) element.style.removeProperty(prop);
    }
    copies.forEach(copy => { copy.inert = false; });
    amountText.textContent = new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits:2}).format(0);
  };
}
