# One Piece JRPG Prototype (Godot 4)

Prototipo giocabile per smartphone (Android/iOS) e PC ispirato a *One Piece* (mondo, Frutti del Diavolo, Haki) con estetica 2.5D/pixel art in stile *Chrono Trigger* / *Sea of Stars*.

## Contenuto del Prototipo (Isola 1)
- **Creazione Personaggio a 3 Vie (`CharacterCreation.tscn`):**
  1. *Senza Frutto:* Può nuotare ed esplorare l'acqua alta, progressione rapida nell'Haki.
  2. *Frutto Canonico:* Scelta tra *Gomu Gomu*, *Mera Mera*, *Goro Goro* o *Tori Tori (Fenice)*.
  3. *Frutto Inedito (Evolutivo):* *Kuro-Kuro (Gravità/Ombra)* o *Kessho-Kessho (Cristallo)* che evolve in 3 stadi durante la storia.
- **Isola Iniziale (`StarterIsland.tscn`):**
  - Movimento fluido a 8 direzioni con **Joystick Virtuale Touch** (e supporto tastiera WASD/Frecce su PC).
  - **Collisioni fisiche solide (`StaticBody2D` + `CharacterBody2D`):** Il personaggio non attraversa rocce, alberi, casse, edifici o il mare profondo (a meno che non sia *Senza Frutto* nei guadi).
  - **Y-Sorting 2.5D:** Profondità visiva tra personaggio, alberi e oggetti.
  - **Interazione Contestuale:** Pulsante azione per esaminare forzieri e oggetti sull'isola.

## Come Avviare su Godot 4
1. Estrai lo ZIP e apri **Godot Engine 4.3+**.
2. Clicca su **Importa** e seleziona il file `project.godot`.
3. Premi **F5** (o il tasto Play) per avviare il gioco.
