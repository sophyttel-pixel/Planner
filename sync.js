/* Sincronização com o Firebase */
const FB={apiKey:"AIzaSyAbmBBmmVEP8526njWxPYZoYcYOGw-17EM",authDomain:"planner-5e806.firebaseapp.com",projectId:"planner-5e806",storageBucket:"planner-5e806.firebasestorage.app",messagingSenderId:"659887918182",appId:"1:659887918182:web:7f3ebbc64dbcf24746b1a7"};
let usuario=null,doc_=null,parar=null,remoto=null,timer,stSync='';
const meta=()=>{try{return JSON.parse(localStorage.getItem('sync'))||{}}catch{return{}}};
const gravaMeta=m=>localStorage.setItem('sync',JSON.stringify(m));
const dados=()=>JSON.stringify({...S,ia:undefined});
const fechaZip=async t=>{const b=new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
const abrirZip=z=>new Response(new Blob([Uint8Array.from(atob(z),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
const dizSync=t=>{stSync=t;if(pag==='💾 Backup')render()};

function iniciarSync(){
  if(!window.firebase)return;
  firebase.initializeApp(FB);
  firebase.auth().onAuthStateChanged(u=>{
    usuario=u;parar?.();remoto=null;doc_=null;
    if(!u)return dizSync('');
    doc_=firebase.firestore().collection('users').doc(u.uid);
    parar=doc_.onSnapshot({includeMetadataChanges:true},receber,erro);
  });
  addEventListener('online',enviar);
}
function erro(e){dizSync(e.code==='permission-denied'?'Sem permissão. Confira as Regras do Firestore.':'Sem conexão com a nuvem. Tento de novo depois.')}
async function receber(s){
  if(s.metadata.fromCache||s.metadata.hasPendingWrites)return;
  const m=meta(),d=s.data();
  if(!d){gravaMeta({uid:usuario.uid,rev:0,sujo:true});return enviar()}
  if(m.uid===usuario.uid&&d.rev===m.rev){if(m.sujo)enviar();else dizSync('Tudo sincronizado ✅');return}
  if(d.z)try{d.json=await abrirZip(d.z)}catch{return dizSync('Não consegui ler os dados da nuvem. Atualize o app.')}
  if(d.json===dados())return marcar(d.rev);
  if(m.uid===usuario.uid&&!m.sujo)return aplicar(d);
  conflito(d);
}
function conflito(d){remoto=d;dizSync('Os dados deste aparelho e os da nuvem são diferentes.');if(pag!=='💾 Backup')alerta('Sincronização pausada: abra 💾 Backup para escolher qual versão manter.')}
function marcar(rev){remoto=null;gravaMeta({uid:usuario.uid,rev,sujo:false});dizSync('Tudo sincronizado ✅')}
function aplicar(d){
  Object.assign(S,JSON.parse(d.json),{ia:S.ia});
  db.transaction('kv','readwrite').objectStore('kv').put(S,'state');
  marcar(d.rev);tema();
  if(!document.activeElement?.matches('input,textarea,select'))render();
}
async function enviar(){
  const m=meta();
  if(!doc_||remoto||!m.sujo||m.uid!==usuario.uid)return;
  const json=dados();
  const z=await fechaZip(json);
  if(z.length>900000)return dizSync('Dados grandes demais para sincronizar. Use o backup.');
  try{
    let outro=null,rev;
    await firebase.firestore().runTransaction(async t=>{
      const d=(await t.get(doc_)).data();outro=null;
      if(d&&d.rev!==m.rev){outro=d;return}
      rev=(d?.rev||0)+1;t.set(doc_,{z,rev,em:Date.now()});
    });
    if(outro)return conflito(outro);
    const mudou=dados()!==json;
    gravaMeta({uid:usuario.uid,rev,sujo:mudou});
    if(mudou)agendar();else dizSync('Tudo sincronizado ✅');
  }catch(e){erro(e)}
}
const agendar=()=>{clearTimeout(timer);timer=setTimeout(enviar,2000)};
function mudouLocal(){const m=meta();gravaMeta({...m,sujo:true});agendar()}

function cartaoSync(){
  const c=card('🔄 Sincronizar aparelhos');
  if(!window.firebase){c.append(vazio('Sem internet agora. Abra o app conectado para sincronizar.'));return c}
  if(!usuario){
    c.append(vazio('Entre com a mesma conta Google no celular e no tablet. Antes da primeira vez, baixe um backup.'),
      bt('Entrar com Google',()=>firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>alerta('Não foi possível entrar ('+e.code+').')),'p'));
    return c;
  }
  c.append(vazio('Conectada como '+usuario.email),el('p',{role:'status',textContent:stSync||'Conectando…'}));
  if(remoto)c.append(vazio('A versão escolhida substitui a outra. Baixe um backup antes.'),
    el('div',{className:'row'},
      bt('Usar a da nuvem',()=>aplicar(remoto),'p'),
      bt('Enviar a deste aparelho',()=>{gravaMeta({uid:usuario.uid,rev:remoto.rev,sujo:true});remoto=null;enviar();render()})));
  c.append(bt('Sair',()=>firebase.auth().signOut()));
  return c;
}

/* Google Agenda */
let ficha=null;
function tokenGoogle(){
  if(ficha&&ficha.ate>Date.now())return Promise.resolve(ficha.t);
  const p=new firebase.auth.GoogleAuthProvider();p.addScope('https://www.googleapis.com/auth/calendar.events');
  const u=firebase.auth().currentUser;if(u)p.setCustomParameters({login_hint:u.email});
  return (u?u.reauthenticateWithPopup(p):firebase.auth().signInWithPopup(p)).then(r=>{ficha={t:r.credential.accessToken,ate:Date.now()+55*6e4};return ficha.t});
}
const idGoogle=e=>[...e.id].map(c=>c.charCodeAt(0).toString(16)).join('');
async function agenda(metodo,caminho,corpo,t){
  const r=await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events'+caminho,{method:metodo,headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:corpo&&JSON.stringify(corpo)});
  if(r.ok&&metodo==='GET')return r.json();
  if(r.ok||(metodo==='POST'&&r.status===409)||(metodo==='DELETE'&&(r.status===404||r.status===410)))return;
  if(r.status===401)ficha=null;
  throw {code:r.status};
}
function corpoEvento(e){
  const base={id:idGoogle(e),summary:(e.tipo?e.tipo+': ':'')+e.t};
  const p=n=>String(n).padStart(2,'0'),local=d=>`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
  if(!e.h){const d=new Date(e.date+'T12:00');d.setDate(d.getDate()+1);return {...base,start:{date:e.date},end:{date:local(d)}}}
  const f=new Date(`${e.date}T${e.h}`);f.setHours(f.getHours()+1);
  const zona=Intl.DateTimeFormat().resolvedOptions().timeZone;
  return {...base,start:{dateTime:`${e.date}T${e.h}:00`,timeZone:zona},end:{dateTime:`${local(f)}T${p(f.getHours())}:${p(f.getMinutes())}:00`,timeZone:zona},reminders:{useDefault:false,overrides:[{method:'popup',minutes:e.ant||0}]}};
}
const falhaAgenda=x=>alerta(x.code===403?'O Google recusou. Confira se a Google Calendar API está ativada e se você permitiu o acesso à agenda.':'Não consegui falar com o Google Agenda ('+(x.code||'sem conexão')+'). O evento ficou no app; toque em 📤 para tentar de novo.');
async function enviarGoogle(lista){
  if(!window.firebase)return alerta('Sem internet. O evento ficou no app; toque em 📤 depois.');
  try{
    const t=await tokenGoogle();
    for(const e of lista){await agenda('POST','',corpoEvento(e),t);const x=(S.events||[]).find(x=>x.id===e.id);if(x)x.g=true}
    mudar();
  }catch(x){falhaAgenda(x)}
}
async function trazerGoogle(){
  if(!window.firebase)return alerta('Sem internet para buscar no Google Agenda.');
  try{
    const t=await tokenGoogle(),de=new Date();de.setHours(0,0,0,0);
    const ate=new Date(de);ate.setDate(ate.getDate()+180);
    const itens=[];let pg='';
    do{const r=await agenda('GET','?'+new URLSearchParams({singleEvents:true,orderBy:'startTime',maxResults:250,timeMin:de.toISOString(),timeMax:ate.toISOString(),...(pg&&{pageToken:pg})}),null,t);itens.push(...(r.items||[]));pg=r.nextPageToken}while(pg);
    const doApp=new Set([...(S.events||[]).filter(e=>!e.gid),...itensPlanner().map(x=>x.o).filter(o=>o.id)].map(idGoogle));
    const novos=itens.filter(i=>i.status!=='cancelled'&&!doApp.has(i.id)).map(i=>{
      const d=i.start.dateTime?new Date(i.start.dateTime):null,nome=i.summary||'Sem título',prova=/^prova:\s*/i;
      return {id:'g'+i.id,gid:i.id,g:true,date:d?d.toLocaleDateString('sv'):i.start.date,h:d?d.toTimeString().slice(0,5):'',t:nome.replace(prova,''),...(prova.test(nome)&&{tipo:'Prova'})}});
    const ids=new Set(novos.map(e=>e.gid));
    const feitos=new Set((S.events||[]).filter(e=>e.gid&&e.done).map(e=>e.gid));novos.forEach(e=>{if(feitos.has(e.gid))e.done=true});
    S.events=[...(S.events||[]).filter(e=>!e.gid||(e.date<dia()&&!ids.has(e.gid))),...novos];
    mudar();alerta(novos.length?`Trouxe ${novos.length} compromisso(s) do Google Agenda.`:'Nenhum compromisso novo nos próximos 6 meses.');
  }catch(x){alerta(x.code===403?'O Google recusou. Permita o acesso à agenda e confira se a Google Calendar API está ativada.':'Não consegui buscar no Google Agenda ('+(x.code||'sem conexão')+').')}
}
/* tarefas e prioridades do planner + compromissos do app */
const itensPlanner=()=>[...S.tasks.map(t=>({o:t,date:t.date,t:t.t})),...Object.entries(S.semanas||{}).flatMap(([wk,w])=>w.pri.map(p=>({o:p,date:wk<dia()&&dia(-6)<=wk?dia():wk,t:'⭐ '+p.t})))];
let enviando=false;
/* aviso fixo no rodapé, sempre visível; com links que funcionam sem a janela de permissão */
function avisoGoogle(msg,lista=[]){
  document.getElementById('aviso-google')?.remove();
  const caixa=el('div',{id:'aviso-google',role:'status',style:'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-height:55vh;overflow:auto;z-index:50;padding:14px;border-radius:14px;background:var(--card);border:2px solid var(--medio);box-shadow:0 6px 24px #0004'});
  caixa.append(el('p',{textContent:msg,style:'margin:0 0 8px'}),...lista.map(e=>el('a',{href:linkGoogle(e),target:'_blank',rel:'noopener',textContent:'➕ '+e.t+' ('+e.date.split('-').reverse().join('/')+')',style:'display:block;padding:10px 0;color:inherit'})),el('button',{textContent:'Fechar',onclick:()=>caixa.remove()}));
  document.body.append(caixa);
}
function linkGoogle(e){
  const c=corpoEvento(e),f=v=>(v.date||v.dateTime).replace(/[-:]/g,'');
  return 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:c.summary,dates:f(c.start)+'/'+f(c.end),...(c.start.timeZone&&{ctz:c.start.timeZone})});
}
async function sincronizarGoogle(quieto){
  if(enviando)return quieto||avisoGoogle('Ainda esperando o Google. Se a janela não abriu, feche o app e abra de novo.');
  if(!window.firebase)return quieto||alerta('Sem internet para falar com o Google Agenda.');
  enviando=true;
  try{
    const itens=itensPlanner();itens.forEach(x=>x.o.id||(x.o.id=id()));
    const tar=itens.filter(x=>!x.o.g&&!x.o.d&&x.date>=dia()),ev=(S.events||[]).filter(e=>!e.g&&!e.gid&&e.date>=dia());
    const vivos=new Set(itens.map(x=>x.o.id)),apagar=(S.enviados||[]).filter(i=>!vivos.has(i));
    if(tar.length||ev.length||apagar.length){
      const manuais=[...ev,...tar.map(x=>({id:x.o.id,date:x.date,t:x.t}))];
      if(!quieto)avisoGoogle('Conectando ao Google… Se nada acontecer, toque em um item para salvar direto na agenda.',manuais);
      let limite;
      const t=await Promise.race([tokenGoogle(),new Promise((_,no)=>limite=setTimeout(()=>no({code:'sem resposta'}),45000))]).finally(()=>clearTimeout(limite));
      for(const e of ev){await agenda('POST','',corpoEvento(e),t);e.g=true}
      for(const x of tar){await agenda('POST','',corpoEvento({id:x.o.id,date:x.date,t:x.t}),t);x.o.g=true;(S.enviados||(S.enviados=[])).push(x.o.id)}
      for(const i of apagar){await agenda('DELETE','/'+idGoogle({id:i}),null,t);S.enviados=S.enviados.filter(v=>v!==i)}
      salvar();if(!quieto){mudar();avisoGoogle(`Google Agenda atualizado: ${tar.length+ev.length} enviado(s)${apagar.length?', '+apagar.length+' apagado(s)':''}.`)}
    }else if(!quieto)avisoGoogle('Não há nada novo para enviar. Eventos com data passada ou já enviados ficam de fora.');
  }catch(x){if(!quieto){
    const itens=itensPlanner().filter(x=>!x.o.g&&!x.o.d&&x.date>=dia()).map(x=>({id:x.o.id,date:x.date,t:x.t}));
    avisoGoogle('O envio automático falhou ('+(x.code||'sem conexão')+'). Toque em cada item para salvar na agenda.',[...(S.events||[]).filter(e=>!e.g&&!e.gid&&e.date>=dia()),...itens]);
  }}
  finally{enviando=false}
}
/* depois de autorizado, envia sozinho enquanto a permissão valer (cerca de 55 min) */
setInterval(()=>{if(ficha&&ficha.ate>Date.now())sincronizarGoogle(true)},5000);
async function removerGoogle(e){
  try{await agenda('DELETE','/'+idGoogle(e),null,await tokenGoogle())}catch{alerta('Apaguei no app, mas não no Google Agenda. Apague lá também.')}
}
