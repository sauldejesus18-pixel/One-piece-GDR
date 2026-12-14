// Motore Grafico Pixel Art 16-bit SNES ad Alta Definizione (Stile Chrono Trigger)
// Personaggi proporzionati 32x40 pixel (64x80 px su schermo), arma renderizzata SOLO se equipaggiata,
// alberi monumentali con corteccia, liane e chiome dithering multi-tono, chiazze di terra organiche pixelate.

const PIXEL_ART = {
  grassTile: null,
  sandTile: null,
  waterTile1: null,
  waterTile2: null,
  dirtPatchBig: null,
  dirtPatchSmall: null,
  treeAncient: null,
  treeMedium: null,
  bushDense: null,
  rock: null,
  chestClosed: null,
  chestOpen: null,
  sign: null,
  // Personaggio Capitano (senza arma)
  playerIdle: null,
  playerWalk1: null,
  playerWalk2: null,
  // Overlay arma separato (disegnato SOLO se playerState.equippedWeapon != null)
  weaponCutlass: null,
  // Nemici
  banditIdle: null,
  bossHigumaIdle: null
};

// Converte una griglia di caratteri in canvas pixel-art nitido (scale = 2 => ogni carattere è 2x2 px)
function buildSprite(grid, palette, scale = 2) {
  const h = grid.length;
  const w = Math.max(...grid.map(r => r.length));
  const c = document.createElement("canvas");
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch !== "." && palette[ch]) {
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
  return c;
}

// Genera Tile Prato 16-bit (64x64) con fili d'erba, sfumature e fiorellini SNES
function createGrassTile() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#5b8242";
  ctx.fillRect(0, 0, 64, 64);

  const tufts = [
    [4, 6], [22, 10], [42, 4], [54, 16],
    [12, 26], [32, 24], [48, 30], [8, 44],
    [26, 46], [44, 50], [56, 56], [16, 58]
  ];
  for (const [tx, ty] of tufts) {
    ctx.fillStyle = "#486933";
    ctx.fillRect(tx, ty + 2, 6, 2);
    ctx.fillStyle = "#76a154";
    ctx.fillRect(tx, ty, 2, 4);
    ctx.fillRect(tx + 4, ty - 2, 2, 4);
    ctx.fillStyle = "#91bd68";
    ctx.fillRect(tx + 2, ty - 2, 2, 2);
  }

  // Piccoli fiori selvatici
  ctx.fillStyle = "#f8f9fa";
  ctx.fillRect(18, 16, 2, 2);
  ctx.fillStyle = "#ffd43b";
  ctx.fillRect(20, 16, 2, 2);

  ctx.fillStyle = "#ffa8a8";
  ctx.fillRect(46, 38, 2, 2);
  ctx.fillStyle = "#fff3bf";
  ctx.fillRect(48, 38, 2, 2);

  return c;
}

// Genera Tile Sabbia Spiaggia 16-bit (64x64)
function createSandTile() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e3c996";
  ctx.fillRect(0, 0, 64, 64);

  const grains = [
    [6, 8, "#cfaea0"], [20, 14, "#f2dfb6"], [38, 10, "#c7a66b"], [52, 22, "#f2dfb6"],
    [12, 34, "#c7a66b"], [30, 38, "#f2dfb6"], [48, 44, "#c7a66b"], [22, 54, "#f2dfb6"],
    [56, 58, "#c7a66b"], [8, 52, "#f2dfb6"]
  ];
  for (const [x, y, col] of grains) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 4, 2);
  }
  return c;
}

// Genera Tile Mare 16-bit con increspature
function createWaterTile(shift) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#2b7999";
  ctx.fillRect(0, 0, 64, 64);

  ctx.fillStyle = "#3c97ba";
  ctx.fillRect(4 + shift, 12, 18, 2);
  ctx.fillRect(34 - shift, 28, 20, 2);
  ctx.fillRect(10 + shift, 46, 16, 2);
  ctx.fillRect(40 - shift, 58, 14, 2);

  ctx.fillStyle = "#b5e6f2";
  ctx.fillRect(8 + shift, 12, 8, 2);
  ctx.fillRect(38 - shift, 28, 8, 2);
  return c;
}

