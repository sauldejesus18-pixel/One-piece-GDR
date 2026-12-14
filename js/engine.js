// Logica Creazione Personaggio, Collisioni Solide, Rendering 16-bit SNES e Arma Condizionale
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
  updateEquipHUD();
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

  const margin = playerState.canSwim ? 65 : 145;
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
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener("resize", resizeCanvas);

function initGame() {
  initPixelSprites();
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
    playerState.walkCycle += dt * 10;

    const nextX = playerState.x + vx * playerState.speed * dt;
    if (!checkCollision(nextX, playerState.y)) {
      playerState.x = nextX;
    }
    const nextY = playerState.y + vy * playerState.speed * dt;
    if (!checkCollision(playerState.x, nextY)) {
      playerState.y = nextY;
    }

    for (const enemy of enemies) {
      if (!enemy.defeated && Math.hypot(playerState.x - enemy.x, playerState.y - enemy.y) < 38) {
        startSeamlessBattle(enemy);
        return;
      }
    }
  } else {
    playerState.walkCycle = 0;
  }
}

function drawTiledArea(tileCanvas, x, y, w, h) {
  const tw = tileCanvas.width;
  const th = tileCanvas.height;
  for (let ty = y; ty < y + h; ty += th) {
    for (let tx = x; tx < x + w; tx += tw) {
      const drawW = Math.min(tw, x + w - tx);
      const drawH = Math.min(th, y + h - ty);
      ctx.drawImage(tileCanvas, 0, 0, drawW, drawH, tx, ty, drawW, drawH);
    }
  }
}

function drawPixelObject(obj) {
  ctx.save();
  if (obj.type === "rock" && PIXEL_ART.rock) {
    ctx.drawImage(PIXEL_ART.rock, Math.floor(obj.x - PIXEL_ART.rock.width / 2), Math.floor(obj.y - PIXEL_ART.rock.height + 6));
  } else if (obj.type === "treeAncient" && PIXEL_ART.treeAncient) {
    ctx.drawImage(PIXEL_ART.treeAncient, Math.floor(obj.x - PIXEL_ART.treeAncient.width / 2), Math.floor(obj.y - PIXEL_ART.treeAncient.height + 14));
  } else if (obj.type === "treeMedium" && PIXEL_ART.treeMedium) {
    ctx.drawImage(PIXEL_ART.treeMedium, Math.floor(obj.x - PIXEL_ART.treeMedium.width / 2), Math.floor(obj.y - PIXEL_ART.treeMedium.height + 12));
  } else if (obj.type === "bush" && PIXEL_ART.bushDense) {
    ctx.drawImage(PIXEL_ART.bushDense, Math.floor(obj.x - PIXEL_ART.bushDense.width / 2), Math.floor(obj.y - PIXEL_ART.bushDense.height + 10));
  } else if (obj.type === "chest") {
    const spr = obj.opened ? PIXEL_ART.chestOpen : PIXEL_ART.chestClosed;
    if (spr) {
      ctx.drawImage(spr, Math.floor(obj.x - spr.width / 2), Math.floor(obj.y - spr.height + 4));
    }
  } else if (obj.type === "sign" && PIXEL_ART.sign) {
    ctx.drawImage(PIXEL_ART.sign, Math.floor(obj.x - PIXEL_ART.sign.width / 2), Math.floor(obj.y - PIXEL_ART.sign.height + 4));
  }
  ctx.restore();
}

function drawEnemy(enemy) {
  if (enemy.defeated) return;
  const ex = Math.floor(enemy.x + (enemy.lungeOffsetX || 0));
  const ey = Math.floor(enemy.y);

  ctx.save();
  // Ombra sotto i piedi
  ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
  ctx.beginPath();
  ctx.ellipse(ex, ey + 2, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mirino angolare bianco stile JRPG 16-bit quando selezionato o vicino
  const distToPlayer = Math.hypot(playerState.x - enemy.x, playerState.y - enemy.y);
  if ((combatState.active && combatState.enemy === enemy) || distToPlayer < 85) {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    const bx = ex - 20, by = ey - 44, bw = 40, bh = 48, len = 7;
    ctx.beginPath();
    ctx.moveTo(bx, by + len); ctx.lineTo(bx, by); ctx.lineTo(bx + len, by);
    ctx.moveTo(bx + bw - len, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + len);
    ctx.moveTo(bx, by + bh - len); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + len, by + bh);
    ctx.moveTo(bx + bw - len, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - len);
    ctx.stroke();
  }

  if (enemy.flashTimer > 0) {
    ctx.globalAlpha = 0.55;
  }

  const spr = enemy.isBoss ? PIXEL_ART.bossHigumaIdle : PIXEL_ART.banditIdle;
  if (spr) {
    ctx.drawImage(spr, Math.floor(ex - spr.width / 2), Math.floor(ey - spr.height + 4));
  }

  // Nome nemico sopra la testa
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#000";
  ctx.fillText(enemy.name, ex + 1, ey - 48);
  ctx.fillStyle = enemy.isBoss ? "#ffd43b" : "#fff";
  ctx.fillText(enemy.name, ex, ey - 49);

  ctx.restore();
}

