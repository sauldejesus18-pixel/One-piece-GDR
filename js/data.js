// Database Frutti del Diavolo, Stili Animazione (Frutto / Haki / Entrambi), Stato Capitano e Nemici
const FRUITS = {
  CANONICAL: [
    {
      id: "GOMU",
      name: "Gomu Gomu no Mi (Gomma)",
      color: "#ff6b6b",
      awakenedTitle: "GEAR SECOND + HAKI",
      specialSkill: "Gomu Gomu no Red Hawk",
      desc: "Corpo di gomma elastico. Animazioni: pugni elastici allungabili + fiamme e Haki nero-rosso."
    },
    {
      id: "MERA",
      name: "Mera Mera no Mi (Fuoco)",
      color: "#ff922b",
      awakenedTitle: "IMPERATORE DELLE FIAMME",
      specialSkill: "Hiken (Pugno di Fuoco)",
      desc: "Rogia del Fuoco. Animazioni: sfere infuocate, braci e colonne di fuoco infuse di Haki."
    },
    {
      id: "GORO",
      name: "Goro Goro no Mi (Fulmine)",
      color: "#fcc419",
      awakenedTitle: "FORMA AMARU (200M VOLT)",
      specialSkill: "El Thor (Giudizio Divino)",
      desc: "Rogia del Fulmine. Animazioni: scariche elettriche a zig-zag e saette dal cielo."
    },
    {
      id: "PHOENIX",
      name: "Tori Tori: Fenice (Mitologico)",
      color: "#339af0",
      awakenedTitle: "FENICE AZZURRA",
      specialSkill: "Fiamme della Rinascita",
      desc: "Zoo-Zoo Mitologico. Animazioni: vortici di fiamme blu rigeneranti e artigli eterei."
    }
  ],
  CUSTOM: [
    {
      id: "GRAVITY",
      name: "Kuro-Kuro no Mi (Gravità - Stadio 1)",
      color: "#845ef7",
      awakenedTitle: "SINGOLARITÀ GRAVITAZIONALE",
      specialSkill: "Black Hole Crush",
      desc: "Frutto Inedito: schiaccia i nemici con sfere gravitazionali viola e onde oscure."
    },
    {
      id: "CRYSTAL",
      name: "Kessho-Kessho no Mi (Cristallo - Stadio 1)",
      color: "#22b8cf",
      awakenedTitle: "ARMATURA DI DIAMANTE",
      specialSkill: "Pioggia di Lame Prismi",
      desc: "Frutto Inedito: scaglia lame di cristallo ciano e frammenti luminosi."
    },
    {
      id: "KINETIC",
      name: "Jikan-Jikan no Mi (Impulso - Stadio 1)",
      color: "#51cf66",
      awakenedTitle: "SOVRACCARICO CINETICO",
      specialSkill: "Onda d'Urto Zero",
      desc: "Frutto Inedito: rilascia anelli d'urto cinetici verdi ad altissima velocità."
    }
  ]
};

const playerState = {
  name: "Capitano",
  category: "NONE",
  fruitId: "HAKI_ONLY",
  fruitName: "Nessun Frutto",
  awakenedTitle: "HAKI DEL RE & ARMATURA",
  specialSkill: "Impatto Haki Supremo",
  canSwim: true,
  auraColor: "#ffd43b",
  berries: 0,
  bounty: 0,
  hp: 120,
  maxHp: 120,
  atb: 0,
  sp: 0,
  awakenedTurns: 0,
  x: 600,
  y: 420,
  lungeOffsetX: 0, // Scatto in avanti durante gli attacchi
  w: 22,
  h: 12,
  speed: 195,
  facing: 1,
  walkCycle: 0,
  flashTimer: 0
};

const WORLD = {
  width: 1200,
  height: 800,
  islandRect: { x: 140, y: 120, w: 920, h: 560 },
  grassRect: { x: 200, y: 170, w: 800, h: 460 }
};

const obstacles = [
  { type: "rock", x: 380, y: 310, w: 46, h: 26 },
  { type: "rock", x: 790, y: 470, w: 46, h: 26 },
  { type: "rock", x: 310, y: 510, w: 46, h: 26 },
  { type: "tree", x: 480, y: 230, w: 28, h: 16 },
  { type: "tree", x: 710, y: 250, w: 28, h: 16 },
  { type: "tree", x: 860, y: 330, w: 28, h: 16 },
  { type: "tree", x: 340, y: 390, w: 28, h: 16 },
  {
    type: "chest", id: "chest1", x: 600, y: 250, w: 34, h: 20,
    opened: false, berries: 1500,
    msg: "Hai aperto il forziere del pirata! +1.500 Berry e Mappa della Rotta!"
  },
  {
    type: "chest", id: "chest2", x: 910, y: 540, w: 34, h: 20,
    opened: false, berries: 3000,
    msg: "Tesoro nascosto sulla spiaggia! +3.000 Berry!"
  },
  {
    type: "sign", x: 540, y: 420, w: 24, h: 14,
    msg: "Cartello: 'Avvicinati ai Banditi o al Boss Higuma e premi AZIONE (o toccali) per combattere con Frutto e Haki!'"
  }
];

const enemies = [
  {
    id: "bandit_1",
    name: "Bandito di Montagna",
    isBoss: false,
    x: 420,
    y: 480,
    lungeOffsetX: 0,
    w: 22,
    h: 12,
    hp: 75,
    maxHp: 75,
    atk: 12,
    atb: 0,
    atbSpeed: 28,
    berriesReward: 2500,
    bountyReward: 500000,
    defeated: false,
    flashTimer: 0
  },
  {
    id: "boss_higuma",
    name: "Higuma (Boss Banditi)",
    isBoss: true,
    x: 760,
    y: 340,
    lungeOffsetX: 0,
    w: 24,
    h: 14,
    hp: 140,
    maxHp: 140,
    atk: 18,
    atb: 0,
    atbSpeed: 34,
    berriesReward: 8000,
    bountyReward: 3000000,
    defeated: false,
    flashTimer: 0
  }
];
