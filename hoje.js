/* Checklist diário (aba Hoje). Usa MODS, PF, CURSO_MOD, MAT e os helpers do app */
document.head.append(Object.assign(document.createElement('style'),{textContent:`
input+button{margin-top:8px}
.tarefa{display:flex;gap:12px;align-items:flex-start;padding:14px 0;border-top:1px solid var(--rosa)}
.tarefa input{margin-top:2px}
.tarefa label{flex:1;cursor:pointer}
.tarefa small{display:block;opacity:.75}
.tarefa.feita label{opacity:.55;text-decoration:line-through}
.semana button{line-height:1.3}
details details{border-top:1px solid var(--rosa)}
`}));

/* [título, o que fazer, minutos numa semana de 6 h, seção do curso] */
const CK_ROTINA=[
['Gramática nova',[
 ['Revisar a semana anterior','Releia suas frases e os erros anotados.',10],
 ['Estudar as regras 1 e 2','{r12}. Leia e copie um exemplo de cada no caderno.',20,'r'],
 ['Ouvir e repetir os exemplos','3 vezes cada, em voz alta.',10,'r'],
 ['Criar 6 frases','3 com cada regra, sobre a sua vida.',15],
 ['Anotar dúvidas','Escreva até 3 para resolver no sábado.',5]]],
['Vocabulário e pronúncia',[
 ['Pesquisar o vocabulário','Significado, gênero (un ou une) e pronúncia.',15,'v'],
 ['Escrever uma frase com cada palavra','Use as regras de segunda.',20,'v'],
 ['Ler as frases em voz alta','Grave no celular e ouça uma vez.',10],
 ['Criar cartões de memória','Francês na frente, português e exemplo atrás.',10],
 ['Testar os cartões','Separe os que errou.',5]]],
['Escuta',[
 ['Testar os cartões','Comece pelos que errou.',10],
 ['Ouvir sem legenda','Um episódio curto (RFI em francês fácil ou Easy French). Anote a ideia geral.',15],
 ['Ouvir com legenda ou transcrição','Anote 5 expressões novas.',20],
 ['Sombra','Repita 1 minuto do áudio junto com a pessoa, 5 vezes.',15]]],
['Leitura e gramática',[
 ['Estudar as regras 3 e 4','{r34}. Leia, ouça e copie um exemplo de cada.',20,'r'],
 ['Fazer os exercícios do módulo','Sem olhar a regra. Depois confira.',15,'e'],
 ['Ler o texto do módulo','Primeiro inteiro, depois sublinhando verbos e conectores.',15,'l'],
 ['Resumir em 3 frases','Em francês, sem copiar o texto.',10]]],
['Escrita',[
 ['Planejar o texto','Liste ideias, verbos e conectores.',10],
 ['Escrever a produção do módulo','Sem tradutor.',25,'p'],
 ['Revisar','Confira verbos, concordância, artigos e acentos.',10],
 ['Pedir correção e reescrever','Copie para um professor ou para o Claude.',15,'p']]],
['Fala e prova',[
 ['Falar por 2 minutos','Sobre o tema da leitura, sem ler. Grave.',10,'t'],
 ['Ouvir a gravação e repetir','Corrija o que notar e grave de novo.',10],
 ['Fazer a prova do módulo','Meta: 70% ou mais.',20,'t'],
 ['Refazer os erros','Volte à regra de cada questão errada.',15,'e'],
 ['Fechar a semana','Resolva as dúvidas e anote o que ficou difícil.',5]]]];

const CK_DIAS=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
let ckDia=null;
const ckSegunda=()=>{let d=new Date();d.setHours(12,0,0,0);const ini=new Date(2027,0,4,12);if(d<ini)d=ini;d.setDate(d.getDate()-(d.getDay()+6)%7);return d};
const ckTempo=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'');

function irCurso(m,s){frAba='Curso';vAbertos.add('a1c'+m);vAbertos.add(`c${m}-s${s}`);render();
  setTimeout(()=>document.getElementById(`c${m}-s${s}`)?.scrollIntoView({block:'start'}),0)}

