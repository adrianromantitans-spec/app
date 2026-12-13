const experience = document.querySelector('#immersive');
const header = document.querySelector('#site-header');
const chapters = [...experience.querySelectorAll('.chapter')];
const captions = [...experience.querySelectorAll('.caption')];
const links = [...experience.querySelectorAll('.step-links a')];
const hint = experience.querySelector('.scroll-hint');
const screens = Object.fromEntries([...experience.querySelectorAll('[data-screen]')].map(element => [element.dataset.screen, element]));
const sheets = Object.fromEntries([...experience.querySelectorAll('[data-sheet]')].map(element => [element.dataset.sheet, element]));
const dock = experience.querySelector('.phone-dock');
const dockHighlight = dock.firstElementChild;
const dimmer = experience.querySelector('.phone-dimmer');
const newGroup = screens.plans.querySelector('.phone-new-group');
const addTab = dock.querySelector('[data-tab-icon="add"]');
const createLabel = sheets.create.querySelector('.phone-name-text span');
const createName = sheets.create.querySelector('.phone-name-text strong');
const createSubmit = sheets.create.querySelector('.phone-create-submit');
const addClose = sheets.add.querySelector('.phone-sheet-head .phone-icon-button');
const tasksShortcut = screens.group.querySelector('[data-shortcut="task"] .phone-icon-button');
const chart = screens.activity.querySelector('.phone-chart-ring');

const scenes = chapters.map(({dataset}) => ({
  screen: dataset.screenName,
  tab: dataset.tab,
  sheet: dataset.sheetName,
}));
const dockOffsets = {home: 0, plans: 100, activity: 300};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0, Math.min(1, value));
const motionTokens = getComputedStyle(document.documentElement);
const ease = motionTokens.getPropertyValue('--ease-out-expo').trim();
const spring = motionTokens.getPropertyValue('--ease-spring').trim();
const groupAmount = screens.group.querySelector('.phone-trip-balance > b');
const activityAmount = screens.activity.querySelector('.phone-total > b').firstChild;
const stepRail = experience.querySelector('.step-links');
const device = experience.querySelector('.scene-device');
let updateDetails;
function sector(fraction) {
  const angle = fraction * 2 * Math.PI;
  const corners = ['100% 0%', '100% 100%', '0% 100%', '0% 0%'];
  const rim = corners.filter((_, i) => fraction >= (1 + i * 2) / 8);
  const x = 50 + Math.sin(angle)*72, y = 50 - Math.cos(angle)*72;
  return 'polygon(' + ['50% 50%','50% 0%',...rim,x+'% '+y+'%'].join(',') + ')';
}
const press = {transform: ['scale(1)', 'scale(.91)', 'scale(1)']};

let starts = [];
let top = 0;
let frame = 0;
let active = 0;
let rendered = '';
let tracks = [];

function setActive(index) {
  if (active === index) return;
  links[active].removeAttribute('aria-current');
  links[index].setAttribute('aria-current', 'step');
  dock.dataset.tab = scenes[index].tab;
  hint.setAttribute('href', links[index + 1]?.getAttribute('href') ?? '#caracteristicas');
  active = index;
}

function track(element, keyframes, start = 0, end = 1, easing = ease) {
  const animation = element.animate(keyframes, {duration: 1000, fill: 'both', easing});
  animation.pause();
  tracks.push({animation, start, end});
}

function showPair(elements, from, to) {
  for (const [id, element] of Object.entries(elements)) {
    element.toggleAttribute('data-visible', id === from || id === to);
  }
}

