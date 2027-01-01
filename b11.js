/* Módulo B1.1: narrar experiências. Usa ex21 (a21.js) e os helpers de plano.js */
const TEXTO31=`Il y a deux ans, j’ai fait mon premier stage dans une clinique vétérinaire près de Toulouse. Avant d’y arriver, je n’avais jamais quitté ma famille et je parlais à peine français. Le premier matin, j’étais si nerveuse que je suis arrivée une heure en avance. La vétérinaire, qui s’appelait Hélène, m’a accueillie avec un grand sourire. Pendant que nous prenions un café, un homme est entré en courant : son chien avait avalé une chaussette ! J’ai observé toute l’intervention sans dire un mot. Depuis ce jour-là, je sais exactement quel métier je veux faire. Quand j’aurai terminé mes études, je retournerai voir Hélène, dont les conseils m’accompagnent encore.`;
const AUDIO31=`Salut ! Je t’appelle parce que mon voyage a été compliqué. Quand je suis arrivé à l’aéroport, l’avion avait déjà décollé. J’ai dû prendre le train de nuit. J’arriverai demain à huit heures. Tu pourras venir me chercher à la gare ?`;

const PROVA31=[
 ['Áudio 1. Qu’est-ce que l’avion avait déjà fait ? (Il avait…)','décollé/il avait décollé'],
 ['Áudio 2. Quel transport a-t-il pris ? (le…)','train de nuit/le train de nuit/le train'],
 ['Áudio 3. À quelle heure arrivera-t-il ?','à huit heures/huit heures/8h/8 h/à 8h'],
 ['Texto 1. Dans quelle ville est la clinique ? (Près de…)','Toulouse/près de Toulouse'],
 ['Texto 2. Qu’est-ce que le chien avait avalé ?','une chaussette/chaussette'],
 ['Je lisais quand la lumière ___ (s’éteindre).','s’est éteinte'],
 ['Quand il a appelé, nous ___ déjà ___ (manger). Escreva as duas palavras.','avions mangé'],
 ['Autrefois, on ___ (écrire) des lettres.','écrivait'],
 ['L’année prochaine, j’___ (aller) en France.','irai'],
 ['Quand tu ___ (venir, futur), on sortira.','viendras'],
 ['C’est un film ___ tout le monde parle.','dont'],
 ['Voici la maison ___ j’ai grandi.','où']];

function prova31(){
  const p=PF(),saida=el('p',{role:'status',style:'white-space:pre-wrap;font-weight:600'});
  return [el('div',{},el('p',{textContent:'Ouça até 2 vezes.'}),ouvir(AUDIO31)),
    ...PROVA31.map(([q],i)=>el('div',{},el('p',{textContent:`${i+1}. ${q}`}),el('input',{value:p.r['px'+i]||'',ariaLabel:q,autocapitalize:'off',spellcheck:false,oninput:e=>{p.r['px'+i]=e.target.value;saida.textContent='';salvar()}}))),
    bt('Corrigir prova',()=>{const erros=PROVA31.flatMap(([,a],i)=>{const as=a.split('/');return as.map(limpa).includes(limpa(p.r['px'+i]||''))?[]:[`${i+1}: ${as[0]}`]}),n=PROVA31.length-erros.length,pc=Math.round(100*n/PROVA31.length);
      saida.textContent=`${n}/${PROVA31.length} (${pc}%). ${pc>=70?'Compreensão e gramática: aprovada. Falta corrigir a produção.':'Abaixo de 70%: revise e refaça.'}\n${erros.join('\n')}`},'p'),saida,
    livre('pxE','Produção escrita: narre uma experiência que mudou você (140 a 160 palavras).'),
    livre('pxO','Produção oral: com o ditado, conte por 2 minutos uma viagem e seus planos para a próxima.'),
    bt('📋 Copiar produção para correção',e=>navigator.clipboard?.writeText(`Corrija como professor de francês (nível B1). Dê nota de 0 a 100 para escrita e oral (texto ditado) e explique os erros em português.\nEscrita: ${p.r.pxE||''}\nOral: ${p.r.pxO||''}`).then(()=>e.target.textContent='Copiado ✓').catch(()=>alerta('Não consegui copiar.')))];
}

