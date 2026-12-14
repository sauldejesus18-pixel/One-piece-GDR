// Database Frutti del Diavolo, Armi Equipaggiabili, Stato Capitano e Nemici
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
  // Equipaggiamento: l'arma si vede SOLO quando equippedWeapon !== null!
  ownedWeapons: [],
  equippedWeapon: null,
  berries: 0,
  bounty: 0,
  hp: 120,
  maxHp: 120,
  atb: 0,
  sp: 0,
  awakenedTurns: 0,
  x: 560,
  y: 440,
  lungeOffsetX: 0,
  w: 24,
  h: 14,
  speed: 195,
  facing: 1,
  walkCycle: 0,
  flashTimer: 0
};

const WORLD = {
  width: 1240,
  height: 860,
  islandRect: { x: 140, y: 120, w: 960, h: 620 },
  grassRect: { x: 195, y: 170, w: 850, h: 520 }
};

// Chiazze di terra battuta organiche pixelate
const dirtPatches = [
  { type: "big", x: 350, y: 455 },
  { type: "big", x: 740, y: 515 },
  { type: "small", x: 645, y: 465 },
  { type: "small", x: 845, y: 410 }
];

const obstacles = [
  // Alberi monumentali della foresta (stile foto!)
  { type: "treeAncient", x: 430, y: 315, w: 46, h: 22 },
  { type: "treeAncient", x: 585, y: 295, w: 46, h: 22 },
  { type: "treeAncient", x: 725, y: 310, w: 46, h: 22 },
  { type: "treeAncient", x: 965, y: 450, w: 46, h: 22 },
  { type: "treeMedium", x: 265, y: 345, w: 28, h: 16 },
  { type: "treeMedium", x: 255, y: 540, w: 28, h: 16 },
  { type: "treeMedium", x: 865, y: 245, w: 28, h: 16 },

  // Cespugli di contorno
  { type: "bush", x: 330, y: 635, w: 44, h: 16 },
  { type: "bush", x: 520, y: 645, w: 44, h: 16 },
  { type: "bush", x: 740, y: 640, w: 44, h: 16 },

  // Rocce
  { type: "rock", x: 650, y: 325, w: 34, h: 16 },
  { type: "rock", x: 905, y: 560, w: 34, h: 16 },
  { type: "rock", x: 310, y: 390, w: 34, h: 16 },

  // Forzieri (il primo contiene anche la Sciabola del Pirata equipaggiabile!)
  {
    type: "chest", id: "chest1", x: 475, y: 365, w: 30, h: 18,
    opened: false, berries: 1500, weaponReward: "Sciabola del Pirata",
    msg: "Hai trovato +1.500 Berry e la SCIABOLA DEL PIRATA! (Ora equipaggiata! Usa il tasto ARMA in alto per metterla o toglierla)."
  },
  {
    type: "chest", id: "chest2", x: 920, y: 335, w: 30, h: 18,
    opened: false, berries: 3000, weaponReward: null,
    msg: "Tesoro nascosto vicino alla spiaggia! +3.000 Berry!"
  },

  // Cartello
  {
    type: "sign", x: 390, y: 530, w: 24, h: 14,
    msg: "Cartello: 'Parti disarmato: apri il forziere vicino agli alberi per ottenere la Sciabola, oppure sfida Higuma a mani nude e Haki!'"
  }
];

const enemies = [
  {
    id: "bandit_1",
    name: "Bandito di Montagna",
    isBoss: false,
    x: 495,
    y: 545,
    lungeOffsetX: 0,
    w: 24,
    h: 14,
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
    x: 710,
    y: 475,
    lungeOffsetX: 0,
    w: 26,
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
