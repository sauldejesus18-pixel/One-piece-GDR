// Motore Grafico Pixel Art 16-bit Procedurale (Stile Chrono Trigger / SNES)
// Pre-renderizza tutti gli sprite, alberi, terreno, acqua, scogliere e personaggi su canvas offscreen crisp pixel-art.

const PIXEL_ART = {
  grassTile: null,
  sandTile: null,
  waterTile1: null,
  waterTile2: null,
  treeBig: null,
  treeSmall: null,
  rock: null,
  chestClosed: null,
  chestOpen: null,
  sign: null,
  playerIdle: null,
  playerWalk1: null,
  playerWalk2: null,
  playerAttack: null,
  banditIdle: null,
  banditAttack: null,
  bossIdle: null,
  bossAttack: null
};

// Disegna una matrice di caratteri su un canvas offscreen con pixel netti
function buildPixelCanvas(grid, palette, scale = 2) {
  const h = grid.length;
  const w = grid[0].length;
  const c = document.createElement("canvas");
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch !== "." && palette[ch]) {
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
  return c;
}

// Genera il Tile Prato 16-bit (32x32 pixel raddoppiati -> 64x64)
function createGrassTile() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");

  // Base verde caldo 16-bit
  ctx.fillStyle = "#628b48";
  ctx.fillRect(0, 0, 64, 64);

  // Texture erba a pixel (2x2)
  const light = "#7aa458";
  const mid = "#54793c";
  const dark = "#3e5c2c";
  const flowerW = "#f8f9fa";
  const flowerY = "#ffd43b";
  const flowerP = "#ff8787";

  const specks = [
    [4, 6, light], [6, 4, light], [18, 12, mid], [20, 14, dark],
    [36, 8, light], [38, 6, light], [50, 18, mid], [52, 20, dark],
    [10, 30, dark], [12, 28, light], [28, 34, light], [30, 32, light],
    [44, 42, mid], [46, 40, light], [14, 52, light], [16, 54, dark],
    [54, 54, light], [56, 52, light], [34, 50, mid], [24, 22, light]
  ];
  for (const [x, y, col] of specks) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 2, 4);
    ctx.fillRect(x + 2, y + 2, 2, 2);
  }

  // Piccoli fiorellini selvatici style SNES
  ctx.fillStyle = flowerW;
  ctx.fillRect(14, 16, 2, 2);
  ctx.fillStyle = flowerY;
  ctx.fillRect(16, 16, 2, 2);

  ctx.fillStyle = flowerP;
  ctx.fillRect(46, 28, 2, 2);
  ctx.fillStyle = flowerW;
  ctx.fillRect(48, 26, 2, 2);

  return c;
}

// Genera Tile Sabbia Spiaggia 16-bit
function createSandTile() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e6cfa1";
  ctx.fillRect(0, 0, 64, 64);

  const dots = [
    [8, 10, "#d4b886"], [24, 18, "#f3e2be"], [42, 12, "#c8a974"],
    [14, 40, "#f3e2be"], [36, 46, "#d4b886"], [54, 34, "#c8a974"],
    [28, 56, "#f3e2be"], [50, 56, "#d4b886"]
  ];
  for (const [x, y, col] of dots) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 4, 2);
  }
  return c;
}

// Genera Tile Mare 16-bit
function createWaterTile(phase) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#2b7a9b";
  ctx.fillRect(0, 0, 64, 64);

  ctx.fillStyle = "#3a96b8";
  ctx.fillRect(6 + phase, 14, 16, 2);
  ctx.fillRect(34 - phase, 32, 18, 2);
  ctx.fillRect(12 + phase, 50, 14, 2);

  ctx.fillStyle = "#a5d8e6";
  ctx.fillRect(10 + phase, 14, 6, 2);
  ctx.fillRect(38 - phase, 32, 8, 2);
  return c;
}

