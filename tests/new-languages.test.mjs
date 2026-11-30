import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {detectLanguage,supportedLanguages} from '../language.js';
import {translations} from '../translations.js';
import {nativeCatalog,nativeText,nativeTemplate} from '../native/src/localization.mjs';
import {landingCopy} from '../landing-copy.js';
import {helpArticles,searchHelp} from '../help.js';
import {captchaCopy} from '../auth-captcha-copy.js';
import {additionalCopy,localizeEnglish} from '../additional-copy.js';
const slots=s=>(s.match(/\{\d+\}/g)||[]).sort();
test('new regional preferences are detected without changing fallback order',()=>{
 assert.deepEqual(supportedLanguages,['es','en','ro','pt','fr']);
 for(const [input,result] of [[['pt-BR'],'pt'],[['pt_PT'],'pt'],[['fr-CA'],'fr'],[['de-DE','fr-FR'],'fr'],[['ja-JP'],'en']])assert.equal(detectLanguage(input),result);
});
test('both catalogs, help and landing have complete copy and intact template slots',()=>{
 for(const lang of ['pt','fr']){
  for(const [key,entry] of Object.entries(nativeCatalog)){
   assert.ok(entry[lang]?.trim(),key+' '+lang);
   assert.deepEqual(slots(entry[lang]),slots(key),key+' '+lang);
  }
  assert.deepEqual(Object.keys(landingCopy[lang]).sort(),Object.keys(landingCopy.en).sort());
  assert.equal(helpArticles(lang).length,helpArticles('en').length);
  assert.ok(searchHelp(lang==='pt'?'convite':'invitation',lang).length);
  for(const value of Object.values(captchaCopy))assert.ok(value[lang]);
  for(const entry of Object.values(translations))assert.ok(Object.hasOwn(additionalCopy[lang],entry.en),entry.en);
 }
 assert.equal(nativeText('Guardar','pt'),'Salvar');assert.equal(nativeText('Guardar','fr'),'Enregistrer');
 assert.equal(localizeEnglish('A future untranslated message','fr'),'A future untranslated message');
 const content='Guardar <script>user</script>';
 assert.ok(nativeTemplate('fr',['Únete a ',' en DivZplit para compartir los gastos: ',''],content,'https://example.test/#secret').includes(content));
});
test('translated legal pages retain English precedence and no broken relative assets',()=>{
 for(const lang of ['pt','fr'])for(const base of ['privacidad','condiciones','eliminar-cuenta']){
  const html=readFileSync(new URL(`../${base}/${lang}/index.html`,import.meta.url),'utf8');
  assert.ok(html.includes(`lang="${lang==='pt'?'pt-BR':'fr'}"`));
  assert.ok(html.includes('../../legal.css'));assert.ok(!html.includes('ZXQKEEP'));
  if(base!=='eliminar-cuenta')assert.match(html,lang==='fr'?/anglais.*pr[ée]vaut/i:/ingl[eê]s.*prevalece/i);
 }
});