function hojeTela(){
  const p=PF(),f=F();f.check||={};
  const ini=ckSegunda(),chave=ini.toLocaleDateString('sv'),ok=f.check[chave]||={};
  const achado=MODS.findIndex((_,i)=>!p.ok[i]),m=achado<0?MODS.length-1:achado;
  const regras=CURSO_MOD[m].slice(1).filter(l=>l[0]==='*').map(l=>l.slice(1).split('|')[0]);
  /* distribui a meta semanal sem sobrar nem faltar minuto */
  let acum=0;const escala=p.h/6;
  const semana=CK_ROTINA.map(([foco,ts],d)=>({foco,ts:ts.map(([t,txt,min,s],i)=>{
    const a=Math.round(acum*escala);acum+=min;
    return {id:d+'-'+i,t,s,min:Math.round(acum*escala)-a,txt:txt.replace('{r12}',regras.slice(0,2).join(' e ')).replace('{r34}',regras.slice(2,4).join(' e ')||'Formato da prova')}})}));
  const soma=ts=>ts.reduce((s,x)=>s+(ok[x.id]?x.min:0),0);
  const feito=semana.reduce((s,d)=>s+soma(d.ts),0),meta=p.h*60;
  const hojeN=(new Date().getDay()+6)%7,comecou=new Date()>=new Date(2027,0,4);
  if(ckDia===null)ckDia=comecou?hojeN:0;
  const data=k=>{const d=new Date(ini);d.setDate(d.getDate()+k);return d.getDate()};

  const resumo=card(`${ckTempo(feito)} de ${p.h} h nesta semana`,
    el('progress',{value:feito,max:meta,style:'width:100%',ariaLabel:'Horas da semana'}),
    texto(`${feito>=meta?'Meta batida. 🎉':'Faltam '+ckTempo(meta-feito)+'.'} Módulo ${MODS[m][0]}.${comecou?'':' A primeira semana começa em 04/01.'}`),
    el('div',{className:'semana'},...CK_DIAS.map((n,k)=>{
      const d=semana[k],todo=d&&d.ts.every(x=>ok[x.id]);
      return el('button',{className:k===ckDia?'on':'',ariaPressed:k===ckDia,onclick:()=>{ckDia=k;render()}},n,el('br'),todo?'✓':String(data(k)))})),
    el('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},...[6,17].map(h=>bt(`Meta de ${h} h`,()=>{p.h=h;mudar()},p.h===h?'p':''))));
  resumo.classList.add('full');

  const d=semana[ckDia];
  if(!d){
    const falta=semana.flatMap((x,k)=>x.ts.filter(t=>!ok[t.id]).map(t=>`${CK_DIAS[k]}: ${t.t} (${ckTempo(t.min)})`));
    const dom=card('Domingo: descanso ou reposição',texto(falta.length?'Pendências (toque no dia acima para marcar):\n'+falta.join('\n'):'Nada pendente. Descanse.'));
    dom.classList.add('full');return [resumo,dom];
  }
  const total=d.ts.reduce((s,x)=>s+x.min,0);
  const lista=card(`${d.foco}`,texto(`${ckTempo(soma(d.ts))} de ${ckTempo(total)}`),
    ...d.ts.map(x=>el('div',{className:'tarefa'+(ok[x.id]?' feita':'')},
      el('input',{type:'checkbox',id:'t'+x.id,checked:!!ok[x.id],onchange:()=>{ok[x.id]?delete ok[x.id]:ok[x.id]=1;mudar()}}),
      el('label',{htmlFor:'t'+x.id},el('b',{textContent:x.t}),el('small',{textContent:`${ckTempo(x.min)}. ${x.txt}`})),
      ...(x.s?[bt('Abrir',()=>irCurso(m,x.s))]:[]))));
  lista.classList.add('full');
  return [resumo,lista];
}
