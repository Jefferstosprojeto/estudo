// Banco de prática das Unidades 1, 2 e 3 (perguntas originais).
// O vocabulário gera três perguntas por palavra: ouvir, ler e escrever.
// A gramática tem frases escritas à mão.

// ---------- vocabulário: [inglês, português, ícone, outras respostas aceites] ----------
const VOCAB = {
  1: {
    ordinals: [
      ['first', '1.º (primeiro)', '🥇'], ['second', '2.º (segundo)', '🥈'], ['third', '3.º (terceiro)', '🥉'],
      ['fourth', '4.º (quarto)', '4️⃣'], ['fifth', '5.º (quinto)', '5️⃣'], ['sixth', '6.º (sexto)', '6️⃣'],
      ['seventh', '7.º (sétimo)', '7️⃣'], ['eighth', '8.º (oitavo)', '8️⃣'], ['ninth', '9.º (nono)', '9️⃣'],
      ['tenth', '10.º (décimo)', '🔟'], ['twelfth', '12.º (décimo segundo)', '🕛'], ['twentieth', '20.º (vigésimo)', '🎯'],
    ],
    months: [
      ['January', 'janeiro', '❄️'], ['February', 'fevereiro', '💘'], ['March', 'março', '🌱'], ['April', 'abril', '🌧️'],
      ['May', 'maio', '🌸'], ['June', 'junho', '🌞'], ['July', 'julho', '🏖️'], ['August', 'agosto', '🍉'],
      ['September', 'setembro', '🎒'], ['October', 'outubro', '🎃'], ['November', 'novembro', '🍂'], ['December', 'dezembro', '🎄'],
    ],
    hello: [
      ['hello', 'olá', '👋', ['hi']], ['goodbye', 'adeus', '🙋', ['bye']], ['name', 'nome', '🏷️'], ['friend', 'amigo', '🤝'],
      ['birthday', 'aniversário', '🎂'], ['age', 'idade', '🔢'], ['email', 'email', '📧', ['e-mail']], ['party', 'festa', '🎉'],
      ['invitation', 'convite', '💌'], ['school', 'escola', '🏫'], ['class', 'turma', '👩‍🏫'], ['classmate', 'colega de turma', '🧒'],
    ],
  },
  2: {
    family: [
      ['mother', 'mãe', '👩', ['mum', 'mom']], ['father', 'pai', '👨', ['dad']], ['sister', 'irmã', '👧'], ['brother', 'irmão', '👦'],
      ['grandmother', 'avó', '👵', ['grandma', 'granny']], ['grandfather', 'avô', '👴', ['grandpa', 'granddad']], ['aunt', 'tia', '👩‍🦰'],
      ['uncle', 'tio', '🧔'], ['cousin', 'primo / prima', '🧑'], ['son', 'filho', '👶'], ['daughter', 'filha', '👧'],
      ['wife', 'mulher (esposa)', '👰'], ['husband', 'marido', '🤵'], ['parents', 'pais (mãe e pai)', '👫'],
    ],
    jobs: [
      ['firefighter', 'bombeiro', '🧑‍🚒'], ['police officer', 'polícia', '👮'], ['doctor', 'médico', '🧑‍⚕️'], ['nurse', 'enfermeiro', '💉'],
      ['chef', 'cozinheiro', '🧑‍🍳', ['cook']], ['farmer', 'agricultor', '🧑‍🌾'], ['teacher', 'professor', '🧑‍🏫'],
      ['mechanic', 'mecânico', '🧑‍🔧'], ['vet', 'veterinário', '🐶'], ['pilot', 'piloto', '🧑‍✈️'], ['singer', 'cantor', '🎤'],
      ['football player', 'jogador de futebol', '⚽', ['footballer', 'soccer player']],
    ],
    looks: [
      ['tall', 'alto', '🦒'], ['short', 'baixo', '🐭'], ['curly hair', 'cabelo encaracolado', '🌀'], ['straight hair', 'cabelo liso', '📏'],
      ['blond hair', 'cabelo loiro', '👱', ['blonde hair']], ['dark hair', 'cabelo escuro', '🖤'], ['blue eyes', 'olhos azuis', '🔵'],
      ['brown eyes', 'olhos castanhos', '🟤'], ['glasses', 'óculos', '👓'], ['beard', 'barba', '🧔'], ['young', 'jovem', '🧒'], ['old', 'velho', '🧓'],
    ],
    personality: [
      ['kind', 'simpático (bondoso)', '💗'], ['funny', 'engraçado', '😂'], ['friendly', 'amigável', '🤗'], ['shy', 'tímido', '🙈'],
      ['lazy', 'preguiçoso', '🦥'], ['clever', 'inteligente', '🧠', ['smart']], ['brave', 'corajoso', '🦁'], ['noisy', 'barulhento', '📢'],
      ['quiet', 'calado (sossegado)', '🤫'], ['happy', 'feliz', '😊'],
    ],
    clothes: [
      ['T-shirt', 'T-shirt', '👕', ['tshirt', 't shirt']], ['jeans', 'calças de ganga', '👖'], ['dress', 'vestido', '👗'], ['skirt', 'saia', ''],
      ['coat', 'casaco comprido', '🧥'], ['jumper', 'camisola', '🧶', ['sweater']], ['shoes', 'sapatos', '👞'], ['trainers', 'ténis', '👟', ['sneakers']],
      ['hat', 'chapéu', '👒'], ['scarf', 'cachecol', '🧣'], ['shorts', 'calções', '🩳'], ['socks', 'meias', '🧦'], ['cap', 'boné', '🧢'],
    ],
  },
  3: {
    rooms: [
      ['bedroom', 'quarto', '🛏️'], ['bathroom', 'casa de banho', '🛁'], ['kitchen', 'cozinha', '🍳'], ['living room', 'sala de estar', '🛋️', ['sitting room', 'lounge']],
      ['dining room', 'sala de jantar', '🍽️'], ['garden', 'jardim', '🌳'], ['garage', 'garagem', '🚗'], ['hall', 'entrada (hall)', '🚪'],
      ['stairs', 'escadas', '🪜'], ['attic', 'sótão', '🏚️'], ['balcony', 'varanda', '🌇'],
    ],
    furniture: [
      ['bed', 'cama', '🛏️'], ['wardrobe', 'roupeiro', '🚪'], ['sofa', 'sofá', '🛋️', ['couch']], ['armchair', 'cadeirão', '💺'],
      ['table', 'mesa', '🪑'], ['chair', 'cadeira', '🪑'], ['lamp', 'candeeiro', '💡'], ['shelf', 'prateleira', '📚'], ['desk', 'secretária (mesa de estudo)', '🖥️'],
      ['fridge', 'frigorífico', '🧊'], ['cooker', 'fogão', '🔥', ['stove']], ['sink', 'lava-loiça', '🚰'], ['shower', 'chuveiro', '🚿'],
      ['mirror', 'espelho', '🪞'], ['carpet', 'tapete', '🟫', ['rug']], ['cupboard', 'armário', '🗄️'], ['window', 'janela', '🪟'], ['door', 'porta', '🚪'],
    ],
    activities: [
      ['cooking', 'a cozinhar', '🍳'], ['washing the dishes', 'a lavar a loiça', '🍽️', ['doing the dishes']], ['watching TV', 'a ver televisão', '📺', ['watching tv']],
      ['reading a book', 'a ler um livro', '📖'], ['sleeping', 'a dormir', '😴'], ['playing video games', 'a jogar videojogos', '🎮', ['playing videogames']],
      ['making the bed', 'a fazer a cama', '🛏️'], ['tidying my room', 'a arrumar o meu quarto', '🧹', ['tidying the room']],
      ['having a shower', 'a tomar duche', '🚿', ['taking a shower']], ['doing homework', 'a fazer os trabalhos de casa', '✏️', ['doing my homework']],
      ['listening to music', 'a ouvir música', '🎧'], ['eating', 'a comer', '🥪'],
    ],
  },
};

