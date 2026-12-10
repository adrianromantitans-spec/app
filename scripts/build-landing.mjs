import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {landingCopy} from '../landing-copy.js';
import {phonePreview} from './landing-phone.mjs';
const c=landingCopy.en;
const esc=value=>String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const text=(key,tag='span',cls='',id='')=>`<${tag}${id?` id="${id}"`:''}${cls?` class="${cls}"`:''} data-copy="${key}">${esc(c[key])}</${tag}>`;
const paths={arrow:'M5 12h14m-5-5 5 5-5 5',menu:'M4 6h16M4 12h16M4 18h16'};
const icon=name=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const brand=`<img class="brand-logo" src="./assets/app-icon-192.png?v=brand-2026" alt="" width="40" height="40"><span class="wordmark">Div<span>Z</span>plit<span>.</span></span>`;
const cta=()=>`<a class="button button-small button-primary" data-app-link="signup" href="./app/#registro">${text('start')}${icon('arrow')}</a>`;
const scenarios=['travel','house','friends'].map(kind=>{
 const image=`<img loading="lazy" decoding="async" width="576" height="312" alt="" src="./assets/landing/plan-${kind==='house'?'home':kind}.webp">`;
 return `<article><div class="plan-photo"><template>${image}</template><noscript>${image}</noscript></div>${text(kind+'Title','h3')}${text(kind+'Body','p')}</article>`;
}).join('');
const questions=[1,2,3,4,5].map(i=>`<details class="faq-item"><summary>${text('faq'+i)}<span class="faq-plus" aria-hidden="true">+</span></summary><div class="faq-answer"><div>${text('faq'+i+'Body','p')}</div></div></details>`).join('');
const scenes = [
  {id:'inicio', screen:'friends', tab:'home', title:'motionTitle', note:'motionIntro'},
  {id:'motion-expenses', screen:'plans', tab:'plans', title:'motionPlans', note:'motionPlansNote'},
  {id:'grupo', screen:'plans', tab:'plans', sheet:'create', title:'motionGroup', note:'motionGroupNote'},
  {id:'saldar', screen:'group', tab:'plans', title:'motionSettle', note:'motionSettleNote'},
  {id:'anadir', screen:'group', tab:'plans', sheet:'add', title:'motionExpense', note:'motionExpenseNote'},
  {id:'tasks', screen:'tasks', tab:'plans', alias:'recordatorios', title:'motionTasks', note:'motionTasksNote'},
  {id:'dividir', screen:'activity', tab:'activity', alias:'cierre', title:'motionActivity', note:'motionActivityNote'},
];
const sceneCaptions = scenes.map(({title, note}, index) =>
  `<section class="caption"${index ? '' : ' data-visible'}><div class="copy">${text(title,index ? 'h2' : 'h1','',`story-heading-${index}`)}${text(note,'p')}</div></section>`).join('\n              ');
const sceneLinks = scenes.map(({id}, index) =>
  `<li><a href="#${id}" aria-labelledby="story-heading-${index}"${index ? '' : ' aria-current="step"'}></a></li>`).join('');
const sceneChapters = scenes.map(({id,alias,screen,tab,sheet}) =>
  `<div class="chapter" id="${id}" data-screen-name="${screen}" data-tab="${tab}"${sheet ? ` data-sheet-name="${sheet}"` : ''}>${alias ? `<span class="chapter-alias" id="${alias}"></span>` : ''}</div>`).join('\n        ');
