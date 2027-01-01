/* Módulo A2.1: contar o passado. Usa passo, tabela, ouvir, exerc e livre */
const ex21=(pre,lista)=>lista.map(([q,a,pq],i)=>exerc(pre+i,q,a.split('/'),pq));
const TEXTO21=`L’été dernier, je suis partie à Florianópolis avec deux amies. Nous avons pris l’avion très tôt. Quand nous sommes arrivées, il pleuvait et nous étions fatiguées. Le lendemain, il faisait beau. Nous avons visité une petite plage où il n’y avait presque personne. J’ai nagé, mes amies ont dormi au soleil. Le soir, nous avons mangé du poisson dans un restaurant. Je n’ai pas bu de vin, mais j’ai goûté une glace délicieuse. Le dernier jour, j’ai trouvé un petit chat dans la rue. Il avait faim. Je lui ai donné à manger et une voisine l’a adopté.`;
const AUDIO21=`Salut, c’est Léa. Hier, je ne suis pas venue au cours parce que mon chien était malade. Je suis allée chez le vétérinaire à neuf heures. Il a mangé du chocolat ! Maintenant, il va mieux. Tu peux m’envoyer tes notes ?`;

const PROVA21=[
 ['Áudio 1. Pourquoi Léa n’est pas venue au cours ? (Parce que son chien…)','était malade/parce que son chien était malade'],
 ['Áudio 2. Où est-elle allée ? (chez…)','chez le vétérinaire/le vétérinaire'],
 ['Áudio 3. Qu’est-ce que le chien a mangé ?','du chocolat/le chocolat/chocolat/il a mangé du chocolat'],
 ['Texto 1. Quel temps faisait-il à l’arrivée ? (Il…)','il pleuvait/pleuvait'],
 ['Texto 2. Qui a adopté le chat ?','une voisine/la voisine'],
 ['Nous ___ (finir) tard.','avons fini'],
 ['Elles ___ (partir) à midi.','sont parties'],
 ['Tu ___ (faire) tes devoirs ?','as fait'],
 ['Quand j’___ (être) petite, j’avais un lapin.','étais'],
 ['Je regardais la télé quand tu ___ (arriver, homem).','es arrivé'],
 ['Je n’ai pas mangé ___ viande.','de'],
 ['Elle s’est ___ (lever) à six heures.','levée']];

function prova21(){
  const p=PF(),saida=el('p',{role:'status',style:'white-space:pre-wrap;font-weight:600'});
  return [el('div',{},el('p',{textContent:'Ouça até 2 vezes, sem ver o texto.'}),ouvir(AUDIO21)),
    ...PROVA21.map(([q],i)=>el('div',{},el('p',{textContent:`${i+1}. ${q}`}),el('input',{value:p.r['pv'+i]||'',ariaLabel:q,autocapitalize:'off',spellcheck:false,oninput:e=>{p.r['pv'+i]=e.target.value;saida.textContent='';salvar()}}))),
    bt('Corrigir prova',()=>{const erros=PROVA21.map(([,a],i)=>{const as=a.split('/');return as.map(limpa).includes(limpa(p.r['pv'+i]||''))?'':`${i+1}: ${as[0]}`}).filter(Boolean),n=PROVA21.length-erros.length,pc=Math.round(100*n/PROVA21.length);
      saida.textContent=`${n}/${PROVA21.length} (${pc}%). ${pc>=70?'Compreensão e gramática: aprovada. Falta corrigir a produção.':'Abaixo de 70%: revise e refaça.'}\n${erros.join('\n')}`},'p'),saida,
    livre('pvE','Produção escrita: conte um fim de semana (80 a 100 palavras), com passé composé e imparfait.'),
    livre('pvO','Produção oral: com o ditado do celular, fale 1 minuto sobre suas últimas férias.'),
    bt('📋 Copiar produção para correção',e=>navigator.clipboard?.writeText(`Corrija como professor de francês (nível A2). Dê nota de 0 a 100 para escrita e oral (texto ditado) e explique os erros em português.\nEscrita: ${p.r.pvE||''}\nOral: ${p.r.pvO||''}`).then(()=>e.target.textContent='Copiado ✓').catch(()=>alerta('Não consegui copiar.')))];
}

