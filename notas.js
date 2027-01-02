/* Anotações de aula: texto vai em S.notas (sincroniza); desenhos ficam neste aparelho */
let notaAberta=null,telaNota=null,modoNota='teclado',soCaneta=true,bdNotas,tNota;
const abrirBD=()=>bdNotas||=new Promise((ok,no)=>{const o=indexedDB.open('planner-notas',1);o.onupgradeneeded=()=>o.result.createObjectStore('d');o.onsuccess=()=>ok(o.result);o.onerror=()=>no(o.error)});
const lojaNotas=async m=>(await abrirBD()).transaction('d',m).objectStore('d');

document.head.append(Object.assign(document.createElement('style'),{textContent:`
.nt{padding-top:calc(12px + env(safe-area-inset-top,0px))!important}
.nt-l{display:flex;gap:6px;align-items:center;margin:8px 0;flex-wrap:wrap}
.nt-l>input,.nt-l>select{flex:1;min-width:0}
.nt button{padding:8px 12px;min-height:40px;margin:0}
.nt-fim{margin-left:auto}
.nt-abas{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}
.nt-fers{display:flex;gap:4px;overflow-x:auto;padding:4px 0;scrollbar-width:none}
.nt .nt-fers button{flex:0 0 auto;min-width:62px;display:flex;flex-direction:column;align-items:center;gap:2px;background:transparent;padding:6px 8px}
.nt .nt-fers button.p{background:var(--titulo);color:var(--card)}
.nt-fers small{font-size:.68rem;white-space:nowrap}
.nt .nt-cor{width:30px;height:30px;min-width:30px;min-height:30px;padding:0;border-radius:50%}
.nt details>summary{cursor:pointer;padding:8px 0}
.nt-st{margin:0;font-size:.85rem;opacity:.75}`}));

/* Nota com matéria escolhida aparece em "Minhas aulas" (S.mats) e pode virar quiz */
const chaveMateria=v=>{if(!v||v.includes('|'))return v||'';for(const [s,l] of Object.entries(MATERIAS))if(l.includes(v))return s+'|'+v;return ''};
function guardaNaMateria(n){
  S.mats||=[];
  const i=S.mats.findIndex(m=>m.nota===n.id);
  if(!n.m){if(i>=0)S.mats.splice(i,1);return}
  const m=i>=0?S.mats[i]:{id:'nota-'+n.id,nota:n.id,txt:''};
  if(i<0)S.mats.push(m);
  m.m=n.m;m.t=n.t.trim()||'Anotação de '+n.d.split('-').reverse().join('/');
  if(n.x.trim()||m.deNota){m.txt=n.x;m.deNota=!!n.x.trim()}
}
function migraNotas(){
  let mudou=false;
  for(const n of S.notas||[])if(n.m&&!n.m.includes('|')){n.m=chaveMateria(n.m);if(n.m){guardaNaMateria(n);mudou=true}}
  if(mudou)salvar();
}

function anotacoes(){
  S.notas||=[];
  migraNotas();
  const n=S.notas.find(x=>x.id===notaAberta);
  if(n){
    if(telaNota?.dataset.id!==n.id)telaNota=editorNota(n);
    const t=telaNota.querySelector('textarea');if(t!==document.activeElement)t.value=n.x;
    return [telaNota];
  }
  telaNota=null;
  const nova=el('button',{className:'p full',textContent:'Nova anotação',onclick:()=>{const a={id:id(),t:'',m:'',x:'',d:dia()};S.notas.unshift(a);notaAberta=a.id;mudar()}});
  const busca=el('input',{type:'search',className:'full',placeholder:'Buscar anotação',ariaLabel:'Buscar anotação',oninput:()=>{const q=busca.value.toLowerCase();S.notas.forEach((a,i)=>cartoes[i].hidden=!(a.t+' '+a.m+' '+a.x).toLowerCase().includes(q))}});
  const cartoes=(S.notas.length?S.notas.map(a=>el('button',{className:'c',style:'text-align:left',onclick:()=>{notaAberta=a.id;render()}},
    el('h2',{textContent:a.t||'Sem título'}),el('div',{textContent:(a.m?a.m.split('|').pop()+', ':'')+a.d.split('-').reverse().join('/')}))):[el('p',{className:'vazio',textContent:'Nenhuma anotação ainda. Crie a primeira para a próxima aula.'})]);
  return [nova,busca,...cartoes];
}

