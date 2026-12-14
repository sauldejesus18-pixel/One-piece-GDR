// Gestione Input Touch (Joystick Virtuale + Tasto Azione) e Tastiera
let inputVec = { x: 0, y: 0 };
const keys = {};

window.addEventListener("keydown", e => {
  keys[e.code] = true;
  if (e.code === "Space" || e.code === "Enter" || e.code === "KeyE") {
    triggerInteract();
  }
});
window.addEventListener("keyup", e => {
  keys[e.code] = false;
});

const joyZone = document.getElementById("joystick-zone");
const joyKnob = document.getElementById("joystick-knob");
let joyActive = false;
const maxJoyRadius = 42;

function handleJoyMove(clientX, clientY) {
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

joyZone.addEventListener("touchstart", e => {
  e.preventDefault();
  joyActive = true;
  handleJoyMove(e.touches[0].clientX, e.touches[0].clientY);
});

joyZone.addEventListener("touchmove", e => {
  e.preventDefault();
  if (joyActive) {
    handleJoyMove(e.touches[0].clientX, e.touches[0].clientY);
  }
});

joyZone.addEventListener("touchend", () => {
  joyActive = false;
  joyKnob.style.transform = "translate(0px, 0px)";
  inputVec = { x: 0, y: 0 };
});

// Supporto mouse sul joystick per test su desktop
joyZone.addEventListener("mousedown", e => {
  joyActive = true;
  handleJoyMove(e.clientX, e.clientY);
});

window.addEventListener("mousemove", e => {
  if (joyActive) handleJoyMove(e.clientX, e.clientY);
});

window.addEventListener("mouseup", () => {
  if (joyActive) {
    joyActive = false;
    joyKnob.style.transform = "translate(0px, 0px)";
    inputVec = { x: 0, y: 0 };
  }
});

const dialogBox = document.getElementById("dialog-box");
function showDialog(text) {
  dialogBox.textContent = text;
}

function triggerInteract() {
  for (const obj of obstacles) {
    const dist = Math.hypot(playerState.x - obj.x, playerState.y - obj.y);
    if (dist < 58) {
      if (obj.type === "chest") {
        if (!obj.opened) {
          obj.opened = true;
          playerState.berries += obj.berries;
          document.getElementById("hud-berries").textContent = playerState.berries.toLocaleString("it-IT");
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
  showDialog("Nessun oggetto interattivo nelle vicinanze.");
}

document.getElementById("action-btn").addEventListener("touchstart", e => {
  e.preventDefault();
  triggerInteract();
});
document.getElementById("action-btn").addEventListener("click", triggerInteract);