const shareImage='https://divzplit.com/assets/landing/divzplit-share.webp';
const ld=JSON.stringify({'@context':'https://schema.org','@type':'SoftwareApplication',name:'DivZplit',url:'https://divzplit.com/app/',applicationCategory:'FinanceApplication',operatingSystem:'Web',inLanguage:['es','en','ro','pt','fr'],offers:{'@type':'Offer',price:'0',priceCurrency:'EUR'},image:shareImage});
const hash=createHash('sha256').update(ld).digest('base64');
const html=`<!doctype html>
<html lang="en">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
 <meta name="theme-color" content="#fcfaff">
 <meta name="referrer" content="no-referrer">
 <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-${hash}'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
 <title>${esc(c.title)}</title>
 <meta name="description" content="${esc(c.description)}">
 <link rel="canonical" href="https://divzplit.com/">
 <meta property="og:type" content="website"><meta property="og:site_name" content="DivZplit"><meta property="og:locale" content="en_GB">
 <meta property="og:title" content="${esc(c.title)}"><meta property="og:description" content="${esc(c.description)}"><meta property="og:url" content="https://divzplit.com/">
 <meta property="og:image" content="${shareImage}"><meta property="og:image:width" content="1600"><meta property="og:image:height" content="686"><meta property="og:image:alt" content="DivZplit: shared expenses and group plans">
 <meta name="twitter:card" content="summary_large_image">
 <link rel="icon" href="./assets/app-icon-192.png?v=brand-2026" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="./assets/app-icon-180.png?v=brand-2026">
 <link rel="preload" href="./assets/landing/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
 <link rel="stylesheet" href="./landing-page.css?v=cinema-1">
 <script src="./landing-route.js?v=google-broker-1-landing-51"></script>
 <script type="application/ld+json">${ld}</script>
 <script type="module" src="./landing.js?v=cinema-1"></script>
 <script type="module" src="./landing-motion.js?v=cinema-1"></script>
</head>
<body>
 <a class="skip-link" href="#main" data-copy="skip">${c.skip}</a>
 <header class="site-header" id="site-header"><div class="container nav-bar">
  <a class="brand" href="./" aria-label="DivZplit">${brand}</a>
  <nav class="nav-links" id="main-navigation" aria-label="${c.navLabel}" data-label="navLabel">
   <a href="#caracteristicas" data-copy="featuresNav">${c.featuresNav}</a><a href="#como-funciona" data-copy="demoNav">${c.demoNav}</a><a href="#planes" data-copy="plansNav">${c.plansNav}</a><a href="#preguntas" data-copy="faqNav">${c.faqNav}</a>
   <a class="mobile-login" href="./app/#acceso" data-app-link="login" data-copy="login">${c.login}</a>
  </nav>
  <div class="nav-actions"><label class="language-control"><span class="sr-only" data-copy="language">${c.language}</span><select id="landing-language" aria-label="${c.language}" data-label="language"><option value="es" lang="es">ES</option><option value="en" lang="en" selected>EN</option><option value="ro" lang="ro">RO</option><option value="pt" lang="pt-BR">PT-BR</option><option value="fr" lang="fr">FR</option></select></label><a class="nav-login" data-app-link="login" href="./app/#acceso" data-copy="login">${c.login}</a>${cta()}<button class="menu-toggle" id="menu-toggle" aria-controls="main-navigation" aria-expanded="false" aria-label="${c.menu}" data-label="menu">${icon('menu')}</button></div>
 </div></header>
 <main id="main" tabindex="-1">
    <div class="experience" id="immersive">
      <div class="stage">
        <div class="stage-inner">
          <div class="story">
            <div class="copy-rail">
              ${sceneCaptions}
            </div>
            <div class="story-actions">
              <a class="scroll-hint" href="#motion-expenses">${text('motionScroll')} <span aria-hidden="true">↓</span></a>
              <ol class="step-links">${sceneLinks}</ol>
            </div>
          </div>
          ${phonePreview}
        </div>
      </div>
      <div class="chapters" aria-hidden="true">
        ${sceneChapters}
      </div>
    </div>
  <section class="section landing-overview" id="caracteristicas" aria-labelledby="overview-title">
   <div class="container landing-showcase">
    <div><h2 id="overview-title" data-copy="demoOverview">${esc(c.demoOverview)}</h2>${text('demoOverviewText','p','section-description')}</div>
    <div class="sample-expenses"><img class="sample-cover" loading="lazy" src="./assets/landing/demo-home.webp" alt="" width="50" height="50">
     <header>${text('demoExample','span')}${text('motionHome','strong')}</header>
     <ul>
      <li>${text('motionDinner')}<b data-demo-cents="4800">€48.00</b></li>
      <li>${text('demoGroceries')}<b data-demo-cents="3600">€36.00</b></li>
      <li><span>Taxi</span><b data-demo-cents="3600">€36.00</b></li>
     </ul>
     <div class="sample-total">${text('demoGroupTotal')}<b data-demo-cents="12000">€120.00</b></div>
    </div>
   </div>
  </section>
  <section class="section landing-demo" id="como-funciona" aria-labelledby="demo-title">
   <div class="container">
    <div class="landing-showcase demo-shell">
     <div><h2 id="demo-title" data-copy="demoTitle">${esc(c.demoTitle)}</h2>${text('demoIntro','p','section-description')}</div>
     <details id="demo" class="demo-expense-box" open>
      <summary data-copy="demoTry">${esc(c.demoTry)}</summary>
      <div class="demo-expense-panel">
       <div class="demo-balance">
        <div>${text('demoBalance')}<output id="demo-balance" aria-live="polite">€266.00</output></div>
        <button type="button" class="demo-reset" hidden data-copy="demoReset">${esc(c.demoReset)}</button>
       </div>
       <form id="demo-expense" novalidate>
        <label for="demo-amount" data-copy="demoAmount">${esc(c.demoAmount)}</label>
        <div class="demo-amount"><input id="demo-amount" inputmode="decimal" autocomplete="off" value="48.00" maxlength="8" required aria-describedby="demo-hint"><span aria-hidden="true">€</span></div>
        <div class="demo-split">
         <fieldset><legend data-copy="demoPeople">${esc(c.demoPeople)}</legend><div class="demo-options">
          <label><input type="radio" name="people" value="2"> <span>2</span></label>
          <label><input type="radio" name="people" value="3"> <span>3</span></label>
          <label><input type="radio" name="people" value="4" checked> <span>4</span></label>
         </div></fieldset>
         <div class="demo-share">${text('demoShare')}<strong id="demo-share">€12.00</strong></div>
        </div>
        <button class="button button-primary demo-add" type="submit" disabled data-copy="demoAdd">${esc(c.demoAdd)}</button>
        <p id="demo-hint" role="status"></p>
        <noscript>${text('demoNoScript','p')}</noscript>
       </form>
       <ul class="demo-history" data-label="demoHistory" aria-label="${esc(c.demoHistory)}" hidden></ul>
      </div>
     </details>
    </div>
   </div>
  </section>
  <section class="section landing-scenarios" id="planes"><div class="container">
   <header class="section-heading">${text('plansTitle','h2')}</header>
   <div class="landing-scenario-grid">${scenarios}</div>
  </div></section>
  <section class="section faq-section" id="preguntas"><div class="container faq-layout"><header class="faq-heading reveal">${text('faqEyebrow','p','eyebrow')}${text('faqTitle','h2')}</header><div class="faq-list reveal">${questions}</div></div></section>
  <section class="section final-section landing-release"><div class="container">
   <h2 data-copy="demoSoon">${esc(c.demoSoon)}</h2>
   <div class="release-phone" aria-hidden="true"><img src="./assets/app-icon-192.png?v=brand-2026" width="34" height="34" alt="" loading="lazy"></div>
   <div class="launch-stores"><button type="button" class="launch-store" data-store="google"><span class="launch-play" aria-hidden="true"></span>Soon on Google Play</button><button type="button" class="launch-store" data-store="apple"><span class="launch-app-store" aria-hidden="true">A</span>Soon on the App Store</button></div>
  </div></section>
 </main>
 <footer class="site-footer"><div class="container"><div class="footer-grid"><div class="footer-identity"><a class="brand" href="./" aria-label="DivZplit">${brand}</a>${text('footerText','p')}</div><nav aria-label="DivZplit"><h2 data-copy="product">${c.product}</h2><a href="#caracteristicas" data-copy="featuresNav">${c.featuresNav}</a><a href="#como-funciona" data-copy="demoNav">${c.demoNav}</a><a href="./app/" data-app-link="open" data-copy="openApp">${c.openApp}</a></nav><nav aria-label="Information" data-label="legal"><h2 data-copy="legal">${c.legal}</h2><a href="./privacy/" data-legal="privacy" data-copy="privacy">${c.privacy}</a><a href="./terms/" data-legal="terms" data-copy="terms">${c.terms}</a><a href="./delete-account/" data-legal="deletion" data-copy="accountDeletion">${c.accountDeletion}</a><a href="mailto:support@divzplit.com" data-copy="contact">${c.contact}</a></nav></div><div class="footer-bottom"><span>© 2026 DivZplit.</span>${text('footerNote')}</div></div></footer>
 <dialog class="launch-dialog" id="store-info" aria-labelledby="store-title"><form method="dialog"><h2 id="store-title" data-copy="motionPlaySoon">${esc(c.motionPlaySoon)}</h2><button class="button button-primary" autofocus data-copy="motionClose">${esc(c.motionClose)}</button></form></dialog>
</body>
</html>
`;
// A single render-blocking request keeps the first paint independent of the number of style modules.
const styles = await Promise.all(['landing','landing-motion','landing-demo','landing-cinematic'].map(
 name => readFile(new URL('../'+name+'.css',import.meta.url),'utf8')
));
await writeFile(new URL('../landing-page.css',import.meta.url),styles.join('\n'));
await writeFile(new URL('../index.html',import.meta.url),html.replace(/[ \t]+$/gm,''));
console.log('Built static, English-first landing with multilingual client copy. No deployment performed.');