function editorNota(n){
  const grava=()=>{clearTimeout(tNota);tNota=setTimeout(()=>{guardaNaMateria(n);salvar()},600)};
  const titulo=el('input',{value:n.t,placeholder:'Título da aula',ariaLabel:'Título',oninput:()=>{n.t=titulo.value;grava()}});
  const estado=el('p',{className:'nt-st'}),diz_=()=>estado.textContent=n.m?'Salva automaticamente em '+n.m.split('|')[1]+'.':'Escolha a matéria para a anotação aparecer na aba dela.';
  const escolha=seletorMateria(n.m,v=>{n.m=v;diz_();grava()},'Matéria');diz_();
  const texto=el('textarea',{rows:18,placeholder:'Digite aqui…',ariaLabel:'Texto da anotação',oninput:()=>{n.x=texto.value;grava()}});

  const b=(txt,fn)=>el('button',{type:'button',textContent:txt,onclick:fn});
  const marca=(l,x)=>l.forEach(y=>y.className=y===x?'p':'');
  const barra=(...f)=>el('div',{className:'nt-l'},...f);
  const desenho=el('div');let pg=0;
  n.pags||=[n.id];
  const folhear=i=>{pg=Math.max(0,Math.min(i,n.pags.length-1));
    const ant=b('‹ Anterior',()=>folhear(pg-1)),prox=b('Próxima ›',()=>folhear(pg+1));ant.disabled=!pg;prox.disabled=pg===n.pags.length-1;
    ant.textContent='‹';ant.ariaLabel='Página anterior';prox.textContent='›';prox.ariaLabel='Próxima página';
    desenho.replaceChildren(barra(ant,el('b',{textContent:`Página ${pg+1} de ${n.pags.length}`}),prox,
      Object.assign(b('+ Página',()=>{n.pags.splice(pg+1,0,id());salvar();folhear(pg+1)}),{className:'nt-fim'})),
      el('details',{},el('summary',{textContent:'Opções da página'}),barra(
        b('Duplicar página',async()=>{const k=id(),r=(await lojaNotas('readonly')).get(n.pags[pg]);r.onsuccess=async()=>{if(r.result)(await lojaNotas('readwrite')).put(r.result,k);n.pags.splice(pg+1,0,k);salvar();folhear(pg+1)}}),
        b('Excluir página',async()=>{if(n.pags.length<2||!confirm('Excluir esta página?'))return;const [k]=n.pags.splice(pg,1);salvar();folhear(pg);(await lojaNotas('readwrite')).delete(k)}))),
      quadro(n,n.pags[pg],pg+1))};
  folhear(0);

  const abas=['teclado','caneta'].map(m=>b(m==='teclado'?'⌨️ Teclado':'✏️ Caneta',()=>mostra(m)));
  const mostra=m=>{modoNota=m;texto.hidden=m!=='teclado';desenho.hidden=m!=='caneta';marca(abas,abas[m==='teclado'?0:1])};
  mostra(modoNota);

  const pdf=el('input',{type:'file',accept:'application/pdf',hidden:true,onchange:async()=>{const f=pdf.files[0];if(!f)return;bPdf.disabled=true;bPdf.textContent='Importando…';
    try{await importaPDF(n,f);salvar();mostra('caneta');folhear(n.pags.length-1)}catch{alerta('Não consegui importar o PDF. Confira a internet e o arquivo.')}
    bPdf.disabled=false;bPdf.textContent='📄 Importar PDF';pdf.value=''}}),bPdf=b('📄 Importar PDF',()=>pdf.click());
  const sons=el('div'),toca=blob=>sons.append(el('audio',{controls:true,src:URL.createObjectURL(blob),style:'width:100%'}));
  let grav=null,audios=[];
  lojaNotas('readonly').then(l=>{const r=l.get(n.id+':audio');r.onsuccess=()=>{audios=r.result||[];audios.forEach(toca)}});
  const bGrav=b('🎙️ Gravar aula',async()=>{if(grav)return grav.stop();
    try{const som=await navigator.mediaDevices.getUserMedia({audio:true}),partes=[];grav=new MediaRecorder(som);
      grav.ondataavailable=e=>partes.push(e.data);
      grav.onstop=async()=>{som.getTracks().forEach(t=>t.stop());const blob=new Blob(partes,{type:grav.mimeType});grav=null;bGrav.textContent='🎙️ Gravar aula';audios.push(blob);toca(blob);try{(await lojaNotas('readwrite')).put(audios,n.id+':audio')}catch{alerta('Não consegui salvar o áudio.')}};
      grav.start();bGrav.textContent='⏹️ Parar gravação'}catch{alerta('Não consegui usar o microfone.')}});
  const cheia=b('⛶ Tela cheia',()=>{const c=sec.classList.toggle('cheia');sec.style.cssText=c?'position:fixed;inset:0;overflow:auto;z-index:20;border-radius:0':''});
  const sair=()=>{clearTimeout(tNota);grav?.stop();guardaNaMateria(n);notaAberta=null};
  const salvarNa=b('Salvar na matéria',()=>{if(!n.m){escolha.focus();return alerta('Escolha a matéria primeiro.')}sair();salvar();mat=n.m;status='';ir('🐾 Medicina Veterinária')});salvarNa.className='p';
  const abasBox=el('div',{className:'nt-abas'},...abas);
  const sec=el('section',{className:'c full nt'},
    barra(b('‹ Voltar',()=>{sair();mudar()}),Object.assign(cheia,{className:'nt-fim'})),
    titulo,barra(escolha,salvarNa),estado,abasBox,
    barra(bGrav,bPdf,pdf),sons,texto,desenho,
    el('details',{},el('summary',{textContent:'Exportar ou excluir anotação'}),barra(b('📤 Exportar PDF',e=>exportarNota(n,e.target)),
      b('Excluir anotação',async()=>{if(!confirm('Excluir esta anotação?'))return;grav?.stop();clearTimeout(tNota);S.notas=S.notas.filter(x=>x.id!==n.id);S.mats=(S.mats||[]).filter(m=>m.nota!==n.id);notaAberta=null;mudar();const l=await lojaNotas('readwrite');[...(n.pags||[n.id]),n.id+':audio'].forEach(k=>l.delete(k))}))));
  sec.dataset.id=n.id;
  return sec;
}