function drawPlayer(time) {
  const px = Math.floor(playerState.x + (playerState.lungeOffsetX || 0));
  const py = Math.floor(playerState.y);
  const isMoving = playerState.walkCycle > 0;
  const inWater = (px < 140 || px > WORLD.width - 140 || py < 120 || py > WORLD.height - 120);
  const isAwakened = playerState.awakenedTurns > 0;

  ctx.save();

  if (playerState.flashTimer > 0) {
    ctx.globalAlpha = 0.55;
  }

  // Cerchio aura / selezione ai piedi
  ctx.strokeStyle = playerState.auraColor;
  ctx.lineWidth = isAwakened ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.ellipse(px, py + 2, isAwakened ? 22 + Math.sin(time * 0.015) * 2 : 16, isAwakened ? 9 : 7, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (inWater) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px, py + 1, 18 + Math.sin(time * 0.008) * 3, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.beginPath();
    ctx.ellipse(px, py + 2, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isAwakened) {
    ctx.fillStyle = playerState.auraColor + "33";
    ctx.beginPath();
    ctx.arc(px, py - 26, 26 + Math.sin(time * 0.02) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Selezione frame sprite 16-bit proporzionato
  let spr = PIXEL_ART.playerIdle;
  if (isMoving) {
    const step = Math.floor(playerState.walkCycle) % 2;
    spr = step === 0 ? PIXEL_ART.playerWalk1 : PIXEL_ART.playerWalk2;
  }

  if (spr) {
    ctx.save();
    ctx.translate(px, py + 4);
    if (playerState.facing === -1) {
      ctx.scale(-1, 1);
    }
    if (inWater) {
      ctx.drawImage(spr, 0, 0, spr.width, spr.height * 0.65, -spr.width / 2, -spr.height * 0.65, spr.width, spr.height * 0.65);
    } else {
      ctx.drawImage(spr, -spr.width / 2, -spr.height);
      // L'ARMA SI DISEGNA SOLO SE EQUIPAGGIATA!
      if (playerState.equippedWeapon && PIXEL_ART.weaponCutlass) {
        ctx.drawImage(PIXEL_ART.weaponCutlass, -4, -spr.height + 16);
      }
    }
    ctx.restore();
  }

  ctx.restore();
}

// --- RENDERING ANIMAZIONI DI COMBATTIMENTO (FRUTTO, HAKI O ENTRAMBI) ---
function drawVfxItem(v) {
  const progress = 1 - (v.life / v.maxLife);
  const curX = v.sx + (v.tx - v.sx) * Math.min(1, progress * 1.4);
  const curY = v.sy + (v.ty - v.sy) * Math.min(1, progress * 1.4);

  ctx.save();

  if (v.kind === "WEAPON_SLASH") {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = v.isSpecial ? 5 : 3;
    ctx.beginPath();
    ctx.arc(v.tx, v.ty, 22, -Math.PI * 0.65 + progress, Math.PI * 0.35 + progress);
    ctx.stroke();
  } else if (v.kind === "GOMU") {
    const reach = Math.sin(progress * Math.PI);
    const handX = v.sx + (v.tx - v.sx) * reach;
    const handY = v.sy + (v.ty - v.sy) * reach;

    ctx.strokeStyle = v.useHaki ? "#1a1a1a" : "#ffcdb2";
    ctx.lineWidth = v.isSpecial ? 9 : 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(v.sx, v.sy);
    ctx.lineTo(handX, handY);
    ctx.stroke();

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
    const r = (v.isSpecial ? 24 : 14) * (0.7 + progress * 0.6);
    ctx.fillStyle = "rgba(255, 107, 0, 0.85)";
    ctx.beginPath();
    ctx.arc(curX, curY, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffd43b";
    ctx.beginPath();
    ctx.arc(curX, curY, r * 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 146, 43, 0.6)";
    ctx.lineWidth = v.isSpecial ? 16 : 8;
    ctx.beginPath();
    ctx.moveTo(v.sx, v.sy);
    ctx.lineTo(curX, curY);
    ctx.stroke();
  } else if (v.kind === "GORO") {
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
    const r = (v.isSpecial ? 32 : 20) * (1.2 - progress * 0.6);
    ctx.fillStyle = "rgba(132, 94, 247, 0.45)";
    ctx.beginPath();
    ctx.arc(v.tx, v.ty, Math.max(4, r), 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#b197fc";
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (v.kind === "CRYSTAL") {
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
    const r = 10 + progress * (v.isSpecial ? 42 : 26);
    ctx.strokeStyle = "#51cf66";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(v.tx, v.ty, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (v.kind === "HAKI_ONLY") {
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

  for (const v of combatState.vfxList) {
    drawVfxItem(v);
  }

  for (const p of combatState.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    ctx.restore();
  }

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

  // 1. Oceano Profondo 16-bit
  ctx.fillStyle = "#195273";
  ctx.fillRect(-600, -600, WORLD.width + 1200, WORLD.height + 1200);

  // 2. Acqua Bassa Animata 16-bit
  const waterTile = Math.floor(time / 550) % 2 === 0 ? PIXEL_ART.waterTile1 : PIXEL_ART.waterTile2;
  if (waterTile) {
    drawTiledArea(waterTile, 40, 40, WORLD.width - 80, WORLD.height - 80);
  }

  // 3. Spiaggia Sabbiosa 16-bit + Risacca bianca
  if (PIXEL_ART.sandTile) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.fillRect(WORLD.islandRect.x - 4, WORLD.islandRect.y - 4, WORLD.islandRect.w + 8, WORLD.islandRect.h + 8);
    drawTiledArea(PIXEL_ART.sandTile, WORLD.islandRect.x, WORLD.islandRect.y, WORLD.islandRect.w, WORLD.islandRect.h);
  }

  // 4. Bordo scogliera rocciosa stratificata + Prato Lussureggiante 16-bit
  if (PIXEL_ART.grassTile) {
    ctx.fillStyle = "#4a321e";
    ctx.fillRect(WORLD.grassRect.x - 8, WORLD.grassRect.y - 8, WORLD.grassRect.w + 16, WORLD.grassRect.h + 16);
    ctx.fillStyle = "#6e4b2e";
    ctx.fillRect(WORLD.grassRect.x - 4, WORLD.grassRect.y - 4, WORLD.grassRect.w + 8, WORLD.grassRect.h + 8);
    drawTiledArea(PIXEL_ART.grassTile, WORLD.grassRect.x, WORLD.grassRect.y, WORLD.grassRect.w, WORLD.grassRect.h);
  }

  // 5. Chiazze di terra battuta organiche 16-bit (pixelate, zero cerchi lisci!)
  for (const dp of dirtPatches) {
    const patchSpr = dp.type === "big" ? PIXEL_ART.dirtPatchBig : PIXEL_ART.dirtPatchSmall;
    if (patchSpr) {
      ctx.drawImage(patchSpr, Math.floor(dp.x - patchSpr.width / 2), Math.floor(dp.y - patchSpr.height / 2));
    }
  }

  // 6. Y-Sorting 2.5D di Alberi Monumentali, Cespugli, Rocce, Forzieri, Nemici e Capitano
  const renderList = [
    ...obstacles.map(o => ({ y: o.y, draw: () => drawPixelObject(o) })),
    ...enemies.filter(e => !e.defeated).map(e => ({ y: e.y, draw: () => drawEnemy(e) })),
    { y: playerState.y, draw: () => drawPlayer(time) }
  ];
  renderList.sort((a, b) => a.y - b.y);
  for (const item of renderList) {
    item.draw();
  }

  // 7. Overlay Animazioni, QTE e Danni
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