// Genera Albero 16-bit stile Chrono Trigger con chioma a grappoli e radici possenti
function createTreeSprite(isBig) {
  const w = isBig ? 96 : 64;
  const h = isBig ? 112 : 76;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  const cx = w / 2;
  const trunkBaseY = h - 10;

  // Ombra a terra
  ctx.fillStyle = "rgba(20, 32, 18, 0.45)";
  ctx.beginPath();
  ctx.ellipse(cx, trunkBaseY + 2, isBig ? 34 : 22, isBig ? 12 : 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tronco e radici nodosi
  const tw = isBig ? 22 : 14;
  const th = isBig ? 44 : 28;
  ctx.fillStyle = "#3b2618"; // Contorno scuro
  ctx.fillRect(cx - tw / 2 - 2, trunkBaseY - th, tw + 4, th);
  // Radici laterali
  ctx.fillRect(cx - tw / 2 - 10, trunkBaseY - 8, 10, 8);
  ctx.fillRect(cx + tw / 2, trunkBaseY - 8, 10, 8);

  // Corteccia interna
  ctx.fillStyle = "#6e472b";
  ctx.fillRect(cx - tw / 2, trunkBaseY - th + 2, tw, th - 2);
  ctx.fillRect(cx - tw / 2 - 8, trunkBaseY - 6, 8, 6);
  ctx.fillRect(cx + tw / 2, trunkBaseY - 6, 8, 6);

  // Striature corteccia chiare
  ctx.fillStyle = "#8c5d3c";
  ctx.fillRect(cx - 4, trunkBaseY - th + 4, 4, th - 6);
  ctx.fillRect(cx + 3, trunkBaseY - th + 8, 2, th - 12);

  // Chioma a grappoli di fogliame 16-bit (bordo scuro + 3 toni di verde pixelati)
  const clusters = isBig
    ? [
        [cx, trunkBaseY - th - 26, 34],
        [cx - 22, trunkBaseY - th - 14, 24],
        [cx + 22, trunkBaseY - th - 14, 24],
        [cx - 14, trunkBaseY - th - 36, 22],
        [cx + 14, trunkBaseY - th - 36, 22],
        [cx, trunkBaseY - th - 44, 20]
      ]
    : [
        [cx, trunkBaseY - th - 16, 22],
        [cx - 14, trunkBaseY - th - 8, 16],
        [cx + 14, trunkBaseY - th - 8, 16],
        [cx, trunkBaseY - th - 26, 16]
      ];

  // 1. Contorno esterno scuro (#1b2e19)
  for (const [bx, by, r] of clusters) {
    drawPixelCircle(ctx, bx, by, r + 2, "#1b2e19");
  }
  // 2. Base fogliame ombra (#2d4c26)
  for (const [bx, by, r] of clusters) {
    drawPixelCircle(ctx, bx, by, r, "#2d4c26");
  }
  // 3. Fogliame medio (#487534)
  for (const [bx, by, r] of clusters) {
    drawPixelCircle(ctx, bx - 2, by - 3, r - 3, "#487534");
  }
  // 4. Luci fogliame superiore (#6ea144) e punti luce (#93c458)
  for (const [bx, by, r] of clusters) {
    drawPixelCircle(ctx, bx - 3, by - 6, Math.max(4, r - 8), "#6ea144");
    ctx.fillStyle = "#93c458";
    ctx.fillRect(Math.floor(bx - r * 0.4), Math.floor(by - r * 0.55), 4, 2);
    ctx.fillRect(Math.floor(bx - r * 0.2), Math.floor(by - r * 0.7), 4, 2);
  }

  return c;
}

function drawPixelCircle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  const step = 2;
  for (let y = -r; y <= r; y += step) {
    for (let x = -r; x <= r; x += step) {
      if (x * x + y * y <= r * r) {
        ctx.fillRect(Math.floor(cx + x), Math.floor(cy + y), step, step);
      }
    }
  }
}

