"""Public landing and shared language, with no real Supabase requests."""
import os
from playwright.sync_api import sync_playwright,expect
BASE=os.environ.get('LANDING_URL','http://127.0.0.1:3030/').rstrip('/')+'/'
STORES={
 "app-store":"https://apps.apple.com/ro/app/divzplit/id6842396852",
 "google-play":"https://play.google.com/store/apps/details?id=com.divzplit.app",
}
errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for locale,language,headline in [('es-ES','es','Buenos planes. Cuentas claras.'),('en-GB','en','Good plans. Fair splits.'),('ro-RO','ro','Planuri bune. Cheltuieli împărțite.'),('pt-BR','pt','Bons planos. Divisão justa.'),('fr-FR','fr','De bons plans. Des comptes clairs.')]:
  c=browser.new_context(locale=locale,viewport={'width':1440,'height':1000},reduced_motion='reduce');page=c.new_page();calls=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
  page.on('request',lambda request:calls.append(request.url) if '.supabase.co' in request.url else None)
  page.goto(BASE);page.evaluate('document.fonts.ready');expect(page.locator('html')).to_have_attribute('lang','en');expect(page.locator('h1')).to_have_text('Good plans. Fair splits.');page.locator('#landing-language').select_option(language);expect(page.locator('html')).to_have_attribute('lang',language);expect(page.locator('h1')).to_contain_text(headline);expect(page).to_have_title('DivZplit')
  assert page.locator('.faq-item').count()==5
  assert page.locator('link[rel=canonical]').get_attribute('href')=='https://divzplit.com/'
  assert page.locator('a[href^="./app/"],[data-app-link],#demo-expense,#store-info').count()==0
  assert page.locator('.store-link').count()==8
  for store,url in STORES.items():
   links=page.locator(f'.store-link[data-store="{store}"]')
   expect(links).to_have_count(4)
   for link in links.all():
    expect(link).to_have_attribute('href',url)
    assert link.get_attribute('aria-label')
  expect(page.locator('.faq-answer').nth(3)).to_contain_text('App Store')
  expect(page.locator('.faq-answer').nth(3)).to_contain_text('Google Play')
  page.locator('.faq-item').first.locator('summary').click();expect(page.locator('.faq-item').first.locator('p')).to_be_visible()
  for width in [320,375,430,768,1024,1440]:
   page.set_viewport_size({'width':width,'height':852})
   page.evaluate("scrollTo({top:0, behavior:'instant'})")
   expect(page.locator('.step-links [aria-current=step]')).to_have_attribute('href','#inicio')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(locale,width)
   badges=page.locator('.hero-download a').evaluate_all("""links => links.map(link => {
    const {top,right,bottom,left}=link.getBoundingClientRect();
    return {top,right,bottom,left};
   })""")
   assert len(badges)==2, (locale,width,badges)
   assert all(0<=badge['top']<badge['bottom']<=852 and 0<=badge['left']<badge['right']<=width for badge in badges),(locale,width,badges)
   assert abs(badges[0]['top']-badges[1]['top'])<1,(locale,width,badges)
  page.set_viewport_size({'width':393,'height':852});page.evaluate('scrollTo(0,0)');page.locator('#menu-toggle').click();expect(page.locator('#menu-toggle')).to_have_attribute('aria-expanded','true');expect(page.locator('#main-navigation')).to_be_visible();page.keyboard.press('Escape');expect(page.locator('#menu-toggle')).to_have_attribute('aria-expanded','false')
  page.locator('#menu-toggle').click();page.locator('#main-navigation a[href="#planes"]').click();expect(page.locator('#menu-toggle')).to_have_attribute('aria-expanded','false')
  for section in page.locator('main>section').all():section.scroll_into_view_if_needed()
  page.evaluate("Promise.all([...document.querySelectorAll('img[src]')].map(i=>{i.loading='eager';return i.decode();}))")
  assert page.locator('img[src]').evaluate_all('(images)=>images.every(i=>i.complete&&i.naturalWidth>0)')
  assert page.locator('#immersive .scene-artwork').evaluate('(e)=>getComputedStyle(e).animationName')=='none'
  assert page.locator('.experience h1').count()==1
  assert page.locator('[data-legal=deletion]').get_attribute('href').endswith('/delete-account/' if language=='en' else '/eliminar-cuenta/'+language+'/')
  assert calls==[],calls
  c.close();print('PASS landing',language,'responsive, native FAQ, App Store and Google Play badges, English phone preview, menu, reduced motion and no backend requests')
 # Explicit selection is reused by the actual application.
 c=browser.new_context(locale='es-ES',viewport={'width':1200,'height':900},reduced_motion='reduce')
 c.route('**/config.js',lambda route:route.fulfill(content_type='text/javascript',body="export const cloudConfig={url:'https://nexo-test.supabase.co',publishableKey:'sb_publishable_fixture'};"))
 c.route('https://nexo-test.supabase.co/**',lambda route:route.fulfill(content_type='application/json',body='{"external":{"google":false,"apple":false}}'))
 page=c.new_page();page.goto(BASE);page.locator('#landing-language').select_option('ro');expect(page.locator('html')).to_have_attribute('lang','ro');assert page.evaluate('localStorage.getItem("divzplit-language")')=='ro'
 page.goto(BASE+'app/#registro');assert '/app/' in page.url and page.url.endswith('#registro');expect(page.locator('html')).to_have_attribute('lang','ro');expect(page.locator('input[name=email]')).to_be_visible();assert page.locator('#account-form a[href*="/privacidad/ro/"]').get_attribute('href').endswith('/privacidad/ro/')
 assert page.locator('img').evaluate_all('(images)=>images.every(i=>i.complete&&i.naturalWidth>0)')
 c.close();print('PASS explicit language and registration route are shared with app; app assets and legal URLs remain valid')
 c=browser.new_context(java_script_enabled=False,viewport={'width':393,'height':852});page=c.new_page();page.goto(BASE);expect(page.locator('html')).to_have_attribute('lang','en');expect(page.locator('h1')).to_contain_text('Good plans. Fair splits.');expect(page).to_have_title('DivZplit');assert page.locator('link[rel=icon]').get_attribute('href').split('?')[0]=='./assets/app-icon-192.png';assert page.locator('link[rel=icon]').get_attribute('sizes')=='192x192';page.locator('.faq-item').first.locator('summary').click();expect(page.locator('.faq-item').first.locator('p')).to_be_visible();assert page.locator('.hero-download .store-link').evaluate_all('(links)=>links.map(link=>link.href)')==list(STORES.values());c.close()
 print('PASS English marketing content and PNG favicon, calls to action and FAQ work without JavaScript')
 # The intro must already cover the hero while the animation module is delayed.
 c=browser.new_context(viewport={'width':375,'height':812})
 page=c.new_page()
 delayed=[]
 page.route('**/landing-cinematic.js?*',lambda route:delayed.append(route))
 page.goto(BASE,wait_until='commit')
 expect(page.locator('html')).to_have_attribute('data-intro','full')
 expect(page.locator('.cinema-intro')).to_be_visible()
 assert page.locator('.cinema-intro').evaluate('(element)=>document.elementFromPoint(10,10)===element.querySelector(".intro-field") || element.contains(document.elementFromPoint(10,10))')
 assert delayed
 delayed[0].continue_()
 page.wait_for_load_state('load')
 page.keyboard.press('Escape')
 expect(page.locator('.cinema-intro')).to_be_hidden()
 page.reload(wait_until='commit')
 expect(page.locator('html')).to_have_attribute('data-intro','micro')
 c.close()
 # Scroll and chapter links drive the phone UI in both directions.
 c=browser.new_context(locale='es-ES',viewport={'width':390,'height':844})
 page=c.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 requests=[]
 page.on('request',lambda request:requests.append(request.url))
 page.goto(BASE);page.keyboard.press('Escape');expect(page.locator('#immersive')).to_have_class('experience is-animated')
 assert page.locator('.scene-artwork img:not(.phone-cover)').count()==0
 assert not any('/vendor/landing-motion/' in url or ('/assets/landing/app-' in url and '/assets/landing/app-store-' not in url) for url in requests),requests
 scenes=[
  ('inicio','friends',None,'Friends'),
  ('motion-expenses','plans',None,'Lisbon, Portugal'),
  ('grupo','plans','create','Create group'),
  ('saldar','group',None,'Alfama Apartment'),
  ('anadir','group','add','What would you like to add?'),
  ('tasks','tasks',None,'Find places for dinner'),
  ('dividir','activity',None,'Accommodation'),
 ]
 visible_screen=page.locator('[data-screen][data-visible]')
 visible_sheet=page.locator('[data-sheet][data-visible]')

 def jump(id):
  page.evaluate("id=>document.getElementById(id).scrollIntoView({behavior:'instant'})",id)
  expect(page.locator('.step-links [aria-current=step]')).to_have_attribute('href','#'+id)
  expect(page.locator('.caption[data-visible]')).to_have_count(1)

 for index,(id,screen,sheet,label) in enumerate(scenes):
  jump(id)
  expect(page.locator('.caption[data-visible]')).to_have_count(1)
  expect(page.locator(f'.caption:nth-child({index+1})')).to_have_css('visibility','visible')
  expect(visible_screen).to_have_attribute('data-screen',screen)
  if sheet:
   expect(visible_sheet).to_have_attribute('data-sheet',sheet)
   expect(visible_sheet).to_contain_text(label)
  else:
   expect(visible_sheet).to_have_count(0)
   expect(visible_screen).to_contain_text(label)
  expect(page.locator('.step-links [aria-current=step]')).to_have_attribute('href','#'+id)
  assert page.locator('.stage').evaluate('(el)=>Math.abs(el.getBoundingClientRect().top-document.querySelector("#site-header").offsetHeight)<2')
 expect(page.locator('.phone-dock')).to_have_attribute('data-tab','activity')
 expect(page.locator('a[href="#tasks"]').first).to_have_accessible_name('Share the to-do list')
 page.locator('.step-links a[href="#tasks"]').focus()
 page.keyboard.press('Enter')
 page.wait_for_function("""() => Math.abs(document.querySelector('#tasks').getBoundingClientRect().top
     - document.querySelector('#site-header').offsetHeight) < 2""")
 expect(page.locator('.step-links [aria-current=step]')).to_have_attribute('href','#tasks')
 expect(visible_screen).to_have_count(1)
 expect(visible_screen).to_have_attribute('data-screen','tasks')

 # Check the Add sheet at an intermediate scroll position, then rewind and reopen it.
 jump('saldar')
 expect(visible_screen).to_have_attribute('data-screen','group')
 page.evaluate("""() => {
  const group = document.querySelector('#saldar');
  const add = document.querySelector('#anadir');
  const gap = add.offsetTop - group.offsetTop;
  scrollBy({top: gap * .73, behavior: 'instant'});
 }""")
 expect(visible_sheet).to_have_attribute('data-sheet','add')
 assert visible_sheet.evaluate("""el => {
  const offset = new DOMMatrix(getComputedStyle(el).transform).m42;
  return offset > 2 && offset < el.offsetHeight - 2;
 }""")
 assert .05 < float(page.locator('.phone-dimmer').evaluate('el=>getComputedStyle(el).opacity')) < .98
 jump('saldar')
 expect(visible_sheet).to_have_count(0)
 jump('anadir')
 expect(visible_sheet).to_have_attribute('data-sheet','add')
 expect(visible_sheet).to_have_css('transform','none')
 page.emulate_media(reduced_motion='reduce')
 jump('grupo')
 expect(visible_sheet).to_have_attribute('data-sheet','create')
 assert page.locator('#immersive').evaluate('el=>el.getAnimations({subtree:true}).length')==0
 page.emulate_media(reduced_motion='no-preference')
 page.goto(BASE+'?lang=en#anadir')
 expect(page.locator('.step-links [aria-current=step]')).to_have_count(1)
 expect(page.locator('.step-links [aria-current=step][href="#anadir"]')).to_have_count(1)
 expect(visible_sheet).to_have_attribute('data-sheet','add')
 c.close();print('PASS seven scroll scenes, native-style sheet progress, reverse scroll, keyboard, reduced motion, deep links and both stores')
 assert not errors,errors
 browser.close()
