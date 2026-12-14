# Monopezzo DDR - JRPG Open World (HTML5 / Mobile Ready)

Prototipo giocabile direttamente dal browser su smartphone e PC, ispirato a **One Piece** (Creazione Capitano a 3 Vie: Senza Frutto, Frutto Canonico, Frutto Inedito Evolutivo) con estetica 2.5D pixel art in stile **Chrono Trigger / Sea of Stars**.

## Struttura del Progetto
- `index.html`: Schermata principale (Creazione del Capitano + Canvas di gioco + Controlli Touch).
- `css/style.css`: Stile responsivo ottimizzato per schermi mobile e desktop.
- `js/data.js`: Database dei Frutti del Diavolo, statistiche iniziali e configurazione dell'Isola di Dawn.
- `js/input.js`: Gestione Joystick Virtuale Touch, pulsante Azione e controlli da tastiera.
- `js/engine.js`: Motore 2.5D con Y-Sorting, telecamera dinamica, collisioni solide e rendering pixel art.
- `.nojekyll`: Configurazione per l'avvio immediato su GitHub Pages.

## Come Giocare Online (GitHub Pages)
1. Carica tutti i file contenuti in questa cartella nella pagina principale (root) del tuo repository GitHub.
2. Vai su **Settings > Pages** e imposta *Source* su **Deploy from a branch** (`main` / `/(root)`).
3. Apri il link del tuo sito GitHub Pages dal telefono per iniziare l'avventura!
