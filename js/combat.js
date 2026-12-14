// Sistema di Combattimento Seamless ATB + Addition QTE + Animazioni Visive Frutto & Haki
const combatState = {
  active: false,
  enemy: null,
  hitStopTimer: 0,
  screenShake: 0,
  floatingTexts: [],
  vfxList: [],      // Animazioni dei colpi (gomma, fuoco, fulmine, fenice, gravità, cristallo, impulso, haki)
  particles: [],    // Particelle scintille, fiamme, petali, frammenti
  qte: {
    active: false,
    hitCount: 0,
    maxHits: 4,
    ringRadius: 75,
    targetRadius: 24,
    shrinkSpeed: 72,
    isCounter: false,
    damageMult: 1.0,
    spGained: 0
  }
};

const combatHud = document.getElementById("combat-hud");
const btnAttack = document.getElementById("btn-attack");
const btnSpecial = document.getElementById("btn-special");
const btnAwaken = document.getElementById("btn-awaken");
const qteTapZone = document.getElementById("qte-tap-zone");
const qteBanner = document.getElementById("qte-banner");

function spawnFloatingText(x, y, text, color) {
  combatState.floatingTexts.push({
    x: x,
    y: y - 48,
    text: text,
    color: color,
    life: 1.15
  });
}

function spawnParticles(x, y, color, count, speedScale = 1) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = (40 + Math.random() * 110) * speedScale;
    combatState.particles.push({
      x: x,
      y: y - 20,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 20,
      size: 2 + Math.random() * 4,
      color: color,
      life: 0.35 + Math.random() * 0.35,
      maxLife: 0.7
    });
  }
}

// Genera l'animazione del colpo in base a Frutto, Haki o Entrambi
function triggerAttackAnimation(isSpecial, isParry = false, comboStep = 1) {
  if (!combatState.enemy) return;
  const sx = playerState.x + 10;
  const sy = playerState.y - 24;
  const tx = combatState.enemy.x;
  const ty = combatState.enemy.y - 24;

  // Scatto del personaggio in avanti
  playerState.lungeOffsetX = isParry ? -8 : 18;

  if (isParry) {
    // Parata Haki dell'Armatura/Osservazione
    combatState.vfxList.push({
      kind: "HAKI_SHIELD",
      sx: sx + 8, sy: sy, tx: sx + 8, ty: sy,
      life: 0.35, maxLife: 0.35, comboStep: 1
    });
    spawnParticles(sx + 8, playerState.y, "#4cc9f0", 14, 0.9);
    spawnParticles(sx + 8, playerState.y, "#111111", 10, 0.8);
    return;
  }

  const useHaki = (playerState.category === "NONE") || isSpecial || (playerState.awakenedTurns > 0);
  const fruitId = playerState.fruitId; // "HAKI_ONLY", "GOMU", "MERA", "GORO", "PHOENIX", "GRAVITY", "CRYSTAL", "KINETIC"

  // 1. Effetto principale del Frutto (o Impatto Haki puro se Senza Frutto)
  combatState.vfxList.push({
    kind: fruitId,
    sx: sx,
    sy: sy,
    tx: tx,
    ty: ty + (comboStep % 2 === 0 ? -6 : 6),
    useHaki: useHaki,
    isSpecial: isSpecial,
    comboStep: comboStep,
    life: isSpecial ? 0.55 : 0.34,
    maxLife: isSpecial ? 0.55 : 0.34
  });

  // 2. Se usa ENTRAMBI (Frutto + Haki), sovrappone anche fulmini ed esplosione d'aura Haki
  if (fruitId !== "HAKI_ONLY" && useHaki) {
    combatState.vfxList.push({
      kind: "HAKI_INFUSION",
      sx: sx,
      sy: sy,
      tx: tx,
      ty: ty,
      isSpecial: isSpecial,
      comboStep: comboStep,
      life: 0.45,
      maxLife: 0.45
    });
  }

  // 3. Particelle dedicate per ciascun potere
  if (fruitId === "GOMU") {
    spawnParticles(tx, combatState.enemy.y, "#ff6b6b", isSpecial ? 22 : 10);
    if (useHaki) {
      spawnParticles(tx, combatState.enemy.y, "#111111", 14, 1.2);
      spawnParticles(tx, combatState.enemy.y, "#e63946", 12, 1.2);
    }
  } else if (fruitId === "MERA") {
    spawnParticles(tx, combatState.enemy.y, "#ff922b", isSpecial ? 28 : 14, 1.2);
    spawnParticles(tx, combatState.enemy.y, "#ffd43b", 12, 1.1);
  } else if (fruitId === "GORO") {
    spawnParticles(tx, combatState.enemy.y, "#fcc419", isSpecial ? 26 : 14, 1.4);
    spawnParticles(tx, combatState.enemy.y, "#ffffff", 10, 1.3);
  } else if (fruitId === "PHOENIX") {
    spawnParticles(tx, combatState.enemy.y, "#339af0", isSpecial ? 26 : 14, 1.1);
    spawnParticles(tx, combatState.enemy.y, "#99e9f2", 12, 1.0);
  } else if (fruitId === "GRAVITY") {
    spawnParticles(tx, combatState.enemy.y, "#845ef7", isSpecial ? 26 : 14, 1.1);
    spawnParticles(tx, combatState.enemy.y, "#111111", 14, 0.9);
  } else if (fruitId === "CRYSTAL") {
    spawnParticles(tx, combatState.enemy.y, "#22b8cf", isSpecial ? 26 : 14, 1.3);
    spawnParticles(tx, combatState.enemy.y, "#e3fafc", 12, 1.2);
  } else if (fruitId === "KINETIC") {
    spawnParticles(tx, combatState.enemy.y, "#51cf66", isSpecial ? 24 : 14, 1.3);
  } else {
    // HAKI_ONLY (Senza Frutto)
    spawnParticles(tx, combatState.enemy.y, "#111111", isSpecial ? 24 : 14, 1.3);
    spawnParticles(tx, combatState.enemy.y, "#e63946", isSpecial ? 20 : 10, 1.2);
    spawnParticles(tx, combatState.enemy.y, "#ffd43b", 10, 1.1);
  }

  combatState.screenShake = isSpecial ? 0.28 : 0.12;
}

