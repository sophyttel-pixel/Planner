/* Meu plano (A1 → DELF B2) e Aula 1. Usa os helpers do index.html */
const MODS=[['A1 revisão','apresentar-se e falar da rotina',10],['A2.1','contar o passado',24],['A2.2','usar pronomes, fazer planos e pedidos',22],['B1.1','narrar experiências (passado e futuro)',60],['B1.2','dar opinião e conselhos (conditionnel, subjonctif)',60],['B1.3','entender notícias e resumir',60],['B2.1','argumentar com conectores',70],['B2.2','debater e analisar textos complexos',70],['B2.3','fazer o DELF B2, com simulados',60]];
const PF=()=>{const p=F().plano||(F().plano={});p.h||=6;p.ok||={};p.r||={};return p};
function tabela(cab,linhas){const tr=(l,t)=>el('tr',{},...l.map(x=>el(t,{textContent:x,style:'text-align:left;padding:6px;border-bottom:1px solid var(--rosa);vertical-align:top'})));
  return el('div',{style:'overflow-x:auto;margin:8px 0'},el('table',{style:'width:100%;border-collapse:collapse;font-size:.9rem'},tr(cab,'th'),...linhas.map(l=>tr(l,'td'))))}
const ouvir=t=>bt('🔊 Ouvir',()=>{const s=window.speechSynthesis;if(!s)return alerta('Este aparelho não lê em voz alta.');s.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=.8;s.speak(u)});
const passo=(k,t,...f)=>{const d=recolhe('a1'+k,t,...f);d.className='c full';return d};

function planoTela(){
  const p=PF(),total=MODS.reduce((s,m)=>s+m[2],0),feito=MODS.reduce((s,m,i)=>s+(p.ok[i]?m[2]:0),0);
  let soma=0;
  const fim=h=>new Date(2027,0,3+7*Math.ceil(h/p.h)).toLocaleDateString('pt-BR',{month:'short',year:'numeric'});
  const diag=card('🔎 Seu diagnóstico: A2 inicial, com lacunas',
    texto('Sua leitura está melhor que sua escrita. Escuta e fala ainda não foram avaliadas.\nPontos fortes: pronomes relativos (4 de 4), partitivos e ideia geral de textos simples.'),
    tabela(['Questão','O que revisar'],[['1 e 6','Passé composé: não esqueça o auxiliar; com être, o particípio concorda (você: feminino). Atenção aos acentos.'],['2','Depois da negação, o partitivo muda.'],['3 e 4','lui, y, en; imparfait × passé composé.'],['5','Faltou parte dos motivos nas duas respostas.'],['6','Elisão antes de vogal; piscine é feminino.'],['7 e 9','Futur, conditionnel e subjonctif.'],['10','O trabalho remoto economiza tempo; a desvantagem é outra. Rares sont ceux qui = poucos são os que.']]));
  const ritmo=card('⏱️ Seu ritmo',texto('Faltam cerca de 435 h para o B2. Em 6 meses com 6 h por semana seriam só 156 h (meio do B1).'),
    el('div',{style:'display:flex;flex-wrap:wrap;gap:8px'},...[[6,'6 h: uns 17 meses (recomendado)'],[17,'17 h: uns 6 meses']].map(([h,t])=>bt(t,()=>{p.h=h;mudar()},p.h===h?'p':''))),
    texto('Atenção: a aba Semana segue um cronograma intensivo de 25 semanas, que não cabe em 6 h semanais. Para este ritmo, guie-se por este plano.'));
  const mods=card('🗺️ Programação',texto(`${feito} de ${total} h concluídas. Avance com 70% ou mais na prova do módulo (compreender e produzir, oral e escrito).`),el('progress',{value:feito,max:total,style:'width:100%',ariaLabel:'Horas concluídas'}),
    ...MODS.map(([n,o,h],i)=>{soma+=h;return el('label',{className:'row'},el('input',{type:'checkbox',checked:!!p.ok[i],onchange:()=>{p.ok[i]?delete p.ok[i]:p.ok[i]=1;mudar()}}),el('span',{className:p.ok[i]?'done':''},el('b',{textContent:`${n} · ${h} h · até ${fim(soma)}`}),el('br'),'Ao final, você vai '+o+'.'))}));
  mods.classList.add('full');
  return [diag,ritmo,mods];
}