function quadro(n,chave,num){
  const cv=el('canvas',{width:1200,height:1700,style:'display:block;width:100%;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none'});
  const g=cv.getContext('2d'),imgs={};
  let tracos=[],antes=[],depois=[],fer='caneta',cor='#1c1c28',esp=3,papel='pautado',zoom=1,ativo=null,atual=null,modo,parado=0,ini,ult,laco=null,sel=[],pronto=false,alca=null,botaoAntes=false,pinca=null,botoesSel=[],tipo,ponto;
  const denso=v=>{const p=[];for(let i=0;i<v.length-1;i++){const [a,b]=v[i],[c,d]=v[i+1],k=Math.ceil(Math.hypot(c-a,d-b)/8)||1;for(let j=0;j<=k;j++)p.push(a+(c-a)*j/k,b+(d-b)*j/k,.5)}return p};
  const imagem=src=>imgs[src]||=Object.assign(new Image(),{src,onload:()=>pinta()});
  const linha=(x,t,i)=>{const p=t.p,a=Math.max(0,i-3);x.lineWidth=t.w*(t.fixa?1.6:.4+p[i+2]*1.2);x.beginPath();x.moveTo(p[a],p[a+1]);x.lineTo(p[i]+.1,p[i+1]);x.stroke()};
  const traco=(x,t)=>{
    if(t.fita){const [a,b,c,d]=caixa(t);x.globalAlpha=t.ab?.15:1;x.fillStyle='#f2b84b';x.fillRect(a,b,c-a,d-b);x.globalAlpha=1;return}
    if(t.txt){x.fillStyle=t.c;x.font=(t.f||34)+'px sans-serif';x.textBaseline='top';x.fillText(t.txt,t.p[0],t.p[1]);return}
    if(t.src){const m=imagem(t.src);if(m.complete)x.drawImage(m,t.p[0],t.p[1],t.W,t.H);return}
    x.strokeStyle=t.c;x.lineCap=x.lineJoin='round';
    if(t.c.length>7){x.lineWidth=t.w*2;x.beginPath();for(let i=0;i<t.p.length;i+=3)x.lineTo(t.p[i]+.1,t.p[i+1]);x.stroke()}
    else for(let i=0;i<t.p.length;i+=3)linha(x,t,i);
  };
  const pinta=()=>{g.clearRect(0,0,cv.width,cv.height);tracos.forEach(t=>traco(g,t));
    g.save();g.setLineDash([10,8]);g.strokeStyle='#7c4dff';g.lineWidth=3;
    if(laco){g.beginPath();laco.forEach(q=>g.lineTo(...q));g.stroke()}
    botoesSel.forEach(y=>y.disabled=!sel.length);barraSel.style.display=sel.length?'flex':'none';
    if(sel.length){const [x,y,X,Y]=area();g.strokeRect(x,y,X-x,Y-y);g.setLineDash([]);g.fillStyle='#fff';
      for(const [a,b] of cantos()){g.beginPath();g.arc(a,b,11*escala(),0,7);g.fill();g.stroke()}}g.restore()};
  /* caixa única em volta da seleção, com uma alça em cada canto */
  const area=()=>{const c=sel.map(caixa);return [Math.min(...c.map(v=>v[0]))-8,Math.min(...c.map(v=>v[1]))-8,Math.max(...c.map(v=>v[2]))+8,Math.max(...c.map(v=>v[3]))+8]};
  const cantos=()=>{const [x,y,X,Y]=area();return [[x,y],[X,y],[X,Y],[x,Y]]};
  const escala=()=>cv.width/(cv.getBoundingClientRect().width||cv.width);
  const redimensiona=([x,y])=>{const {ox,oy,dx,dy,base,menor}=alca;
    const k=Math.max(menor,Math.min(6,((x-ox)*dx+(y-oy)*dy)/(dx*dx+dy*dy)));
    const novos=base.map(t=>({...t,p:t.p.map((v,i)=>{const eixo=t.src?i:i%3;return eixo===0?ox+(v-ox)*k:eixo===1?oy+(v-oy)*k:v}),
      ...(t.W?{W:t.W*k,H:t.H*k}:{}),...(t.w?{w:t.w*k}:{}),...(t.txt?{f:(t.f||34)*k}:{})}));
    tracos=tracos.map(t=>sel.includes(t)?novos[sel.indexOf(t)]:t);sel=novos;agenda()};
  const caixa=t=>{if(t.txt)return [t.p[0],t.p[1],t.p[0]+t.W,t.p[1]+t.H];if(t.src)return [t.p[0],t.p[1],t.p[0]+t.W,t.p[1]+t.H];const xs=t.p.filter((_,i)=>i%3===0),ys=t.p.filter((_,i)=>i%3===1);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
  const desenhaPapel=(x,W,H)=>{x.strokeStyle=x.fillStyle='#d5d9e6';x.lineWidth=1.5;const l=(a,b,c,d)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
    for(let y=48;y<H;y+=48){if(papel==='pautado'||papel==='quadriculado')l(0,y,W,y);if(papel==='pontilhado')for(let i=48;i<W;i+=48)x.fillRect(i-2,y-2,4,4)}
    if(papel==='quadriculado')for(let i=48;i<W;i+=48)l(i,0,i,H)};
  const fundo=()=>{const c=el('canvas',{width:1200,height:48}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1200,48);x.translate(0,-48);desenhaPapel(x,1200,97);cv.style.background=`#fff url(${c.toDataURL()}) repeat-y top/100%`};
  let tSalva,rafP=0;
  const agenda=()=>{rafP||=requestAnimationFrame(()=>{rafP=0;pinta()})};
  const grave=async()=>{if(!tSalva)return;clearTimeout(tSalva);tSalva=0;document.removeEventListener('visibilitychange',grave);try{(await lojaNotas('readwrite')).put({h:cv.height,papel,tracos},chave)}catch{alerta('Não consegui salvar o desenho.')}};
  const guarda=()=>{clearTimeout(tSalva);tSalva=setTimeout(grave,500);document.addEventListener('visibilitychange',grave)};
  const muda=novo=>{antes.push(tracos);if(antes.length>50)antes.shift();depois=[];tracos=novo};
  const volta=(de,para)=>{if(!de.length)return;para.push(tracos);tracos=de.pop();sel=[];pinta();guarda()};
  const carregado=lojaNotas('readonly').then(s=>new Promise(ok=>{const r=s.get(chave);r.onsuccess=()=>{const d=r.result;if(d){cv.height=d.h;tracos=d.tracos;papel=d.papel||papel}pronto=true;sp.value=papel;fundo();pinta();ok()}})).catch(()=>alerta('Não consegui abrir o desenho.'));

  const pos=e=>{const r=cv.getBoundingClientRect(),k=cv.width/r.width;return [Math.round((e.clientX-r.left)*k),Math.round((e.clientY-r.top)*k)]};
  const pr=e=>e.pointerType==='pen'?e.pressure||.5:.5;
  const dentro=(x,y,v)=>v.reduce((d,[a,b],i)=>{const [c,e]=v[(i||v.length)-1];return (b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a?!d:d},false);
  const apaga=([x,y])=>{const perto=(t,i)=>Math.hypot(t.p[i]-x,t.p[i+1]-y)<22;let mudou=false;
    const novo=tracos.flatMap(t=>{if(t.src||t.txt||t.fita)return [t];const partes=[[]];let tocou=false;for(let i=0;i<t.p.length;i+=3){if(perto(t,i)){tocou=true;partes.push([])}else partes.at(-1).push(...t.p.slice(i,i+3))}
      if(!tocou)return [t];mudou=true;return modo==='apagaTraco'?[]:partes.filter(p=>p.length).map(p=>({...t,p}))});
    if(mudou){tracos=novo;agenda()}};
  const forma=([x,y])=>{const [a,b]=ini;if(fer==='reta')return denso([ini,[x,y]]);if(fer==='retangulo')return denso([ini,[x,b],[x,y],[a,y],ini]);
    return denso(Array.from({length:49},(_,i)=>[(a+x)/2+Math.abs(x-a)/2*Math.cos(i*Math.PI/24),(b+y)/2+Math.abs(y-b)/2*Math.sin(i*Math.PI/24)]))};

  const nativo=typeof Touch!=='undefined'&&'touchType' in Touch.prototype;
  const segura=e=>{if(!(nativo&&soCaneta)||[...e.changedTouches].some(t=>t.touchType==='stylus'))e.preventDefault()};
  cv.addEventListener('touchstart',segura,{passive:false});cv.addEventListener('touchmove',segura,{passive:false});
  /* zoom: pinça com dois dedos ou botões − e + */
  const rola=()=>cv.closest('.cheia')||window;
  const ampliar=(z,cx,cy,nx=cx,ny=cy)=>{const a=cv.getBoundingClientRect(),fx=(cx-a.left)/a.width,fy=(cy-a.top)/a.height;
    zoom=Math.max(1,Math.min(4,z));cv.style.width=zoom*100+'%';rotuloZoom.textContent=Math.round(zoom*100)+'%';
    const d=cv.getBoundingClientRect();rolo.scrollLeft+=d.left+fx*d.width-nx;rola().scrollBy(0,d.top+fy*d.height-ny)};
  const dedos=e=>{const t=[...e.touches].filter(t=>t.touchType!=='stylus');if(t.length!==2)return null;const [a,b]=t;return {d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1,x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2}};
  cv.addEventListener('touchstart',e=>{const m=dedos(e);if(!m||(ativo!==null&&tipo==='pen'))return;e.preventDefault();
    if(ativo!==null){if(atual&&atual!=='laco'){tracos=antes.pop();sel=[]}ativo=atual=laco=alca=null;pinta();guarda()}
    pinca=m},{passive:false});
  cv.addEventListener('touchmove',e=>{const m=pinca&&dedos(e);if(!m)return;e.preventDefault();ampliar(zoom*m.d/pinca.d,pinca.x,pinca.y,m.x,m.y);pinca=m},{passive:false});
  for(const ev of ['touchend','touchcancel'])cv.addEventListener(ev,e=>{if(e.touches.length<2)pinca=null});
  cv.onpointerdown=e=>{
    if(!pronto||ativo!==null||(nativo&&soCaneta&&e.pointerType==='touch'))return;
    if(pinca)return;
    ativo=e.pointerId;tipo=e.pointerType;ponto=[e.clientX,e.clientY];cv.setPointerCapture(ativo);ult=[e.clientX,e.clientY];ini=pos(e);
    if(soCaneta&&e.pointerType==='touch')return;
    modo=fer;parado=Date.now();
    const fita=modo==='fita'&&tracos.findLast(t=>{const [a,b,c,d]=caixa(t);return t.fita&&ini[0]>=a&&ini[0]<=c&&ini[1]>=b&&ini[1]<=d});
    if(fita){muda(tracos.map(t=>t===fita?{...t,ab:!t.ab}:t));pinta()}
    else if(modo==='texto'){const v=prompt('Texto:');if(v){g.font='34px sans-serif';muda([...tracos,{txt:v,c:cor,p:[...ini,.5],W:g.measureText(v).width,H:40}]);pinta();guarda()}ativo=null}
    else if(modo==='fita'){atual={fita:1,p:[...ini,.5,...ini,.5]};muda([...tracos,atual])}
    else if(modo==='laco'){
      const q=ini,i=sel.length?cantos().findIndex(([a,b])=>Math.hypot(q[0]-a,q[1]-b)<28*escala()):-1;
      const [x,y,X,Y]=sel.length?area():[0,0,-1,-1];
      if(i>=0){const c=cantos(),[a,b]=c[i],[ox,oy]=c[(i+2)%4];muda(tracos.slice());alca={ox,oy,dx:a-ox,dy:b-oy,base:sel,menor:Math.min(1,40/Math.max(X-x,Y-y))};atual='tamanho'}
      else if(q[0]>=x&&q[0]<=X&&q[1]>=y&&q[1]<=Y){muda(tracos.slice());atual='move'}
      else{sel=[];laco=[ini];atual='laco'}
    }else if(modo.startsWith('apaga')){muda(tracos);atual='apaga';apaga(ini)}
    else{atual={c:fer==='marca'?cor+'55':cor,w:fer==='marca'?14:esp,fixa:fer!=='caneta',p:[...ini,pr(e)]};muda([...tracos,atual]);pinta()}
  };
  cv.onpointermove=e=>{
    if(e.pointerId!==ativo)return;
    if(soCaneta&&e.pointerType==='touch'){rolo.scrollLeft+=ult[0]-e.clientX;(cv.closest('.cheia')||window).scrollBy(0,ult[1]-e.clientY);ult=[e.clientX,e.clientY];return}
    const q=pos(e);
    if(atual==='apaga')apaga(q);
    else if(atual==='tamanho')redimensiona(q);
    else if(atual==='laco'){laco.push(q);agenda()}
    else if(atual==='move'){const dx=q[0]-ini[0],dy=q[1]-ini[1];ini=q;const novos=sel.map(t=>({...t,p:t.p.map((v,i)=>t.src?v+(i?dy:dx):i%3===0?v+dx:i%3===1?v+dy:v)}));tracos=tracos.map(t=>sel.includes(t)?novos[sel.indexOf(t)]:t);sel=novos;agenda()}
    else if(atual?.fita){atual.p.splice(3,2,...q);agenda()}
    else if(atual){if(fer==='caneta'||fer==='marca'){const u=atual.p.length;if(Math.hypot(q[0]-atual.p[u-3],q[1]-atual.p[u-2])>4)parado=Date.now();atual.p.push(...q,pr(e));if(fer==='caneta')linha(g,atual,atual.p.length-3);else agenda()}else{atual.p=forma(q);agenda()}}
  };
  cv.onpointerup=cv.onpointercancel=e=>{if(e.pointerId!==ativo)return;
    if((modo==='caneta'||modo==='marca')&&atual?.p&&Date.now()-parado>600){const p=atual.p,a=[p[0],p[1]],z=[p.at(-3),p.at(-2)];if(Math.hypot(z[0]-a[0],z[1]-a[1])>60){atual.p=denso([a,z]);modo='reta'}}
    if(atual==='laco'){sel=tracos.filter(t=>{if(t.fixo)return false;const [x,y,X,Y]=caixa(t);return t.src?dentro((x+X)/2,(y+Y)/2,laco):t.p.some((v,i)=>i%3===0&&dentro(v,t.p[i+1],laco))});
      laco=null}
    if(modo==='laco'&&e.type==='pointerup'&&Math.hypot(e.clientX-ponto[0],e.clientY-ponto[1])<8){const [px,py]=pos(e),t=tracos.findLast(t=>{if(t.fixo)return false;const [x,y,X,Y]=caixa(t);return px>=x-10&&px<=X+10&&py>=y-10&&py<=Y+10});sel=t?[t]:[]}
    ativo=atual=alca=null;if(modo!=='caneta')pinta();guarda()};

  const b=(txt,fn)=>el('button',{type:'button',textContent:txt,onclick:fn});
  const barra=(...f)=>el('div',{className:'nt-l'},...f);
  const lista=(rotulo,ops,fn)=>el('select',{ariaLabel:rotulo,style:'width:auto;flex:0 0 auto',onchange:e=>fn(e.target.value)},...ops.map(([v,t])=>el('option',{value:v,textContent:t})));
  const fers=[['caneta','🖊️ Caneta'],['marca','🖍️ Marca-texto'],['apaga','🧽 Borracha'],['apagaTraco','✂️ Apagar traço'],['laco','➰ Laço'],['texto','🔤 Texto'],['fita','🩹 Fita de estudo'],['reta','╱ Reta'],['retangulo','▭ Retângulo'],['elipse','◯ Elipse']].map(([f,t])=>{const x=b('',()=>escolhe(f)),i=t.indexOf(' ');x.append(el('span',{textContent:t.slice(0,i)}),el('small',{textContent:t.slice(i+1)}));return x});
  const escolhe=f=>{fer=f;sel=[];pinta();const n=['caneta','marca','apaga','apagaTraco','laco','texto','fita','reta','retangulo','elipse'].indexOf(f);fers.forEach((y,i)=>y.className=i===n?'p':'');};
  fers[0].className='p';
  const cores=el('input',{type:'color',value:cor,ariaLabel:'Outra cor',style:'width:38px;height:34px;padding:2px',oninput:e=>cor=e.target.value});
  const bolas=['#1c1c28','#1d4ed8','#c62828','#15803d','#f59e0b','#ffe600'].map(c=>el('button',{type:'button',ariaLabel:'Cor '+c,className:'nt-cor',style:`background:${c}`,onclick:()=>{cor=c;cores.value=c}}));
  const sp=lista('Papel',[['pautado','Pautado'],['quadriculado','Quadriculado'],['pontilhado','Pontilhado'],['liso','Liso']],v=>{if(!pronto)return;papel=v;fundo();guarda()});
  const arq=el('input',{type:'file',accept:'image/*',hidden:true,onchange:async()=>{const f=arq.files[0];if(!f||!pronto)return;
    try{const m=await createImageBitmap(f),k=Math.min(1,1000/m.width,1200/m.height),W=m.width*k,H=m.height*k,c=el('canvas',{width:W,height:H});c.getContext('2d').drawImage(m,0,0,W,H);
      const y=Math.max(20,Math.min(cv.height-H-20,200));const nova={src:c.toDataURL('image/jpeg',.85),p:[100,y],W,H};muda([...tracos,nova]);escolhe('laco');sel=[nova];imagem(nova.src);pinta();guarda()}catch{alerta('Não consegui abrir essa imagem.')}arq.value=''}});
  const dedo=b('',()=>{soCaneta=!soCaneta;rotulo()}),rotulo=()=>{dedo.textContent=soCaneta?'Dedo: rola':'Dedo: desenha';cv.style.touchAction=nativo&&soCaneta?'pan-x pan-y':'none'};rotulo();
  const rolo=el('div',{style:'overflow-x:auto;border:1px solid var(--medio);border-radius:12px'},cv);
  function foto(){const c=el('canvas',{width:cv.width,height:cv.height}),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);desenhaPapel(x,c.width,c.height);const s=sel;sel=[];pinta();x.drawImage(cv,0,0);sel=s;pinta();return c}
  const zoomBotao=f=>{const a=rolo.getBoundingClientRect();ampliar(zoom*f,a.left+a.width/2,(Math.max(a.top,0)+Math.min(a.bottom,innerHeight))/2)};
  const rotuloZoom=b('100%',()=>zoomBotao(1/zoom));rotuloZoom.ariaLabel='Voltar a 100%';
  const muitos=(txt,fn)=>{const x=b(txt,()=>{if(sel.length){fn();pinta();guarda()}});x.disabled=true;botoesSel.push(x);return x};
  const camada=frente=>{const resto=tracos.filter(t=>!sel.includes(t)),esc=tracos.filter(t=>sel.includes(t)),fundoPdf=resto.filter(t=>t.fixo);
    muda(frente?[...resto,...esc]:[...fundoPdf,...esc,...resto.filter(t=>!t.fixo)])};
  const barraSel=barra(muitos('⬆️ Para frente',()=>camada(true)),muitos('⬇️ Para trás',()=>camada(false)),
    muitos('Duplicar',()=>{const c=sel.map(t=>({...t,p:t.p.map((v,i)=>t.src||i%3<2?v+30:v)}));muda([...tracos,...c]);sel=c}),
    muitos('Apagar',()=>{muda(tracos.filter(t=>!sel.includes(t)));sel=[]}));
  /* barra da seleção flutuante: só aparece com algo selecionado e não empurra a folha */
  barraSel.style.cssText='display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:50;width:max-content;max-width:95vw;flex-wrap:wrap;justify-content:center;margin:0;padding:8px;background:#fff;border-radius:18px;box-shadow:0 4px 18px #0004';
  const raiz=el('div',{},
    el('div',{style:'position:sticky;top:0;z-index:2;background:var(--card)'},
      el('div',{className:'nt-fers'},...fers),
      barra(...bolas,cores),
      barra(lista('Espessura',[[3,'Média'],[1.5,'Fina'],[6,'Grossa']],v=>esp=+v),b('↶',()=>volta(antes,depois)),b('↷',()=>volta(depois,antes)),b('🔍−',()=>zoomBotao(1/1.25)),rotuloZoom,b('🔍+',()=>zoomBotao(1.25))),
      ),
    el('details',{},el('summary',{textContent:'Papel, zoom e seleção'}),
    barra(sp,b('🖼️ Imagem',()=>arq.click()),arq,dedo,
      b('Baixar imagem',()=>el('a',{href:foto().toDataURL(),download:(n.t||'anotacao')+'-pagina-'+num+'.png'}).click()))),
    rolo);
  /* botão lateral da S Pen: cada clique alterna entre caneta e borracha */
  /* conforme o aparelho, o clique do botão chega como botão 2, borracha (32) ou menu de contexto */
  let ultimaTroca=0,viuCaneta=0;
  const alterna=()=>{if(ativo!==null||Date.now()-ultimaTroca<400)return;ultimaTroca=Date.now();escolhe(fer==='apaga'?'caneta':'apaga')};
  const botao=e=>{if(e.pointerType!=='pen')return;viuCaneta=Date.now();const agora=!!(e.buttons&34);if(agora&&!botaoAntes)alterna();botaoAntes=agora};
  for(const ev of ['pointerover','pointerdown','pointermove','pointerup'])raiz.addEventListener(ev,botao,true);
  raiz.addEventListener('contextmenu',e=>{e.preventDefault();if(e.pointerType==='pen'||Date.now()-viuCaneta<800)alterna()});
  raiz.append(barraSel);
  raiz.foto=async()=>{await carregado;if(!pronto)throw 0;await Promise.all(tracos.filter(t=>t.src).map(t=>imagem(t.src).decode()));pinta();return foto()};
  return raiz;
}

function paginasTexto(n){
  const pags=[];let c,x,y=1e4;
  const escreve=(t,fonte)=>{if(y>1620){c=el('canvas',{width:1200,height:1700});x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1200,1700);x.fillStyle='#111';pags.push(c);y=110}x.font=fonte;x.fillText(t,80,y);y+=46};
  const quebra=(t,fonte)=>{const m=el('canvas').getContext('2d');m.font=fonte;let l='';
    for(let p of t.split(' ')){if(l&&m.measureText(l+' '+p).width>1040){escreve(l,fonte);l=''}
      while(m.measureText(p).width>1040){let i=p.length;while(m.measureText(p.slice(0,i)).width>1040)i--;escreve(p.slice(0,i),fonte);p=p.slice(i)}
      l=l?l+' '+p:p}
    escreve(l,fonte)};
  quebra(n.t||'Sem título','bold 44px sans-serif');
  quebra((n.m?n.m+', ':'')+n.d.split('-').reverse().join('/'),'28px sans-serif');y+=30;
  n.x.split('\n').forEach(l=>quebra(l,'32px sans-serif'));
  return pags;
}

