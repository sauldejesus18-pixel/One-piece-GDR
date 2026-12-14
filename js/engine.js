// Logica Creazione Personaggio, Collisioni Solide, Rendering 2.5D e Disegno Animazioni Frutto/Haki
const catSelect = document.getElementById("fruit-category");
const fruitGroup = document.getElementById("fruit-select-group");
const fruitSelect = document.getElementById("fruit-choice");
const fruitDesc = document.getElementById("fruit-desc");

function updateCreationUI() {
  const cat = catSelect.value;
  fruitSelect.innerHTML = "";
  if (cat === "NONE") {
    fruitGroup.style.display = "none";
    fruitDesc.innerHTML = "<strong>Senza Frutto:</strong> Puoi nuotare nell'acqua bassa, hai finestre QTE più ampie e animazioni d'urto nero-rosse dell'Haki dell'Armatura e del Re.";
  } else {
    fruitGroup.style.display = "block";
    FRUITS[cat].forEach((f, idx) => {
      const opt = document.createElement("option");
      opt.value = idx;
      opt.textContent = f.name;
      fruitSelect.appendChild(opt);
    });
    updateFruitDescription();
  }
}

function updateFruitDescription() {
  const cat = catSelect.value;
  if (cat === "NONE") return;
  const f = FRUITS[cat][fruitSelect.value];
  fruitDesc.innerHTML = `<strong>${f.name}:</strong> ${f.desc}`;
}

catSelect.addEventListener("change", updateCreationUI);
fruitSelect.addEventListener("change", updateFruitDescription);

document.getElementById("start-game-btn").addEventListener("click", () => {
  const rawName = document.getElementById("captain-name").value.trim();
  playerState.name = rawName || "Capitano";
  playerState.category = catSelect.value;

  if (playerState.category === "NONE") {
    playerState.fruitId = "HAKI_ONLY";
    playerState.fruitName = "Nessun Frutto (Haki)";
    playerState.awakenedTitle = "HAKI DEL RE & ARMATURA";
    playerState.specialSkill = "Impatto Haki Supremo";
    playerState.canSwim = true;
    playerState.auraColor = "#ffd43b";
  } else {
    const f = FRUITS[playerState.category][fruitSelect.value];
    playerState.fruitId = f.id;
    playerState.fruitName = f.name;
    playerState.awakenedTitle = f.awakenedTitle;
    playerState.specialSkill = f.specialSkill;
    playerState.canSwim = false;
    playerState.auraColor = f.color;
  }

  document.getElementById("hud-name").textContent = playerState.name;
  document.getElementById("hud-fruit").textContent = playerState.fruitName;
  document.getElementById("hud-swim").textContent = playerState.canSwim ? "Nuoto: SÌ" : "Nuoto: NO";
  document.getElementById("creation-screen").style.display = "none";
  document.getElementById("game-screen").style.display = "block";
  initGame();
});

function checkCollision(nx, ny) {
  const halfW = playerState.w / 2;
  const halfH = playerState.h / 2;
  const pLeft = nx - halfW;
  const pRight = nx + halfW;
  const pTop = ny - halfH;
  const pBottom = ny + halfH;

  const margin = playerState.canSwim ? 60 : 140;
  if (pLeft < margin || pRight > WORLD.width - margin || pTop < margin || pBottom > WORLD.height - margin) {
    return true;
  }

  for (const obj of obstacles) {
    const oLeft = obj.x - obj.w / 2;
    const oRight = obj.x + obj.w / 2;
    const oTop = obj.y - obj.h / 2;
    const oBottom = obj.y + obj.h / 2;

    if (pRight > oLeft && pLeft < oRight && pBottom > oTop && pTop < oBottom) {
      return true;
    }
  }

  for (const e of enemies) {
    if (e.defeated) continue;
    const eLeft = e.x - e.w / 2;
    const eRight = e.x + e.w / 2;
    const eTop = e.y - e.h / 2;
    const eBottom = e.y + e.h / 2;

    if (pRight > eLeft && pLeft < eRight && pBottom > eTop && pTop < eBottom) {
      return true;
    }
  }
  return false;
}

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
let lastTime = 0;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);