const limpa=t=>t.toLowerCase().replace(/’/g,"'").replace(/[.,!?;]/g,' ').replace(/\s+/g,' ').trim();
function exerc(k,pergunta,certas,porque){
  const p=PF(),saida=el('p',{role:'status',style:'white-space:pre-wrap;margin:4px 0 14px'});
  const i=el('input',{value:p.r[k]||'',ariaLabel:pergunta,autocapitalize:'off',spellcheck:false,oninput:e=>{p.r[k]=e.target.value;saida.textContent='';salvar()}});
  return el('div',{},el('p',{textContent:pergunta,style:'white-space:pre-wrap;font-weight:600'}),i,bt('Conferir',()=>{
    if(!i.value.trim())return saida.textContent='Escreva sua tentativa primeiro.';
    saida.textContent=(certas.map(limpa).includes(limpa(i.value))?'✅ Certo! ':'❌ Quase. Resposta: '+certas[0]+'\n')+porque}),saida);
}
function livre(k,pergunta){
  const p=PF();
  return el('div',{},el('p',{textContent:pergunta,style:'font-weight:600'}),el('textarea',{rows:5,value:p.r[k]||'',ariaLabel:pergunta,oninput:e=>{p.r[k]=e.target.value;salvar()}}));
}

const DIALOGO=[['Julien','Salut ! Tu t’appelles comment ?','Oi! Como você se chama?'],['Camille','Je m’appelle Camille. Et toi ?','Eu me chamo Camille. E você?'],['Julien','Julien. Tu es étudiante ?','Julien. Você é estudante?'],['Camille','Oui, je suis étudiante en médecine vétérinaire.','Sim, estudo medicina veterinária.'],['Julien','C’est chouette ! Tu as des animaux ?','Que legal! Você tem animais?'],['Camille','Oui, j’ai un chien. Je me lève tôt pour le promener.','Sim, tenho um cachorro. Acordo cedo para passear com ele.'],['Julien','Et après les cours ?','E depois das aulas?'],['Camille','Je vais à la salle de sport. Le soir, je révise et je me couche vers onze heures.','Vou à academia. À noite, reviso e me deito lá pelas onze.']];
const VOCAB=[['le chien','chiã','o cachorro','Mon chien est petit.'],['le chat','chá','o gato','Le chat dort.'],['le cours','cur','a aula','J’ai un cours à huit heures.'],['la salle de sport','sal dë spór','a academia','Je vais à la salle de sport.'],['la clinique','cli-nic','a clínica','La clinique ouvre tôt.'],['le stage','staj','o estágio','Je cherche un stage.'],['la bibliothèque','bi-bli-o-téc','a biblioteca','Je lis à la bibliothèque.'],['le petit-déjeuner','p’ti-dê-jë-nê','o café da manhã','Je prends le petit-déjeuner.'],['se lever','së lë-vê','levantar-se','Je me lève tôt.'],['se coucher','së cu-chê','deitar-se','Je me couche tard.'],['réviser','rê-vi-zê','revisar','Je révise le soir.'],['tôt / tard','tô / tar','cedo / tarde','Il est trop tard.']];