// Nome de cada assunto: usado nas perguntas e na explicação.
export const practiceTopics = {
  ordinals: { name: 'Números ordinais', rule: 'Dizem a posição ou o dia do mês. Quase todos acabam em th:',
    examples: [['the first day', 'o primeiro dia (1st)'], ['my tenth birthday', 'o meu décimo aniversário (10th)'], ['on the 3rd of May', 'a 3 de maio']] },
  months: { name: 'Meses', rule: 'Em inglês, os meses escrevem-se sempre com letra grande:',
    examples: [['My birthday is in June.', 'O meu aniversário é em junho.'], ['on the 5th of October', 'a 5 de outubro']] },
  hello: { name: 'Apresentar-me', rule: 'Para te apresentares usas o verbo to be:',
    examples: [['My name is Arthur.', 'O meu nome é Arthur.'], ["I'm ten years old.", 'Tenho dez anos (em inglês: sou dez anos).']] },
  tobe: { name: 'Verbo to be', rule: 'Ser ou estar. Muda com a pessoa:',
    examples: [['I am', 'eu sou / estou'], ['he is, she is, it is', 'ele, ela é'], ['you are, we are, they are', 'tu és, nós somos, eles são'], ['She is not here.', 'Na negativa junta-se not.']] },
  determiners: { name: 'My, your, his, her…', rule: 'Dizem de quem é. Vêm antes da coisa:',
    examples: [['my bag', 'o meu saco'], ['his bike / her bike', 'a bicicleta dele / dela'], ['our house, their dog', 'a nossa casa, o cão deles']] },
  family: { name: 'A família', rule: 'Aprende as palavras aos pares:',
    examples: [['mother, father', 'mãe, pai'], ['aunt, uncle', 'tia, tio'], ['son, daughter', 'filho, filha']] },
  jobs: { name: 'Profissões', rule: 'Muitas profissões acabam em er:',
    examples: [['teacher', 'professor'], ['farmer', 'agricultor'], ['She is a doctor.', 'Antes da profissão vem a ou an.']] },
  looks: { name: 'Aparência', rule: 'Para olhos e cabelo usa-se has got. Para alto e baixo, is:',
    examples: [['She has got curly hair.', 'Ela tem cabelo encaracolado.'], ['He is tall.', 'Ele é alto.']] },
  personality: { name: 'Personalidade', rule: 'Com o verbo to be:',
    examples: [['My brother is funny.', 'O meu irmão é engraçado.'], ['I am not shy.', 'Não sou tímido.']] },
  clothes: { name: 'Roupa', rule: 'A cor vem antes da roupa:',
    examples: [['a red cap', 'um boné vermelho'], ['He is wearing jeans.', 'Ele está a usar calças de ganga.']] },
  possessive: { name: "Possessivo ('s)", rule: "O dono vem primeiro, com 's no fim do nome:",
    examples: [["Ana's dog", 'o cão da Ana'], ["my dad's car", 'o carro do meu pai']] },
  have: { name: 'Have got (ter)', rule: 'I, you, we, they: have got. He, she, it: has got.',
    examples: [['I have got a ball.', 'Eu tenho uma bola.'], ['She has got a cat.', 'Ela tem um gato.'], ["He hasn't got a dog.", 'Ele não tem cão.']] },
  plurals: { name: 'Plurais', rule: 'Normalmente junta-se s. Mas há palavras especiais:',
    examples: [['box → boxes', 'acaba em x, s, sh, ch: es'], ['baby → babies', 'consoante + y: ies'], ['child → children', 'irregular']] },
  pronouns: { name: 'Mine, yours, his…', rule: 'Substituem "o meu livro", "o teu livro"… e ficam sozinhos no fim:',
    examples: [['This book is mine.', 'Este livro é meu.'], ['Is this pen yours?', 'Esta caneta é tua?']] },
  rooms: { name: 'Partes da casa', rule: 'Muitas acabam em room (divisão):',
    examples: [['bedroom', 'quarto'], ['bathroom', 'casa de banho']] },
  furniture: { name: 'Móveis e objetos', rule: 'Aprende-os pela divisão onde estão:',
    examples: [['kitchen: fridge, cooker, sink', 'cozinha: frigorífico, fogão, lava-loiça'], ['bedroom: bed, wardrobe, desk', 'quarto: cama, roupeiro, secretária']] },
  activities: { name: 'Atividades em casa', rule: 'O que estás a fazer agora acaba em ing:',
    examples: [['cooking', 'a cozinhar'], ['watching TV', 'a ver televisão']] },
  there: { name: 'There is / There are', rule: 'Dizer o que há. Uma coisa: there is. Várias: there are.',
    examples: [['There is a lamp on the desk.', 'Há um candeeiro na secretária.'], ['There are two chairs.', 'Há duas cadeiras.'], ["There isn't a garage.", 'Não há garagem.']] },
  prep: { name: 'Onde está?', rule: 'Palavras que dizem onde está uma coisa:',
    examples: [['on the table', 'em cima da mesa'], ['under the bed', 'debaixo da cama'], ['next to the door', 'ao lado da porta'], ['behind the sofa', 'atrás do sofá']] },
  continuous: { name: 'Present continuous', rule: 'O que está a acontecer agora: am / is / are + verbo com ing.',
    examples: [['I am reading.', 'Estou a ler.'], ['She is cooking.', 'Ela está a cozinhar.'], ['They are not sleeping.', 'Eles não estão a dormir.']] },
};