function startSeamlessBattle(enemy) {
  combatState.active = true;
  combatState.enemy = enemy;
  combatState.qte.active = false;
  combatState.vfxList = [];
  combatState.particles = [];
  resetJoystick();

  playerState.x = enemy.x - 76;
  playerState.y = enemy.y;
  playerState.lungeOffsetX = 0;
  playerState.facing = 1;
  playerState.atb = 65;
  enemy.atb = 20;

  document.getElementById("joystick-zone").style.display = "none";
  document.getElementById("action-btn").style.display = "none";
  combatHud.style.display = "block";

  document.getElementById("c-player-name").textContent = playerState.name;
  document.getElementById("c-enemy-name").textContent = enemy.name;
  updateSpecialButtonLabel();
  showDialog(`Scontro iniziato contro ${enemy.name}! Attendi la barra ATB blu!`);
  updateCombatUI();
}

function updateSpecialButtonLabel() {
  if (playerState.category === "NONE") {
    btnSpecial.textContent = playerState.awakenedTurns > 0 ? "HAKI SUPREMO" : "COLPO HAKI (30 SP)";
  } else {
    btnSpecial.textContent = playerState.awakenedTurns > 0 ? "FRUTTO+HAKI MAX" : "FRUTTO+HAKI (30 SP)";
  }
}