function aula1Tela(){
  const intro=card('Aula 1: me présenter et parler de ma routine',texto('Objetivo: ao final, você se apresenta e conta sua rotina em francês. Abra os passos em ordem: entenda, ouça, pratique.'));
  intro.classList.add('full');
  return [intro,
  passo(1,'1. Base: os verbos que você vai usar',
    tabela(['Pessoa','être (ser)','avoir (ter)','aller (ir)','se lever'],[['je','suis','ai (j’ai)','vais','me lève'],['tu','es','as','vas','te lèves'],['il / elle','est','a','va','se lève'],['nous','sommes','avons','allons','nous levons'],['vous','êtes','avez','allez','vous levez'],['ils / elles','sont','ont','vont','se lèvent']]),
    texto('Verbo pronominal leva um pronome que acompanha o sujeito: je me, tu te, il se, nous nous.\nNegação: ne e pas abraçam pronome e verbo: Je ne me couche pas tôt.\nIdade usa avoir: J’ai 20 ans (nunca “je suis”).\nProfissão sem artigo: Je suis étudiante.\nAntes de vogal ou h mudo há elisão: je → j’ (j’étudie).')),
  passo(2,'2. Revisão: passé composé e partitivos',
    texto('Passé composé = auxiliar no presente (avoir ou être) + particípio.\nNous avons acheté. (Compramos.)\nCom être (aller, venir, partir, pronominais…), o particípio concorda: il est allé, elle est allée.\n\nPartitivo (quantidade não definida): du (masc.), de la (fem.), de l’ (vogal), des (plural).\nNa negação vira de / d’: Je bois du thé → Je ne bois pas de thé.'),
    exerc('a1','a) Samedi dernier, je ___ (aller) au marché. Escreva só o verbo (você é mulher).',['suis allée'],'aller usa être, e o particípio ganha -e no feminino.'),
    exerc('a2','… avec ma mère et nous ___ (acheter) des fruits.',['avons acheté'],'acheter usa avoir: nous avons + acheté.'),
    exerc('a3','b) Je ne bois pas ___ café.',['de'],'Depois da negação, du vira de.'),
    exerc('a4','c) Corrija: Je etudie.',['J’étudie'],'Elisão antes de vogal, e étudier leva acento.'),
    exerc('a5','Corrija: Je suis allé au piscine.',['Je suis allée à la piscine'],'Concordância feminina; piscine é feminino: à la.'),
    exerc('a6','Corrija: Je suis alle a la fete.',['Je suis allée à la fête'],'Acentos: allée, à, fête.')),
  passo(3,'3. Diálogo (ouça e repita)',ouvir(DIALOGO.map(d=>d[1]).join(' ')),
    ...DIALOGO.map(([n,fr,pt])=>el('div',{},el('p',{},el('b',{textContent:n+' : '}),fr),el('div',{className:'row'},ouvir(fr),recolhe('tr'+fr,'Tradução',texto(pt)))))),
  passo(4,'4. Vocabulário',...VOCAB.map(([fr,som,pt,ex])=>el('div',{className:'row'},el('span',{},el('b',{textContent:fr}),` [${som}] = ${pt}`,el('br'),el('i',{textContent:ex})),ouvir(fr+'. '+ex)))),
  passo(5,'5. Pronúncia e armadilhas',
    texto('Consoantes finais costumam ser mudas: cours, tard, chat.\nLiaison (a consoante “cola” na vogal seguinte): vous‿avez e deux‿animaux, com som de z.\nRitmo: a força cai na última sílaba do grupo: je vais à la salle de SPORT.\n\nFalsos amigos: attendre = esperar; entendre = ouvir; assister à = presenciar.'),
    ouvir('Vous avez deux animaux. Je vais à la salle de sport.')),
  passo(6,'6. Exercícios',
    exerc('e1','A. Je ___ (se lever) à sept heures.',['me lève'],'je → me; lève tem acento grave.'),
    exerc('e2','Nous ___ (avoir) un chat.',['avons'],'nous avons.'),
    exerc('e3','Elle ___ (être) vétérinaire.',['est'],'elle est; profissão sem artigo.'),
    exerc('e4','B. Traduza: Eu tenho 22 anos. Não me deito cedo.',['J’ai 22 ans. Je ne me couche pas tôt','J’ai vingt-deux ans. Je ne me couche pas tôt'],'Idade com avoir; ne … pas em volta de “me couche”.'),
    exerc('e5','C. Reescreva com elle: Je me lève tôt et je vais à la clinique.',['Elle se lève tôt et elle va à la clinique','Elle se lève tôt et va à la clinique'],'me → se; vais → va.'),
    exerc('e6','D. Pourquoi Camille se lève tôt ?',['Pour promener son chien','Elle se lève tôt pour promener son chien','Parce qu’elle promène son chien'],'No diálogo: pour le promener. Se sua frase diz o mesmo, vale.'),
    exerc('e7','Qu’est-ce qu’elle fait le soir ?',['Elle révise et elle se couche vers onze heures','Elle révise et se couche vers onze heures','Le soir, elle révise et se couche vers onze heures'],'Passe os verbos de je para elle. Se o sentido é o mesmo, vale.'),
    livre('esc','E. Apresente-se e descreva seu dia em 5 frases.'),
    recolhe('mod','Ver um modelo (só depois de escrever)',texto('Je m’appelle Ana. J’ai 25 ans. Je me lève à sept heures. Après les cours, je vais à la bibliothèque. Je ne me couche pas tard.')),
    livre('oral','F. Responda em voz alta com o ditado do celular: Tu t’appelles comment ? Qu’est-ce que tu fais après les cours ?'),
    texto('O ditado mostra se você foi entendida, mas não avalia bem a pronúncia. Vale praticar também com um professor ou parceiro.'),
    bt('📋 Copiar minhas respostas para correção',e=>{const r=PF().r,t='Você é meu professor de francês (sou brasileira, nível A2). Corrija a Aula 1, explique cada erro e faça um resumo do meu progresso.\nE (escrita): '+(r.esc||'')+'\nF (oral): '+(r.oral||'')+'\nDemais: '+['a1','a2','a3','a4','a5','a6','e1','e2','e3','e4','e5','e6','e7'].map(k=>k+'='+(r[k]||'-')).join('; ');navigator.clipboard?.writeText(t).then(()=>e.target.textContent='Copiado ✓').catch(()=>alerta('Não consegui copiar.'))},'p')),
  passo(7,'7. Lição de casa',texto('• No YouTube, canal Easy French: veja um vídeo sobre la routine quotidienne e anote 3 expressões.\n• Faça uma atividade A1 no site TV5Monde “Apprendre le français”.'),livre('casa','Minhas 3 expressões'))];
}