// ---------- gramática ----------
// fill: [frase com ___, respostas, ajuda, explicação]
// order: [frase certa, explicação]
// listen: [frase ouvida, pergunta, [opções em português], índice certo, explicação]
const GRAMMAR = {
  1: {
    tobe: {
      fill: [
        ['I ___ ten years old.', ['am'], 'Com I usa-se sempre a mesma forma, de duas letras.', 'I am = eu sou / tenho (idade).'],
        ['My sister ___ twelve.', ['is'], 'My sister = she.', 'she is'],
        ['We ___ from Portugal.', ['are'], 'We = nós, várias pessoas.', 'we are'],
        ['Tom and Ben ___ friends.', ['are'], 'Duas pessoas = they.', 'they are'],
        ['It ___ my birthday today!', ['is'], 'It = uma coisa.', 'it is'],
        ['You ___ my best friend.', ['are'], 'Com you usa-se a mesma forma que com we e they.', 'you are'],
        ['I ___ not tired.', ['am'], 'A negativa só junta not.', 'I am not'],
        ['___ you eleven? Yes, I am.', ['are', 'Are'], 'Na pergunta, o verbo passa para a frente.', 'Are you…?'],
        ['___ he your brother? No, he isn\'t.', ['is', 'Is'], 'He = uma pessoa.', 'Is he…?'],
        ['They ___ at school now.', ['are'], 'They = eles.', 'they are'],
      ],
      order: [
        ['My name is Arthur', 'O nome vem no fim: My name is…'],
        ['I am ten years old', 'Idade: I am + número + years old.'],
        ['She is my best friend', 'she is + quem ela é.'],
        ['Are you from Portugal', 'Pergunta: o verbo vem primeiro.'],
        ['We are not in the same class', 'A negativa: are not.'],
      ],
      listen: [
        ['Hi! My name is Leo. I am eleven years old.', 'Quantos anos tem o Leo?', ['10', '11', '12'], 1, 'eleven = 11'],
        ['This is my friend Sara. She is ten.', 'Quem é a Sara?', ['a irmã', 'a amiga', 'a professora'], 1, 'my friend = a minha amiga'],
        ['We are in class five B.', 'Em que turma estão?', ['5.º B', '5.º D', '6.º B'], 0, 'five B = 5.º B'],
        ['I am not English. I am Portuguese.', 'De onde é?', ['Inglaterra', 'Portugal', 'Espanha'], 1, "I am not English = não sou inglês"],
      ],
    },
    determiners: {
      fill: [
        ['I have got a dog. ___ dog is brown.', ['my', 'My'], 'É o cão de "I".', 'I → my'],
        ['She has got a bike. ___ bike is red.', ['her', 'Her'], 'É a bicicleta dela.', 'she → her'],
        ['He has got a cat. ___ cat is black.', ['his', 'His'], 'É o gato dele.', 'he → his'],
        ['We have got a house. ___ house is big.', ['our', 'Our'], 'É a casa de nós.', 'we → our'],
        ['They have got a car. ___ car is new.', ['their', 'Their'], 'É o carro deles.', 'they → their'],
        ['You have got a ball. Is this ___ ball?', ['your'], 'É a bola de ti.', 'you → your'],
        ['The dog is eating ___ food.', ['its'], 'O dono é um animal (it). Sem apóstrofo!', "it → its (it's quer dizer it is)"],
        ['Mr Smith is ___ teacher. He teaches us.', ['our'], '"us" = nós.', 'we → our'],
      ],
      order: [
        ['This is my brother', 'This is + quem.'],
        ['Her name is Maria', 'Her name = o nome dela.'],
        ['What is your name', 'Pergunta: What is…'],
        ['Their house is very big', 'Their house = a casa deles.'],
      ],
      listen: [
        ['This is my sister. Her name is Rita.', 'Como se chama a irmã?', ['Rita', 'Rosa', 'Ana'], 0, 'Her name = o nome dela.'],
        ['My cousin has got a dog. His dog is called Max.', 'De quem é o cão Max?', ['da prima', 'do primo', 'do tio'], 1, 'His dog = o cão dele, por isso é um primo (rapaz).'],
        ['Our teacher is very nice.', 'De quem se fala?', ['do nosso professor', 'do meu pai', 'da tua amiga'], 0, 'our teacher = o nosso professor'],
      ],
    },
    ordinals: {
      fill: [
        ['January is the ___ month of the year.', ['first'], 'É o mês número 1.', '1st = first'],
        ['March is the ___ month.', ['third'], 'É o mês número 3. Este é irregular.', '3rd = third'],
        ['Today is my ___ birthday. I am ten!', ['tenth'], 'Número 10 + th.', '10th = tenth'],
        ['February is the ___ month.', ['second'], 'Número 2, irregular.', '2nd = second'],
        ['We are on the ___ floor. (5)', ['fifth'], 'Five muda: o v passa a f.', '5th = fifth'],
      ],
      order: [
        ['My birthday is on the second of May', 'on the + dia + of + mês'],
        ['December is the twelfth month', 'twelfth = 12.º'],
      ],
      listen: [
        ['My birthday is on the fourth of July.', 'Quando faz anos?', ['4 de julho', '14 de junho', '4 de junho'], 0, 'fourth = 4.º; July = julho'],
        ['Christmas is on the twenty-fifth of December.', 'Que dia é o Natal?', ['15 de dezembro', '25 de dezembro', '25 de novembro'], 1, 'twenty-fifth = 25.º'],
        ['The party is on the first of March.', 'Quando é a festa?', ['1 de março', '3 de maio', '1 de maio'], 0, 'first = 1.º; March = março'],
        ['I am in the third row.', 'Em que fila está?', ['1.ª', '2.ª', '3.ª'], 2, 'third = 3.º'],
      ],
    },
    hello: {
      fill: [
        ['Hello! My ___ is Maria.', ['name'], 'É como te chamas.', 'My name is… = O meu nome é…'],
        ['I ___ eleven years old.', ['am'], 'Idade usa o verbo to be.', 'I am eleven years old.'],
        ['Nice to ___ you!', ['meet'], 'Diz-se quando conheces alguém.', 'Nice to meet you = Prazer em conhecer-te.'],
        ['Come to my birthday ___ on Saturday!', ['party'], 'É uma festa.', 'birthday party = festa de anos'],
      ],
      order: [
        ['Nice to meet you', 'Prazer em conhecer-te.'],
        ['Come to my party on Saturday', 'Um convite: Come to my party…'],
        ['When is your birthday', 'Pergunta: When is…'],
      ],
      listen: [
        ['Come to my party! It is on Saturday at four o\'clock.', 'Quando é a festa?', ['sábado às 4', 'domingo às 4', 'sábado às 14'], 0, "Saturday = sábado; four o'clock = 4 horas"],
        ['Goodbye! See you tomorrow!', 'Quando se vão ver?', ['hoje', 'amanhã', 'sábado'], 1, 'tomorrow = amanhã'],
      ],
    },
  },
  2: {
    possessive: {
      fill: [
        ['The dog of Ana = Ana___ dog', ["'s"], "Junta apóstrofo e s ao nome.", "Ana's dog"],
        ['Leo is my mum___ brother. He is my uncle.', ["'s"], 'O irmão da mãe.', "my mum's brother = o irmão da minha mãe"],
        ['This is Tom___ bike.', ["'s"], 'A bicicleta do Tom.', "Tom's bike"],
        ['Sara is my dad___ sister. She is my aunt.', ["'s"], 'A irmã do pai.', "my dad's sister"],
        ['The ___ room is big. (the children)', ["children's"], "Plural irregular: junta 's.", "children's room"],
        ['My parents___ car is blue.', ["'"], "Plural com s: só se junta o apóstrofo.", "my parents' car"],
      ],
      order: [
        ["This is my sister's bag", "my sister's bag = o saco da minha irmã"],
        ["My father's name is João", "My father's name = o nome do meu pai"],
        ["Ben is Anna's brother", "Anna's brother = o irmão da Anna"],
      ],
      listen: [
        ["This is Peter. He is my mother's brother.", 'Quem é o Peter?', ['o tio', 'o avô', 'o primo'], 0, "my mother's brother = o irmão da mãe = uncle"],
        ["Lucy is my uncle's daughter.", 'Quem é a Lucy?', ['a tia', 'a prima', 'a irmã'], 1, "a filha do tio = cousin"],
        ["My father's mother is seventy.", 'Quem tem setenta anos?', ['a mãe', 'a avó', 'a tia'], 1, "a mãe do pai = grandmother"],
      ],
    },
    have: {
      fill: [
        ['I ___ got a brother and a sister.', ['have', "'ve"], 'Com I.', 'I have got'],
        ['She ___ got blue eyes.', ['has', "'s"], 'Com she.', 'she has got'],
        ['My cousins ___ got a big dog.', ['have'], 'My cousins = they.', 'they have got'],
        ['He ___ got a beard. (negativa)', ['hasn\'t', 'has not'], 'Negativa de has.', "he hasn't got"],
        ['___ you got a pet?', ['have', 'Have'], 'Pergunta: o verbo vem primeiro.', 'Have you got…?'],
        ['___ your sister got long hair? Yes, she has.', ['has', 'Has'], 'Sister = she.', 'Has she got…?'],
        ['We ___ got a garden. (negativa)', ["haven't", 'have not'], 'Negativa de have.', "we haven't got"],
        ['My dad ___ got short dark hair.', ['has', "'s"], 'My dad = he.', 'he has got'],
      ],
      order: [
        ['She has got long curly hair', 'Primeiro o comprimento, depois o tipo.'],
        ['I have got two cousins', 'I have got + o que tens.'],
        ['Have you got any brothers', 'Pergunta: Have you got…?'],
        ["He hasn't got a beard", "Negativa: hasn't got."],
      ],
      listen: [
        ['My brother has got short blond hair and brown eyes.', 'Como é o cabelo do irmão?', ['curto e loiro', 'comprido e escuro', 'curto e escuro'], 0, 'short = curto; blond = loiro'],
        ['I have got two sisters but I haven\'t got a brother.', 'Quantos irmãos rapazes tem?', ['nenhum', 'um', 'dois'], 0, "haven't got a brother = não tem irmão"],
        ['Grandma has got glasses and grey hair.', 'O que tem a avó?', ['óculos', 'barba', 'chapéu'], 0, 'glasses = óculos'],
        ['Has your cousin got a dog? Yes, he has.', 'O primo tem cão?', ['sim', 'não', 'não se sabe'], 0, 'Yes, he has = sim, tem.'],
      ],
    },
    plurals: {
      fill: [
        ['one box, two ___', ['boxes'], 'Acaba em x: junta-se es.', 'box → boxes'],
        ['one baby, three ___', ['babies'], 'Consoante + y: o y passa a i.', 'baby → babies'],
        ['one child, two ___', ['children'], 'Irregular. Começa igual: child…', 'child → children'],
        ['one man, four ___', ['men'], 'Irregular: muda uma vogal.', 'man → men'],
        ['one woman, two ___', ['women'], 'Como man.', 'woman → women'],
        ['one foot, two ___', ['feet'], 'Irregular: oo passa a ee.', 'foot → feet'],
        ['one tooth, many ___', ['teeth'], 'Como foot.', 'tooth → teeth'],
        ['one dress, two ___', ['dresses'], 'Acaba em ss.', 'dress → dresses'],
        ['one mouse, two ___', ['mice'], 'Irregular, muito diferente.', 'mouse → mice'],
        ['one watch, three ___', ['watches'], 'Acaba em ch.', 'watch → watches'],
      ],
      order: [['There are three children in my family', 'children = plural de child.']],
      listen: [['My aunt has got two babies.', 'Quantos bebés tem a tia?', ['1', '2', '3'], 1, 'two babies = dois bebés']],
    },
    pronouns: {
      fill: [
        ['This is my pen. It is ___.', ['mine'], 'De "I".', 'my pen → mine'],
        ['Is this your bag? Is it ___?', ['yours'], 'De "you".', 'your bag → yours'],
        ['That is her coat. It is ___.', ['hers'], 'De "she".', 'her coat → hers'],
        ['That is his ball. It is ___.', ['his'], 'De "he". Fica igual!', 'his ball → his'],
        ['This is our house. It is ___.', ['ours'], 'De "we".', 'our house → ours'],
        ['These are their shoes. They are ___.', ['theirs'], 'De "they".', 'their shoes → theirs'],
      ],
      order: [['The red cap is mine', 'mine fica no fim.'], ['Is this jumper yours', 'Pergunta: Is this … yours?']],
      listen: [["Is this your scarf? No, it isn't mine. It's my sister's.", 'De quem é o cachecol?', ['dele', 'da irmã', 'da mãe'], 1, "my sister's = da minha irmã"]],
    },
    clothes: {
      fill: [
        ['She is ___ a green dress.', ['wearing'], 'Roupa que tem vestida agora: verbo + ing.', 'is wearing = está a usar'],
        ['He ___ wearing a cap.', ['is', "'s"], 'He = uma pessoa.', 'he is wearing'],
        ['I am wearing a ___ T-shirt. (vermelha)', ['red'], 'A cor vem antes da roupa.', 'a red T-shirt'],
      ],
      order: [['He is wearing a blue jumper', 'cor antes da roupa'], ['My sister is wearing a long dress', 'long dress = vestido comprido']],
      listen: [
        ['Tom is wearing black shorts and white trainers.', 'De que cor são os calções?', ['brancos', 'pretos', 'azuis'], 1, 'black = preto'],
        ['My dad is wearing a grey coat and a red scarf.', 'O que é vermelho?', ['o casaco', 'o cachecol', 'o boné'], 1, 'red scarf = cachecol vermelho'],
      ],
    },
    personality: {
      fill: [
        ['My brother is very ___. He always makes me laugh.', ['funny'], 'Faz rir.', 'funny = engraçado'],
        ['She is ___. She doesn\'t talk much.', ['shy', 'quiet'], 'Fala pouco.', 'shy = tímido; quiet = calado'],
      ],
      order: [['My grandmother is very kind', 'very = muito'], ['I am not shy', 'negativa: am not']],
      listen: [
        ['My cousin is very clever. She is always reading.', 'Como é a prima?', ['inteligente', 'preguiçosa', 'barulhenta'], 0, 'clever = inteligente'],
        ['Our dog is very noisy. It barks all day.', 'Como é o cão?', ['calado', 'barulhento', 'tímido'], 1, 'noisy = barulhento'],
      ],
    },
  },
  3: {
    there: {
      fill: [
        ['There ___ a sofa in the living room.', ['is', "'s"], 'Uma coisa só.', 'there is + uma coisa'],
        ['There ___ two beds in my bedroom.', ['are'], 'Duas coisas.', 'there are + várias'],
        ['There ___ any chairs in the kitchen. (negativa)', ["aren't", 'are not'], 'Negativa de várias.', "there aren't any"],
        ['There ___ a garage. (negativa)', ["isn't", 'is not'], 'Negativa de uma.', "there isn't"],
        ['___ there a garden? Yes, there is.', ['is', 'Is'], 'Pergunta: o verbo vem primeiro.', 'Is there…?'],
        ['___ there any windows? Yes, there are.', ['are', 'Are'], 'Várias janelas.', 'Are there any…?'],
        ['There ___ three bathrooms in the house.', ['are'], 'Mais de uma.', 'there are'],
        ['There ___ a lamp on the desk.', ['is', "'s"], 'Uma coisa.', 'there is'],
      ],
      order: [
        ['There is a mirror in the bathroom', 'There is + coisa + lugar.'],
        ['There are four chairs in the kitchen', 'There are + número + coisas.'],
        ['Is there a TV in your bedroom', 'Pergunta: Is there…?'],
        ["There aren't any shelves in my room", "Negativa: there aren't any."],
      ],
      listen: [
        ['In my bedroom there is a bed, a desk and a big wardrobe.', 'O que NÃO está no quarto?', ['a cama', 'o sofá', 'o roupeiro'], 1, 'Não ouviste sofa.'],
        ['There are two bathrooms in our house.', 'Quantas casas de banho há?', ['1', '2', '3'], 1, 'two = 2'],
        ["There isn't a garden, but there is a balcony.", 'O que há?', ['jardim', 'varanda', 'garagem'], 1, 'balcony = varanda'],
        ['Is there a garage? No, there isn\'t.', 'Há garagem?', ['sim', 'não'], 1, "No, there isn't = não há."],
      ],
    },
    prep: {
      fill: [
        ['The cat is ___ the bed. (debaixo)', ['under'], 'Debaixo.', 'under = debaixo de'],
        ['The book is ___ the table. (em cima)', ['on'], 'Em cima, a tocar.', 'on = em cima de'],
        ['The shoes are ___ the wardrobe. (dentro)', ['in'], 'Dentro.', 'in = dentro de'],
        ['The lamp is ___ to the bed. (ao lado)', ['next'], 'Ao lado = … to.', 'next to = ao lado de'],
        ['The ball is ___ the sofa. (atrás)', ['behind'], 'Atrás.', 'behind = atrás de'],
        ['The car is in ___ of the house. (à frente)', ['front'], 'À frente = in … of.', 'in front of = à frente de'],
        ['The dog is ___ the chair and the table. (entre)', ['between'], 'Entre duas coisas.', 'between = entre'],
      ],
      order: [
        ['The cat is under the table', 'coisa + is + onde'],
        ['My bag is next to the door', 'next to = ao lado de'],
        ['The plates are in the cupboard', 'in = dentro de'],
      ],
      listen: [
        ['The keys are on the table, next to the lamp.', 'Onde estão as chaves?', ['em cima da mesa', 'debaixo da mesa', 'no armário'], 0, 'on the table = em cima da mesa'],
        ['Where is my ball? It\'s under your bed!', 'Onde está a bola?', ['debaixo da cama', 'em cima da cama', 'atrás do sofá'], 0, 'under = debaixo'],
        ['The cat is sleeping behind the sofa.', 'Onde está o gato?', ['à frente do sofá', 'atrás do sofá', 'no sofá'], 1, 'behind = atrás'],
        ['The garden is in front of the house.', 'Onde é o jardim?', ['atrás da casa', 'à frente da casa', 'ao lado da casa'], 1, 'in front of = à frente de'],
      ],
    },
    continuous: {
      fill: [
        ['I am ___ a book. (read)', ['reading'], 'Verbo + ing.', 'read → reading'],
        ['She ___ cooking dinner.', ['is', "'s"], 'She = uma pessoa.', 'she is cooking'],
        ['They ___ watching TV.', ['are', "'re"], 'They = várias pessoas.', 'they are watching'],
        ['He is ___ in the garden. (run)', ['running'], 'Run: dobra o n antes de ing.', 'run → running'],
        ['We are ___ the bed. (make)', ['making'], 'Make: o e desaparece.', 'make → making'],
        ['Mum is ___ a shower. (have)', ['having'], 'Have: o e desaparece.', 'have → having'],
        ['I am not ___. I am awake! (sleep)', ['sleeping'], 'Verbo + ing.', 'sleep → sleeping'],
        ['What ___ you doing? I am doing my homework.', ['are'], 'Com you.', 'What are you doing?'],
        ['Is Dad ___ the dishes? (wash)', ['washing'], 'Verbo + ing.', 'wash → washing'],
        ['The dog ___ playing in the garden.', ['is', "'s"], 'The dog = it.', 'it is playing'],
      ],
      order: [
        ['My brother is playing video games', 'is + verbo com ing'],
        ['What are you doing now', 'Pergunta: What are you doing?'],
        ['We are not watching TV', 'Negativa: are not + ing'],
        ['Dad is cooking in the kitchen', 'quem + is + ing + onde'],
      ],
      listen: [
        ['Mum is in the kitchen. She is cooking pasta.', 'O que está a mãe a fazer?', ['a cozinhar', 'a ler', 'a dormir'], 0, 'cooking = a cozinhar'],
        ['My sister is in her bedroom. She is listening to music.', 'O que faz a irmã?', ['a ver televisão', 'a ouvir música', 'a tomar duche'], 1, 'listening to music = a ouvir música'],
        ['Grandpa is sleeping on the sofa.', 'Onde está o avô?', ['na cama', 'no sofá', 'no jardim'], 1, 'on the sofa = no sofá'],
        ['The children are playing in the garden.', 'Onde estão as crianças?', ['no jardim', 'na garagem', 'no quarto'], 0, 'garden = jardim'],
        ['Dad is washing the car in the garage.', 'O que está o pai a lavar?', ['a loiça', 'o carro', 'o cão'], 1, 'washing the car = a lavar o carro'],
      ],
    },
  },
};

