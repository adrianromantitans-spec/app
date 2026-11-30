import {legalMetadata} from './legal.js?v=languages-pt-fr-1';
import {currencyOf} from './model.js?v=languages-pt-fr-1';
import {tr,language} from './i18n.js?v=languages-pt-fr-1';
import {receiptPath} from './extras.js?v=languages-pt-fr-1';
import {captchaText} from './auth-captcha-copy.js';
// Small Supabase REST client: no third-party scripts or privileged browser keys.
export function validateConfig(config) {
  if (!config?.url && !config?.publishableKey) return null;
  let url;
  try { url = new URL(config.url); } catch { throw new Error(tr('La configuración de cuentas no es válida.')); }
  if (url.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/.test(url.hostname) || url.port || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error(tr('La URL de cuentas no es válida.'));
  const key = config.publishableKey;
  let allowed = typeof key === 'string' && key.startsWith('sb_publishable_');
  if (typeof key === 'string' && key.startsWith('eyJ')) {
    try { allowed = JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role === 'anon'; } catch { allowed = false; }
  }
  if (!allowed) throw new Error(tr('Solo se admite una clave pública publishable o anon.'));
  return {url:url.origin, publishableKey:key};
}

export class CloudError extends Error {
  constructor(message, code='network', status=0) { super(message); this.code=code; this.status=status; }
}

// Resolve this new account error without depending on an older cached translation catalog.
const deletionPermissionMessage=()=>({
 es:'El servidor ha bloqueado el borrado de la cuenta. Escribe a support@divzplit.com para revisar los permisos.',
 en:'The server blocked account deletion. Contact support@divzplit.com to review the permissions.',
 ro:'Serverul a blocat ștergerea contului. Contactează support@divzplit.com pentru verificarea permisiunilor.'
}[language]||'The server blocked account deletion. Contact support@divzplit.com to review the permissions.');

function browserStorage(name) {try {return globalThis[name];} catch {return null;}}

function messageFor(error, status, auth=false) {
  const code = error?.error_code || error?.code;
  if(code==='captcha_failed')return captchaText('rejected',language);
  if(typeof code==='string'&&code.startsWith('broker_'))return tr('No se ha podido completar el acceso con Google o Apple. Vuelve a intentarlo.');
  if(code==='NEXO_SHOPPING_REMINDER_WAIT')return tr('Espera 15 minutos entre recordatorios de compra del grupo.');
  if(code==='NEXO_SHOPPING_EMPTY')return tr('No quedan productos pendientes por comprar.');
  if(code==='NEXO_SHOPPING_CHANGED')return tr('La compra ha cambiado. Actualiza la lista y revisa tu selección.');
  if(code==='NEXO_SHOPPING_FIELDS')return tr('Revisa el producto y su cantidad.');
  if(code==='NEXO_SHOPPING_LINKED')return tr('Este producto ya tiene un gasto registrado.');
  if(code==='NEXO_SHOPPING_LIMIT')return tr('La lista admite hasta 200 productos. Limpia los comprados para añadir más.');
  if(code==='NEXO_FX_EXPIRED')return tr('El cambio ha caducado. Actualízalo antes de continuar.');
  if(code==='NEXO_FX_AMOUNT'||code==='NEXO_FX_RATE')return tr('No se ha podido validar la conversión. Actualiza el cambio y vuelve a intentarlo.');
  if(code==='NEXO_POLL_CLOSED')return tr('Esta votación ya está cerrada.');
  if(code==='NEXO_PLAN_FIELDS')return tr('Revisa la fecha límite y el recordatorio.');
  if(code==='NEXO_PLAN_PAST')return tr('Elige una fecha y hora futuras.');
  if(code==='NEXO_PLAN_FINISHED')return tr('Esta tarea o votación ya ha terminado.');
  if(code==='NEXO_REMINDER_WAIT')return tr('Espera 15 minutos entre recordatorios de la misma entrada.');
  if(code==='NEXO_SPLIT')return tr('Revisa el reparto personalizado: los importes o porcentajes deben sumar el total.');
  if(code==='NEXO_CURRENCY_LOCKED')return tr('La moneda no se puede cambiar después de registrar gastos o pagos. Crea otro grupo para usar otra moneda.');
  if(code==='NEXO_CURRENCY')return tr('Moneda no disponible. Elige una de la lista.');
  if (code === 'NEXO_CONFLICT') return tr('Alguien ha actualizado el grupo. Hemos recargado los datos; revisa tu cambio y vuelve a guardarlo.');
  if (code === 'NEXO_INVITE') return tr('Este enlace ha caducado, se ha revocado o ya no admite más personas. Pide uno nuevo.');
  if (code === 'NEXO_PUSH_NOT_READY') return tr('El envío de avisos al móvil todavía no está activado.');
  if (code === 'NEXO_PAYMENT_CHANGED') return tr('El saldo o el pago ha cambiado. Actualiza el grupo y revisa los pagos pendientes.');
  if (code === 'NEXO_PAYMENT_FLOW') return tr('Este pago necesita la confirmación de quien recibe el dinero. Actualiza la aplicación.');
  if (code === 'NEXO_OWNER') return tr('Solo quien creó el grupo puede modificar sus detalles o gestionar invitaciones.');
  if (code === 'NEXO_DELETE_OWNER') return tr('No se ha podido pasar la administración del grupo. Escribe a soporte antes de eliminar la cuenta.');
  if (code === 'otp_expired' || code === 'otp_disabled' || code === 'invalid_otp') return tr('El código no es válido o ha caducado. Solicita uno nuevo.');
  if (code === 'NEXO_FORBIDDEN' || (status === 403 && !auth)) return tr('No tienes acceso a este grupo.');
  if (code === 'email_address_not_authorized') return tr('El servicio de correo todavía no permite enviar confirmaciones a esta dirección. Hace falta configurar el envío de correos de la aplicación.');
  if (code === 'email_address_invalid') return tr('Revisa tu dirección de correo electrónico.');
  if (code === 'weak_password') return tr('Elige una contraseña más segura, con al menos 10 caracteres, mayúsculas, minúsculas y números.');
  if (code === 'signup_disabled' || code === 'email_provider_disabled') return tr('El registro por correo no está disponible en este momento.');
  if (code === 'unexpected_failure' && /confirmation email/i.test(error?.msg || error?.message || '')) return tr('El servicio no ha podido enviar el correo de confirmación. Hay que revisar la configuración de envío de la aplicación.');
  if (code === 'email_not_confirmed') return tr('Confirma tu correo antes de entrar. Revisa también la carpeta de spam.');
  if (code === 'invalid_credentials') return tr('El correo o la contraseña no son correctos.');
  if (status === 429 || code === 'over_email_send_rate_limit') return tr('Demasiados intentos. Espera un poco antes de volver a intentarlo.');
  if (status === 401 || (status === 403 && auth)) return tr('Tu sesión ha caducado. Vuelve a entrar en tu cuenta.');
  if (code === '23514' || code === '22023') return tr('Revisa los datos. El servidor no ha podido aceptar el cambio.');
  return tr('No se ha podido completar la operación. Comprueba la conexión e inténtalo de nuevo.');
}

export function mapGroup(document, viewerId, toRemote=false) {
  const g = structuredClone(document);
  const remap = id => toRemote ? (id === 'you' ? viewerId : id) : (id === viewerId ? 'you' : id);
  g.members = g.members.map(m => ({...m, id:remap(m.id)}));
  if (!toRemote) g.members = g.members.map(m => m.id === 'you' ? {...m,name:'Tú'} : m);
  g.expenses = g.expenses.map(e => ({...e,payer:remap(e.payer),participants:e.participants.map(remap),...(e.split?.values?{split:{...e.split,values:Object.fromEntries(Object.entries(e.split.values).map(([id,value])=>[remap(id),value]))}}:{})}));
  g.tasks = g.tasks.map(t => ({...t,assignee:remap(t.assignee)}));
  g.payments = g.payments.map(p => ({...p,from:remap(p.from),to:remap(p.to)}));
  g.polls = g.polls.map(p => ({...p,votes:Object.fromEntries(Object.entries(p.votes).map(([id,v])=>[remap(id),v]))}));
  delete g.remote;
  return g;
}

export class Cloud {
  constructor(config, {fetcher=globalThis.fetch, storage=browserStorage('localStorage'), temporaryStorage=browserStorage('sessionStorage'),captcha=null}={}) {
    this.config=validateConfig(config); this.fetcher=fetcher.bind(globalThis); this.storage=storage;
    this.temporaryStorage=temporaryStorage;
    this.session=null; this.user=null; this.refreshing=null;
    this.googleBrokerEnabled=config?.googleBroker?.enabled===true;
    this.captcha=captcha;
    this.storageKey=this.config ? `nexo-session-v1:${new URL(this.config.url).host}` : '';
  }
  get enabled() { return !!this.config; }
  persistSession(session) {
    this.session=session;
    try { if (session) this.storage.setItem(this.storageKey,JSON.stringify(session)); else this.storage.removeItem(this.storageKey); }
    catch { /* A memory-only session is still usable; the UI explains it. */ }
  }
  async request(path, {method='GET', body, authenticated=true, retry=true, timeoutMs=15000}={}) {
    if (!this.enabled) throw new CloudError(tr('Las cuentas compartidas todavía no están disponibles.'));
    if (authenticated) await this.ensureSession();
    const headers={'apikey':this.config.publishableKey,'Content-Type':'application/json'};
    if (authenticated && this.session?.access_token) headers.Authorization=`Bearer ${this.session.access_token}`;
    let response;
    const controller=new AbortController();
    let timedOut=false;
    const timer=setTimeout(()=>{timedOut=true;controller.abort();},timeoutMs);
    try { response=await this.fetcher(this.config.url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal,referrerPolicy:'no-referrer',cache:'no-store'}); }
    catch (error) {
      if(path.startsWith('/auth/v1/signup')) throw new CloudError((timedOut || error?.name==='TimeoutError')?tr('El registro está tardando demasiado. No podemos confirmar si se ha creado la cuenta. Revisa tu correo antes de volver a intentarlo.'):tr('No se ha podido conectar con el servicio de registro. Comprueba tu conexión o prueba con otra red. Si ya recibiste el correo de confirmación, úsalo antes de repetir el registro.'),(timedOut || error?.name==='TimeoutError')?'signup_timeout':'signup_network');
      throw new CloudError(tr(path.startsWith('/auth/v1/')?'No se ha podido completar la operación. Comprueba la conexión e inténtalo de nuevo.':'No hay conexión con tus grupos. No se ha confirmado ningún cambio.'));
    }
    finally {clearTimeout(timer);}
    let result; try {result=await response.json();} catch {result=null;}
    if (!response.ok) {
      if (response.status===401 && authenticated && retry && this.session?.refresh_token) {
        await this.refresh(); return this.request(path,{method,body,authenticated,retry:false});
      }
      let code=result?.error_code || result?.code;
      // A missing CAPTCHA is a rejected request, not a lost/ambiguous signup.
      // Retry only this explicit Auth rejection, once, with a fresh proof. Never
      // retry timeouts/network failures or loop on an invalid/consumed token.
      const endpoint=path.split('?')[0];
      const captchaEndpoint=['/auth/v1/signup','/auth/v1/recover','/auth/v1/resend'].includes(endpoint)||(endpoint==='/auth/v1/token'&&new URLSearchParams(path.split('?')[1]).get('grant_type')==='password');
      if(code==='captcha_failed'&&method==='POST'&&!authenticated&&captchaEndpoint&&!body?.gotrue_meta_security?.captcha_token&&typeof this.captcha==='function'){
        let token;try{token=await this.captcha();}catch(error){const cancelled=error?.code==='CAPTCHA_CANCELLED',failed=error?.code==='CAPTCHA_FAILED';throw new CloudError(captchaText(cancelled?'cancelled':failed?'rejected':'unavailable',language),cancelled?'captcha_cancelled':failed?'captcha_failed':'captcha_unavailable',response.status);}
        if(typeof token!=='string'||!token||token.length>2048)throw new CloudError(captchaText('unavailable',language),'captcha_unavailable',response.status);
        return this.request(path,{method,body:{...body,gotrue_meta_security:{captcha_token:token}},authenticated,retry,timeoutMs});
      }
      // PostgreSQL custom errors use P0001; the stable message contains our code.
      if (result?.message?.startsWith('NEXO_')) code=result.message;
      if (authenticated && (response.status===401 || (response.status===403 && path==='/auth/v1/user'))) {this.persistSession(null);this.user=null;}
      if(path==='/rest/v1/rpc/divzplit_delete_account'&&response.status===403)throw new CloudError(deletionPermissionMessage()+(/^[A-Za-z0-9_]{1,64}$/.test(code||'')?' ('+code+')':''),code,response.status);
      throw new CloudError(messageFor({...result,code},response.status,path.startsWith('/auth/v1/')),code,response.status);
    }
    return result;
  }
  sessionFrom(result) {
    if (!result?.access_token || !result?.refresh_token) return null;
    return {access_token:result.access_token, refresh_token:result.refresh_token, expires_at:result.expires_at || Math.floor(Date.now()/1000)+(result.expires_in || 3600)};
  }
  async restore() {
    if (!this.enabled) return null;
    this.user=null;
    try {this.session=JSON.parse(this.storage.getItem(this.storageKey) || 'null');} catch {this.session=null;}
    if (!this.session?.refresh_token || !this.session?.access_token) {this.persistSession(null);return null;}
    try {return await this.loadUser();}
    catch(error) {
      // A rejected saved session is an expected signed-out launch, not a group
      // permission failure. Keep credentials on transient/network errors so a
      // later retry can restore the account rather than losing its session.
      const rejected=error.status===401||error.status===403||(error.status===400&&(!this.session||['bad_jwt','session_not_found','user_not_found'].includes(error.code)));
      if(rejected&&!this.user){this.persistSession(null);return null;}
      throw error;
    }
  }
  async acceptCallback(hash) {
    const params=new URLSearchParams(hash.replace(/^#/,''));
    if (params.get('error')) throw new CloudError(tr('No se pudo confirmar el correo. Solicita un nuevo enlace o vuelve a entrar.'));
    // A confirmation link confirms the email at Auth. Do not adopt a session
    // supplied in a URL: an unsolicited link must not switch somebody's account.
    // Ask for an explicit password sign-in after returning from confirmation.
    return params.has('access_token');
  }
  async providers() {
    const settings=await this.request('/auth/v1/settings',{authenticated:false});
    return {google:settings.external?.google===true,apple:settings.external?.apple===true};
  }
  async oauthURL(provider,redirect,acknowledgement=null) {
    if (!['google','apple','recovery'].includes(provider)) throw new CloudError(tr('Esta forma de acceso no está disponible.'));
    if (!this.enabled) throw new CloudError(tr('El acceso con cuenta todavía no está disponible.'));
    if (!globalThis.crypto?.subtle) throw new CloudError(tr('Abre DivZplit en un navegador con conexión segura para continuar.'));
    if (!this.temporaryStorage) throw new CloudError(tr('Permite el almacenamiento de este sitio para continuar con Google o Apple.'));
    const redirectURL=new URL(redirect);
    if (redirectURL.protocol!=='https:' && !(redirectURL.protocol==='http:'&&['localhost','127.0.0.1'].includes(redirectURL.hostname))) throw new CloudError(tr('El enlace de vuelta a DivZplit debe ser seguro.'));
    redirectURL.search='';redirectURL.hash='';
    const base64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const verifier=base64url(crypto.getRandomValues(new Uint8Array(64)));
    const challenge=base64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
    const legal=acknowledgement?legalMetadata(acknowledgement.accepted,acknowledgement.ageBand,provider):null;
    try {
      const record=JSON.stringify({verifier,provider,redirect:redirectURL.href,createdAt:Date.now(),...(legal?{legal}: {})});
      this.temporaryStorage.setItem(this.storageKey+':oauth',record);
      if (this.temporaryStorage.getItem(this.storageKey+':oauth')!==record) throw new Error();
    } catch {throw new CloudError(tr('Permite el almacenamiento de este sitio para continuar con Google o Apple.'));}
    const url=new URL(this.config.url+'/auth/v1/authorize');
    url.search=new URLSearchParams({provider,redirect_to:redirectURL.href,code_challenge:challenge,code_challenge_method:'s256'}).toString();
    return url.href;
  }
  async finishOAuth(search,redirect,{allowLegacyRoot=false}={}) {
    const params=new URLSearchParams(search);
    if (params.has('error')) throw new CloudError(params.get('error')==='access_denied'?tr('Has cancelado el acceso. Puedes volver a intentarlo o entrar con tu correo.'):tr('No se ha podido completar el acceso con Google o Apple. Vuelve a intentarlo.'));
    const code=params.get('code');if (!code) return false;
    let record;
    try {
      const oauthRecord=this.temporaryStorage?.getItem(this.storageKey+':oauth');
      if(oauthRecord){record=JSON.parse(oauthRecord);this.temporaryStorage.removeItem(this.storageKey+':oauth');}
      else{record=JSON.parse(this.storage?.getItem(this.storageKey+':recovery-pkce')||'null');this.storage?.removeItem(this.storageKey+':recovery-pkce');if(record?.provider!=='recovery')record=null;}
    } catch {record=null;}
    let legacyReturn=false;
    if(allowLegacyRoot&&record?.redirect){try{const old=new URL(record.redirect),current=new URL(redirect);legacyReturn=old.origin===current.origin&&!old.search&&!old.hash&&new URL('app/',old).href===current.href;}catch{/* preserve strict callback checks */}}
    if (!record || !/^[A-Za-z0-9_-]{43,128}$/.test(record.verifier) || !['google','apple','recovery'].includes(record.provider) || (record.redirect!==redirect&&!legacyReturn) || !Number.isFinite(record.createdAt) || Date.now()-record.createdAt>15*60*1000 || record.createdAt>Date.now()+60000) throw new CloudError(tr('Este enlace de acceso ha caducado o se abrió en otro navegador. Solicita un nuevo enlace o vuelve a continuar con Google o Apple.'));
    const result=await this.request('/auth/v1/token?grant_type=pkce',{method:'POST',body:{auth_code:code,code_verifier:record.verifier},authenticated:false});
    const session=this.sessionFrom(result);
    if (!session) throw new CloudError(tr('No se ha podido abrir la sesión. Vuelve a intentarlo.'));
    this.persistSession(session);await this.loadUser();
    if(record.provider==='recovery'){this.temporaryStorage.setItem(this.storageKey+':recovery',this.user.id);return true;}
    if(record.legal){
      const accepted=legalMetadata(true,record.legal.declared_age_band,record.provider);
      accepted.terms_accepted_at=record.legal.terms_accepted_at;
      this.user=await this.request('/auth/v1/user',{method:'PUT',body:{data:accepted}});
    }
    const metadata=this.user.user_metadata || {};
    const name=metadata.full_name || metadata.name;
    if (!metadata.display_name && typeof name==='string' && name.trim()) {
      try {this.user=await this.request('/auth/v1/user',{method:'PUT',body:{data:{display_name:name.trim().slice(0,40)}}});}
      catch(error) {if(!this.session)throw error; /* The optional name must not block a valid sign-in. */}
    }
    return true;
  }
  markGoogleBroker() {
    let record;try{record=JSON.parse(this.temporaryStorage?.getItem(this.storageKey+':oauth')||'null');}catch{}
    if(record?.provider!=='google')throw new CloudError(tr('Esta forma de acceso no está disponible.'));
    record.broker=true;this.temporaryStorage.setItem(this.storageKey+':oauth',JSON.stringify(record));
  }
  bindGoogleBrokerFlow(flowId){
    const key=this.storageKey+':oauth';let record;try{record=JSON.parse(this.temporaryStorage.getItem(key)||'null');}catch{}
    if(!record?.broker||record.provider!=='google'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(flowId||''))throw new CloudError(tr('Esta forma de acceso no está disponible.'));
    record.brokerFlow=flowId;this.temporaryStorage.setItem(key,JSON.stringify(record));
  }
  async prepareGoogleBroker(language='en'){
    const record=JSON.parse(this.temporaryStorage.getItem(this.storageKey+':oauth')||'null');
    if(!record?.broker||record.provider!=='google')throw new CloudError(tr('Esta forma de acceso no está disponible.'));
    const result=await this.request('/functions/v1/google-broker/prepare',{method:'POST',authenticated:false,body:{verifier:record.verifier,redirectTo:record.redirect}});
    if(!/^[A-Za-z0-9_-]{43}$/.test(result?.launchTicket||''))throw new CloudError(tr('No se ha podido abrir la sesión. Vuelve a intentarlo.'));
    this.bindGoogleBrokerFlow(result.flowId);
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(record.verifier)));
    const challenge=btoa(String.fromCharCode(...hash)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const url=new URL('google-login/',record.redirect);url.hash=new URLSearchParams({ticket:result.launchTicket,challenge,flow:result.flowId,lang:['es','en','ro','pt','fr'].includes(language)?language:'en'}).toString();return url.href;
  }
  async finishGoogleBroker(search,redirect,{allowLegacyRoot=false}={}) {
    const params=new URLSearchParams(search);if(!params.has('broker_code')&&!params.has('broker_error'))return false;
    let record;try{record=JSON.parse(this.temporaryStorage?.getItem(this.storageKey+':oauth')||'null');}catch{}
    if(!record?.broker||record.provider!=='google'||!record.verifier||!Number.isFinite(record.createdAt)||Date.now()-record.createdAt>15*60*1000||record.createdAt>Date.now()+60000)throw new CloudError(tr('Este enlace de acceso ha caducado o se abrió en otro navegador. Solicita un nuevo enlace o vuelve a continuar con Google o Apple.'));
    let compatible=record.redirect===redirect;
    if(!compatible&&allowLegacyRoot){try{const old=new URL(record.redirect),current=new URL(redirect);compatible=old.origin===current.origin&&!old.search&&!old.hash&&new URL('app/',old).href===current.href;}catch{}}
    if(!compatible||!/^[A-Za-z0-9_-]{43,128}$/.test(record.verifier))throw new CloudError(tr('El enlace de vuelta a DivZplit debe ser seguro.'));
    if(!record.brokerFlow||params.get('broker_flow')!==record.brokerFlow)throw new CloudError(tr('Este enlace de acceso ha caducado o se abrió en otro navegador. Solicita un nuevo enlace o vuelve a continuar con Google o Apple.'));
    this.temporaryStorage.removeItem(this.storageKey+':oauth');
    if(params.get('broker_error')==='cancelled')throw new CloudError(tr('Has cancelado el acceso. Puedes volver a intentarlo o entrar con tu correo.'));
    if(params.has('broker_error')||!/^[A-Za-z0-9_-]{43}$/.test(params.get('broker_code')||''))throw new CloudError(tr('No se ha podido completar el acceso con Google o Apple. Vuelve a intentarlo.'));
    const result=await this.request('/functions/v1/google-broker/complete',{method:'POST',authenticated:false,timeoutMs:45000,body:{code:params.get('broker_code'),verifier:record.verifier,redirectTo:record.redirect,flowId:record.brokerFlow}});
    const session=this.sessionFrom(result);if(!session||!result.user?.id)throw new CloudError(tr('No se ha podido abrir la sesión. Vuelve a intentarlo.'));
    this.persistSession(session);await this.loadUser();
    if(this.user.id!==result.user.id){this.persistSession(null);this.user=null;throw new CloudError(tr('No se ha podido abrir la sesión. Vuelve a intentarlo.'));}
    if(record.legal){const accepted=legalMetadata(true,record.legal.declared_age_band,'google');accepted.terms_accepted_at=record.legal.terms_accepted_at;this.user=await this.request('/auth/v1/user',{method:'PUT',body:{data:{...accepted,language}}});}
    const metadata=this.user.user_metadata||{},name=metadata.full_name||metadata.name;
    if(!metadata.display_name&&typeof name==='string'&&name.trim()){try{this.user=await this.request('/auth/v1/user',{method:'PUT',body:{data:{display_name:name.trim().slice(0,40)}}});}catch(error){if(!this.session)throw error;}}
    return true;
  }
  get recovering() {try{return !!this.user&&this.temporaryStorage?.getItem(this.storageKey+':recovery')===this.user.id;}catch{return false;}}
  async recoverPassword(email,redirect) {
    const url=new URL(await this.oauthURL('recovery',redirect));
    const record=this.temporaryStorage.getItem(this.storageKey+':oauth');
    this.temporaryStorage.removeItem(this.storageKey+':oauth');
    try{this.storage.setItem(this.storageKey+':recovery-pkce',record);if(this.storage.getItem(this.storageKey+':recovery-pkce')!==record)throw new Error();}catch{throw new CloudError(tr('Permite guardar datos en este navegador para recuperar tu contraseña.'));}
    return this.request('/auth/v1/recover?redirect_to='+encodeURIComponent(redirect),{method:'POST',body:{email,code_challenge:url.searchParams.get('code_challenge'),code_challenge_method:'s256'},authenticated:false,timeoutMs:45000});
  }
  async verifyRecoveryCode(email,token) {
    if(typeof email!=='string'||!email.trim()||!/^\d{6,10}$/.test(token))throw new CloudError(tr('Introduce el código numérico del correo.'));
    const result=await this.request('/auth/v1/verify',{method:'POST',body:{email:email.trim(),token,type:'recovery'},authenticated:false});
    const session=this.sessionFrom(result);
    if(!session||!result?.user?.id)throw new CloudError(tr('No se ha podido verificar el código. Solicita uno nuevo.'));
    this.persistSession(session);this.user=result.user;
    try{this.temporaryStorage.setItem(this.storageKey+':recovery',this.user.id);}
    catch{this.persistSession(null);this.user=null;throw new CloudError(tr('Permite guardar datos en este navegador para recuperar tu contraseña.'));}
    try{this.storage?.removeItem(this.storageKey+':recovery-pkce');}catch{/* old links are no longer needed */}
    return this.user;
  }
  async verifySignupCode(email,token) {
    const pending=this.pendingSignup;
    if(this.session||this.user||!pending||typeof email!=='string'||email.trim().toLowerCase()!==pending.email.toLowerCase())throw new CloudError(tr('Vuelve a crear tu cuenta para solicitar un código.'));
    if(!/^\d{6,10}$/.test(token))throw new CloudError(tr('Introduce el código numérico del correo.'));
    const result=await this.request('/auth/v1/verify',{method:'POST',body:{email:pending.email,token,type:'signup'},authenticated:false});
    const session=this.sessionFrom(result),user=result?.user;
    if(this.pendingSignup!==pending||this.session||this.user||!session||!user?.id||typeof user.email!=='string'||user.email.toLowerCase()!==pending.email.toLowerCase()||!user.email_confirmed_at)throw new CloudError(tr('No se ha podido verificar el código. Solicita uno nuevo.'));
    this.persistSession(session);this.user=user;this.pendingSignup=null;
    return user;
  }
  async resendSignupCode() {
    const pending=this.pendingSignup;
    if(this.session||this.user||!pending)throw new CloudError(tr('Vuelve a crear tu cuenta para solicitar un código.'));
    if(Date.now()-pending.sentAt<60000)throw new CloudError(tr('Espera un minuto antes de reenviar el código.'),'email_cooldown',429);
    await this.request('/auth/v1/resend',{method:'POST',body:{type:'signup',email:pending.email},authenticated:false,timeoutMs:45000});
    if(this.pendingSignup===pending)pending.sentAt=Date.now();
  }
  async updatePassword(password) {
    if(!this.recovering)throw new CloudError(tr('Verifica primero el código de recuperación.'));
    await this.request('/auth/v1/user',{method:'PUT',body:{password}});
    this.temporaryStorage.removeItem(this.storageKey+':recovery');
  }
  async uploadReceipt(groupId,expenseId,blob) {
    await this.ensureSession();
    const path=groupId+'/'+this.user.id+'/'+expenseId+'.jpg';
    if(!receiptPath(path,groupId)||blob.type!=='image/jpeg'||blob.size>1048576)throw new CloudError(tr('El ticket no es válido.'));
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),45000);
    try {
      const r=await this.fetcher(this.config.url+'/storage/v1/object/divzplit-receipts/'+path,{method:'POST',headers:{apikey:this.config.publishableKey,Authorization:'Bearer '+this.session.access_token,'Content-Type':'image/jpeg','x-upsert':'false'},body:blob,signal:controller.signal});
      if(!r.ok){let result;try{result=await r.json();}catch{};if(r.status===404||/bucket.*not found/i.test(result?.message||''))throw new CloudError(tr('Las fotos de tickets todavía no están activadas. El administrador debe configurar su almacenamiento privado. Puedes guardar el gasto sin foto mientras tanto.'));throw new CloudError(tr('No se ha podido subir el ticket. El gasto todavía no se ha guardado.'));}
      return {path};
    }catch(e){if(e instanceof CloudError)throw e;throw new CloudError(tr('No se ha podido conectar para subir la foto. Vuelve a intentarlo.'));}finally{clearTimeout(timer);}
  }
  async deleteReceipt(groupId,path) {
    if(!receiptPath(path,groupId))throw new CloudError(tr('El ticket no pertenece a este grupo.'));
    return this.request('/storage/v1/object/divzplit-receipts',{method:'DELETE',body:{prefixes:[path]}});
  }
  async receiptURL(groupId,path) {
    if(!receiptPath(path,groupId))throw new CloudError(tr('El ticket no pertenece a este grupo.'));
    const result=await this.request('/storage/v1/object/sign/divzplit-receipts/'+path,{method:'POST',body:{expiresIn:60}});
    if(typeof result?.signedURL!=='string')throw new CloudError(tr('No se ha podido abrir el ticket.'));
    const url=new URL(result.signedURL.startsWith('/object/')?this.config.url+'/storage/v1'+result.signedURL:result.signedURL,this.config.url);
    if(url.origin!==this.config.url||url.pathname!=='/storage/v1/object/sign/divzplit-receipts/'+path)throw new CloudError(tr('El enlace del ticket no es válido.'));
    return url.href;
  }
  async ensureSession() {
    if (!this.session?.access_token) throw new CloudError(tr('Entra en tu cuenta para continuar.'),'session',401);
    if (this.session.expires_at < Date.now()/1000+60) await this.refresh();
  }
  async refresh() {
    if (this.refreshing) return this.refreshing;
    const token=this.session?.refresh_token;
    if (!token) throw new CloudError(tr('Vuelve a entrar en tu cuenta.'),'session',401);
    this.refreshing=(async()=>{
      try {
        const result=await this.request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:token},authenticated:false});
        const session=this.sessionFrom(result);
        if (!session) throw new CloudError(tr('Vuelve a entrar en tu cuenta.'),'session',401);
        this.persistSession(session);
      } catch (error) {if (error.status===400 || error.status===401 || error.status===403) {this.persistSession(null);this.user=null;}throw error;}
      finally {this.refreshing=null;}
    })();
    return this.refreshing;
  }
  async loadUser() {this.user=await this.request('/auth/v1/user');return this.user;}
  async signIn(email,password) {
    const result=await this.request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password},authenticated:false});
    const session=this.sessionFrom(result);if (!session) throw new CloudError(tr('No se ha podido abrir la sesión.'));
    this.persistSession(session);await this.loadUser();return this.user;
  }
  async signUp(email,password,name,redirect,acknowledgement=null) {
    const legal=acknowledgement?legalMetadata(acknowledgement.accepted,acknowledgement.ageBand,'email'):{};
    const result=await this.request('/auth/v1/signup?redirect_to='+encodeURIComponent(redirect),{method:'POST',body:{email,password,data:{display_name:name,notification_intro_pending:true,language,...legal}},authenticated:false,timeoutMs:45000});
    const session=this.sessionFrom(result);
    this.pendingSignup=session?null:{email:email.trim(),sentAt:Date.now()};
    if (session) {this.persistSession(session);await this.loadUser();}
    return !!session;
  }
  async signOut() {
    this.pendingSignup=null;
    try{this.temporaryStorage?.removeItem(this.storageKey+':recovery');}catch{/* session cleanup below must still run */}
    try {if (this.session) await this.request('/auth/v1/logout',{method:'POST'});}
    finally {this.persistSession(null);this.user=null;}
  }
  async rpc(name,args) {return this.request('/rest/v1/rpc/'+name,{method:'POST',body:args});}
  async groupRpc(name,args) {
    const viewerId=this.user?.id;
    const row=await this.rpc(name,args);
    if (this.user?.id!==viewerId) throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    return this.rowToGroup(row,viewerId);
  }
  rowToGroup(row,viewerId=this.user?.id) {
    if (!viewerId) throw new CloudError(tr('Vuelve a entrar en tu cuenta.'),'session',401);
    return {...mapGroup(row.document,viewerId),remote:{ownerId:row.owner_id,version:row.version,memberName:row.document.members.find(m=>m.id===viewerId)?.name}};
  }
  async listGroups() {
    const viewerId=this.user?.id;
    const rows=await this.request('/rest/v1/nexo_groups?select=id,owner_id,document,version&order=created_at.asc');
    if (this.user?.id!==viewerId) throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    return rows.map(row=>this.rowToGroup(row,viewerId));
  }
  async shoppingList(groupId) {
    const viewer=this.user?.id;
    try {
      const items=await this.rpc('divzplit_shopping_list',{p_id:groupId});
      if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
      return items;
    }catch(error){if(error.status===404||error.code==='PGRST202')throw new CloudError(tr('La lista compartida todavía no está activada.'),'shopping_setup');throw error;}
  }
  async shoppingAction(groupId,action,item={}) {
    const viewer=this.user?.id;
    const items=await this.rpc('divzplit_shopping_action',{p_id:groupId,p_action:action,p_item:item});
    if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    return items;
  }
  async requireCurrencies() {
    if(this.currenciesReady)return;
    let enabled=false;
    try{enabled=await this.rpc('divzplit_currency_support',{});}catch(e){if(e.status!==404&&e.code!=='PGRST202')throw e;}
    if(enabled!==true)throw new CloudError(tr('Para usar RON en grupos compartidos, el administrador debe activar las monedas en Supabase. Puedes continuar con EUR mientras tanto.'));
    this.currenciesReady=true;
  }
  async createGroup(group) {
    if(!['EUR','RON'].includes(currencyOf(group)))await this.requireFx();else if(currencyOf(group)==='RON')await this.requireCurrencies();
    const fields=Object.fromEntries(['name','emoji','type','place','date','endDate','budget','currency'].map(key=>[key,group[key]]));
    fields.requestId=group.id;
    return this.groupRpc('nexo_create_group',{p_fields:fields});
  }
  async saveGroup(group,checkout=null) {
    if(group.expenses.some(e=>e.split&&e.split.mode!=='equal'))await this.requireExpenseTools();
    if(!['EUR','RON'].includes(currencyOf(group)))await this.requireFx();else if(currencyOf(group)==='RON')await this.requireCurrencies();
    const document=mapGroup(group,this.user.id,true);
    // The server owns names, membership and identity. Restore the canonical name.
    const me=document.members.find(m=>m.id===this.user.id);
    if (me) {me.name=group.remote.memberName;}
    if(checkout)return this.groupRpc('divzplit_shopping_checkout',{p_id:group.id,p_version:group.remote.version,p_document:document,p_expense_id:checkout.expenseId,p_items:checkout.items});
    return this.groupRpc('nexo_save_group',{p_id:group.id,p_version:group.remote.version,p_document:document});
  }
  async finishNotificationOnboarding() {
    const viewer=this.user?.id;
    const updated=await this.request('/auth/v1/user',{method:'PUT',body:{data:{notification_intro_pending:false}}});
    if(this.user?.id===viewer)this.user=updated;
  }
  async personalExport() {
    const viewer=this.user?.id;
    if(!viewer)throw new CloudError(tr('Vuelve a entrar en tu cuenta.'),'session',401);
    let result;
    try{result=await this.rpc('divzplit_privacy_export',{});}
    catch(error){if(error.status===404||error.code==='PGRST202')throw new CloudError(tr('La descarga ampliada no está disponible todavía. Puedes solicitar una copia a soporte.'));throw error;}
    if(this.user?.id!==viewer||result?.account?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    return result;
  }
  async deleteAccount() {
    const viewer=this.user?.id;
    if(!viewer)throw new CloudError(tr('Vuelve a entrar en tu cuenta.'),'session',401);
    let result;
    try{result=await this.rpc('divzplit_delete_account',{});}
    catch(error){if(error.status===404||error.code==='PGRST202')throw new CloudError(tr('El borrado desde la cuenta no está disponible. Escribe a support@divzplit.com para solicitar ayuda.'));throw error;}
    if(this.user?.id!==viewer||result?.deleted!==true)throw new CloudError(tr('No se ha podido confirmar el borrado. Vuelve a intentarlo.'),'session',401);
    this.persistSession(null);this.user=null;
    return result;
  }
  async notificationSettings() {
    try{return await this.rpc('divzplit_get_notification_settings',{});}
    catch(error){if(error.status===404||error.code==='PGRST202')return null;throw error;}
  }
  async notificationInbox(cursor=null) {
    const viewer=this.user?.id;
    const result=await this.rpc('divzplit_notification_inbox',{p_before:cursor?.created_at||null,p_before_id:cursor?.id||null});
    if(viewer!==this.user?.id)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    return result;
  }
  async saveNotificationSettings(settings,muted) {
    const args={p_expenses:settings.expenses,p_polls:settings.polls,p_tasks:settings.tasks,p_payments:settings.payments,p_muted:muted};
    return this.rpc(Object.hasOwn(settings,'shopping')?'divzplit_set_notification_settings_v2':'divzplit_set_notification_settings',Object.hasOwn(settings,'shopping')?{...args,p_shopping:settings.shopping}:args);
  }
  async remindShopping(groupId,requestId) {
    const viewer=this.user?.id;
    try{
      const result=await this.rpc('divzplit_remind_shopping',{p_id:groupId,p_request_id:requestId});
      if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
      return result;
    }catch(error){if(error.status===404||error.code==='PGRST202')throw new CloudError(tr('Los recordatorios de compras todavía no están activados.'));throw error;}
  }
  async markNotificationsRead(ids=null) {return this.rpc('divzplit_read_notifications',{p_ids:ids});}
  async openNotification(id) {return this.rpc('divzplit_open_notification',{p_id:id});}
  async registerPush(subscription,language) {
    const data=subscription.toJSON();
    return this.rpc('divzplit_register_push',{p_endpoint:data.endpoint,p_p256dh:data.keys.p256dh,p_auth:data.keys.auth,p_language:language});
  }
  async removePush(endpoint) {return this.rpc('divzplit_remove_push',{p_endpoint:endpoint});}
  async collaborationAvailable() {
    if(this.collaborationReady)return true;
    try{this.collaborationReady=await this.rpc('divzplit_collaboration_support',{})===true;}
    catch(error){if(error.status!==404&&error.code!=='PGRST202')throw error;return false;}
    return this.collaborationReady;
  }
  async requireCollaboration() {
    if(!await this.collaborationAvailable())throw new CloudError(tr('Los pagos con confirmación y el historial todavía no están activados.'));
  }
  async readActivity(groupId,cursor=null) {
    await this.requireCollaboration();
    const viewer=this.user?.id;
    const filter=cursor?'&or='+encodeURIComponent(`(created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id}))`):'';
    const [events,requests]=await Promise.all([
      this.request('/rest/v1/divzplit_history?group_id=eq.'+encodeURIComponent(groupId)+'&select=*&order=created_at.desc,id.desc&limit=51'+filter),
      this.request('/rest/v1/divzplit_payment_requests?group_id=eq.'+encodeURIComponent(groupId)+'&status=eq.pending&select=*&order=created_at.asc&limit=100')
    ]);
    if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    const page=events.slice(0,50),last=page.at(-1);
    return {events:page,requests,next:events.length>50?{created_at:last.created_at,id:last.id}:null};
  }
  async requestPayment(group,payment,requestId) {
    const viewer=this.user?.id;await this.requireCollaboration();
    if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'));
    if(payment.fxQuoteId||payment.fxCurrency){const viewer=this.user?.id;await this.requireFx();if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'));}
    if(payment.from!=='you')throw new CloudError(tr('Solo puedes marcar tus propios pagos.'));
    const args={p_id:group.id,p_version:group.remote.version,p_request_id:requestId,p_to:payment.to,p_amount:payment.amount,p_currency:currencyOf(group)};
    if(payment.fxCurrency&&payment.fxCurrency!=='EUR'){
      try{return await this.rpc('divzplit_request_payment_fx',{...args,p_quote:payment.fxQuoteId||null,p_target_currency:payment.fxCurrency,p_target_quote:payment.targetQuoteId,p_target_amount:payment.targetAmount});}
      catch(error){if(error.status===404||error.code==='PGRST202')throw new CloudError(tr('Para registrar pagos en otras monedas, activa la actualización de cambios en Supabase.'));throw error;}
    }
    return this.rpc(payment.fxQuoteId?'divzplit_request_payment_eur':'divzplit_request_payment',payment.fxQuoteId?{...args,p_quote:payment.fxQuoteId,p_eur_amount:payment.eurAmount}:args);
  }
  async respondPayment(group,requestId,action) {
    await this.requireCollaboration();
    return this.groupRpc('divzplit_respond_payment',{p_id:group.id,p_request_id:requestId,p_action:action});
  }
  async clearList(name,args) {
    const viewer=this.user?.id;
    try{
      const removed=await this.rpc(name,args);
      if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
      return removed;
    }catch(error){if(error.status===404||error.code==='PGRST202')throw new CloudError(tr('El borrado de listas todavía no está activado en el servidor.'));throw error;}
  }
  async requireFx() {
    if(this.fxReady)return;
    let enabled=false;try{enabled=await this.rpc('divzplit_fx_support',{});}catch(error){if(error.status!==404&&error.code!=='PGRST202')throw error;}
    if(enabled!==true)throw new CloudError(tr('Las nuevas monedas y la conversión a euros todavía no están activadas en el servidor.'));
    this.fxReady=true;
  }
  async exchangeQuote(currency) {
    const viewer=this.user?.id;await this.requireFx();
    if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    let quote;try{quote=await this.request('/functions/v1/exchange-rates',{method:'POST',body:{currency},timeoutMs:40000});}
    catch(error){if(error.status===404)throw new CloudError(tr('El servicio de cambio todavía no está activado.'));if(error.status===503)throw new CloudError(tr('No se ha podido consultar el cambio. Puedes reintentar o usar la moneda original.'));throw error;}
    if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    return quote;
  }
  async requirePlanning(scheduled=false) {
    if(!this.planningReady){
      const viewer=this.user?.id;let support;
      try{support=await this.rpc('divzplit_planning_support',{});}catch(error){if(error.status!==404&&error.code!=='PGRST202')throw error;}
      if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
      if(support?.enabled!==true)throw new CloudError(tr('El presupuesto opcional, las fechas y los recordatorios todavía no están activados en el servidor.'));
      this.planningReady=support;
    }
    if(scheduled&&this.planningReady.scheduling!==true)throw new CloudError(tr('Los recordatorios programados todavía no están activados.'));
  }
  async planningAction(group,kind,action,item={}) {
    if(!['tasks','polls'].includes(kind)||!['save','delete','clear'].includes(action))throw new CloudError(tr('Revisa la operación.'));
    if(action==='clear'&&group.remote?.ownerId!==this.user?.id)throw new CloudError(tr('Solo el administrador puede limpiar estas listas.'));
    const viewer=this.user?.id;await this.requirePlanning(action==='save'&&!!item.remindAt);
    if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    const payload=structuredClone(item);delete payload.votes;delete payload.done;delete payload.createdBy;
    if(payload.assignee==='you')payload.assignee=this.user.id;
    return this.groupRpc('divzplit_plan_action',{p_id:group.id,p_version:group.remote.version,p_kind:kind,p_action:action,p_item:payload});
  }
  async remindPlan(group,kind,itemId) {
    if(!['tasks','polls'].includes(kind))throw new CloudError(tr('Revisa la operación.'));
    const viewer=this.user?.id;await this.requirePlanning();
    if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
    return this.clearList('divzplit_remind_plan',{p_id:group.id,p_kind:kind,p_item_id:itemId});
  }
  async paymentArchives(groupId) {
    const viewer=this.user?.id;
    try{
      const ids=await this.rpc('divzplit_get_payment_archives',{p_id:groupId});
      if(this.user?.id!==viewer)throw new CloudError(tr('La cuenta ha cambiado. Vuelve a cargar tus grupos.'),'session',401);
      return ids;
    }catch(error){if(error.status===404||error.code==='PGRST202')return null;throw error;}
  }
  async clearPaymentList(group,kind) {
    if(group.remote?.ownerId!==this.user?.id)throw new CloudError(tr('Solo el administrador puede limpiar estas listas.'));
    if(!['pending','recorded'].includes(kind))throw new CloudError(tr('Revisa la operación.'));
    return this.clearList(kind==='pending'?'divzplit_cancel_pending_payments':'divzplit_archive_repayments',{p_id:group.id});
  }
  async clearHistory(group) {
    if(group.remote?.ownerId!==this.user?.id)throw new CloudError(tr('Solo el administrador puede borrar entradas del historial.'));
    return this.clearList('divzplit_clear_history',{p_id:group.id});
  }
  async clearNotifications() {return this.clearList('divzplit_clear_notifications',{});}
  async deleteHistory(group,eventId) {
    await this.requireCollaboration();
    if(group.remote?.ownerId!==this.user?.id)throw new CloudError(tr('Solo el administrador puede borrar entradas del historial.'));
    return this.rpc('divzplit_delete_history',{p_id:group.id,p_event_id:eventId});
  }
  async requireExpenseTools() {
    if(this.expenseToolsReady)return;
    let enabled=false;
    try{enabled=await this.rpc('divzplit_expense_tools_support',{});}catch(e){if(e.status!==404&&e.code!=='PGRST202')throw e;}
    if(enabled!==true)throw new CloudError(tr('Para activar los repartos personalizados y borrar grupos compartidos, ejecuta la actualización de Supabase.'));
    this.expenseToolsReady=true;
  }
  async deleteGroup(group) {
    await this.requireExpenseTools();
    if(group.remote?.ownerId!==this.user?.id)throw new CloudError(tr('Solo el propietario puede eliminar este grupo.'));
    return this.rpc('nexo_delete_group',{p_id:group.id,p_version:group.remote.version});
  }
  async cleanupDeletedGroups() {
    if(this.cleanupPromise)return this.cleanupPromise;
    this.cleanupPromise=this.performGroupCleanup().finally(()=>{this.cleanupPromise=null;});
    return this.cleanupPromise;
  }
  async performGroupCleanup() {
    try{await this.requireExpenseTools();}catch{return;}
    const jobs=await this.request('/rest/v1/nexo_deleted_groups?select=id&cleaned_at=is.null&order=deleted_at.asc&limit=10');
    if(!Array.isArray(jobs))return;
    const uuid=/^[a-f0-9-]{36}$/;
    const list=async(prefix,offset=0)=>{
      try{const result=await this.request('/storage/v1/object/list/divzplit-receipts',{method:'POST',body:{prefix,limit:100,offset,sortBy:{column:'name',order:'asc'}}});if(!Array.isArray(result))throw new CloudError(tr('No se ha podido completar la limpieza de las fotos.'));return result;}
      catch(error){if(error.status===404)return [];throw error;}
    };
    for(const job of jobs){
      if(!uuid.test(job.id))continue;
      if(await this.rpc('divzplit_finish_group_cleanup',{p_id:job.id}))continue;
      let offset=0;
      // Storage folders have no object ID. The shipped upload paths have exactly two folders.
      for(let page=0;page<20;page++){
        const folders=await list(job.id+'/',offset);
        for(const folder of folders){
          if(!uuid.test(folder.name)||folder.id)continue;
          for(let batch=0;batch<100;batch++){
            const objects=await list(job.id+'/'+folder.name+'/');
            if(!objects.length)break;
            const paths=objects.map(object=>job.id+'/'+folder.name+'/'+object.name).filter(path=>receiptPath(path,job.id));
            if(paths.length!==objects.length)throw new CloudError(tr('No se ha podido completar la limpieza de las fotos.'));
            await this.request('/storage/v1/object/divzplit-receipts',{method:'DELETE',body:{prefixes:paths}});
          }
        }
        if(folders.length<100)break;
      }
      await this.rpc('divzplit_finish_group_cleanup',{p_id:job.id});
    }
  }
  async invite(groupId) {return this.rpc('nexo_create_invite',{p_id:groupId});}
  async revokeInvites(groupId) {return this.rpc('nexo_revoke_invites',{p_id:groupId});}
  async join(token) {return this.groupRpc('nexo_join_group',{p_token:token});}
}