function endSeamlessBattle(victory) {
  combatState.active = false;
  combatState.qte.active = false;
  combatState.vfxList = [];
  combatState.particles = [];
  playerState.lungeOffsetX = 0;
  qteTapZone.style.display = "none";
  combatHud.style.display = "none";

  document.getElementById("joystick-zone").style.display = "flex";
  document.getElementById("action-btn").style.display = "flex";

  if (victory && combatState.enemy) {
    const e = combatState.enemy;
    e.defeated = true;
    playerState.berries += e.berriesReward;
    playerState.bounty += e.bountyReward;
    playerState.hp = Math.min(playerState.maxHp, playerState.hp + 45);
    document.getElementById("hud-berries").textContent = playerState.berries.toLocaleString("it-IT");
    document.getElementById("hud-bounty").textContent = playerState.bounty.toLocaleString("it-IT");
    showDialog(`VITTORIA! Sconfitto ${e.name}! +${e.berriesReward.toLocaleString("it-IT")} Berry | Taglia: ${playerState.bounty.toLocaleString("it-IT")} B!`);
  } else {
    playerState.hp = playerState.maxHp;
    playerState.x = 600;
    playerState.y = 420;
    if (combatState.enemy) combatState.enemy.hp = combatState.enemy.maxHp;
    showDialog("Sei stato sconfitto! Ti sei ripreso al centro dell'Isola di Dawn.");
  }
  combatState.enemy = null;
}

function updateCombatUI() {
  if (!combatState.active || !combatState.enemy) return;
  const e = combatState.enemy;

  document.getElementById("c-player-hp-text").textContent = `${Math.max(0, Math.ceil(playerState.hp))}/${playerState.maxHp}`;
  document.getElementById("c-player-hp-bar").style.width = `${Math.max(0, (playerState.hp / playerState.maxHp) * 100)}%`;
  document.getElementById("c-player-atb-bar").style.width = `${Math.min(100, playerState.atb)}%`;
  document.getElementById("c-player-sp-bar").style.width = `${Math.min(100, playerState.sp)}%`;

  document.getElementById("c-enemy-hp-text").textContent = `${Math.max(0, Math.ceil(e.hp))}/${e.maxHp}`;
  document.getElementById("c-enemy-hp-bar").style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`;
  document.getElementById("c-enemy-atb-bar").style.width = `${Math.min(100, e.atb)}%`;

  const atbReady = playerState.atb >= 100 && !combatState.qte.active;
  btnAttack.disabled = !atbReady;
  btnSpecial.disabled = !(atbReady && (playerState.sp >= 30 || playerState.awakenedTurns > 0));
  btnAwaken.disabled = !(atbReady && playerState.sp >= 100 && playerState.awakenedTurns === 0);

  btnAttack.classList.toggle("ready-attack", atbReady);
  btnAwaken.classList.toggle("ready-awakening", !btnAwaken.disabled);
}

// --- LOGICA ADDITION QTE (STILE THE LEGEND OF DRAGOON) ---
function startAdditionQTE() {
  const q = combatState.qte;
  q.active = true;
  q.hitCount = 0;
  q.maxHits = playerState.awakenedTurns > 0 ? 5 : 4;
  q.damageMult = 1.0;
  q.spGained = 0;
  prepareNextQteRing();
}

function prepareNextQteRing() {
  const q = combatState.qte;
  if (q.hitCount >= q.maxHits) {
    finishAdditionQTE();
    return;
  }
  q.ringRadius = 78;
  q.isCounter = (q.hitCount > 0 && Math.random() < 0.30);
  q.shrinkSpeed = playerState.category === "NONE" ? 64 : 74;

  qteTapZone.style.display = "flex";
  if (q.isCounter) {
    qteBanner.textContent = "ANELLO ROSSO! TOCCA ORA PER PARATA HAKI!";
    qteBanner.style.borderColor = "#ff4d6d";
    qteBanner.style.color = "#ff758f";
  } else {
    qteBanner.textContent = `ADDITION ${q.hitCount + 1}/${q.maxHits}: TOCCA QUANDO L'ANELLO ENTRA NEL CERCHIO!`;
    qteBanner.style.borderColor = "#f4c430";
    qteBanner.style.color = "#ffe066";
  }
}