function a21Tela(){
  const intro=card('A2.1: contar o passado','');intro.append(texto('Cerca de 24 h (4 semanas de 6 h). Faça os passos em ordem e refaça os exercícios dias depois.'));intro.classList.add('full');
  return [intro,
  passo('21a','Lição 1: passé composé com avoir',
    texto('Ação terminada. avoir no presente + particípio.\n-er → é (parlé); -ir → i (fini); -re → u (vendu).\nIrregulares: fait, pris, vu, bu, eu, été, lu, dit, mis, ouvert.\nNegação em volta do auxiliar: Je n’ai pas vu.'),
    ...ex21('l1',[['J’___ (manger) une pomme.','ai mangé','avoir + -é'],['Ils ___ (prendre) le métro.','ont pris','prendre → pris'],['Negue: Nous avons vu le film.','Nous n’avons pas vu le film','ne…pas envolve o auxiliar']])),
  passo('21b','Lição 2: passé composé com être',
    texto('Verbos de movimento e mudança: aller, venir, arriver, partir, entrer, sortir, monter, descendre, naître, mourir, rester, tomber, retourner. E todos os pronominais.\nSem objeto direto, o particípio de movimento concorda com o sujeito: elle est sortie, ils sont sortis.\nPronominais: elle s’est levée; mas elle s’est lavé les mains (o objeto vem depois).'),
    ...ex21('l2',[['Elle ___ (naître) en mai.','est née','naître → né(e)'],['Mes frères ___ (rester) ici.','sont restés','masculino plural: -s'],['Je ___ (se coucher, mulher) tard.','me suis couchée','pronome + être + concordância']])),
  passo('21c','Lição 3: imparfait',
    texto('Radical de nous no presente + ais, ais, ait, ions, iez, aient. Exceção: être → j’étais.\nPara descrição, clima, idade, sentimentos e hábitos.'),
    tabela(['faire','avoir','être'],[['je faisais','j’avais','j’étais'],['nous faisions','nous avions','nous étions']]),
    ...ex21('l3',[['Il ___ (faire) froid.','faisait','radical fais-'],['Nous ___ (aller) à la mer chaque été.','allions','hábito']])),
  passo('21d','Lição 4: imparfait ou passé composé?',
    texto('Imparfait: o cenário (como era). Passé composé: o acontecimento (o que houve).\nIl pleuvait quand je suis sortie.\nPistas: d’habitude, souvent → imparfait; soudain, un jour → em geral passé composé.'),
    ...ex21('l4',[['Je dormais quand le téléphone ___ (sonner).','a sonné','acontecimento'],['Avant, elle ___ (habiter) à Lyon.','habitait','situação passada']])),
  passo('21e','Leitura',texto(TEXTO21),ouvir(TEXTO21),
    ...ex21('le',[['Avec qui est-elle partie ? (Avec…)','avec deux amies/deux amies','primeira frase'],['Vrai ou faux : elle a bu du vin.','faux','Je n’ai pas bu de vin.']]),
    livre('a21res','Copie 3 verbos no imparfait e explique por que estão nesse tempo.')),
  passo('21f','Diálogo',ouvir('Qu’est-ce que tu as fait ce week-end ? Je suis allée chez mes parents. C’était bien ? Oui, très calme. Et toi ? Moi, je suis resté à la maison parce que j’étais fatigué.'),
    texto('– Qu’est-ce que tu as fait ce week-end ?\n– Je suis allée chez mes parents.\n– C’était bien ?\n– Oui, très calme. Et toi ?\n– Moi, je suis resté à la maison parce que j’étais fatigué.'),
    livre('a21dial','Escreva sua própria versão do diálogo.')),
  passo('21g','🏁 Prova final (mínimo 70%)',...prova21())];
}