// ---------- montar as perguntas ----------
const rot = (arr, k) => arr.map((_, i) => arr[(i + k) % arr.length]);
const letters = w => w.replace(/[^a-z]/gi, '').length;
const opt = (id, icon, label) => ({ id, icon, label });

function vocabQuestions(unit, topic, list) {
  return list.flatMap(([en, pt, icon, alt = []], i) => {
    const pick = (j) => list[(i + j) % list.length];
    const others = [pick(1), pick(3 % list.length || 2)];
    const ptOpts = rot([opt('a', icon, pt), opt('b', others[0][2], others[0][1]), opt('c', others[1][2], others[1][1])], i % 3);
    const enOpts = rot([opt('a', '', en), opt('b', '', others[0][0]), opt('c', '', others[1][0])], (i + 1) % 3);
    const first = en[0].toLowerCase(), words = en.split(' ').length;
    return [
      { id: `p${unit}-${topic}-${i}-o`, unit, topic, type: 'choice', skill: 'Listening', say: en, prompt: 'Ouve. O que quer dizer?',
        options: ptOpts, answer: 'a', explain: `${en} = ${pt}` },
      { id: `p${unit}-${topic}-${i}-l`, unit, topic, type: 'choice', skill: 'Vocabulário', prompt: `Como se diz "${pt}" em inglês?`,
        options: enOpts, answer: 'a', explain: `${pt} = ${en}` },
      { id: `p${unit}-${topic}-${i}-e`, unit, topic, type: 'fill', skill: 'Writing', icon, prompt: `Escreve em inglês: ${pt}`,
        accept: [en, ...alt], hint: `Começa pela letra ${first.toUpperCase()}, tem ${letters(en)} letras${words > 1 ? ` e ${words} palavras` : ''}.`,
        explain: `${pt} = ${en}` },
    ];
  });
}

