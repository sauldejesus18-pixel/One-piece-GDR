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
  fruitName: "Nessun Frutto (Haki)",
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
  y: 430,
  lungeOffsetX: 0,
  w: 22,
  h: 12,
  speed: 195,
  facing: 1,
  walkCycle: 0,
  flashTimer: 0
};

const WORLD = {
  width: 1200,
  height: 820,
  islandRect: { x: 140, y: 120, w: 920, h: 580 },
  grassRect: { x: 190, y: 165, w: 820, h: 490 }
};

// Chiazze di terra battuta per arricchire la radura 16-bit
const dirtPatches = [
  { x: 520, y: 340, rx: 46, ry: 24 },
  { x: 690, y: 480, rx: 52, ry: 26 },
  { x: 430, y: 500, rx: 38, ry: 20 },
  { x: 760, y: 360, rx: 44, ry: 22 }
];

const obstacles = [
  { type: "rock", x: 370, y: 310, w: 42, h: 20 },
  { type: "rock", x: 810, y: 490, w: 42, h: 20 },
  { type: "rock", x: 300, y: 530, w: 42, h: 20 },
  { type: "rock", x: 700, y: 270, w: 42, h: 20 },
  { type: "treeBig", x: 250, y: 360, w: 34, h: 18 },
  { type: "treeBig", x: 260, y: 560, w: 34, h: 18 },
  { type: "treeBig", x: 930, y: 340, w: 34, h: 18 },
  { type: "treeBig", x: 730, y: 200, w: 34, h: 18 },
  { type: "treeSmall", x: 340, y: 240, w: 22, h: 14 },
  { type: "treeSmall", x: 490, y: 215, w: 22, h: 14 },
  { type: "treeSmall", x: 870, y: 240, w: 22, h: 14 },
  { type: "treeSmall", x: 390, y: 590, w: 22, h: 14 },
  {
    type: "chest", id: "chest1", x: 600, y: 265, w: 30, h: 18,
    opened: false, berries: 1500,
    msg: "Hai aperto il forziere del pirata! +1.500 Berry e Mappa della Rotta!"
  },
  {
    type: "chest", id: "chest2", x: 890, y: 450, w: 30, h: 18,
    opened: false, berries: 3000,
    msg: "Tesoro nascosto nella radura! +3.000 Berry!"
  },
  {
    type: "sign", x: 525, y: 435, w: 22, h: 14,
    msg: "Cartello: 'Avvicinati ai Banditi o al Boss Higuma e premi AZIONE per combattere con Frutto e Haki!'"
  }
];

const enemies = [
  {
    id: "bandit_1",
    name: "Bandito di Montagna",
    isBoss: false,
    x: 685,
    y: 495,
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
    x: 720,
    y: 375,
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