function handleQteTap() {
  const q = combatState.qte;
  if (!q.active) return;

  const diff = Math.abs(q.ringRadius - q.targetRadius);
  const tolerance = playerState.category === "NONE" ? 15 : 12;

  if (diff <= tolerance) {
    combatState.hitStopTimer = 0.065;
    q.hitCount++;
    q.damageMult += 0.35;
    q.spGained += 16;

    // Lancia subito l'animazione del colpo corrispondente al Frutto / Haki!
    triggerAttackAnimation(false, q.isCounter, q.hitCount);

    if (q.isCounter) {
      spawnFloatingText(playerState.x, playerState.y, "PARATA HAKI!", "#4cc9f0");
    } else {
      spawnFloatingText(combatState.enemy.x, combatState.enemy.y, `COMBO x${q.hitCount}!`, "#ffe066");
    }
    combatState.enemy.flashTimer = 0.16;
    prepareNextQteRing();
  } else {
    if (q.isCounter) {
      const counterDmg = Math.round(combatState.enemy.atk * 0.8);
      playerState.hp -= counterDmg;
      playerState.flashTimer = 0.25;
      spawnFloatingText(playerState.x, playerState.y, `CONTRATTACCO -${counterDmg}`, "#ff4d6d");
    } else {
      spawnFloatingText(playerState.x, playerState.y, "MANCATO!", "#adb5bd");
    }
    finishAdditionQTE();
  }
}

function finishAdditionQTE() {
  const q = combatState.qte;
  q.active = false;
  qteTapZone.style.display = "none";

  const e = combatState.enemy;
  if (!e) return;

  // Se l'utente non ha centrato nemmeno il primo anello, esegue comunque 1 colpo base animato
  if (q.hitCount === 0) {
    triggerAttackAnimation(false, false, 1);
  }

  const baseAtk = playerState.awakenedTurns > 0 ? 24 : 15;
  const totalDamage = Math.round(baseAtk * q.damageMult);
  e.hp -= totalDamage;
  e.flashTimer = 0.25;
  playerState.sp = Math.min(100, playerState.sp + q.spGained + 10);
  playerState.atb = 0;

  if (playerState.awakenedTurns > 0) {
    playerState.awakenedTurns--;
    updateSpecialButtonLabel();
    if (playerState.awakenedTurns === 0) {
      showDialog("L'effetto del Risveglio si è esaurito.");
    }
  }

  spawnFloatingText(e.x, e.y - 16, `-${totalDamage} HP`, "#ff6b6b");
  updateCombatUI();

  if (e.hp <= 0) {
    setTimeout(() => endSeamlessBattle(true), 500);
  }
}

// Pulsanti Azione Combattimento
btnAttack.addEventListener("click", () => {
  if (playerState.atb < 100 || combatState.qte.active) return;
  startAdditionQTE();
});

btnSpecial.addEventListener("click", () => {
  if (playerState.atb < 100 || combatState.qte.active) return;
  const e = combatState.enemy;
  if (!e) return;

  const wasAwakened = playerState.awakenedTurns > 0;
  if (!wasAwakened) {
    if (playerState.sp < 30) return;
    playerState.sp -= 30;
  } else {
    playerState.awakenedTurns--;
    updateSpecialButtonLabel();
  }

  playerState.atb = 0;
  combatState.hitStopTimer = 0.1;

  // Animazione combinata Frutto + Haki!
  triggerAttackAnimation(true, false, 5);

  const dmg = wasAwakened ? 62 : 38;
  e.hp -= dmg;
  e.flashTimer = 0.35;

  if (playerState.fruitId === "PHOENIX") {
    playerState.hp = Math.min(playerState.maxHp, playerState.hp + 25);
    spawnFloatingText(playerState.x, playerState.y, "+25 HP", "#52b788");
  }

  showDialog(`${playerState.name} scatena ${playerState.specialSkill}!`);
  spawnFloatingText(e.x, e.y - 10, `${playerState.specialSkill} -${dmg}!`, playerState.auraColor);
  updateCombatUI();

  if (e.hp <= 0) {
    setTimeout(() => endSeamlessBattle(true), 550);
  }
});

