# CelloClock 🦠⏰✨

An anime-style inside-the-body **Cell Clock** web app where your immune system defends the bloodstream against a brand-new randomly mutated germ every hour!

## Features
- **Live Hourly Cell Clock**: Synced to your real-time clock — every hour (`HH:00`–`HH:59:59`) is a full 4-phase immune battle. Includes `60×` and `360×` demo speeds and a **New Hour** button so you can watch multiple generations right away.
- **Cute Anime Immune Squad**:
  - **Captain Neutro (Neutrophil)** — Energetic first responder in a patrol cap.
  - **Mama Macro (Macrophage)** — Warm caretaker who gobbles up germs.
  - **Prof. Dendri (Dendritic Cell)** — Starry-eyed scout who scans germ mutations.
  - **Commander T (Helper T-Cell)** — Peppy strategist who rallies the squad.
  - **Sparkle B (B-Cell)** — Fires custom Y-shaped antibodies that stick to germs.
  - **Ninja K-T (Killer T-Cell)** — Cool striker who slashes antibody-tagged germs.
  - **Archive Memo (Memory Cell)** — Wise librarian who remembers past mutations!
  - Plus floating **Red Blood Cells** and cheering **Platelets**!
- **Randomly Mutated Germs**: Viruses, Bacteria, Fungi, and Parasites with procedural mutation traits (*Crown Spikes*, *Jelly Armor*, *Turbo Flagella*, *Cloak Mist*, *Rapid Split*, *Sour Slime*).
- **Adaptive Immune Learning**: Memory Cells learn antigen traits after every hour (saved in `localStorage`) so returning mutations get recognized and countered faster!
- **Interactive**: Click any immune cell or germ to cheer them on and open their character profile + real biology fact.

## How to Run

Serve the folder with any static HTTP server (such as Python's built-in server):

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser!