function initGame() {
  resizeCanvas();
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

function update(dt) {
  if (combatState.active) {
    updateCombat(dt);
    return;
  }

  let vx = inputVec.x;
  let vy = inputVec.y;

  if (keys["ArrowLeft"] || keys["KeyA"]) vx = -1;
  if (keys["ArrowRight"] || keys["KeyD"]) vx = 1;
  if (keys["ArrowUp"] || keys["KeyW"]) vy = -1;
  if (keys["ArrowDown"] || keys["KeyS"]) vy = 1;

  const len = Math.hypot(vx, vy);
  if (len > 1) {
    vx /= len;
    vy /= len;
  }

  if (len > 0.05) {
    if (vx < -0.1) playerState.facing = -1;
    if (vx > 0.1) playerState.facing = 1;
    playerState.walkCycle += dt * 11;

    const nextX = playerState.x + vx * playerState.speed * dt;
    if (!checkCollision(nextX, playerState.y)) {
      playerState.x = nextX;
    }
    const nextY = playerState.y + vy * playerState.speed * dt;
    if (!checkCollision(playerState.x, nextY)) {
      playerState.y = nextY;
    }

    for (const enemy of enemies) {
      if (!enemy.defeated && Math.hypot(playerState.x - enemy.x, playerState.y - enemy.y) < 34) {
        startSeamlessBattle(enemy);
        return;
      }
    }
  } else {
    playerState.walkCycle = 0;
  }
}

function drawPixelObject(obj) {
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
  ctx.beginPath();
  ctx.ellipse(obj.x, obj.y + 4, obj.w * 0.55, obj.h * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  if (obj.type === "rock") {
    ctx.fillStyle = "#6c757d";
    ctx.fillRect(obj.x - 22, obj.y - 30, 44, 34);
    ctx.fillStyle = "#adb5bd";
    ctx.fillRect(obj.x - 18, obj.y - 26, 30, 12);
    ctx.strokeStyle = "#343a40";
    ctx.lineWidth = 2;
    ctx.strokeRect(obj.x - 22, obj.y - 30, 44, 34);
  } else if (obj.type === "tree") {
    ctx.fillStyle = "#6f4e37";
    ctx.fillRect(obj.x - 9, obj.y - 26, 18, 28);
    ctx.fillStyle = "#1b4332";
    ctx.beginPath();
    ctx.arc(obj.x, obj.y - 46, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2d6a4f";
    ctx.beginPath();
    ctx.arc(obj.x - 4, obj.y - 50, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#40916c";
    ctx.beginPath();
    ctx.arc(obj.x - 8, obj.y - 56, 16, 0, Math.PI * 2);
    ctx.fill();
  } else if (obj.type === "chest") {
    ctx.fillStyle = obj.opened ? "#5c4033" : "#b8860b";
    ctx.fillRect(obj.x - 17, obj.y - 22, 34, 24);
    ctx.strokeStyle = "#3d2516";
    ctx.lineWidth = 2;
    ctx.strokeRect(obj.x - 17, obj.y - 22, 34, 24);
    if (!obj.opened) {
      ctx.fillStyle = "#ffd43b";
      ctx.fillRect(obj.x - 4, obj.y - 13, 8, 8);
    }
  } else if (obj.type === "sign") {
    ctx.fillStyle = "#5c4033";
    ctx.fillRect(obj.x - 3, obj.y - 16, 6, 18);
    ctx.fillStyle = "#a47148";
    ctx.fillRect(obj.x - 14, obj.y - 30, 28, 16);
    ctx.strokeStyle = "#3d2516";
    ctx.strokeRect(obj.x - 14, obj.y - 30, 28, 16);
  }
  ctx.restore();
}

function drawEnemy(enemy) {
  if (enemy.defeated) return;
  const ex = enemy.x + (enemy.lungeOffsetX || 0);
  const ey = enemy.y;

  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(ex, ey + 3, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = enemy.isBoss ? "#ff4d6d" : "#ff922b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(ex, ey + 2, 18, 8, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (enemy.flashTimer > 0) {
    ctx.globalAlpha = 0.5;
  }

  ctx.fillStyle = "#2b2d42";
  ctx.fillRect(ex - 8, ey - 12, 6, 12);
  ctx.fillRect(ex + 2, ey - 12, 6, 12);

  ctx.fillStyle = "#e0a98f";
  ctx.fillRect(ex - 15, ey - 28, 5, 13);
  ctx.fillRect(ex + 10, ey - 28, 5, 13);

  ctx.fillStyle = enemy.isBoss ? "#5a189a" : "#6c584c";
  ctx.fillRect(ex - 10, ey - 31, 20, 19);

  ctx.fillStyle = "#ffcdb2";
  ctx.fillRect(ex - 8, ey - 45, 16, 14);

  ctx.fillStyle = enemy.isBoss ? "#9d0208" : "#3a5a40";
  ctx.fillRect(ex - 9, ey - 48, 18, 6);

  ctx.fillStyle = "#adb5bd";
  ctx.fillRect(ex - 16, ey - 20, 3, 18);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(enemy.name, ex, ey - 54);

  ctx.restore();
}

function drawPlayer(time) {
  const px = playerState.x + (playerState.lungeOffsetX || 0);
  const py = playerState.y;
  const isMoving = playerState.walkCycle > 0;
  const swing = isMoving ? Math.sin(playerState.walkCycle) * 5 : 0;
  const bob = isMoving ? Math.abs(Math.sin(playerState.walkCycle)) * 2.5 : 0;
  const inWater = (px < 140 || px > WORLD.width - 140 || py < 120 || py > WORLD.height - 120);
  const isAwakened = playerState.awakenedTurns > 0;

  ctx.save();

  if (playerState.flashTimer > 0) {
    ctx.globalAlpha = 0.55;
  }

  if (inWater) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px, py + 2, 17 + Math.sin(time * 0.008) * 3, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.beginPath();
    ctx.ellipse(px, py + 3, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Aura del Frutto / Haki
  ctx.strokeStyle = playerState.auraColor;
  ctx.lineWidth = isAwakened ? 3 : 1.5;
  ctx.beginPath();
  ctx.ellipse(px, py + 2, isAwakened ? 22 + Math.sin(time * 0.015) * 3 : 16, isAwakened ? 10 : 7, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (isAwakened) {
    ctx.fillStyle = playerState.auraColor + "44";
    ctx.beginPath();
    ctx.arc(px, py - 24, 26 + Math.sin(time * 0.02) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const bodyOffset = inWater ? 8 : 0;

  if (!inWater) {
    ctx.fillStyle = "#1d3557";
    ctx.fillRect(px - 8, py - 14 - bob, 7, 6);
    ctx.fillStyle = "#ffcdb2";
    ctx.fillRect(px - 7, py - 8 - bob + (swing > 0 ? -swing * 0.5 : 0), 5, 7);
    ctx.fillStyle = "#8d5524";
    ctx.fillRect(px - 8, py - 2 - bob + (swing > 0 ? -swing * 0.5 : 0), 6, 3);

    ctx.fillStyle = "#1d3557";
    ctx.fillRect(px + 1, py - 14 - bob, 7, 6);
    ctx.fillStyle = "#ffcdb2";
    ctx.fillRect(px + 2, py - 8 - bob + (swing < 0 ? swing * 0.5 : 0), 5, 7);
    ctx.fillStyle = "#8d5524";
    ctx.fillRect(px + 2, py - 2 - bob + (swing < 0 ? swing * 0.5 : 0), 6, 3);
  }

  // Braccio posteriore
  ctx.fillStyle = "#e0a98f";
  const backArmY = inWater ? (py - 22 + Math.sin(time * 0.012) * 4) : (py - 28 - bob - swing * 0.6);
  ctx.fillRect(px - 14, backArmY, 5, 13);

  // Busto (Gilet rosso pirata)
  ctx.fillStyle = "#e63946";
  ctx.fillRect(px - 9, py - 30 - bob + bodyOffset, 18, 16 - (inWater ? 4 : 0));
  ctx.fillStyle = "#ffcdb2";
  ctx.fillRect(px - 2, py - 30 - bob + bodyOffset, 4, 14 - (inWater ? 4 : 0));

  // Braccio anteriore (in Gomu Gomu si nasconde mentre è allungato l'animazione elastica)
  const hasActiveGomuStretch = combatState.active && combatState.vfxList.some(v => v.kind === "GOMU");
  if (!hasActiveGomuStretch) {
    ctx.fillStyle = "#ffcdb2";
    const frontArmY = inWater ? (py - 22 - Math.sin(time * 0.012) * 4) : (py - 28 - bob + swing * 0.6);
    ctx.fillRect(px + 9, frontArmY, 5, 13);
  }

  // Testa
  ctx.fillStyle = "#ffcdb2";
  ctx.fillRect(px - 8, py - 44 - bob + bodyOffset, 16, 14);
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(px - 9, py - 44 - bob + bodyOffset, 18, 4);

  // Cappello di Paglia
  ctx.fillStyle = "#f4c430";
  ctx.fillRect(px - 15, py - 46 - bob + bodyOffset, 30, 4);
  ctx.fillRect(px - 9, py - 52 - bob + bodyOffset, 18, 6);
  ctx.fillStyle = "#e63946";
  ctx.fillRect(px - 9, py - 48 - bob + bodyOffset, 18, 2);

  // Occhio
  ctx.fillStyle = "#111";
  const eyeX = playerState.facing === 1 ? px + 2 : px - 5;
  ctx.fillRect(eyeX, py - 38 - bob + bodyOffset, 3, 3);

  ctx.restore();
}

// --- RENDERING ANIMAZIONI DI COMBATTIMENTO (FRUTTO, HAKI O ENTRAMBI) ---
function drawVfxItem(v) {
  const progress = 1 - (v.life / v.maxLife); // 0 -> 1
  const curX = v.sx + (v.tx - v.sx) * Math.min(1, progress * 1.4);
  const curY = v.sy + (v.ty - v.sy) * Math.min(1, progress * 1.4);

  ctx.save();

  if (v.kind === "GOMU") {
    // Braccio di gomma elastico che si allunga fino al nemico
    const reach = Math.sin(progress * Math.PI); // 0 -> 1 -> 0
    const handX = v.sx + (v.tx - v.sx) * reach;
    const handY = v.sy + (v.ty - v.sy) * reach;

    ctx.strokeStyle = v.useHaki ? "#1a1a1a" : "#ffcdb2";
    ctx.lineWidth = v.isSpecial ? 9 : 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(v.sx, v.sy);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Pugno gigante all'estremità
    ctx.fillStyle = v.useHaki ? "#111111" : "#ffcdb2";
    ctx.beginPath();
    ctx.arc(handX, handY, v.isSpecial ? 13 : 9, 0, Math.PI * 2);
    ctx.fill();

    if (v.useHaki) {
      ctx.strokeStyle = "#e63946";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (v.kind === "MERA") {
    // Sfera / Colonna di fuoco
    const r = (v.isSpecial ? 24 : 14) * (0.7 + progress * 0.6);
    ctx.fillStyle = "rgba(255, 107, 0, 0.85)";
    ctx.beginPath();
    ctx.arc(curX, curY, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffd43b";
    ctx.beginPath();
    ctx.arc(curX, curY, r * 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Scia infuocata
    ctx.strokeStyle = "rgba(255, 146, 43, 0.6)";
    ctx.lineWidth = v.isSpecial ? 16 : 8;
    ctx.beginPath();
    ctx.moveTo(v.sx, v.sy);
    ctx.lineTo(curX, curY);
    ctx.stroke();
  } else if (v.kind === "GORO") {
    // Fulmine a zig-zag dal cielo o dalla mano verso il nemico
    ctx.strokeStyle = "#fcc419";
    ctx.lineWidth = v.isSpecial ? 5 : 3;
    ctx.beginPath();
    const startBoltX = v.isSpecial ? v.tx : v.sx;
    const startBoltY = v.isSpecial ? v.ty - 160 : v.sy;
    ctx.moveTo(startBoltX, startBoltY);
    const steps = 6;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const bx = startBoltX + (v.tx - startBoltX) * t + (i < steps ? (Math.random() - 0.5) * 26 : 0);
      const by = startBoltY + (v.ty - startBoltY) * t + (i < steps ? (Math.random() - 0.5) * 18 : 0);
      ctx.lineTo(bx, by);
    }
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (v.kind === "PHOENIX") {
    // Fiamme azzurre rigeneranti a vortice
    const r = (v.isSpecial ? 26 : 15) * (0.6 + progress * 0.7);
    ctx.strokeStyle = "#339af0";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(curX, curY, r, progress * 6, progress * 6 + Math.PI * 1.5);
    ctx.stroke();

    ctx.fillStyle = "rgba(51, 154, 240, 0.5)";
    ctx.beginPath();
    ctx.arc(curX, curY, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
  } else if (v.kind === "GRAVITY") {
    // Sfera gravitazionale viola che implosione sul bersaglio
    const r = (v.isSpecial ? 32 : 20) * (1.2 - progress * 0.6);
    ctx.fillStyle = "rgba(132, 94, 247, 0.45)";
    ctx.beginPath();
    ctx.arc(v.tx, v.ty, Math.max(4, r), 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#b197fc";
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (v.kind === "CRYSTAL") {
    // Lame di cristallo ciano che sfrecciano
    ctx.fillStyle = "#22b8cf";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(curX + 14, curY);
    ctx.lineTo(curX - 6, curY - 7);
    ctx.lineTo(curX - 2, curY);
    ctx.lineTo(curX - 6, curY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (v.kind === "KINETIC") {
    // Onde d'urto cinetiche verdi concentriche
    const r = 10 + progress * (v.isSpecial ? 42 : 26);
    ctx.strokeStyle = "#51cf66";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(v.tx, v.ty, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (v.kind === "HAKI_ONLY") {
    // Onda d'urto Haki dell'Armatura + Fulmini nero-cremisi
    const r = 12 + progress * (v.isSpecial ? 45 : 28);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(v.tx, v.ty, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#e63946";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(v.tx, v.ty, r * 0.75, 0, Math.PI * 2);
    ctx.stroke();
  } else if (v.kind === "HAKI_INFUSION") {
    // Fulmini nero-rossi che si sommano al potere del Frutto (Entrambi!)
    const r = 14 + progress * 36;
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      const ang = progress * 5 + (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(v.tx, v.ty);
      ctx.lineTo(v.tx + Math.cos(ang) * r, v.ty + Math.sin(ang) * r);
      ctx.stroke();
    }
    ctx.strokeStyle = "#ff4d6d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(v.tx, v.ty, r * 0.85, 0, Math.PI * 2);
    ctx.stroke();
  } else if (v.kind === "HAKI_SHIELD") {
    // Barriera circolare Haki difensiva
    const r = 14 + progress * 16;
    ctx.strokeStyle = "#4cc9f0";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(v.sx, v.sy, r, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCombatOverlays() {
  if (!combatState.active) return;

  // 1. Disegna animazioni colpi (Frutto / Haki / Entrambi)
  for (const v of combatState.vfxList) {
    drawVfxItem(v);
  }

  // 2. Disegna particelle
  for (const p of combatState.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    ctx.restore();
  }

  // 3. Disegna anello QTE Addition sopra il bersaglio
  if (combatState.qte.active && combatState.enemy) {
    const q = combatState.qte;
    const tx = combatState.enemy.x;
    const ty = combatState.enemy.y - 24;

    ctx.save();
    ctx.strokeStyle = q.isCounter ? "#ff4d6d" : "#f4c430";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(tx, ty, q.targetRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tx, ty, Math.max(2, q.ringRadius), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Testi fluttuanti danni e combo
  for (const ft of combatState.floatingTexts) {
    ctx.save();
    ctx.font = "900 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#000";
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

function render(time) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const focusX = (combatState.active && combatState.enemy)
    ? (playerState.x + combatState.enemy.x) * 0.5
    : playerState.x;
  const focusY = (combatState.active && combatState.enemy)
    ? (playerState.y + combatState.enemy.y) * 0.5 + 30
    : playerState.y;

  const shakeX = (combatState.screenShake > 0) ? (Math.random() - 0.5) * 10 : 0;
  const shakeY = (combatState.screenShake > 0) ? (Math.random() - 0.5) * 10 : 0;

  const camX = Math.floor(canvas.width / 2 - focusX + shakeX);
  const camY = Math.floor(canvas.height / 2 - focusY + shakeY);

  ctx.save();
  ctx.translate(camX, camY);

  // 1. Oceano Profondo
  ctx.fillStyle = "#124e78";
  ctx.fillRect(-600, -600, WORLD.width + 1200, WORLD.height + 1200);

  // 2. Acqua Bassa
  const waveShift = Math.sin(time * 0.003) * 4;
  ctx.fillStyle = "#2b9eb3";
  ctx.fillRect(60 - waveShift, 60 - waveShift, WORLD.width - 120 + waveShift * 2, WORLD.height - 120 + waveShift * 2);

  // 3. Spiaggia
  ctx.fillStyle = "#f2d492";
  ctx.fillRect(WORLD.islandRect.x, WORLD.islandRect.y, WORLD.islandRect.w, WORLD.islandRect.h);

  // 4. Prato Centrale
  ctx.fillStyle = "#52b788";
  ctx.fillRect(WORLD.grassRect.x, WORLD.grassRect.y, WORLD.grassRect.w, WORLD.grassRect.h);

  // Dettagli erba
  ctx.fillStyle = "#40916c";
  for (let gx = 240; gx < 960; gx += 90) {
    for (let gy = 210; gy < 600; gy += 80) {
      ctx.fillRect(gx, gy, 8, 4);
      ctx.fillRect(gx + 12, gy + 18, 6, 4);
    }
  }

  // 5. Y-Sorting 2.5D
  const renderList = [
    ...obstacles.map(o => ({ y: o.y, draw: () => drawPixelObject(o) })),
    ...enemies.filter(e => !e.defeated).map(e => ({ y: e.y, draw: () => drawEnemy(e) })),
    { y: playerState.y, draw: () => drawPlayer(time) }
  ];
  renderList.sort((a, b) => a.y - b.y);
  for (const item of renderList) {
    item.draw();
  }

  // 6. Overlay Animazioni, QTE e Numeri di Danno
  drawCombatOverlays();

  ctx.restore();
}

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(dt);
  render(now);
  requestAnimationFrame(gameLoop);
}
