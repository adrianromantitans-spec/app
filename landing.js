import {landingCopy} from './landing-copy.js?v=native-scroll-1';
import {detectLanguage,languageSelection,rememberLanguage} from './language.js?v=languages-pt-fr-1';
import {setupCinema, transitionPage} from './landing-cinematic.js?v=cinema-1';
import {setupExpenseDemo} from './landing-demo.js?v=cinema-1';
let currentLanguage=detectLanguage([new URL(location.href).searchParams.get('lang'),languageSelection(),'en']);
const languageSelect=document.querySelector('#landing-language');
const header=document.querySelector('#site-header');
const menu=document.querySelector('#main-navigation');
const toggle=document.querySelector('#menu-toggle');
export function applyLanguage(language){
 if(!Object.hasOwn(landingCopy,language))return;
 currentLanguage=language;const copy=landingCopy[language];document.documentElement.lang=language;document.title=copy.title;
 for(const element of document.querySelectorAll('[data-copy]')){const value=copy[element.dataset.copy];if(value!==undefined)element.textContent=value;}
 for(const element of document.querySelectorAll('[data-label]'))element.setAttribute('aria-label',copy[element.dataset.label]);
 document.querySelector('meta[name=description]').content=copy.description;
 document.querySelector('meta[property="og:title"]').content=copy.title;
 document.querySelector('meta[property="og:description"]').content=copy.description;
 document.querySelector('meta[property="og:image:alt"]').content=copy.heroAlt;
 document.querySelector('meta[property="og:locale"]').content={es:'es_ES',en:'en_GB',ro:'ro_RO',pt:'pt_BR',fr:'fr_FR'}[language];
 for(const link of document.querySelectorAll('[data-app-link]')){const url=new URL('./app/',location.href);url.searchParams.set('lang',language);url.hash={signup:'registro',login:'acceso',open:''}[link.dataset.appLink]||'';link.href=url.href;}
 const paths={privacy:['privacy','privacidad'],terms:['terms','condiciones'],deletion:['delete-account','eliminar-cuenta']};
 for(const link of document.querySelectorAll('[data-legal]')){
  const [english,localized]=paths[link.dataset.legal];
  const path=language==='en'?english:localized+'/'+language;
  link.href=new URL('./'+path+'/',location.href).href;
 }
 languageSelect.value=language;
 document.dispatchEvent(new Event('landing-language-changed'));
}
applyLanguage(currentLanguage);
setupExpenseDemo(language=>landingCopy[language]);
languageSelect.addEventListener('change',()=>{const language=languageSelect.value;rememberLanguage(language);transitionPage(()=>applyLanguage(language));const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url.pathname+url.search+url.hash);});
function closeMenu(){menu.removeAttribute('data-open');toggle.setAttribute('aria-expanded','false');}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));if(open)menu.dataset.open='true';else menu.removeAttribute('data-open');});
menu.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
document.addEventListener('click',event=>{if(!header.contains(event.target))closeMenu();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){closeMenu();toggle.focus();}});
const onScroll=()=>header.classList.toggle('is-scrolled',scrollY>40);window.addEventListener('scroll',onScroll,{passive:true});onScroll();
const storeDialog=document.querySelector('#store-info');
for(const button of document.querySelectorAll('.launch-store'))button.addEventListener('click',()=>{
 const title=button.dataset.store==='apple'?'motionAppStoreSoon':'motionPlaySoon';
 const heading=storeDialog.querySelector('h2');
 heading.dataset.copy=title;
 heading.textContent=landingCopy[currentLanguage][title];
 storeDialog.showModal();
});

setupCinema();