function b11Tela(){
  const intro=card('B1.1: narrar experiências',texto('Cerca de 60 h (10 semanas de 6 h). Uma lição a cada 2 semanas, refazendo exercícios e escrevendo textos próprios.'));intro.classList.add('full');
  return [intro,
  passo('31a','Lição 1: os passados na narrativa',
    texto('Imparfait: cenário, descrição, hábito, ação em andamento.\nPassé composé: acontecimentos, um depois do outro.\nJe marchais (cenário) quand j’ai vu un renard (acontecimento).\nPendant que + imparfait. Soudain, tout à coup + em geral passé composé.'),
    ...ex21('n1',[['Il ___ (faire) nuit.','faisait','cenário'],['Tout à coup, quelqu’un ___ (frapper).','a frappé','acontecimento'],['Pendant qu’elle ___ (dormir), il travaillait.','dormait','ação em andamento']])),
  passo('31b','Lição 2: plus-que-parfait',
    texto('avoir ou être no imparfait + particípio. Ação anterior a outro passado.\nj’avais fini; elle était partie; ils s’étaient levés.\nQuand nous sommes arrivés, le magasin avait fermé.'),
    ...ex21('n2',[['Elle ___ (partir) avant mon arrivée.','était partie','être + concordância'],['Je n’___ jamais ___ (voir) la mer avant. Escreva as duas palavras.','avais vu','avoir no imparfait']])),
  passo('31c','Lição 3: futur simple',
    texto('Infinitivo + ai, as, a, ons, ez, ont (verbos em -re perdem o e).\nIrregulares: être ser-, avoir aur-, aller ir-, faire fer-, venir viendr-, voir verr-, pouvoir pourr-.\nDepois de quand e dès que, use futuro: Quand je serai là, je t’appellerai.\nDepois de si (condição), presente: Si j’ai le temps, je viendrai.'),
    ...ex21('n3',[['Nous ___ (voir) demain.','verrons','radical verr-'],['Si tu veux, je t’___ (aider, futur).','aiderai','si + presente → futuro']])),
  passo('31d','Lição 4: pronomes relativos',
    tabela(['Relativo','Função','Exemplo'],[['qui','sujeito','la femme qui chante'],['que','objeto','le livre que je lis'],['où','lugar ou tempo','le jour où je suis né'],['dont','com de','l’ami dont je parle']]),
    ...ex21('n4',[['C’est lui ___ a gagné.','qui','sujeito de a gagné'],['La robe ___ tu portes est jolie.','que','objeto de portes'],['J’ai besoin de ce livre → le livre ___ j’ai besoin.','dont','avoir besoin de']])),
  passo('31e','Lição 5: organizar o relato',
    texto('Início: il y a deux ans, au début. Sequência: puis, ensuite, après avoir + particípio. Surpresa: soudain. Fim: finalement, depuis ce jour-là.\nil y a = há (no passado); depuis = desde, e continua: J’étudie depuis un an.'),
    ...ex21('n5',[['J’habite ici ___ 2020.','depuis','continua até hoje'],['Après ___ (manger, infinitivo passado), il est sorti.','avoir mangé','après + infinitivo passado']])),
  passo('31f','Leitura',texto(TEXTO31),ouvir(TEXTO31),
    ...ex21('nl',[['Vrai ou faux : elle parlait bien français en arrivant.','faux','Parlait à peine: mal falava.'],['Qui l’a accueillie ?','Hélène/la vétérinaire/la vétérinaire Hélène','La vétérinaire s’appelait Hélène.']]),
    livre('b11res','Resuma o texto em 50 palavras, com suas palavras.')),
  passo('31g','Diálogo',ouvir('Alors, ce stage, c’était comment ? Génial ! Au début, j’avais peur de me tromper. Et maintenant ? Maintenant, je me sens plus sûre de moi. Tu y retourneras ? Dès que j’aurai mon diplôme.'),
    texto('– Alors, ce stage, c’était comment ?\n– Génial ! Au début, j’avais peur de me tromper.\n– Et maintenant ?\n– Maintenant, je me sens plus sûre de moi.\n– Tu y retourneras ?\n– Dès que j’aurai mon diplôme.'),
    livre('b11dial','Escreva um diálogo sobre uma experiência sua.')),
  passo('31h','🏁 Prova final (mínimo 70%)',...prova31())];
}