function grammarQuestions(unit, topic, g) {
  const out = [];
  (g.fill || []).forEach(([prompt, accept, hint, explain], i) => out.push(
    { id: `p${unit}-${topic}-g${i}`, unit, topic, type: 'fill', skill: 'Gramática', prompt: `Completa: ${prompt}`, accept, hint, explain }));
  (g.order || []).forEach(([answer, explain], i) => {
    const w = answer.split(' ');
    out.push({ id: `p${unit}-${topic}-o${i}`, unit, topic, type: 'order', skill: 'Writing', prompt: 'Põe as palavras por ordem.',
      words: rot(w, Math.ceil(w.length / 2)).reverse(), answer, hint: `Começa por "${w[0]}".`, explain });
  });
  (g.listen || []).forEach(([say, prompt, labels, right, explain], i) => out.push(
    { id: `p${unit}-${topic}-s${i}`, unit, topic, type: 'choice', skill: 'Listening', say, prompt,
      options: labels.map((label, j) => opt('x' + j, '', label)), answer: 'x' + right, explain }));
  return out;
}

export const practice = Object.fromEntries([1, 2, 3].map(u => [u, [
  ...Object.entries(VOCAB[u]).flatMap(([t, list]) => vocabQuestions(u, t, list)),
  ...Object.entries(GRAMMAR[u]).flatMap(([t, g]) => grammarQuestions(u, t, g)),
]]));

export const unitNames = { 1: 'Here we go!', 2: 'We are family', 3: 'Life at home' };
