// Gestione Input Multi-Touch Indipendente + Tasto Equipaggia Arma
let inputVec = { x: 0, y: 0 };
const keys = {};

window.addEventListener("keydown", e => {
  keys[e.code] = true;
  if (e.code === "Space" || e.code === "Enter" || e.code === "KeyE") {
    if (typeof combatState !== "undefined" && combatState.active && combatState.qte.active) {
      handleQteTap();
    } else if (typeof combatState === "undefined" || !combatState.active) {
      triggerInteract();
    }
  }
});
window.addEventListener("keyup", e => {
  keys[e.code] = false;
});

const joyZone = document.getElementById("joystick-zone");
const joyKnob = document.getElementById("joystick-knob");
const actionBtn = document.getElementById("action-btn");
const equipToggleBtn = document.getElementById("equip-toggle-btn");

let joyTouchId = null;
const maxJoyRadius = 38;

function updateJoyFromCoords(clientX, clientY) {
  const rect = joyZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxJoyRadius) {
    dx = (dx / dist) * maxJoyRadius;
    dy = (dy / dist) * maxJoyRadius;
  }
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  inputVec.x = dx / maxJoyRadius;
  inputVec.y = dy / maxJoyRadius;
}

function resetJoystick() {
  joyTouchId = null;
  joyKnob.style.transform = "translate(0px, 0px)";
  inputVec = { x: 0, y: 0 };
}

joyZone.addEventListener("touchstart", e => {
  e.preventDefault();
  e.stopPropagation();
  if (joyTouchId === null && e.changedTouches.length > 0) {
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    updateJoyFromCoords(t.clientX, t.clientY);
  }
}, { passive: false });

window.addEventListener("touchmove", e => {
  if (joyTouchId === null) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    const t = e.changedTouches[i];
    if (t.identifier === joyTouchId) {
      updateJoyFromCoords(t.clientX, t.clientY);
      break;
    }
  }
}, { passive: false });

window.addEventListener("touchend", e => {
  if (joyTouchId === null) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === joyTouchId) {
      resetJoystick();
      break;
    }
  }
});

window.addEventListener("touchcancel", e => {
  if (joyTouchId === null) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === joyTouchId) {
      resetJoystick();
      break;
    }
  }
});

let mouseJoyActive = false;
joyZone.addEventListener("mousedown", e => {
  mouseJoyActive = true;
  updateJoyFromCoords(e.clientX, e.clientY);
});

window.addEventListener("mousemove", e => {
  if (mouseJoyActive) updateJoyFromCoords(e.clientX, e.clientY);
});

window.addEventListener("mouseup", () => {
  if (mouseJoyActive) {
    mouseJoyActive = false;
    resetJoystick();
  }
});

const dialogBox = document.getElementById("dialog-box");
function showDialog(text) {
  dialogBox.textContent = text;
}

function updateEquipHUD() {
  if (!equipToggleBtn) return;
  if (playerState.equippedWeapon) {
    equipToggleBtn.textContent = `Arma: ${playerState.equippedWeapon} (Togli)`;
  } else if (playerState.ownedWeapons.length > 0) {
    equipToggleBtn.textContent = `Arma: Disarmato (Equipaggia)`;
  } else {
    equipToggleBtn.textContent = `Arma: Nessuna`;
  }
}

if (equipToggleBtn) {
  equipToggleBtn.addEventListener("click", () => {
    if (playerState.ownedWeapons.length === 0) {
      showDialog("Non hai ancora armi nell'inventario! Apri il forziere vicino ai grandi alberi per trovarne una.");
      return;
    }
    if (playerState.equippedWeapon) {
      playerState.equippedWeapon = null;
      showDialog("Hai riposto l'arma: ora combatti a mani nude!");
    } else {
      playerState.equippedWeapon = playerState.ownedWeapons[0];
      showDialog(`Hai equipaggiato: ${playerState.equippedWeapon}! (+6 ATK in battaglia)`);
    }
    updateEquipHUD();
  });
}

function triggerInteract() {
  if (typeof combatState !== "undefined" && combatState.active) return;

  for (const enemy of enemies) {
    if (!enemy.defeated) {
      const dist = Math.hypot(playerState.x - enemy.x, playerState.y - enemy.y);
      if (dist < 80) {
        startSeamlessBattle(enemy);
        return;
      }
    }
  }

  for (const obj of obstacles) {
    const dist = Math.hypot(playerState.x - obj.x, playerState.y - obj.y);
    if (dist < 68) {
      if (obj.type === "chest") {
        if (!obj.opened) {
          obj.opened = true;
          playerState.berries += obj.berries;
          document.getElementById("hud-berries").textContent = playerState.berries.toLocaleString("it-IT");
          if (obj.weaponReward && !playerState.ownedWeapons.includes(obj.weaponReward)) {
            playerState.ownedWeapons.push(obj.weaponReward);
            playerState.equippedWeapon = obj.weaponReward;
            updateEquipHUD();
          }
          showDialog(obj.msg);
        } else {
          showDialog("Questo forziere è già stato svuotato.");
        }
        return;
      } else if (obj.type === "sign") {
        showDialog(obj.msg);
        return;
      }
    }
  }
  showDialog("Nessun oggetto o nemico nelle vicinanze.");
}

actionBtn.addEventListener("touchstart", e => {
  e.preventDefault();
  e.stopPropagation();
  actionBtn.classList.add("pressed");
  triggerInteract();
}, { passive: false });

actionBtn.addEventListener("touchend", e => {
  e.preventDefault();
  actionBtn.classList.remove("pressed");
}, { passive: false });

actionBtn.addEventListener("mousedown", e => {
  e.stopPropagation();
  triggerInteract();
});
