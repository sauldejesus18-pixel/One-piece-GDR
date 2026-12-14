// Database Frutti del Diavolo, Stato Capitano e Mappa Isola di Dawn
const FRUITS = {
  CANONICAL: [
    { name: "Gomu Gomu no Mi (Gomma)", color: "#ff6b6b", desc: "Corpo di gomma elastico, immune ai proiettili e ai fulmini. Non può nuotare." },
    { name: "Mera Mera no Mi (Fuoco)", color: "#ff922b", desc: "Rogia del Fuoco: controlla e genera fiamme devastanti. Non può nuotare." },
    { name: "Goro Goro no Mi (Fulmine)", color: "#fcc419", desc: "Rogia del Fulmine: velocità fulminea e scariche elettriche. Non può nuotare." },
    { name: "Tori Tori: Fenice (Mitologico)", color: "#339af0", desc: "Zoo-Zoo Mitologico: fiamme azzurre rigeneranti e volo. Non può nuotare." }
  ],
  CUSTOM: [
    { name: "Kuro-Kuro no Mi (Gravità/Ombra - Stadio 1)", color: "#845ef7", desc: "Frutto Inedito: manipola la gravità locale. Si evolve in 3 stadi durante la storia!" },
    { name: "Kessho-Kessho no Mi (Cristallo - Stadio 1)", color: "#22b8cf", desc: "Frutto Inedito: genera lame e scudi di cristallo risonante. Evolve con la storia!" },
    { name: "Jikan-Jikan no Mi (Impulso - Stadio 1)", color: "#51cf66", desc: "Frutto Inedito: accumula e rilascia energia cinetica ad ogni colpo. Evolve con la storia!" }
  ]
};

const playerState = {
  name: "Capitano",
  category: "NONE",
  fruitName: "Nessun Frutto",
  canSwim: true,
  auraColor: "#ffd43b",
  berries: 0,
  x: 600,
  y: 420,
  w: 22, // Hitbox posizionata ai piedi per effetto 2.5D
  h: 12,
  speed: 195,
  facing: 1,
  walkCycle: 0
};

const WORLD = {
  width: 1200,
  height: 800,
  islandRect: { x: 140, y: 120, w: 920, h: 560 },
  grassRect: { x: 200, y: 170, w: 800, h: 460 }
};

// Oggetti solidi sull'isola (Collisioni alle basi)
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
    msg: "Cartello: 'Isola di Dawn - Solo chi NON ha mangiato un Frutto può guadare l'acqua bassa vicino alla costa!'"
  }
];
