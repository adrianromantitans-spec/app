import test from 'node:test';
import assert from 'node:assert/strict';
import {detectLanguage} from '../i18n.js';
import {translations} from '../translations.js';
test('language preferences select the first supported language, with regional variants and English fallback',()=>{
 for(const [preferences,expected]of [[['es-MX'],'es'],[['ro-RO'],'ro'],[['en-US'],'en'],[['de-DE','ro-RO','es-ES'],'ro'],[['de-DE','es'],'es'],[['en-GB','es'],'en'],[['fr','ja'],'fr'],[['pt_BR'],'pt'],[['ja'],'en'],[[],'en'],[[null,42,'RO_ro'],'ro']])assert.equal(detectLanguage(preferences),expected);
});
test('every translation has English and Romanian copy with identical dynamic slots',()=>{
 const slots=s=>(s.match(/\{\d+\}/g)||[]).sort();
 for(const [source,languages]of Object.entries(translations))for(const lang of ['en','ro']){assert.ok(languages[lang]?.trim(),source+' / '+lang);assert.deepEqual(slots(languages[lang]),slots(source),source+' / '+lang);}
});

test('all descriptive input examples have English and Romanian translations',async()=>{
 const {readdir,readFile}=await import('node:fs/promises');
 for(const name of (await readdir(new URL('../',import.meta.url))).filter(name=>name.endsWith('.js')&&name!=='translations.js')){
  const source=await readFile(new URL('../'+name,import.meta.url),'utf8');
  for(const [,example]of source.matchAll(/placeholder="([^"$]+)"/g)){
   // Numbers and illustrative personal names are intentionally language-independent.
   if(!/[a-záéíóúñ]/i.test(example)||example==='Marta, Pablo, Lucía')continue;
   for(const lang of ['en','ro'])assert.ok(translations[example]?.[lang],name+': '+example+' / '+lang);
  }
 }
});
