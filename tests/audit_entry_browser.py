"""Current welcome/signup legal checks in three languages; no real Auth traffic."""
import os
from playwright.sync_api import sync_playwright, expect
BASE=os.environ.get('NEXO_URL','http://127.0.0.1:3000/app/')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for locale,privacy,terms in [('es-ES','privacidad/es/','condiciones/es/'),('en-GB','privacy/','terms/'),('ro-RO','privacidad/ro/','condiciones/ro/')]:
  context=browser.new_context(locale=locale,viewport={'width':390,'height':844})
  context.route('https://*.supabase.co/**',lambda route:route.fulfill(status=200,json={'external':{'google':True,'apple':True}}) if route.request.url.endswith('/settings') else route.abort())
  page=context.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(BASE)
  expect(page.locator('.welcome-panel a[href$="'+privacy+'"]')).to_be_visible()
  expect(page.locator('.welcome-panel a[href$="'+terms+'"]')).to_be_visible()
  page.locator('[data-action=signup]').click()
  expect(page.locator('#account-form a[href$="'+privacy+'"]')).to_be_visible()
  expect(page.locator('#account-form a[href$="'+terms+'"]')).to_be_visible()
  assert page.locator('input[name=acceptTerms]').get_attribute('required') is not None
  assert not page.locator('input[name=acceptTerms]').is_checked()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  assert not errors,errors
  print('PASS:',locale,'welcome/signup legal links, explicit checkbox, mobile width, no JS errors')
  context.close()
 browser.close()
