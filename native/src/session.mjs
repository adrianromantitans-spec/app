import {invitationResult} from './invitation-view.mjs';
import {nativeText,nativeTemplate} from './localization.mjs';
import {featureMethods,featureState} from './features.mjs';
import {canManage,planFields,checkoutFields} from './collaboration.mjs';
const groupLoadState={groupsLoading:false,groupsLoaded:false,groupsError:'',groupSyncWarning:'',groupDiagnostic:null};
const groupDiagnostic=(stage,error)=>({stage,status:Number.isInteger(error?.status)?error.status:0,code:/^[A-Za-z0-9_]{1,64}$/.test(error?.code||'')?error.code:'unknown'});
const ROOT='https://divzplit.com/';
const day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export class NativeController{
 constructor({cloud,model,home,settlement,i18n,native,platform,extras,receipt,photos,planning,fxTools,activityTools,helpTools}){
  Object.assign(this,{cloud,model,home,settlement,i18n,native,platform,extras,receipt,photos,planning,fxTools,activityTools,helpTools});this.listeners=new Set();this.handled=new Set();this.pendingNotice=null;this.receiptUploads=new Map();
  if(!cloud.captcha)cloud.captcha=()=>{if(typeof native.authCaptcha!=='function')throw Error('CAPTCHA unavailable');return native.authCaptcha(this.i18n.language||'en');};
  this.state={ready:false,busy:false,user:null,...groupLoadState,groups:[],groupId:null,page:'home',error:'',notice:'',notices:[],history:[],shopping:[],shoppingGroupId:null,shoppingLoading:false,shoppingError:'',paymentRequests:[],pushEnabled:false,pushReady:false,pushPermission:'default',...structuredClone(featureState)};
 }
 snapshot=()=>this.state;
 subscribe=listener=>{this.listeners.add(listener);return ()=>this.listeners.delete(listener);};
 update(fields){const changed=Object.hasOwn(fields,'user')&&fields.user?.id!==this.state.user?.id;this.state={...this.state,...(changed?groupLoadState:{}),...fields};for(const listener of this.listeners)listener();}
 get group(){return this.state.groups.find(g=>g.id===this.state.groupId)||this.state.groups[0]||null;}
 legalURL(kind){if(!['privacy','terms'].includes(kind))throw new Error('Invalid legal document');const lang=this.i18n.language;return 'https://divzplit.com/'+(['es','ro','pt','fr'].includes(lang)?(kind==='privacy'?'privacidad/':'condiciones/')+lang+'/':kind+'/');}
 t(text){return nativeText(text,this.i18n.language||'es');}
 ui(strings,...values){return nativeTemplate(this.i18n.language||'es',strings,...values);}
 memberName(value){const member=typeof value==='object'?value:this.group?.members.find(m=>m.id===value||value===this.cloud.user?.id&&m.id==='you');return member?.id==='you'||member?.id===this.cloud.user?.id?this.t('Tú'):member?.name||this.t('Miembro');}
 async copyGroupDiagnostic(){if(!this.state.groupDiagnostic)return;await this.native.copy(JSON.stringify({app:'DivZplit Android',...this.state.groupDiagnostic}));this.update({notice:this.t('Diagnóstico copiado. Compártelo con soporte.')});}
 async run(action){if(this.state.busy)throw new Error(this.t('Espera a que termine la operación actual.'));this.update({busy:true,error:''});try{return await action();}catch(error){error.message=this.t(error.message);this.update({error:error.message});throw error;}finally{if(this.state.user?.id!==this.cloud.user?.id){this.receiptUploads.clear();this.update({...structuredClone(featureState),user:this.cloud.recovering?null:this.cloud.user,recovering:!!this.cloud.recovering,...groupLoadState,groups:[],groupId:null,history:[],shopping:[],shoppingGroupId:null,notices:[],paymentRequests:[]});}this.update({busy:false});}}
 async start(url){try{if(url)await this.handleURL(url,false);if(!this.cloud.user)await this.cloud.restore();if(this.cloud.user)await this.refresh();}catch(error){this.update({error:error.message});}finally{this.update({ready:true,user:this.cloud.recovering?null:this.cloud.user,recovering:!!this.cloud.recovering});}}
 async handleURL(value,refresh=true){
  let url;try{url=new URL(value);}catch{return false;}
  if(url.origin!==ROOT.slice(0,-1)||!['/','/app/','/share/'].includes(url.pathname)||this.handled.has(value))return false;
  this.handled.add(value);
  if(url.searchParams.has('broker_code')||url.searchParams.has('broker_error'))await this.cloud.finishGoogleBroker(url.search,ROOT);
  if(url.searchParams.has('code')||url.searchParams.has('error')){
   const record=this.platform.temporaryStorage.getItem(this.cloud.storageKey+':oauth');
   if(record||this.platform.storage.getItem?.(this.cloud.storageKey+':recovery-pkce')){await this.cloud.finishOAuth(url.search,ROOT);if(this.cloud.recovering){this.update({recovering:true,user:null});await this.platform.flush();return true;}}
   else if(!this.cloud.user)throw new Error(this.t('Este enlace de acceso ha caducado o se abrió en otro navegador. Solicita un nuevo enlace o vuelve a continuar con Google o Apple.'));
  }
  const hash=new URLSearchParams(url.hash.slice(1));
  if(hash.has('access_token')||hash.has('error')){const confirmed=await this.cloud.acceptCallback(url.hash);if(confirmed)this.update({notice:this.t('Correo confirmado. Inicia sesión para continuar.')});}
  if(hash.has('invite')){const token=hash.get('invite');if(!/^[a-f0-9]{64}$/.test(token))throw new Error(this.t('El enlace de invitación no está completo. Pide a tu amigo que lo copie de nuevo.'));this.platform.temporaryStorage.setItem('native-invite',token);}
  const id=url.searchParams.get('notification');if(id&&/^[a-f0-9-]{36}$/i.test(id))this.pendingNotice=id;
  if(refresh&&this.cloud.user)await this.refresh();await this.platform.flush();return true;
 }
 async login(email,password){return this.run(async()=>{await this.cloud.signIn(email.trim(),password);await this.platform.flush();await this.refresh();});}
 async register({email,password,name,accepted,ageBand}){return this.run(async()=>{if(password.length<10||password.length>128||!name.trim()||name.trim().length>40)throw new Error(this.t('Escribe tu nombre y una contraseña de al menos 10 caracteres.'));const signedIn=await this.cloud.signUp(email.trim(),password,name.trim(),ROOT,{accepted,ageBand});await this.platform.flush();if(signedIn)await this.refresh();else this.update({notice:''});return signedIn;});}
 async confirmSignup(email,code){return this.run(async()=>{await this.cloud.verifySignupCode(email,code.trim());await this.platform.flush();this.update({notice:''});await this.refresh();});}
 async resendSignup(){return this.run(async()=>{await this.cloud.resendSignupCode();this.update({notice:this.t('Si el correo puede registrarse, hemos enviado otro código. Revisa también spam.')});});}
 async oauth(provider,acknowledgement){return this.run(async()=>{const providers=await this.cloud.providers();if(!providers[provider])throw new Error(this.t('Esta forma de acceso no está disponible.'));let url=await this.cloud.oauthURL(provider,ROOT,acknowledgement);if(provider==='google'&&this.cloud.googleBrokerEnabled){this.cloud.markGoogleBroker();url=await this.cloud.prepareGoogleBroker(this.i18n.language||'en');}await this.platform.flush();if(provider==='google'&&this.cloud.googleBrokerEnabled){if(!this.native.googleBroker)throw new Error(this.t('Esta forma de acceso no está disponible.'));await this.native.googleBroker(url);}else await this.native.external(url);});}
 async recover(email){return this.run(async()=>{await this.cloud.recoverPassword(email.trim(),ROOT);await this.platform.flush();this.update({notice:this.t('Revisa tu correo')});});}
 async recoveryCode(email,code,password){return this.run(async()=>{await this.cloud.verifyRecoveryCode(email.trim(),code.trim());await this.cloud.updatePassword(password);await this.platform.flush();await this.refresh();});}
 async refresh(){
  const actor=this.cloud.user?.id;if(!actor)return;
  if(this.refreshRequest?.actor===actor)return this.refreshRequest.promise;
  const request={actor,promise:null};this.refreshRequest=request;
  request.promise=this.refreshGroups();
  try{return await request.promise;}finally{if(this.refreshRequest===request)this.refreshRequest=null;if(!this.cloud.user)this.update({...structuredClone(featureState),user:null,...groupLoadState,groups:[],groupId:null,history:[],shopping:[],shoppingGroupId:null,notices:[],paymentRequests:[]});}
 }
 async refreshGroups(){
  const user=this.cloud.user;if(!user||this.cloud.recovering)return;
  const sameUser=this.state.user?.id===user.id;
  this.update({groupsLoading:true,groupsError:'',groupSyncWarning:'',groupDiagnostic:null,...(!sameUser?{...groupLoadState,groupsLoading:true,groups:[],groupId:null,user}:{} )});
  let groups;
  try{groups=await this.cloud.listGroups();}
  catch(error){if(this.cloud.user?.id===user.id&&!this.cloud.recovering)this.update({groupsLoading:false,groupsError:this.t(error.message),groupDiagnostic:groupDiagnostic('groups',error)});throw error;}
  if(this.cloud.user?.id!==user.id||this.cloud.recovering)return;
  const remembered=this.platform.storage.getItem('native-active-group:'+user.id),groupId=groups.some(g=>g.id===this.state.groupId)?this.state.groupId:groups.find(g=>g.id===remembered)?.id||groups[0]?.id||null;
  // A completed read is usable independently of optional follow-up writes.
  this.update({groups,groupId,user,ready:true,groupsLoading:false,groupsLoaded:true,groupsError:'',error:''});
  if(this.extras)for(const original of groups){
   try{
    const draft=structuredClone(original),before=JSON.stringify(draft);
    this.extras.materializeRecurring(draft,day(),e=>original.remote.ownerId===user.id||e.createdBy===user.id,user.id);
    if(before!==JSON.stringify(draft)){
     if(this.cloud.user?.id!==user.id||this.cloud.recovering)return;
     const saved=await this.cloud.saveGroup(draft);
     if(this.cloud.user?.id!==user.id||this.cloud.recovering)return;
     this.update({groups:this.state.groups.map(g=>g.id===saved.id&&g.remote.version<=saved.remote.version?saved:g)});
    }
   }catch(error){
    if(this.cloud.user?.id!==user.id||this.cloud.recovering)return;
    this.update({groupSyncWarning:'Tus grupos están cargados, pero no se han podido actualizar algunos gastos recurrentes.',groupDiagnostic:groupDiagnostic('recurring',error)});
   }
  }
  const invite=this.platform.temporaryStorage.getItem('native-invite');
  if(invite){const joined=await this.cloud.join(invite);if(this.cloud.user?.id!==user.id||this.cloud.recovering)return;this.platform.temporaryStorage.removeItem('native-invite');const joinedGroups=await this.cloud.listGroups();if(this.cloud.user?.id!==user.id||this.cloud.recovering)return;this.update({groups:joinedGroups,groupId:joined.id});}
  await this.syncPush().catch(()=>{});
  if(this.cloud.user?.id!==user.id||this.cloud.recovering)return;
  if(this.pendingNotice){const id=this.pendingNotice;this.pendingNotice=null;await this.openNotice(id);}
 }
 select(id){if(!this.state.groups.some(g=>g.id===id))return;this.platform.storage.setItem('native-active-group:'+this.cloud.user.id,id);this.update({groupId:id,page:'home',history:[],shopping:[],shoppingGroupId:null,shoppingLoading:false,shoppingError:'',paymentRequests:[],...structuredClone(featureState)});}
 navigate(page){this.update({page,error:'',notice:''});if(page==='activity'||page==='settlements')return this.activity();if(page==='profile')return this.notificationPreferences();if(page==='shopping')return this.shopping();if(page==='notifications')return this.inbox();}
 async saveExpense(fields,id=null,requestId=null,options={}){return this.run(async()=>{
  const current=this.group;if(!current||this.cloud.recovering)throw new Error(this.t('Elige un grupo'));
  if(options.groupId&&options.groupId!==current.id)throw new Error(this.t('El grupo ha cambiado. Vuelve a abrir el formulario.'));
  const draft=structuredClone(current),actor=this.cloud.user?.id;
  const checkout=options.checkout?checkoutFields(this.state.shopping,options.checkout,requestId):null;
  if(checkout&&(id||this.state.shoppingGroupId!==current.id))throw new Error(this.t('Actualiza la lista de la compra.'));
  let expense;
  const effectiveId=id||(requestId&&draft.expenses.some(e=>e.id===requestId)?requestId:null);
  if(effectiveId){const old=draft.expenses.find(e=>e.id===effectiveId);if(!old)throw new Error(this.t('Este gasto ya no existe. Actualiza el grupo.'));if(old.createdBy!==actor&&current.remote.ownerId!==actor)throw new Error(this.t('No tienes permiso para editar este gasto.'));expense=this.model.updateExpense(draft,effectiveId,fields);}
  else{expense=this.model.addExpense(draft,fields);expense.createdBy=actor;if(requestId)expense.id=requestId;
   if(options.frequency){const nextDate=this.extras.nextOccurrence(expense.date,options.frequency);expense.recurrence={frequency:options.frequency,active:true,anchorDay:Number(expense.date.slice(8)),nextDate};}
  }
  const previous=current.expenses.find(e=>e.id===effectiveId)?.receipt;
  if(options.removeReceipt)delete expense.receipt;
  if(options.photo){
   const photo=options.photo,key=actor+':'+current.id+':'+photo.id;
   let uploaded=this.receiptUploads.get(key);
   if(!uploaded){uploaded=await this.cloud.uploadReceipt(current.id,this.model.uid(),{...photo,nativeReceipt:true});if(this.receiptUploads.size>=32)this.receiptUploads.delete(this.receiptUploads.keys().next().value);this.receiptUploads.set(key,uploaded);}
   expense.receipt=uploaded;
  }
  if(this.cloud.user?.id!==actor||this.group?.id!==current.id||this.cloud.recovering)throw new Error(this.t('El grupo ha cambiado. Vuelve a abrir el formulario.'));
  const result=await this.cloud.saveGroup(draft,checkout);
  if(this.cloud.user?.id!==actor)return result;
  if(this.group?.id===current.id)this.replace(result);else this.update({groups:this.state.groups.map(g=>g.id===result.id?result:g)});
  if(previous?.path&&previous.path!==expense.receipt?.path)await this.cloud.deleteReceipt(current.id,previous.path).catch(()=>this.update({notice:this.t('El gasto se ha guardado. No se ha podido borrar la foto anterior.')}));
  if(checkout&&this.group?.id===current.id)await this.shopping().catch(()=>this.update({notice:this.t('El gasto se ha guardado. Actualiza la lista de la compra.')}));
  return result;
 });}
 async changeExpense(id,action,groupId){return this.run(async()=>{
  const current=this.group,actor=this.cloud.user?.id;
  if(!current||current.id!==groupId||this.cloud.recovering)throw new Error(this.t('El grupo ha cambiado. Vuelve a abrir el formulario.'));
  const draft=structuredClone(current),expense=draft.expenses.find(e=>e.id===id);
  if(!expense)throw new Error(this.t('Este gasto ya no existe. Actualiza el grupo.'));
  if(expense.createdBy!==actor&&current.remote.ownerId!==actor)throw new Error(this.t('No tienes permiso para editar este gasto.'));
  if(action==='stop'&&expense.recurrence?.active)expense.recurrence.active=false;
  else if(action==='delete')draft.expenses=draft.expenses.filter(e=>e.id!==id);
  else throw new Error(this.t('Revisa la operación.'));
  const result=await this.cloud.saveGroup(draft);if(this.cloud.user?.id!==actor)return;this.replace(result);
  if(action==='delete'&&expense.receipt?.path)await this.cloud.deleteReceipt(current.id,expense.receipt.path).catch(()=>this.update({notice:this.t('El gasto se ha eliminado. No se ha podido borrar la foto anterior.')}));
 });}
 replace(group){this.update({groups:this.state.groups.some(g=>g.id===group.id)?this.state.groups.map(g=>g.id===group.id?group:g):[group,...this.state.groups],groupId:group.id});}
 async createInvite(groupId=this.group?.id){return this.run(async()=>{
  const g=this.currentGroup(groupId),actor=this.cloud.user.id;if(!canManage(g,this.cloud.user))throw new Error(this.t('Solo quien creó el grupo puede invitar a otras personas.'));
  const result=await this.cloud.invite(g.id);
  if(!this.activeReply(g.id,actor)||!canManage(this.group,this.cloud.user))throw new Error(this.t('El grupo ha cambiado. Vuelve a abrir el formulario.'));
  return invitationResult(result,g.id);
 });}
 async invite(){const result=await this.createInvite();if(!canManage(this.currentGroup(result.groupId),this.cloud.user))throw new Error(this.t('El grupo ha cambiado. Vuelve a abrir el formulario.'));await this.native.copy(result.url);this.update({notice:this.t('Enlace copiado. ¡Pásalo a tu gente!')});return result.url;}
 currentGroup(id){const g=this.group;if(!g||g.id!==id||!this.cloud.user||this.cloud.recovering)throw new Error(this.t('El grupo ha cambiado. Vuelve a abrir el formulario.'));return g;}
 activeReply(groupId,actor){return !this.cloud.recovering&&this.cloud.user?.id===actor&&this.group?.id===groupId;}
 async shopping(){
  const g=this.group,actor=this.cloud.user?.id;if(!g||!actor)return;
  const request={};this.shoppingRequest=request;this.update({shoppingLoading:true,shoppingError:''});
  try{const rows=await this.cloud.shoppingList(g.id);if(this.shoppingRequest===request&&this.activeReply(g.id,actor))this.update({shopping:rows,shoppingGroupId:g.id});}
  catch(error){if(this.shoppingRequest===request&&this.activeReply(g.id,actor))this.update({shoppingError:error.message,shoppingGroupId:null});throw error;}
  finally{if(this.shoppingRequest===request&&this.activeReply(g.id,actor))this.update({shoppingLoading:false});}
 }
 async shoppingAction(action,item={},groupId=this.group?.id){return this.run(async()=>{
  const g=this.currentGroup(groupId),actor=this.cloud.user.id;
  if(!['add','edit','check','delete','clear'].includes(action))throw new Error(this.t('Revisa la operación.'));
  if(this.state.shoppingGroupId!==g.id||this.state.shoppingLoading)throw new Error(this.t('Actualiza la lista de la compra.'));
  const previous=this.state.shopping.find(i=>i.id===item.id);
  if(action==='clear'){if(!canManage(g,this.cloud.user))throw new Error(this.t('Solo el administrador puede limpiar estas listas.'));}
  else if(action!=='add'){
   if(!previous||previous.version!==item.version)throw new Error(this.t('La compra ha cambiado. Actualiza la lista antes de continuar.'));
   if(['edit','delete'].includes(action)&&!canManage(g,this.cloud.user,previous))throw new Error(this.t('No tienes permiso para editar este producto.'));
   if(previous.expense_id&&action!=='delete')throw new Error(this.t('Este producto ya está vinculado a un gasto.'));
  }
  const payload={...item};
  if(['add','edit'].includes(action)){
   payload.title=String(item.title||'').trim();payload.quantity=String(item.quantity||'').trim();
   if(!payload.title||payload.title.length>120||payload.quantity.length>40)throw new Error(this.t('Revisa el producto y la cantidad.'));
  }
  try{const rows=await this.cloud.shoppingAction(g.id,action,payload);if(this.activeReply(g.id,actor))this.update({shopping:rows,shoppingGroupId:g.id,shoppingError:''});}
  catch(error){if(this.activeReply(g.id,actor))await this.shopping().catch(()=>{});throw error;}
 });}
 async remind(kind,id,groupId,requestId){return this.run(async()=>{
  const g=this.currentGroup(groupId),actor=this.cloud.user.id;let count;
  if(kind==='shopping'){
   if(this.state.shoppingGroupId!==g.id||!this.state.shopping.some(i=>!i.bought))throw new Error(this.t('No hay productos pendientes.'));
   count=await this.cloud.remindShopping(g.id,requestId);
  }else{
   if(!['tasks','polls'].includes(kind))throw new Error(this.t('Revisa la operación.'));
   const item=g[kind].find(i=>i.id===id);
   if(!item||!canManage(g,this.cloud.user,item))throw new Error(this.t('No tienes permiso para enviar este recordatorio.'));
   if(item.done||(kind==='polls'&&this.planning.planClosed(item)))throw new Error(this.t('Este plan ya ha terminado.'));
   count=await this.cloud.remindPlan(g,kind,id);
  }
  if(this.activeReply(g.id,actor))this.update({notice:this.t(Number(count)>0?'Recordatorio enviado a las personas con estos avisos activados.':'No hay otras personas con estos avisos activados.')});
 });}
 async plan(kind,action,item={},groupId=this.group?.id,editing=false){return this.run(async()=>{
  const g=this.currentGroup(groupId),actor=this.cloud.user.id;
  if(!['tasks','polls'].includes(kind)||!['save','delete','clear'].includes(action))throw new Error(this.t('Revisa la operación.'));
  const previous=g[kind].find(i=>i.id===item.id);
  if((editing||action==='delete')&&!previous)throw new Error(this.t('Este plan ya no existe. Actualiza el grupo.'));
  if((previous&&!canManage(g,this.cloud.user,previous))||(action==='clear'&&!canManage(g,this.cloud.user)))throw new Error(this.t('No tienes permiso para editar este plan.'));
  const payload=action==='save'?planFields(kind,item,previous,g,this.planning,()=>this.model.uid()):{id:item.id};
  const result=await this.cloud.planningAction(g,kind,action,payload);
  if(this.activeReply(g.id,actor))this.replace(result);
 });}
 async vote(poll,option,groupId=this.group?.id){return this.run(async()=>{
  const g=this.currentGroup(groupId),actor=this.cloud.user.id,draft=structuredClone(g),target=draft.polls.find(p=>p.id===poll.id);
  if(!target)throw new Error(this.t('Actualiza el grupo.'));
  if(this.planning.planClosed(target))throw new Error(this.t('Esta votación ya está cerrada.'));
  if(!target.options.some(o=>o.id===option))throw new Error(this.t('Revisa la opción.'));
  this.model.vote(target,option,'you');const result=await this.cloud.saveGroup(draft);if(this.activeReply(g.id,actor))this.replace(result);
 });}
 async task(item,groupId=this.group?.id){return this.run(async()=>{
  const g=this.currentGroup(groupId),actor=this.cloud.user.id,draft=structuredClone(g),target=draft.tasks.find(t=>t.id===item.id);
  if(!target)throw new Error(this.t('Actualiza el grupo.'));target.done=!target.done;
  const result=await this.cloud.saveGroup(draft);if(this.activeReply(g.id,actor))this.replace(result);
 });}
 async syncPush(){
  const user=this.cloud.user;if(!user||this.cloud.recovering)return;
  const [status,state]=await Promise.all([this.cloud.rpc('divzplit_native_push_status',{}).catch(()=>({enabled:false})),this.native.pushState()]);
  if(this.cloud.user?.id!==user.id||this.cloud.recovering)return;
  this.update({pushReady:status.enabled===true,pushEnabled:false,pushPermission:state.permission});
  if(state.userId&&state.userId!==user.id){await this.native.pushClear();return;}
  if(status.enabled&&state.enabled&&state.permission==='granted'){
   const token=await this.native.pushToken();await this.registerNativePush(token,user.id);
   if(this.cloud.user?.id===user.id){await this.native.pushBind(user.id);this.update({pushEnabled:true});}
  }
 }
 async shouldOfferPush(){
  const actor=this.cloud.user?.id,seen=()=>this.platform.storage.getItem('native-push-offer-seen:'+actor)==='1';
  if(!actor||this.cloud.recovering||this.state.user?.id!==actor||!this.state.ready||!this.state.pushReady||this.state.pushEnabled||seen())return false;
  const push=await this.native.pushState();
  return this.cloud.user?.id===actor&&!this.cloud.recovering&&this.state.user?.id===actor&&this.state.pushReady&&!this.state.pushEnabled&&!seen()&&!push.enabled&&['default','granted'].includes(push.permission);
 }
 markPushOfferSeen(actor=this.cloud.user?.id){if(!actor||this.cloud.recovering||this.cloud.user?.id!==actor||this.state.user?.id!==actor)return false;this.platform.storage.setItem('native-push-offer-seen:'+actor,'1');this.platform.flush().catch(()=>{});return true;}
 registerNativePush(token,actor,eligible=()=>true){
  const current=()=>!!actor&&this.cloud.user?.id===actor&&this.state.user?.id===actor&&!this.cloud.recovering;
  const pending=(this.pushRegistration||Promise.resolve()).catch(()=>{}).then(async()=>{
   if(!current()||!await eligible()||!current())return false;
   await this.cloud.rpc('divzplit_register_native_push',{p_token:token,p_language:['es','en','ro'].includes(this.i18n.language)?this.i18n.language:'en'});
   return current();
  });this.pushRegistration=pending;return pending;
 }
 async enablePush(){return this.run(async()=>{
  const actor=this.cloud.user?.id,current=()=>!!actor&&this.cloud.user?.id===actor&&this.state.user?.id===actor&&!this.cloud.recovering;
  if(!current()||!this.state.pushReady)return false;
  this.markPushOfferSeen();
  const permission=await this.native.pushPermission();if(!current())return false;
  this.update({pushPermission:permission});if(permission!=='granted')return false;
  const token=await this.native.pushToken();if(!current()){await this.native.pushClear();return false;}
  await this.registerNativePush(token,actor);
  if(!current()){await this.native.pushClear();return false;}
  await this.native.pushBind(actor);if(!current()){await this.native.pushClear();return false;}
  this.update({pushEnabled:true});return true;
 });}
 async disablePush({markOfferSeen=true}={}){if(markOfferSeen)this.markPushOfferSeen();const state=await this.native.pushState();await this.native.pushClear();if(state.token)await this.cloud.rpc('divzplit_remove_native_push',{p_token:state.token}).catch(()=>{});this.update({pushEnabled:false});}
 async logout(){return this.run(async()=>{await this.disablePush({markOfferSeen:false});await this.cloud.signOut();await this.platform.flush();this.receiptUploads.clear();this.update({...structuredClone(featureState),user:null,...groupLoadState,groups:[],groupId:null,page:'home',history:[],notices:[],shopping:[],shoppingGroupId:null,shoppingLoading:false,shoppingError:'',paymentRequests:[]});});}
 language(value){
  this.i18n.setLanguage(value);this.update({});const saved=this.platform.flush(),actor=this.cloud.user?.id;
  // Keep UI/persistence immediate. All device registrations share one queue,
  // so a slower previous selection/refresh cannot overwrite the latest locale.
  this.pushLanguageSync=(async()=>{
   await saved;
   const current=()=>!!actor&&this.cloud.user?.id===actor&&this.state.user?.id===actor&&!this.cloud.recovering&&this.state.pushReady;
   if(!current())return;const push=await this.native.pushState();
   if(!current()||!push.enabled||push.permission!=='granted'||push.userId!==actor||typeof push.token!=='string'||!push.token)return;
   await this.registerNativePush(push.token,actor,async()=>{
    const latest=await this.native.pushState();
    return current()&&latest.enabled&&latest.permission==='granted'&&latest.userId===actor&&latest.token===push.token;
   });
  })().catch(()=>{/* The next normal device sync retries; language selection stays usable offline. */});
  return saved;
 }
 async export(){return this.run(async()=>{const data=await this.cloud.personalExport();await this.native.exportJSON(JSON.stringify(data,null,2),'divzplit-cuenta.json');});}
 async deleteAccount(confirmation){return this.run(async()=>{if(confirmation.trim().toLowerCase()!==this.cloud.user.email.toLowerCase())throw new Error(this.t('Escribe el correo de esta cuenta para confirmar.'));await this.disablePush({markOfferSeen:false});await this.cloud.deleteAccount();await this.platform.flush();this.receiptUploads.clear();this.update({...structuredClone(featureState),shopping:[],shoppingGroupId:null,paymentRequests:[],user:null,...groupLoadState,groups:[],groupId:null,page:'home',history:[],notices:[]});});}
}

Object.assign(NativeController.prototype,featureMethods);