function initPixelSprites() {
  PIXEL_ART.grassTile = createGrassTile();
  PIXEL_ART.sandTile = createSandTile();
  PIXEL_ART.waterTile1 = createWaterTile(0);
  PIXEL_ART.waterTile2 = createWaterTile(4);
  PIXEL_ART.treeBig = createTreeSprite(true);
  PIXEL_ART.treeSmall = createTreeSprite(false);

  // Roccia 16-bit
  PIXEL_ART.rock = buildPixelCanvas([
    "....OOOOOO......",
    "..OOLLLLLLOO....",
    ".OLLHHHHHHLLOO..",
    "OLHHLLLLLLLLMMO.",
    "OLHLLLLMMMMMMMO.",
    "OLLLLMMMMMMMMDO.",
    "OLLMMMMMMMDDDDO.",
    ".OOMMMMMDDDDDO..",
    "..OOOOOOOOOOO..."
  ], { O: "#252930", L: "#9aa5b1", H: "#cbd2d9", M: "#616e7c", D: "#3e4c59" }, 3);

  // Forziere Chiuso 16-bit
  PIXEL_ART.chestClosed = buildPixelCanvas([
    ".OOOOOOOOOOOOOO.",
    "OGGGGGGGGGGGGGGO",
    "OGBBBBBBBBBBBBGO",
    "OGBBBBGGGGGBBBGO",
    "OOOOOOOOOOOOOO",
    "OGBBBBGYYGGBBBGO",
    "OGDDDDGYYGDDDDGO",
    "OGDDDDGGGGDDDDGO",
    "OGDDDDDDDDDDDDGO",
    ".OOOOOOOOOOOOOO."
  ].map(r => r.length < 16 ? r.padEnd(16, "O") : r), {
    O: "#23170d", G: "#d4af37", B: "#9c5a25", D: "#6e3d17", Y: "#fff3bf"
  }, 2);

  // Forziere Aperto 16-bit
  PIXEL_ART.chestOpen = buildPixelCanvas([
    ".OOOOOOOOOOOOOO.",
    "OGDDDDDDDDDDDDGO",
    "OOOOOOOOOOOOOOOO",
    "O..............O",
    "OGBBBBGGGGGBBBGO",
    "OGDDDDGYYGDDDDGO",
    "OGDDDDGGGGDDDDGO",
    "OGDDDDDDDDDDDDGO",
    ".OOOOOOOOOOOOOO."
  ], {
    O: "#23170d", G: "#d4af37", B: "#9c5a25", D: "#3d220d", Y: "#868e96"
  }, 2);

  // Cartello Legno 16-bit
  PIXEL_ART.sign = buildPixelCanvas([
    ".OOOOOOOOOOOO.",
    "OLLLLLLLLLLLLO",
    "OLDDDDLLDDDDLO",
    "OLLLLLLLLLLLLO",
    "OLDDDDDDLLDDLO",
    ".OOOOOOOOOOOO.",
    ".....ODDO.....",
    ".....ODDO.....",
    ".....ODDO.....",
    "....OOOOOO...."
  ], { O: "#23170d", L: "#b07d4f", D: "#734b28" }, 2);

  // --- CAPITANO PIRATA (Cappello di paglia, gilet rosso, pantaloncini blu, spada) ---
  const captainPal = {
    O: "#181414", // Contorno nero/marrone scuro
    Y: "#f4c430", // Cappello paglia
    H: "#ffe066", // Luce cappello
    R: "#e63946", // Gilet & fascia cappello
    D: "#9b1b26", // Ombra gilet
    S: "#ffcdb2", // Pelle
    K: "#1d1e22", // Capelli neri
    B: "#2b59c3", // Pantaloncini blu
    W: "#f8f9fa", // Bianco bordo pantaloni/lama
    M: "#adb5bd", // Metallo spada
    G: "#d4af37", // Elsa dorata
    C: "#8d5524"  // Sandali
  };

  PIXEL_ART.playerIdle = buildPixelCanvas([
    "......OOOOOO......",
    ".....OYYYYYYO.....",
    "....OYYYYHHHH0....",
    "....ORRRRRRRRO....",
    "..OOOOOOOOOOOOOO..",
    ".OYYYYYYYYYYYYYYO.",
    "..OOOKKKKKKKKOOO..",
    "....OKKSSSSKKO....",
    "....OKSOSSOSKO....",
    "....OOSSSSSSOO....",
    "...ORROSSSSORRO...",
    "..OSRROSSSSORRO...",
    "..OSSRROOOORRGGO..",
    "..OSSOOBBBBOOWMO..",
    "...OO.OBBBBO.OWMO.",
    "......OWOOWO..OWMO",
    "......OSOOSO...OO.",
    ".....OCCOOCCO....."
  ].map(r => r.replace("0", "O")), captainPal, 2);

  PIXEL_ART.playerWalk1 = buildPixelCanvas([
    "......OOOOOO......",
    ".....OYYYYYYO.....",
    "....OYYYYHHHHO....",
    "....ORRRRRRRRO....",
    "..OOOOOOOOOOOOOO..",
    ".OYYYYYYYYYYYYYYO.",
    "..OOOKKKKKKKKOOO..",
    "....OKKSSSSKKO....",
    "....OKSOSSOSKO....",
    "....OOSSSSSSOO....",
    "...ORROSSSSORRO...",
    "..OSRROSSSSORRO...",
    "..OSSRROOOORRGGO..",
    "..OSSOOBBBBOOWMO..",
    "...OO.OBBBO..OWMO.",
    ".....OWO.OWO..OWMO",
    "....OCCO..OSO..OO.",
    "....OOO...OCCO...."
  ], captainPal, 2);

  PIXEL_ART.playerWalk2 = buildPixelCanvas([
    "......OOOOOO......",
    ".....OYYYYYYO.....",
    "....OYYYYHHHHO....",
    "....ORRRRRRRRO....",
    "..OOOOOOOOOOOOOO..",
    ".OYYYYYYYYYYYYYYO.",
    "..OOOKKKKKKKKOOO..",
    "....OKKSSSSKKO....",
    "....OKSOSSOSKO....",
    "....OOSSSSSSOO....",
    "...ORROSSSSORRO...",
    "..OSRROSSSSORRO...",
    "..OSSRROOOORRGGO..",
    "..OSSOOBBBBOOWMO..",
    "...OO..OBBBO.OWMO.",
    "......OWO.OWO.OWMO",
    ".....OSO..OCCO.OO.",
    "....OCCO...OOO...."
  ], captainPal, 2);

  // --- BANDITO DI MONTAGNA (Bandana rossa, giacca marrone, sciabola curva) ---
  const banditPal = {
    O: "#181414",
    R: "#c92a2a", // Bandana rossa
    S: "#e0a98f", // Pelle
    B: "#7f5539", // Giacca marrone
    D: "#582f0e", // Ombra giacca
    P: "#3d5a80", // Pantaloni blu scuro
    W: "#f8f9fa", // Luce lama
    M: "#adb5bd", // Lama sciabola
    G: "#e6b84c", // Elsa
    K: "#2b2d42"  // Stivali
  };

  PIXEL_ART.banditIdle = buildPixelCanvas([
    ".....OOOOOOO......",
    "....ORRRRRRRO.....",
    "...ORRRRRRRRRO....",
    "....OSSSSSSSO.....",
    "....OSSOSSOSO.....",
    "....OOSSSSSOO.....",
    "...OBBBOOOOBBBO...",
    "..OSBBBOOOOBBBSO..",
    ".OWMBBBOOOOBBBSO..",
    "OWM.OGGOOOOBBBO...",
    "OO..OOOPPPPOOO....",
    "......OPPPPO......",
    ".....OPPOOPPO.....",
    ".....OKKOOKKO.....",
    "....OOOO..OOOO...."
  ], banditPal, 2);

  // --- BOSS HIGUMA (Capelli lunghi neri, barba, soprabito marrone scuro, sciarpa verde, sciabola) ---
  const bossPal = {
    O: "#181414",
    K: "#212529", // Capelli e barba
    S: "#e0a98f", // Pelle
    C: "#8c4a27", // Soprabito marrone rossiccio
    D: "#5c2d16", // Ombra soprabito
    G: "#40916c", // Sciarpa verde
    P: "#495057", // Pantaloni
    W: "#ffffff", // Lama lucida
    M: "#ced4da", // Lama
    Y: "#f4c430"  // Elsa oro
  };

  PIXEL_ART.bossIdle = buildPixelCanvas([
    ".....OOOOOOOO.....",
    "....OKKKKKKKKO....",
    "...OKKSSSSSSKKO...",
    "...OKSOSSSSOKKO...",
    "...OKKKKKKKKKKO...",
    "....OOKKKKKKOO....",
    "..OCCCGGGGGGCCCO..",
    ".OSCCCGGGGGGCCCSO.",
    "OWMCCCDOOOODCCCSO.",
    "OWMOYYCOOOOCCCOO..",
    "OO..OCCPPPPCCO....",
    "....OCCPPPPCCO....",
    ".....OPPOOPPO.....",
    ".....OKKOOKKO.....",
    "....OOOO..OOOO...."
  ], bossPal, 2);
}
