/* Módulo A2.2: pronomes, planos e pedidos. Usa ex21 (a21.js) e os helpers de plano.js */
const TEXTO22=`Le mois prochain, je vais passer une semaine à Bordeaux. J’y vais avec mon frère. Nous avons déjà les billets : je les ai achetés hier. Ma tante habite là-bas. Je lui ai écrit et elle nous a invités chez elle. Elle a un grand jardin et trois chats. Elle en parle tout le temps ! Nous allons visiter le marché et goûter des spécialités. Mon frère voudrait aussi voir l’océan. C’est moins loin que Paris, et les hôtels sont moins chers, mais nous n’en avons pas besoin.`;
const AUDIO22=`Bonjour, ici la clinique des Lilas. Votre rendez-vous de mardi est déplacé à vendredi, à quinze heures. Apportez le carnet de santé de votre chien. Pourriez-vous nous rappeler pour confirmer ? Merci.`;

const PROVA22=[
 ['Áudio 1. Le rendez-vous est déplacé à quel jour ?','vendredi/à vendredi'],
 ['Áudio 2. À quelle heure ?','à quinze heures/quinze heures/15h/15 h/à 15h'],
 ['Áudio 3. Qu’est-ce qu’il faut apporter ? (le…)','carnet de santé/le carnet de santé/le carnet de santé du chien'],
 ['Texto 1. Avec qui va-t-elle à Bordeaux ? (Avec…)','avec son frère/son frère'],
 ['Texto 2. Combien de chats a la tante ?','trois/trois chats/3'],
 ['Tu vois Paul ? Oui, je ___ vois.','le'],
 ['Tu téléphones à tes amies ? Oui, je ___ téléphone.','leur'],
 ['Vous allez à la banque ? Oui, nous ___ allons.','y'],
 ['Tu as des frères ? Oui, j’___ ai deux.','en'],
 ['Demain, ils ___ déménager. (aller)','vont'],
 ['Je ___ un café, s’il vous plaît. (vouloir, polido)','voudrais'],
 ['Ce sac est moins cher ___ l’autre.','que']];

function prova22(){
  const p=PF(),saida=el('p',{role:'status',style:'white-space:pre-wrap;font-weight:600'});
  return [el('div',{},el('p',{textContent:'Ouça até 2 vezes.'}),ouvir(AUDIO22)),
    ...PROVA22.map(([q],i)=>el('div',{},el('p',{textContent:`${i+1}. ${q}`}),el('input',{value:p.r['pw'+i]||'',ariaLabel:q,autocapitalize:'off',spellcheck:false,oninput:e=>{p.r['pw'+i]=e.target.value;saida.textContent='';salvar()}}))),
    bt('Corrigir prova',()=>{const erros=PROVA22.flatMap(([,a],i)=>{const as=a.split('/');return as.map(limpa).includes(limpa(p.r['pw'+i]||''))?[]:[`${i+1}: ${as[0]}`]}),n=PROVA22.length-erros.length,pc=Math.round(100*n/PROVA22.length);
      saida.textContent=`${n}/${PROVA22.length} (${pc}%). ${pc>=70?'Compreensão e gramática: aprovada. Falta corrigir a produção.':'Abaixo de 70%: revise e refaça.'}\n${erros.join('\n')}`},'p'),saida,
    livre('pwE','Produção escrita: e-mail a um amigo contando seus planos de viagem e pedindo um favor (80 a 100 palavras).'),
    livre('pwO','Produção oral: com o ditado, simule por 1 minuto a marcação de uma consulta.'),
    bt('📋 Copiar produção para correção',e=>navigator.clipboard?.writeText(`Corrija como professor de francês (nível A2). Dê nota de 0 a 100 para escrita e oral (texto ditado) e explique os erros em português.\nEscrita: ${p.r.pwE||''}\nOral: ${p.r.pwO||''}`).then(()=>e.target.textContent='Copiado ✓').catch(()=>alerta('Não consegui copiar.')))];
}

