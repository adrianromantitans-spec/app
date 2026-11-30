"""French/pt-BR flows with local Auth/RPC fixtures; no live accounts or writes."""
from pathlib import Path
import os,json
os.environ.setdefault('NEXO_URL','http://127.0.0.1:3020/app/')
exec(Path('tests/personal_browser.py').read_text().split('from datetime import datetime')[0])
group_rows[:]=[group]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for locale,lang,account,expense in [('pt-BR','pt','Conta','Despesas'),('fr-FR','fr','Compte','Dépenses')]:
  c,page=context(b,OWNER,locale)
  expect(page.locator('html')).to_have_attribute('lang',lang)
  expect(page.locator('.reference-dock')).to_contain_text(account)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  # Runtime locale affects presentation only, never the persisted group currency.
  check=page.evaluate("""async()=>{const i=await import('/i18n.js?v=languages-pt-fr-1');const m=await import('/model.js?v=languages-pt-fr-1');return {locale:i.locale,formatted:m.money(1001,'RON'),legal:(await import('/legal.js?v=languages-pt-fr-1')).legalURL('privacy')};}""")
  assert check['locale']==locale,check
  assert check['formatted']==page.evaluate("new Intl.NumberFormat('"+locale+"',{style:'currency',currency:'RON'}).format(10.01)")
  assert check['legal'].endswith('/privacidad/'+lang+'/')
  page.locator('.reference-dock [data-route=profile]').click()
  expect(page.locator('h1')).to_contain_text(account)
  page.locator('[data-action=language-settings]').click()
  expect(page.locator('[data-language-choice=pt]')).to_contain_text('Português (Brasil)')
  expect(page.locator('[data-language-choice=fr]')).to_contain_text('Français')
  page.locator('[data-language-choice=en]').click()
  expect(page.locator('html')).to_have_attribute('lang','en')
  page.reload();expect(page.locator('html')).to_have_attribute('lang','en')
  assert group['document']['currency']=='RON'
  assert not errors,errors
  c.close()
  # Signed-out registration uses the same locale and explicit legal acknowledgement.
  c=b.new_context(locale=locale,viewport={'width':393,'height':852});page=c.new_page()
  c.route('https://*.supabase.co/**',lambda r:r.fulfill(status=200,json={'external':{'google':False,'apple':False}}))
  page.goto('http://127.0.0.1:3020/app/')
  expect(page.locator('.welcome-panel a[href$="/privacidad/'+lang+'/"]')).to_be_visible()
  page.locator('[data-action=signup]').click()
  expect(page.locator('#account-form a[href$="/condiciones/'+lang+'/"]')).to_be_visible()
  assert not page.locator('input[name=acceptTerms]').is_checked()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  c.close()
  # Public landing and all translated legal pages resolve and load assets.
  c=b.new_context(locale=locale,viewport={'width':393,'height':852});page=c.new_page();failed=[]
  page.on('response',lambda r:failed.append(r.url) if r.status>=400 else None)
  page.goto('http://127.0.0.1:3020/?lang='+lang)
  expect(page.locator('html')).to_have_attribute('lang',lang)
  expect(page.locator('#landing-language')).to_have_value(lang)
  for base in ['privacidad','condiciones','eliminar-cuenta']:
   response=page.goto('http://127.0.0.1:3020/'+base+'/'+lang+'/');assert response.status==200
   expect(page.locator('html')).to_have_attribute('lang',locale if lang=='pt' else lang)
  assert not failed,failed
  c.close();print('PASS',locale,'account, locale, RON unchanged, persisted selection, landing and legal pages')
 b.close()
