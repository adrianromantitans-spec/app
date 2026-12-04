"""Public landing and shared language, with no real Supabase requests."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('LANDING_URL','http://127.0.0.1:3030/').rstrip('/')+'/'
errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for locale,language,headline in [('es-ES','es','Gastos en grupo'),('en-GB','en','Shared expenses'),('ro-RO','ro','Cheltuieli de grup'),('pt-BR','pt','Despesas em grupo'),('fr-FR','fr','Dépenses en groupe')]:
  c=browser.new_context(locale=locale,viewport={'width':1440,'height':1000},reduced_motion='reduce');page=c.new_page();calls=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
  page.on('request',lambda request:calls.append(request.url) if '.supabase.co' in request.url else None)
  page.goto(BASE);page.evaluate('document.fonts.ready');expect(page.locator('html')).to_have_attribute('lang','en');expect(page.locator('h1')).to_have_text('Shared expenses');page.locator('#landing-language').select_option(language);expect(page.locator('html')).to_have_attribute('lang',language);expect(page.locator('h1')).to_contain_text(headline);expect(page).to_have_title('DivZplit')
  assert page.locator('.faq-item').count()==5
  assert page.locator('link[rel=canonical]').get_attribute('href')=='https://divzplit.com/'
  assert '/app/' in page.locator('.nav-actions [data-app-link=signup]').get_attribute('href')
  assert page.locator('main img:not(#immersive img)').count()==0
  page.locator('.faq-item').first.locator('summary').click();expect(page.locator('.faq-item').first.locator('p')).to_be_visible()
  page.locator('#como-funciona').scroll_into_view_if_needed()
  currency=lambda cents: page.evaluate("(cents)=>new Intl.NumberFormat({en:'en-GB',es:'es-ES',ro:'ro-RO',pt:'pt-BR',fr:'fr-FR'}[document.documentElement.lang],{style:'currency',currency:'EUR'}).format(cents/100)",cents).replace('\xa0',' ')
  expect(page.locator('#demo-share')).to_have_text(currency(1200))
  page.locator('#demo-expense button[type=submit]').click()
  expect(page.locator('#demo-balance')).to_have_text(currency(30200))
  page.locator('.demo-options label').first.click()
  page.locator('#demo-amount').fill('20,01')
  expect(page.locator('#demo-share')).to_have_text(currency(1001))
  page.locator('#demo-expense button[type=submit]').click()
  expect(page.locator('#demo-balance')).to_have_text(currency(31200))
  page.locator('#demo-amount').fill('0')
  page.locator('#demo-expense button[type=submit]').click()
  expect(page.locator('#demo-amount')).to_have_attribute('aria-invalid','true')
  assert page.locator('.demo-history li').count()==2
  page.locator('.demo-reset').click()
  expect(page.locator('#demo-balance')).to_have_text(currency(26600))
  expect(page.locator('.demo-history')).to_be_hidden()
  for width in [320,393,768,1024,1440]:
   page.set_viewport_size({'width':width,'height':852});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(locale,width)
  page.set_viewport_size({'width':393,'height':852});page.evaluate('scrollTo(0,0)');page.locator('#menu-toggle').click();expect(page.locator('#menu-toggle')).to_have_attribute('aria-expanded','true');expect(page.locator('#main-navigation')).to_be_visible();page.keyboard.press('Escape');expect(page.locator('#menu-toggle')).to_have_attribute('aria-expanded','false')
  page.locator('#menu-toggle').click();page.locator('#main-navigation a[href="#planes"]').click();expect(page.locator('#menu-toggle')).to_have_attribute('aria-expanded','false')
  for section in page.locator('main>section').all():section.scroll_into_view_if_needed()
  page.evaluate("Promise.all([...document.querySelectorAll('img[src]')].map(i=>{i.loading='eager';return i.decode();}))")
  assert page.locator('img[src]').evaluate_all('(images)=>images.every(i=>i.complete&&i.naturalWidth>0)')
  assert page.locator('#immersive .scene-artwork').evaluate('(e)=>getComputedStyle(e).animationName')=='none'
  assert page.locator('.experience h1').count()==1
  assert page.locator('.experience .launch-store').count()==0 and page.locator('.final-section .launch-store').count()==2
  assert page.locator('[data-legal=deletion]').get_attribute('href').endswith('/delete-account/' if language=='en' else '/eliminar-cuenta/'+language+'/')
  assert calls==[],calls
  c.close();print('PASS landing',language,'responsive, native FAQ, interactive preview calculator, photos only in the opening, menu, reduced motion and no backend requests')
 # Explicit selection is reused by the actual application.
 c=browser.new_context(locale='es-ES',viewport={'width':1200,'height':900},reduced_motion='reduce')
 c.route('**/config.js',lambda route:route.fulfill(content_type='text/javascript',body="export const cloudConfig={url:'https://nexo-test.supabase.co',publishableKey:'sb_publishable_fixture'};"))
 c.route('https://nexo-test.supabase.co/**',lambda route:route.fulfill(content_type='application/json',body='{"external":{"google":false,"apple":false}}'))
 page=c.new_page();page.goto(BASE);page.locator('#landing-language').select_option('ro');expect(page.locator('html')).to_have_attribute('lang','ro');assert page.evaluate('localStorage.getItem("divzplit-language")')=='ro'
 page.locator('.nav-actions [data-app-link=signup]').click();assert '/app/' in page.url and page.url.endswith('#registro');expect(page.locator('html')).to_have_attribute('lang','ro');expect(page.locator('input[name=email]')).to_be_visible();assert page.locator('#account-form a[href*="/privacidad/ro/"]').get_attribute('href').endswith('/privacidad/ro/')
 assert page.locator('img').evaluate_all('(images)=>images.every(i=>i.complete&&i.naturalWidth>0)')
 c.close();print('PASS explicit language and registration route are shared with app; app assets and legal URLs remain valid')
 c=browser.new_context(java_script_enabled=False,viewport={'width':393,'height':852});page=c.new_page();page.goto(BASE);expect(page.locator('html')).to_have_attribute('lang','en');expect(page.locator('h1')).to_contain_text('Shared expenses');expect(page).to_have_title('DivZplit');assert page.locator('link[rel=icon]').get_attribute('href').split('?')[0]=='./assets/app-icon-192.png';assert page.locator('link[rel=icon]').get_attribute('sizes')=='192x192';page.locator('.faq-item').first.locator('summary').click();expect(page.locator('.faq-item').first.locator('p')).to_be_visible();assert page.locator('.nav-actions [data-app-link=signup]').get_attribute('href')=='./app/#registro';c.close()
 print('PASS English marketing content and PNG favicon, calls to action and FAQ work without JavaScript')
 # The animated stage shares the official header and leaves the rest of the landing reachable.
 c=browser.new_context(locale='es-ES',viewport={'width':390,'height':844})
 page=c.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(BASE);expect(page.locator('#immersive')).to_have_class('experience is-animated')
 for index,shot in enumerate(['split-expenses','split-your-way','create-a-group','add-expenses','track-spending','settle-up','split-expenses','group-settings']):
  page.evaluate("""index=>{
   const hero=document.querySelector('#immersive'), stage=hero.querySelector('.stage'), chapter=hero.querySelectorAll('.chapter')[index];
   window.scrollTo({top:Math.min(hero.offsetHeight-stage.offsetHeight,chapter.offsetTop+chapter.offsetHeight*.63),behavior:'instant'});
  }""", index)
  shot=page.locator(f'[data-scene-shot="{shot}"]')
  expect(shot).to_have_css('opacity','1',timeout=2000)
  expect(page.locator(f'.caption:nth-child({index+1}) .copy')).to_have_css('opacity','1',timeout=2000)
  assert page.locator('.stage').evaluate('(el)=>Math.abs(el.getBoundingClientRect().top-document.querySelector("#site-header").offsetHeight)<2')
  assert shot.evaluate('(el)=>el.naturalWidth>0')
 expect(page.get_by_text('Maya',exact=True)).to_have_count(1)
 for label,title in [('Soon on Google Play','Coming soon on Google Play'),('Soon on the App Store','Coming soon on the App Store')]:
  page.get_by_role('button',name=label,exact=True).click()
  expect(page.get_by_role('dialog',name=title)).to_be_visible()
  page.keyboard.press('Escape')
  expect(page.get_by_role('dialog')).to_have_count(0)
 c.close();print('PASS all eight scroll scenes, sticky phone, English-first copy and both store notices')
 assert not errors,errors
 browser.close()