function a22Tela(){
  const intro=card('A2.2: pronomes, planos e pedidos',texto('Cerca de 22 h (4 semanas). Faça os passos em ordem e refaça os exercícios dias depois.'));intro.classList.add('full');
  return [intro,
  passo('22a','Lição 1: pronomes diretos (COD)',
    texto('me, te, le, la, l’, nous, vous, les. Substituem algo sem preposição e vêm antes do verbo.\nJe vois Marie → Je la vois. Je ne la vois pas.\nCom infinitivo: Je vais la voir.\nNo passé composé o particípio concorda com o COD antes: Les fleurs ? Je les ai achetées.'),
    ...ex21('p1',[['Tu lis ce livre ? Oui, je ___ lis.','le','livre: masculino'],['Negue: Je les connais.','Je ne les connais pas','ne antes do pronome'],['La lettre ? Je l’ai ___ (écrire).','écrite','concorda com la lettre']])),
  passo('22b','Lição 2: pronomes indiretos (COI)',
    texto('me, te, lui, nous, vous, leur. Substituem à + pessoa.\nJe parle à Paul → Je lui parle.\nVerbos: téléphoner à, parler à, écrire à, répondre à, demander à, offrir à.\nlui vale para ele e ela. No COI não há concordância.'),
    ...ex21('p2',[['J’écris à ma mère → Je ___ écris.','lui','à + uma pessoa'],['Tu réponds aux clients ? Oui, je ___ réponds.','leur','à + várias pessoas']])),
  passo('22c','Lição 3: y e en',
    texto('y: lugar ou à + coisa. J’habite à Lyon → J’y habite. Je pense à mon examen → J’y pense.\nen: de + coisa, ou quantidade. Je reviens de Nice → J’en reviens. J’ai trois chats → J’en ai trois.'),
    ...ex21('p3',[['Tu vas au cinéma ? Oui, j’___ vais.','y','lugar'],['Tu manges des légumes ? Oui, j’___ mange.','en','partitivo']])),
  passo('22d','Lição 4: planos, pedidos e comparações',
    texto('Plano: aller no presente + infinitivo: Je vais partir.\nPedido polido: Je voudrais…, Pourriez-vous… ?\nImperativo: Viens ! Allons-y ! Ne le fais pas. Na afirmativa o pronome vem depois: Prends-le.\nComparação: plus / moins / aussi + adjetivo + que. bon → meilleur; bien → mieux.'),
    ...ex21('p4',[['Nous ___ visiter Rome. (aller)','allons','futuro próximo'],['___-vous répéter ? (pouvoir, polido)','Pourriez','conditionnel'],['Ce gâteau est ___ que l’autre. (bon, superior)','meilleur','nunca “plus bon”']])),
  passo('22e','Leitura',texto(TEXTO22),ouvir(TEXTO22),
    ...ex21('pl',[['Où habite la tante ? (À…)','à Bordeaux/Bordeaux','Ma tante habite là-bas.'],['Vrai ou faux : ils vont à l’hôtel.','faux','A tia os convidou.']]),
    livre('a22res','Ache 4 pronomes no texto e diga o que cada um substitui.')),
  passo('22f','Diálogo',ouvir('Bonjour, je voudrais réserver une table pour ce soir. Bien sûr. Vous serez combien ? Nous serons quatre. À quelle heure ? À vingt heures, si possible. C’est noté. À ce soir !'),
    texto('– Bonjour, je voudrais réserver une table pour ce soir.\n– Bien sûr. Vous serez combien ?\n– Nous serons quatre.\n– À quelle heure ?\n– À vingt heures, si possible.\n– C’est noté. À ce soir !'),
    livre('a22dial','Adapte o diálogo para marcar uma consulta veterinária.')),
  passo('22g','🏁 Prova final (mínimo 70%)',...prova22())];
}