btnAwaken.addEventListener("click", () => {
  if (playerState.atb < 100 || playerState.sp < 100 || combatState.qte.active) return;
  playerState.sp = 0;
  playerState.atb = 100;
  playerState.awakenedTurns = 3;
  combatState.hitStopTimer = 0.12;
  combatState.screenShake = 0.35;

  // Esplosione d'aura attorno al Capitano al momento del Risveglio
  spawnParticles(playerState.x, playerState.y, playerState.auraColor, 34, 1.4);
  spawnParticles(playerState.x, playerState.y, "#111111", 18, 1.2);

  updateSpecialButtonLabel();
  spawnFloatingText(playerState.x, playerState.y, playerState.awakenedTitle, playerState.auraColor);
  showDialog(`RISVEGLIO ATTIVATO: ${playerState.awakenedTitle}! Frutto e Haki al massimo per 3 turni!`);
  updateCombatUI();
});

qteTapZone.addEventListener("touchstart", e => {
  e.preventDefault();
  e.stopPropagation();
  handleQteTap();
}, { passive: false });

qteTapZone.addEventListener("mousedown", e => {
  e.stopPropagation();
  handleQteTap();
});

function updateCombat(dt) {
  if (!combatState.active || !combatState.enemy) return;

  // Ritorno morbido dallo scatto d'attacco
  playerState.lungeOffsetX *= Math.pow(0.001, dt);
  if (combatState.enemy) {
    combatState.enemy.lungeOffsetX *= Math.pow(0.001, dt);
  }

  if (combatState.screenShake > 0) {
    combatState.screenShake = Math.max(0, combatState.screenShake - dt);
  }

  // Aggiorna animazioni visive (VFX)
  for (let i = combatState.vfxList.length - 1; i >= 0; i--) {
    combatState.vfxList[i].life -= dt;
    if (combatState.vfxList[i].life <= 0) combatState.vfxList.splice(i, 1);
  }

  // Aggiorna particelle
  for (let i = combatState.particles.length - 1; i >= 0; i--) {
    const p = combatState.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt; // Leggera gravità
    p.life -= dt;
    if (p.life <= 0) combatState.particles.splice(i, 1);
  }

  // Aggiorna testi fluttuanti danni
  for (let i = combatState.floatingTexts.length - 1; i >= 0; i--) {
    const ft = combatState.floatingTexts[i];
    ft.y -= 28 * dt;
    ft.life -= dt;
    if (ft.life <= 0) combatState.floatingTexts.splice(i, 1);
  }

  if (combatState.hitStopTimer > 0) {
    combatState.hitStopTimer -= dt;
    return;
  }

  const e = combatState.enemy;
  if (playerState.flashTimer > 0) playerState.flashTimer -= dt;
  if (e.flashTimer > 0) e.flashTimer -= dt;

  // Se il QTE Addition è attivo, restringe l'anello sul nemico
  if (combatState.qte.active) {
    const q = combatState.qte;
    q.ringRadius -= q.shrinkSpeed * dt;
    if (q.ringRadius <= 4) {
      if (q.isCounter) {
        const counterDmg = Math.round(e.atk * 0.8);
        playerState.hp -= counterDmg;
        playerState.flashTimer = 0.25;
        spawnFloatingText(playerState.x, playerState.y, `CONTRATTACCO -${counterDmg}`, "#ff4d6d");
      }
      finishAdditionQTE();
    }
    return;
  }

  // Avanza barre ATB in tempo reale
  const playerAtbSpeed = playerState.awakenedTurns > 0 ? 46 : 34;
  if (playerState.atb < 100) {
    playerState.atb = Math.min(100, playerState.atb + playerAtbSpeed * dt);
  }

  if (e.hp > 0 && playerState.hp > 0) {
    e.atb += e.atbSpeed * dt;
    if (e.atb >= 100) {
      e.atb = 0;
      e.lungeOffsetX = -16; // Scatto nemico
      const dmg = Math.max(4, e.atk - (playerState.awakenedTurns > 0 ? 5 : 0));
      playerState.hp -= dmg;
      playerState.flashTimer = 0.22;
      spawnParticles(playerState.x, playerState.y, "#ff4d6d", 10, 0.9);
      spawnFloatingText(playerState.x, playerState.y, `-${dmg} HP`, "#ff4d6d");

      if (playerState.hp <= 0) {
        updateCombatUI();
        setTimeout(() => endSeamlessBattle(false), 500);
        return;
      }
    }
  }

  updateCombatUI();
}
