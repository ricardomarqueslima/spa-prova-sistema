// Banco de Questões da Prova de Português
const questionBank = [
  // COORDENADAS (8)
  {
    id: 1, type: 'Coordenada', typeClass: 'coordenada', source: 'Toda Matéria',
    text: 'Assinale a alternativa que apresenta uma oração coordenada sindética:',
    options: [
      { letter: 'A', text: 'Na festa da Natália comemos, cantamos, dançamos a noite toda.' },
      { letter: 'B', text: 'Não beba quando está comendo, ficará com dores de estômago.' },
      { letter: 'C', text: 'O funcionário não quer trabalhar, aprender, estudar.' },
      { letter: 'D', text: 'Cheguei cedo, portanto terei de esperar a escola abrir.' }
    ],
    correct: 'D',
    explanation: 'As orações coordenadas sindéticas são ligadas por uma conjunção coordenativa. Na frase com "portanto", temos uma conjunção coordenativa conclusiva.'
  },
  {
    id: 2, type: 'Coordenada', typeClass: 'coordenada', source: 'Toda Matéria',
    text: 'Todas as alternativas apresentam uma conjunção coordenativa adversativa, EXCETO:',
    options: [
      { letter: 'A', text: 'Não queria ir para a faculdade, mas gostou do curso e do lugar.' },
      { letter: 'B', text: 'Ele trabalha muito, porém nunca guarda dinheiro.' },
      { letter: 'C', text: 'Demoramos para chegar na praia, pois estava muito trânsito.' },
      { letter: 'D', text: 'José gosta de cantar, contudo dança muito melhor.' }
    ],
    correct: 'C',
    explanation: 'O "pois" é uma conjunção coordenativa explicativa, e não adversativa. As conjunções adversativas são: mas, porém, contudo, todavia, no entanto.'
  },
  {
    id: 3, type: 'Coordenada', typeClass: 'coordenada', source: 'Toda Matéria',
    text: '"Eles estão brigando muito, logo irão se divorciar." A frase acima é uma oração coordenada:',
    options: [
      { letter: 'A', text: 'explicativa' },
      { letter: 'B', text: 'conclusiva' },
      { letter: 'C', text: 'alternativa' },
      { letter: 'D', text: 'adversativa' }
    ],
    correct: 'B',
    explanation: 'As orações coordenadas conclusivas expressam ideia de conclusão. Conjunções: logo, portanto, por isso, então, consequentemente.'
  },
  {
    id: 4, type: 'Coordenada', typeClass: 'coordenada', source: 'Toda Matéria',
    text: 'As orações coordenadas aditivas expressam a ideia de soma. A alternativa que NÃO apresenta essa ideia é:',
    options: [
      { letter: 'A', text: 'Gosta de museu, bem como de teatro.' },
      { letter: 'B', text: 'Jéssica conheceu Portugal e Espanha.' },
      { letter: 'C', text: 'Ora gosta de pizza, ora gosta de hambúrguer.' },
      { letter: 'D', text: 'Não faz nem deixa ninguém fazer.' }
    ],
    correct: 'C',
    explanation: '"Ora...ora" expressa alternância/escolha, sendo coordenada alternativa. Conectivos aditivos: e, nem, bem como, como também.'
  },
  {
    id: 5, type: 'Coordenada', typeClass: 'coordenada', source: 'Toda Matéria',
    text: '"Faço todos os trabalhos de casa de manhã, _____ fico com a tarde livre." A lacuna NÃO pode ser substituída por:',
    options: [
      { letter: 'A', text: 'pois' },
      { letter: 'B', text: 'consequentemente' },
      { letter: 'C', text: 'contudo' },
      { letter: 'D', text: 'assim' }
    ],
    correct: 'C',
    explanation: 'A oração expressa conclusão. "Contudo" é adversativa (oposição) e não cabe no contexto. As outras são conclusivas.'
  },
  {
    id: 6, type: 'Coordenada', typeClass: 'coordenada', source: 'Toda Matéria',
    text: '"Não entendia, ou fingia não entender." A palavra destacada é uma conjunção coordenativa:',
    options: [
      { letter: 'A', text: 'aditiva' },
      { letter: 'B', text: 'adversativa' },
      { letter: 'C', text: 'explicativa' },
      { letter: 'D', text: 'alternativa' }
    ],
    correct: 'D',
    explanation: 'O "ou" é conjunção coordenativa alternativa, expressando alternância ou escolha entre possibilidades.'
  },
  {
    id: 7, type: 'Coordenada', typeClass: 'coordenada', source: 'FUVEST',
    text: 'Assinale o período composto por coordenação com oração coordenada sindética adversativa:',
    options: [
      { letter: 'A', text: 'A frustração cresce e a desesperança não cede.' },
      { letter: 'B', text: 'Sejamos francos.' },
      { letter: 'C', text: 'É ocioso pensar que nós temos riqueza suficiente.' },
      { letter: 'D', text: 'Somos irrelevantes como potência, mas representativos como população.' }
    ],
    correct: 'D',
    explanation: '"Mas" traz ideia de oposição/contraste. A) aditiva; B) período simples; C) subordinada.'
  },
  {
    id: 8, type: 'Coordenada', typeClass: 'coordenada', source: 'UNIMEP-SP',
    text: '"Mauro não estudou nada e foi aprovado." Apesar do "e", a oração é:',
    options: [
      { letter: 'A', text: 'adversativa' },
      { letter: 'B', text: 'conclusiva' },
      { letter: 'C', text: 'explicativa' },
      { letter: 'D', text: 'alternativa' }
    ],
    correct: 'A',
    explanation: 'O "e" pode ter valor de contraste (= mas, porém). Há oposição entre não estudar e ser aprovado.'
  },
  // SUBORDINADAS (8)
  {
    id: 9, type: 'Sub. Adjetiva', typeClass: 'adjetiva', source: 'Toda Matéria',
    text: 'Indique a alternativa com oração subordinada adjetiva:',
    options: [
      { letter: 'A', text: 'Os alunos ficarão motivados desde que as aulas sejam interativas.' },
      { letter: 'B', text: 'Os alunos querem uma coisa: que as aulas sejam interativas.' },
      { letter: 'C', text: 'Os professores que interagem motivam os alunos.' },
      { letter: 'D', text: 'As aulas são tão interativas, que os alunos ficam motivados.' }
    ],
    correct: 'C',
    explanation: '"Que interagem" é adjetiva restritiva (função de adjetivo). A) adverbial condicional; B) substantiva apositiva; D) adverbial consecutiva.'
  },
  {
    id: 10, type: 'Sub. Adverbial', typeClass: 'adverbial', source: 'Toda Matéria',
    text: 'Qual alternativa contém oração subordinada adverbial temporal?',
    options: [
      { letter: 'A', text: 'Mal chegamos ao cinema, o filme começou.' },
      { letter: 'B', text: 'É provável que a gente se atrase.' },
      { letter: 'C', text: 'As pessoas que chegam atrasadas atrapalham.' },
      { letter: 'D', text: 'Já que estamos atrasados, assistiremos a próxima sessão.' }
    ],
    correct: 'A',
    explanation: '"Mal chegamos" indica tempo. B) substantiva subjetiva; C) adjetiva restritiva; D) adverbial causal.'
  },
  {
    id: 11, type: 'Sub. Substantiva', typeClass: 'substantiva', source: 'Toda Matéria',
    text: '"Tenho certeza de que agora vamos aprender." A oração destacada é:',
    options: [
      { letter: 'A', text: 'subordinada adverbial temporal' },
      { letter: 'B', text: 'subordinada adverbial final' },
      { letter: 'C', text: 'subordinada substantiva objetiva indireta' },
      { letter: 'D', text: 'subordinada substantiva completiva nominal' }
    ],
    correct: 'D',
    explanation: 'Completa o sentido do substantivo "certeza" (complemento nominal).'
  },
  {
    id: 12, type: 'Sub. Substantiva', typeClass: 'substantiva', source: 'Toda Matéria',
    text: 'Indique a alternativa com oração subordinada substantiva:',
    options: [
      { letter: 'A', text: 'Nós, que somos super inteligentes, estamos entendendo.' },
      { letter: 'B', text: 'A verdade é que somos super inteligentes!' },
      { letter: 'C', text: 'À medida que estudamos, nos sentimos mais inteligentes.' },
      { letter: 'D', text: 'Acho que somos mais inteligentes do que eles.' }
    ],
    correct: 'B',
    explanation: 'Substantiva predicativa (predicativo do sujeito via verbo de ligação "é"). A) adjetiva explicativa; C) adverbial proporcional; D) adverbial comparativa.'
  },
  {
    id: 13, type: 'Sub. Substantiva', typeClass: 'substantiva', source: 'Toda Matéria',
    text: 'Assinale a oração subordinada substantiva predicativa:',
    options: [
      { letter: 'A', text: 'É fundamental que você treine.' },
      { letter: 'B', text: 'Lembre-se de que as regras devem ser cumpridas.' },
      { letter: 'C', text: 'Desejo que ele vença.' },
      { letter: 'D', text: 'Meu desejo é que ele seja o grande vencedor.' }
    ],
    correct: 'D',
    explanation: 'Predicativa: predicativo do sujeito "Meu desejo" via verbo "é". A) subjetiva; B) objetiva indireta; C) objetiva direta.'
  },
  {
    id: 14, type: 'Sub. Adjetiva', typeClass: 'adjetiva', source: 'Toda Matéria',
    text: 'Identifique a oração subordinada adjetiva restritiva:',
    options: [
      { letter: 'A', text: 'As pessoas que são felizes reclamam menos.' },
      { letter: 'B', text: 'É provável que elas reclamem.' },
      { letter: 'C', text: 'Reclamaram tanto, que fiquei com dor de cabeça.' },
      { letter: 'D', text: 'As pessoas, que são felizes, reclamam menos.' }
    ],
    correct: 'A',
    explanation: 'Sem vírgulas = restritiva (limita: só as pessoas felizes). B) substantiva subjetiva; C) adverbial consecutiva; D) adjetiva explicativa.'
  },
  {
    id: 15, type: 'Sub. Adverbial', typeClass: 'adverbial', source: 'Toda Matéria',
    text: '"Embora quisesse ficar, foi embora." A oração em destaque é:',
    options: [
      { letter: 'A', text: 'subordinada adverbial causal' },
      { letter: 'B', text: 'subordinada adverbial concessiva' },
      { letter: 'C', text: 'subordinada adverbial temporal' },
      { letter: 'D', text: 'subordinada adverbial consecutiva' }
    ],
    correct: 'B',
    explanation: 'Concessiva: "embora" indica quebra de expectativa/concessão.'
  },
  {
    id: 16, type: 'Sub. Adverbial', typeClass: 'adverbial', source: 'Toda Matéria',
    text: 'Identifique a oração subordinada adverbial consecutiva:',
    options: [
      { letter: 'A', text: 'Esta matéria é difícil tanto quanto aquela.' },
      { letter: 'B', text: 'Mal o professor chegou, os alunos se sentaram.' },
      { letter: 'C', text: 'Brincou tanto que capotou.' },
      { letter: 'D', text: 'Preciso de mais um cobertor para não sentir frio.' }
    ],
    correct: 'C',
    explanation: 'Consecutiva: expressa consequência (resultado de brincar muito). A) comparativa; B) temporal; D) final.'
  }
];

module.exports = questionBank;