function montaPDF(telas){
  const partes=[],pos=[];let tam=0;
  const poe=v=>{const u=typeof v==='string'?new TextEncoder().encode(v):v;partes.push(u);tam+=u.length};
  const obj=(i,...v)=>{pos[i]=tam;poe(i+' 0 obj\n');v.forEach(poe);poe('\nendobj\n')};
  poe('%PDF-1.4\n');
  obj(1,'<</Type/Catalog/Pages 2 0 R>>');
  obj(2,`<</Type/Pages/Count ${telas.length}/Kids[${telas.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
  telas.forEach((c,i)=>{const p=3+i*3,h=Math.round(595*c.height/c.width),img=Uint8Array.from(atob(c.toDataURL('image/jpeg',.9).split(',')[1]),k=>k.charCodeAt(0)),cmd=`q 595 0 0 ${h} 0 0 cm /I Do Q`;
    obj(p,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 ${h}]/Resources<</XObject<</I ${p+2} 0 R>>>>/Contents ${p+1} 0 R>>`);
    obj(p+1,`<</Length ${cmd.length}>>\nstream\n${cmd}\nendstream`);
    obj(p+2,`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`,img,'\nendstream')});
  const ini=tam,total=pos.length;
  poe(`xref\n0 ${total}\n0000000000 65535 f \n`+pos.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${total}/Root 1 0 R>>\nstartxref\n${ini}\n%%EOF`);
  return new Blob(partes,{type:'application/pdf'});
}

async function exportarNota(n,botao){
  botao.disabled=true;botao.textContent='Preparando…';
  try{
    const telas=paginasTexto(n),chaves=n.pags||[n.id];
    for(let i=0;i<chaves.length;i++)telas.push(await quadro(n,chaves[i],i+1).foto());
    const nome=(n.t||'anotacao').replace(/[\\/:*?"<>|]/g,'-')+'.pdf';
    const a=el('a',{href:URL.createObjectURL(montaPDF(telas)),download:nome});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }catch{alerta('Não consegui exportar a anotação.')}
  botao.disabled=false;botao.textContent='📤 Exportar PDF';
}

async function importaPDF(n,f){
  const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  if(!window.pdfjsLib)await new Promise((ok,no)=>document.head.append(el('script',{src:base+'pdf.min.js',onload:ok,onerror:no})));
  pdfjsLib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.js';
  const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;
  n.pags||=[n.id];
  for(let i=1;i<=doc.numPages;i++){
    const p=await doc.getPage(i),v=p.getViewport({scale:1200/p.getViewport({scale:1}).width}),c=el('canvas',{width:1200,height:Math.round(v.height)});
    await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
    const k=id(),l=await lojaNotas('readwrite');
    l.put({h:c.height,papel:'liso',tracos:[{src:c.toDataURL('image/jpeg',.8),p:[0,0],W:1200,H:c.height,fixo:true}]},k);
    n.pags.push(k);
  }
}