function showScene(fromIndex, toIndex = fromIndex) {
  const key = `${fromIndex}:${toIndex}`;
  if (rendered === key) return;
  rendered = key;
  tracks.forEach(({animation}) => animation.cancel());
  tracks = [];
  if (updateDetails) {
    updateDetails(1);
    updateDetails = undefined;
    chart.style.removeProperty('clip-path');
  }

  const from = scenes[fromIndex];
  const to = scenes[toIndex];
  showPair(screens, from.screen, to.screen);
  showPair(sheets, from.sheet, to.sheet);
  showPair(captions, String(fromIndex), String(toIndex));
  dimmer.toggleAttribute('data-visible', Boolean(from.sheet || to.sheet));
  if (fromIndex === toIndex) return;

  const creating = from.sheet === 'create';
  if (from.sheet) {
    const start = creating ? .32 : .10;
    const end = creating ? .78 : .57;
    track(sheets[from.sheet], {transform: ['translateY(0)', 'translateY(102%)']}, start, end);
    track(dimmer, {opacity: [1, 0]}, start, end);
  }
  if (creating) {
    track(createLabel, {opacity: [1, 0]}, 0, .10);
    track(createName, {opacity: [1, 1], clipPath: ['inset(0 100% 0 0)', 'inset(0)']}, .04, .27, 'steps(15, end)');
    track(createSubmit, {opacity: [.65, 1]}, .18, .27);
    track(createSubmit, press, .23, .42);
  }
  if (from.sheet === 'add') {
    track(addClose, press, 0, .25);
    track(tasksShortcut, press, .39, .66);
  }
  if (to.sheet) {
    track(sheets[to.sheet], {transform: ['translateY(102%)', 'translateY(0)']}, .09, 1, spring);
    track(dimmer, {opacity: [0, 1]}, .09, .90, 'linear');
    track(to.sheet === 'create' ? newGroup : addTab, press, 0, .32);
  }

  if (from.screen !== to.screen) {
    const incoming = screens[to.screen];
    const outgoing = screens[from.screen];
    const pushing = from.tab === to.tab;
    if (pushing) {
      // The detail page covers the old page, like a native navigation stack.
      const start = creating ? .55 : .51;
      track(outgoing, {transform: ['translateX(0)', 'translateX(-22%)']}, start);
      track(incoming, {transform: ['translateX(100%)', 'translateX(0)']}, start);
    } else {
      track(outgoing, {opacity: [1, 0], transform: ['translateX(0)', 'translateX(-8%)']}, .07, .70);
      track(incoming, {opacity: [0, 1], transform: ['translateX(11%)', 'translateX(0)']}, .14, .88);
      const offsets = [from.tab, to.tab].map(tab => `translateX(${dockOffsets[tab]}%)`);
      track(dockHighlight, {transform: offsets}, 0, .74);
    }
    const rows = [...incoming.querySelectorAll('.phone-row,.phone-categories li')].slice(0,6);
    rows.forEach((row,i)=>track(row,{opacity:[0,1],transform:['translateY(8px)','none']},.42+i*.045,.77+i*.044));
    if (to.screen === 'group') {
      updateDetails = t => {groupAmount.textContent='€'+(55.75+6*t).toFixed(2);};
    }
    if (to.screen === 'activity') {
      updateDetails = t => {
        activityAmount.data=(419*t).toFixed(2)+' ';
        chart.style.clipPath=sector(t);
        incoming.style.setProperty('--fill',t);
      };
      track(chart, {transform: ['rotate(-35deg) scale(.8)', 'rotate(0) scale(1)'], opacity: [.15, 1]}, .38);
    }
  }

  track(captions[fromIndex], {opacity: [1, 0], transform: ['translateY(0)', 'translateY(-10px)']}, 0, .45);
  track(captions[toIndex], {opacity: [0, 1], transform: ['translateY(12px)', 'translateY(0)']}, .48, .98);
}

function render() {
  frame = 0;
  const distance = window.scrollY - top;
  const index = Math.max(0, starts.findLastIndex(start => start <= distance + 2));
  const next = starts[index + 1];
  const overall = reducedMotion.matches ? index/(starts.length-1) : clamp(distance/starts.at(-1));
  stepRail.style.setProperty('--progress',overall);
  device.style.setProperty('--phone-scale', reducedMotion.matches ? 1 : 1 + .018*overall);
  device.style.setProperty('--scroll-pitch', reducedMotion.matches ? '0deg' : (1-overall)*2+'deg');
  if (next === undefined || reducedMotion.matches) {
    showScene(index);
    setActive(index);
    return;
  }

  const gap = next - starts[index];
  const duration = gap * .57;
  const progress = clamp((distance - next + duration) / duration);
  if (progress === 0) {
    showScene(index);
    setActive(index);
    return;
  }

  showScene(index, index + 1);
  setActive(progress < .54 ? index : index + 1);
  updateDetails?.(1 - (1-clamp((progress-.44)/.56))**3);
  for (const {animation, start, end} of tracks) {
    animation.currentTime = 1000 * clamp((progress - start) / (end - start));
  }
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(render);
}

function measure() {
  const navHeight = header.offsetHeight;
  experience.style.setProperty('--nav-height', `${navHeight}px`);
  const experienceTop = experience.getBoundingClientRect().top;
  top = experienceTop + window.scrollY - navHeight;
  starts = chapters.map(chapter => chapter.getBoundingClientRect().top - experienceTop);
  schedule();
}

if ('animate' in Element.prototype) {
  experience.classList.add('is-animated');
  measure();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    observer.observe(experience);
  }
  window.addEventListener('resize', measure, {passive: true});
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('pageshow', measure);
  reducedMotion.addEventListener?.('change', schedule);
}