// Genera Chiazza di Terra Battuta Organica 16-bit (bordo frastagliato pixel-art con sassolini)
function createDirtPatchSprite(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const cx = w / 2;
  const cy = h / 2;
  const rx = w * 0.44;
  const ry = h * 0.40;

  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      // Rumore deterministico per bordi frastagliati naturali
      const n = Math.sin(x * 0.19 + y * 0.13) * 0.16 + Math.cos(x * 0.31 - y * 0.23) * 0.12;
      const d = dx * dx + dy * dy + n;

      if (d < 0.65) {
        ctx.fillStyle = "#9c7850";
        ctx.fillRect(x, y, 2, 2);
        if ((x + y) % 14 === 0) {
          ctx.fillStyle = "#b38e62";
          ctx.fillRect(x, y, 2, 2);
        }
      } else if (d < 0.88) {
        ctx.fillStyle = "#7d5e3c";
        ctx.fillRect(x, y, 2, 2);
      } else if (d < 1.02 && ((x * 7 + y * 13) % 5 === 0)) {
        ctx.fillStyle = "#486933";
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  return c;
}

// Helper per disegnare chiome fogliari 16-bit con dithering granulare denso
function drawDitheredCanopy(ctx, cx, cy, r) {
  for (let y = -r - 2; y <= r + 2; y += 2) {
    for (let x = -r - 2; x <= r + 2; x += 2) {
      const px = Math.floor(cx + x);
      const py = Math.floor(cy + y);
      const jitter = Math.sin(px * 0.37) * 2.2 + Math.cos(py * 0.41) * 2.2;
      const dist = Math.hypot(x, y) + jitter;

      if (dist <= r + 1.5) {
        // Bordo scuro fogliame
        if (dist > r - 1.5) {
          ctx.fillStyle = "#172614";
        } else {
          // Gradiente luce dall'alto-sinistra verso basso-destra + dithering
          const lightScore = (-y * 0.65 - x * 0.35) / r;
          const dither = ((px >> 1) + (py >> 1)) % 2 === 0 ? 0.14 : -0.14;
          const v = lightScore + dither;

          if (v > 0.42) ctx.fillStyle = "#8bc255";
          else if (v > 0.12) ctx.fillStyle = "#62943d";
          else if (v > -0.22) ctx.fillStyle = "#41692a";
          else ctx.fillStyle = "#26421a";
        }
        ctx.fillRect(px, py, 2, 2);
      }
    }
  }
}

// Genera Albero Monumentale 16-bit con radici intrecciate, corteccia rigata e liane pendenti
function createAncientTreeSprite(isAncient) {
  const w = isAncient ? 156 : 104;
  const h = isAncient ? 176 : 124;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  const cx = Math.floor(w / 2);
  const baseY = h - 14;

  // Ombra folta sul prato
  ctx.fillStyle = "rgba(16, 28, 14, 0.5)";
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 2, isAncient ? 56 : 36, isAncient ? 16 : 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tronco e radici nodosi
  const tw = isAncient ? 34 : 20;
  const th = isAncient ? 76 : 48;
  const topTrunkY = baseY - th;

  // Silhouette scura tronco + radici
  ctx.fillStyle = "#26170d";
  ctx.fillRect(cx - tw / 2 - 2, topTrunkY, tw + 4, th);
  // Radici ramificate
  ctx.fillRect(cx - tw / 2 - 16, baseY - 14, 16, 14);
  ctx.fillRect(cx - tw / 2 - 24, baseY - 6, 10, 8);
  ctx.fillRect(cx + tw / 2, baseY - 14, 16, 14);
  ctx.fillRect(cx + tw / 2 + 14, baseY - 6, 10, 8);
  ctx.fillRect(cx - 6, baseY - 10, 12, 14);

  // Corteccia marrone base
  ctx.fillStyle = "#5c3b24";
  ctx.fillRect(cx - tw / 2, topTrunkY + 2, tw, th - 2);
  ctx.fillRect(cx - tw / 2 - 14, baseY - 12, 14, 12);
  ctx.fillRect(cx - tw / 2 - 22, baseY - 4, 10, 6);
  ctx.fillRect(cx + tw / 2, baseY - 12, 14, 12);
  ctx.fillRect(cx + tw / 2 + 12, baseY - 4, 10, 6);

  // Striature verticali corteccia (chiaro e scuro)
  for (let sx = -tw / 2 + 4; sx < tw / 2 - 2; sx += 6) {
    ctx.fillStyle = "#7a5133";
    ctx.fillRect(cx + sx, topTrunkY + 6, 2, th - 10);
    ctx.fillStyle = "#3b2414";
    ctx.fillRect(cx + sx + 2, topTrunkY + 10, 2, th - 14);
  }

  // Liane verde muschio avvolte e pendenti dai rami (come nella foto!)
  if (isAncient) {
    ctx.fillStyle = "#487534";
    ctx.fillRect(cx - 8, topTrunkY + 14, 4, 24);
    ctx.fillRect(cx - 4, topTrunkY + 34, 4, 18);
    ctx.fillStyle = "#76a154";
    ctx.fillRect(cx - 8, topTrunkY + 16, 2, 20);

    // Liana pendente a destra
    ctx.fillStyle = "#26421a";
    ctx.fillRect(cx + tw / 2 + 12, topTrunkY + 6, 4, 34);
    ctx.fillStyle = "#62943d";
    ctx.fillRect(cx + tw / 2 + 12, topTrunkY + 8, 2, 30);
  }

  // Chioma densa a grappoli di fogliame 16-bit
  const clusters = isAncient
    ? [
        [cx - 38, topTrunkY - 10, 32],
        [cx + 38, topTrunkY - 10, 32],
        [cx - 22, topTrunkY - 28, 36],
        [cx + 22, topTrunkY - 28, 36],
        [cx, topTrunkY - 16, 38],
        [cx, topTrunkY - 44, 34],
        [cx - 46, topTrunkY + 4, 22],
        [cx + 46, topTrunkY + 4, 22]
      ]
    : [
        [cx - 22, topTrunkY - 6, 22],
        [cx + 22, topTrunkY - 6, 22],
        [cx, topTrunkY - 18, 26],
        [cx, topTrunkY - 32, 20]
      ];

  for (const [bx, by, r] of clusters) {
    drawDitheredCanopy(ctx, bx, by, r);
  }

  return c;
}

// Genera Cespuglio 16-bit per i bordi della radura
function createBushSprite() {
  const c = document.createElement("canvas");
  c.width = 68;
  c.height = 48;
  const ctx = c.getContext("2d");
  drawDitheredCanopy(ctx, 22, 26, 18);
  drawDitheredCanopy(ctx, 46, 26, 18);
  drawDitheredCanopy(ctx, 34, 20, 20);
  return c;
}

function initPixelSprites() {
  PIXEL_ART.grassTile = createGrassTile();
  PIXEL_ART.sandTile = createSandTile();
  PIXEL_ART.waterTile1 = createWaterTile(0);
  PIXEL_ART.waterTile2 = createWaterTile(5);
  PIXEL_ART.dirtPatchBig = createDirtPatchSprite(128, 68);
  PIXEL_ART.dirtPatchSmall = createDirtPatchSprite(88, 48);
  PIXEL_ART.treeAncient = createAncientTreeSprite(true);
  PIXEL_ART.treeMedium = createAncientTreeSprite(false);
  PIXEL_ART.bushDense = createBushSprite();

  // Roccia 16-bit dettagliata
  PIXEL_ART.rock = buildSprite([
    ".....OOOOOOO......",
    "...OOLLLLLLLOO....",
    "..OLLHHHHHHHHLO...",
    ".OLHHLLLLLLLLMMO..",
    "OLHLLLLLLMMMMMMMO.",
    "OLLLLLMMMMMMMMDDDO",
    "OLLMMMMMMMDDDDDDDO",
    ".OOMMMMMDDDDDDDDO.",
    "..OOOOOOOOOOOOOO.."
  ], { O: "#1f2329", L: "#9aa5b1", H: "#d9e2ec", M: "#616e7c", D: "#3e4c59" }, 2);

  // Forziere Chiuso 16-bit (stile JRPG 16-bit)
  PIXEL_ART.chestClosed = buildSprite([
    ".OOOOOOOOOOOOOOOO.",
    "OGGGGGGGGGGGGGGGGO",
    "OGBBBBBBBBBBBBBBGO",
    "OGBBBBGGGGGGGBBBGO",
    "OOOOOOOOOOOOOOOOOO",
    "OGBBBBGGYYYYGGBBGO",
    "OGDDDDGGYOOYGDDDGO",
    "OGDDDDGGGGGGGDDDGO",
    "OGDDDDDDDDDDDDDDGO",
    "OGDDDDDDDDDDDDDDGO",
    ".OOOOOOOOOOOOOOOO."
  ], { O: "#21140a", G: "#e6b84c", B: "#a8642a", D: "#734119", Y: "#fff3bf" }, 2);

  // Forziere Aperto 16-bit
  PIXEL_ART.chestOpen = buildSprite([
    ".OOOOOOOOOOOOOOOO.",
    "OGDDDDDDDDDDDDDDGO",
    "OOOOOOOOOOOOOOOOOO",
    "O................O",
    "OGBBBBGGYYYYGGBBGO",
    "OGDDDDGGYOOYGDDDGO",
    "OGDDDDGGGGGGGDDDGO",
    "OGDDDDDDDDDDDDDDGO",
    "OGDDDDDDDDDDDDDDGO",
    ".OOOOOOOOOOOOOOOO."
  ], { O: "#21140a", G: "#e6b84c", B: "#a8642a", D: "#3d210b", Y: "#868e96" }, 2);

  // Cartello Legno 16-bit
  PIXEL_ART.sign = buildSprite([
    ".OOOOOOOOOOOOOO.",
    "OLLLLLLLLLLLLLLO",
    "OLDDDDLLLDDDDDLO",
    "OLLLLLLLLLLLLLLO",
    "OLDDDDDDLLLDDDLO",
    "OLLLLLLLLLLLLLLO",
    ".OOOOOOOOOOOOOO.",
    "......ODDO......",
    "......ODDO......",
    "......ODDO......",
    ".....OOOOOO....."
  ], { O: "#21140a", L: "#b58152", D: "#754c29" }, 2);

  // =========================================================================
  // PERSONAGGI PROPORZIONATI 16-BIT (Griglia 24x32 -> 48x64 px su schermo!)
  // =========================================================================
  const captainPal = {
    O: "#181414", // Contorno netto
    Y: "#f4c430", // Cappello di paglia
    H: "#fff3bf", // Luce cappello
    R: "#e63946", // Gilet rosso & fascia cappello
    D: "#a61e2a", // Ombra gilet
    S: "#ffcdb2", // Pelle viso/petto/braccia/gambe
    E: "#e0a98f", // Ombra pelle
    K: "#1d1e22", // Capelli neri
    B: "#2b59c3", // Pantaloncini blu
    N: "#1b3a82", // Ombra pantaloncini
    W: "#f8f9fa", // Orlo bianco pantaloncini
    C: "#8d5524"  // Sandali
  };

  // Capitano Fermo (DISARMATO! Nessuna spada finché non viene equipaggiata)
  PIXEL_ART.playerIdle = buildSprite([
    "........OOOOOOOO........",
    "......OOYYYYYYYYOO......",
    ".....OYYYYHHHHYYYYO.....",
    ".....ORRRRRRRRRRRRO.....",
    "...OOOOOOOOOOOOOOOOOO...",
    "..OYYYYYYYYYYYYYYYYYYO..",
    "...OOOKKKKKKKKKKKKOOO...",
    ".....OKKKSSSSSSKKKO.....",
    ".....OKKSSSSSSSSKKO.....",
    ".....OKSOSSSSSSOSKO.....",
    ".....OKSSSSSSSSSSKO.....",
    "......OOSSSSSSSSOO......",
    ".......OOSSSSSSOO.......",
    ".....OORROSSSSORROO.....",
    "....OSSRROSSSSORRSSO....",
    "...OSSRROOSSSSOORRSSO...",
    "...OSSRROOSSSSOORRSSO...",
    "...OSSO.ORRRRRRO.OSSO...",
    "....OO..ODDDDDDO..OO....",
    "........OBBBBBBO........",
    ".......OBBBOOBBBO.......",
    ".......OBBBOOBBBO.......",
    ".......OWWWOOWWWO.......",
    "........OSSO.OSSO.......",
    "........OSSO.OSSO.......",
    "........OSSO.OSSO.......",
    ".......OCCCO.OCCCO......",
    ".......OOOOO.OOOOO......"
  ], captainPal, 2);

  // Capitano Camminata Frame 1 (disarmato)
  PIXEL_ART.playerWalk1 = buildSprite([
    "........OOOOOOOO........",
    "......OOYYYYYYYYOO......",
    ".....OYYYYHHHHYYYYO.....",
    ".....ORRRRRRRRRRRRO.....",
    "...OOOOOOOOOOOOOOOOOO...",
    "..OYYYYYYYYYYYYYYYYYYO..",
    "...OOOKKKKKKKKKKKKOOO...",
    ".....OKKKSSSSSSKKKO.....",
    ".....OKKSSSSSSSSKKO.....",
    ".....OKSOSSSSSSOSKO.....",
    ".....OKSSSSSSSSSSKO.....",
    "......OOSSSSSSSSOO......",
    ".......OOSSSSSSOO.......",
    ".....OORROSSSSORROO.....",
    "...OOSSRROSSSSORRO......",
    "..OSSRROOOSSSSOORRO.....",
    "..OSSO..OOSSSSOORRSSO...",
    "...OO...ORRRRRRO.OSSO...",
    "........ODDDDDDO..OO....",
    "........OBBBBBBO........",
    "......OOBBBOOBBBOO......",
    ".....OBBBO...OBBBO......",
    ".....OWWWO...OWWWO......",
    "......OSSO....OSSO......",
    ".....OCCCO....OSSO......",
    ".....OOOOO...OCCCO......",
    ".............OOOOO......"
  ], captainPal, 2);

  // Capitano Camminata Frame 2 (disarmato)
  PIXEL_ART.playerWalk2 = buildSprite([
    "........OOOOOOOO........",
    "......OOYYYYYYYYOO......",
    ".....OYYYYHHHHYYYYO.....",
    ".....ORRRRRRRRRRRRO.....",
    "...OOOOOOOOOOOOOOOOOO...",
    "..OYYYYYYYYYYYYYYYYYYO..",
    "...OOOKKKKKKKKKKKKOOO...",
    ".....OKKKSSSSSSKKKO.....",
    ".....OKKSSSSSSSSKKO.....",
    ".....OKSOSSSSSSOSKO.....",
    ".....OKSSSSSSSSSSKO.....",
    "......OOSSSSSSSSOO......",
    ".......OOSSSSSSOO.......",
    ".....OORROSSSSORROO.....",
    "......ORROSSSSORRSSOO...",
    ".....ORROOSSSSOOORRSSO..",
    "...OSSRROOSSSSOO..OSSO..",
    "...OSSO.ORRRRRRO...OO...",
    "....OO..ODDDDDDO........",
    "........OBBBBBBO........",
    "......OOBBBOOBBBOO......",
    "......OBBBO...OBBBO.....",
    "......OWWWO...OWWWO.....",
    "......OSSO....OSSO......",
    "......OSSO....OCCCO.....",
    ".....OCCCO....OOOOO.....",
    ".....OOOOO.............."
  ], captainPal, 2);

  // OVERLAY ARMA EQUIPAGGIATA (Sciabola del Pirata - sovrapposta alla mano destra SOLO se equipaggiata!)
  PIXEL_ART.weaponCutlass = buildSprite([
    "..................OO....",
    ".................OWMO...",
    "................OWMO....",
    "...............OWMO.....",
    "..............OWMO......",
    ".............OWMO.......",
    "............OWMO........",
    "...........OGGO.........",
    "..........OGGO..........",
    "..........OOO..........."
  ], { O: "#181414", W: "#ffffff", M: "#adb5bd", G: "#f4c430" }, 2);

  // --- BANDITO DI MONTAGNA PROPORZIONATO (24x30) ---
  const banditPal = {
    O: "#181414",
    R: "#c92a2a", // Bandana rossa
    L: "#fa5252", // Luce bandana
    S: "#e0a98f", // Pelle
    B: "#7f5539", // Giacca marrone
    D: "#582f0e", // Ombra giacca
    P: "#3d5a80", // Pantaloni blu scuro
    W: "#ffffff", // Lama lucida
    M: "#adb5bd", // Lama sciabola
    G: "#e6b84c", // Elsa
    K: "#2b2d42"  // Stivali
  };

  PIXEL_ART.banditIdle = buildSprite([
    ".......OOOOOOOOOO.......",
    ".....OORRRRRRRRRROO.....",
    "....ORRRLLLLRRRRRRRO....",
    "....ORRRRRRRRRRRRRRO....",
    ".....OOSSSSSSSSSSOO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSOSSSSSSOSSO.....",
    ".....OOSSSSSSSSSSOO.....",
    "......OOSSSSSSSSOO......",
    "....OOBBBOOOOOOBBBOO....",
    "...OSBBBBOOOOOOBBBBSO...",
    "..OWMBBBBOOOOOOBBBBSO...",
    ".OWM.OBBBOOOOOOBBBBO....",
    "OWM..OGGOOOOOOOBBBO.....",
    "OO...OOO.OPPPPPPO.......",
    "........OPPPOOPPPO......",
    "........OPPPOOPPPO......",
    "........OPPPOOPPPO......",
    ".......OKKKO.OKKKO......",
    ".......OKKKO.OKKKO......",
    "......OOOOOO.OOOOOO....."
  ], banditPal, 2);

  // --- BOSS HIGUMA PROPORZIONATO (26x32 - Capelli lunghi, barba, soprabito marrone, sciarpa verde, sciabola) ---
  const bossPal = {
    O: "#181414",
    K: "#212529", // Capelli e barba neri
    H: "#495057", // Riflesso capelli
    S: "#e0a98f", // Pelle
    C: "#8c4a27", // Soprabito marrone
    D: "#5c2d16", // Ombra soprabito
    G: "#40916c", // Sciarpa verde
    L: "#74c69d", // Luce sciarpa
    P: "#343a40", // Pantaloni
    W: "#ffffff", // Luce lama
    M: "#ced4da", // Metallo sciabola
    Y: "#f4c430", // Elsa oro
    B: "#1d1e22"  // Stivali
  };

  PIXEL_ART.bossHigumaIdle = buildSprite([
    ".......OOOOOOOOOOOO.......",
    ".....OOKKKKKKKKKKKKOO.....",
    "....OKKKHHHHHHHHKKKKKO....",
    "....OKKKSSSSSSSSSSSSKO....",
    "....OKKSSSSSSSSSSSSSKO....",
    "....OKKSOSSSSSSSSOSKKO....",
    "....OKKKKKKKKKKKKKKKKO....",
    ".....OOKKKKKKKKKKKKOO.....",
    "...OOCCCCGGGGGGGGCCCCOO...",
    "..OSCCCCCGGLLLLGGCCCCCSO..",
    ".OWMCCCCCDDOOOODDCCCCCSO..",
    "OWM.OCCCCDDOOOODDCCCCO....",
    "OWM.OYYCCDDOOOODDCCCO.....",
    "OO..OOO.CCPPPPPPCC........",
    "........CCPPPOOPPCC.......",
    "........CCPPPOOPPCC.......",
    "........CCPPPOOPPCC.......",
    "........CCPPPOOPPCC.......",
    ".......OBBBO..OBBBO.......",
    ".......OBBBO..OBBBO.......",
    "......OOOOOO..OOOOOO......"
  ], bossPal, 2);
}
