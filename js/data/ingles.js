// Perguntas originais. Unidade 2: família, profissões, aparência e roupa.
const o = (id, icon, label) => ({ id, icon, label });
const J = {
  fire: o('fire', '🧑‍🚒', 'firefighter'), police: o('police', '👮', 'police officer'), doc: o('doc', '🧑‍⚕️', 'doctor'),
  chef: o('chef', '🧑‍🍳', 'chef'), farm: o('farm', '🧑‍🌾', 'farmer'), teach: o('teach', '🧑‍🏫', 'teacher'),
  mech: o('mech', '🧑‍🔧', 'mechanic'),
};
const P = { hosp: o('hosp', '🏥', 'hospital'), school: o('school', '🏫', 'school'), farm: o('pfarm', '🐄', 'farm'), rest: o('rest', '🍽️', 'restaurant') };

export const missions = [
  {
    id: 'v-u2-jobs', mode: 'viagem', unit: 2, title: 'Quem faz o quê?', minutes: 5, book: '18',
    questions: [
      { id: 'v1-1', type: 'choice', skill: 'Listening', say: 'My uncle is a firefighter.', prompt: 'Qual é a profissão do tio?',
        options: [J.police, J.fire, J.chef], answer: 'fire', explain: 'firefighter = bombeiro' },
      { id: 'v1-2', type: 'choice', skill: 'Listening', say: 'My mother works in a restaurant. She is a chef.', prompt: 'Qual é a profissão da mãe?',
        options: [J.chef, J.teach, J.doc], answer: 'chef', explain: 'chef = cozinheira; works in a restaurant = trabalha num restaurante' },
      { id: 'v1-3', type: 'choice', skill: 'Listening', say: 'Emma is a doctor. Her brother is a farmer.', prompt: 'Qual é a profissão do irmão?',
        options: [J.doc, J.farm, J.police], answer: 'farm', explain: 'Ouviste duas profissões. "Her brother" = o irmão dela, e ele é farmer (agricultor).' },
      { id: 'v1-4', type: 'choice', skill: 'Listening', say: 'Tom works in a ...', prompt: 'A frase ficou a meio. Que tipo de palavra falta?',
        options: [o('lugar', '📍', 'um lugar'), o('pessoa', '🧑', 'uma pessoa'), o('cor', '🎨', 'uma cor')], answer: 'lugar',
        explain: 'Depois de "works in a" vem um lugar: hospital, school, restaurant…' },
      { id: 'v1-5', type: 'choice', skill: 'Listening', say: 'Anna is a nurse. She works in a hospital. Her sister is a teacher. She works in a school.', prompt: 'Onde trabalha a irmã?',
        options: [P.hosp, P.school, P.rest], answer: 'school', explain: 'Her sister = a irmã dela. Ela é teacher e trabalha numa school.' },
      { id: 'v1-6', type: 'choice', skill: 'Listening', say: 'My grandfather is a police officer. He has got a black hat.', prompt: 'Qual é a profissão do avô?',
        options: [J.mech, J.fire, J.police], answer: 'police', explain: 'São duas palavras: police officer = polícia' },
      { id: 'v1-7', type: 'choice', skill: 'Listening', say: 'She has got long, curly hair. She is wearing glasses.', prompt: 'O que é que ela está a usar?',
        options: [o('hat', '🎩', 'hat'), o('glasses', '👓', 'glasses'), o('scarf', '🧣', 'scarf')], answer: 'glasses', explain: 'She is wearing glasses = ela está a usar óculos' },
      { id: 'v1-8', type: 'choice', skill: 'Listening', say: 'Ben is wearing a blue T-shirt and trainers. His father is wearing a black coat.', prompt: 'O que é que o pai está a vestir?',
        options: [o('tshirt', '👕', 'T-shirt'), o('coat', '🧥', 'coat'), o('trainers', '👟', 'trainers')], answer: 'coat', explain: 'His father = o pai dele. coat = casaco; trainers = ténis' },
    ],
  },
  {
    id: 'c-u2-person', mode: 'casa', unit: 2, title: 'Descrever uma pessoa', minutes: 10, book: '19 e 20',
    questions: [
      { id: 'c1-1', hint: "Para dizer a idade, o inglês não usa o verbo ter. Pensa em como dizes a tua: I am 10 years old.", type: 'choice', skill: 'Grammar', prompt: 'Leo ___ 35 years old.',
        options: [o('is', '', 'is'), o('has', '', 'has got')], answer: 'is', explain: 'Em inglês, a idade usa o verbo to be: He is 35 years old. Em português dizemos "tem".' },
      { id: 'c1-2', hint: "Para falar de olhos e cabelo, usa-se o verbo ter: I have got brown eyes.", type: 'choice', skill: 'Grammar', prompt: 'Leo ___ green eyes.',
        options: [o('is', '', 'is'), o('isw', '', 'is wearing'), o('has', '', 'has got')], answer: 'has', explain: 'Olhos e cabelo: has got. He has got green eyes.' },
      { id: 'c1-3', hint: "É roupa que ele tem vestida agora: I am wearing a red T-shirt.", type: 'choice', skill: 'Grammar', prompt: 'Leo ___ a blue shirt.',
        options: [o('isw', '', 'is wearing'), o('is', '', 'is'), o('has', '', 'has')], answer: 'isw', explain: 'Roupa que tem vestida agora: is wearing.' },
      { id: 'c1-4', hint: "Começa por quem é (He), depois o verbo, e a idade no fim. Exemplo: I am 10 years old.", type: 'order', skill: 'Writing', prompt: 'Põe por ordem: Ele tem 35 anos.', words: ['years', 'He', '35', 'old', 'is'], answer: 'He is 35 years old', explain: 'He is + número + years old.' },
      { id: 'c1-5', hint: "Começa por He e pelo verbo ter. Depois: tamanho, cor e, no fim, hair. Exemplo: I have got long black hair.", type: 'order', skill: 'Writing', prompt: 'Põe por ordem: Ele tem cabelo castanho curto.', words: ['hair', 'got', 'short', 'He', 'brown', 'has'], answer: 'He has got short brown hair', explain: 'Tamanho, depois cor, depois hair: short brown hair.' },
      { id: 'c1-6', hint: "São duas palavras coladas: fogo (f _ _ _) + lutador (f _ _ _ _ _ _).", type: 'fill', skill: 'Vocabulary', prompt: 'Escreve em inglês: bombeiro', icon: '🧑‍🚒', accept: ['firefighter', 'a firefighter'], explain: 'firefighter = fire + fighter' },
      { id: 'c1-7', hint: "Em inglês, o dono vem primeiro, com 's no fim do nome. O cão da Ana = Ana's dog. No teclado do iPhone, o ' está na tecla 123.", type: 'fill', skill: 'Grammar', prompt: 'Completa em inglês. A irmã do Leo = ___ sister', accept: ["Leo's", "Leo's sister"], explain: "Nome + 's: Leo's sister." },
      { id: 'c1-8', hint: "Ela está a usar = She is w _ _ _ _ _ _. Depois: a + cor + roupa. Exemplo: I am wearing a red hat. Casaco = c _ _ t.", type: 'fill', skill: 'Writing', prompt: 'Escreve em inglês: Ela está a usar um casaco preto.', accept: ['She is wearing a black coat', 'She is wearing a black jacket'], explain: 'She is wearing a black coat. A cor vem antes da roupa.' },
      { id: 'c1-9', type: 'write', skill: 'Writing', prompt: 'Descreve o Leo em 5 frases. Podes escrever aqui ou no caderno.',
        facts: [['Name', 'Leo Grant'], ['Age', '35'], ['Job', 'firefighter'], ['Hair', 'short, brown'], ['Eyes', 'green'], ['Clothes', 'blue shirt, black boots']],
        model: 'His name is Leo Grant. He is 35 years old. He is a firefighter. He has got short brown hair and green eyes. He is wearing a blue shirt and black boots.',
        checklist: ['Idade com "He is…"', 'Profissão com "a": He is a…', 'Cabelo e olhos com "He has got…"', 'Roupa com "He is wearing…"', 'Maiúscula no início e ponto no fim'],
        explain: 'Compara com o modelo, frase a frase.' },
    ],
  },
];
