export const IMMUNE_CELL_TYPES = {
  neutrophil: {
    id: 'neutrophil',
    name: 'Captain Neutro',
    title: 'Neutrophil • First Responder',
    emoji: '⚔️',
    color: '#ffffff',
    accent: '#38bdf8',
    cheek: '#ff9ebb',
    personality: 'Hyper-energetic rookie hero wearing a tiny cap! Charges straight at germs with zero hesitation.',
    fact: 'Neutrophils are the most common white blood cells and the first to rush to any infection site.',
    quotes: [
      'Germs spotted! Charge!!',
      'Not on my watch!',
      'Bonk! Take that, microbe!',
      'Speedy patrol reporting in!',
    ],
    radius: 21,
    speed: 108,
  },
  macrophage: {
    id: 'macrophage',
    name: 'Mama Macro',
    title: 'Macrophage • Gentle Devourer',
    emoji: '🍽️',
    color: '#fff1f2',
    accent: '#fb7185',
    cheek: '#fda4af',
    personality: 'Warm, cheerful caretaker in a frilly apron who sweetly gobbles up naughty germs for lunch.',
    fact: 'Macrophages swallow germs whole (phagocytosis) and show pieces of them to alert the rest of the immune system.',
    quotes: [
      'Time to clean up, sweetie~',
      'Nom nom! All tidied up!',
      'Let Mama handle this germ!',
      'Look what I found, everyone!',
    ],
    radius: 28,
    speed: 62,
  },
  dendritic: {
    id: 'dendritic',
    name: 'Prof. Dendri',
    title: 'Dendritic Cell • Master Scout',
    emoji: '🔬',
    color: '#fef9c3',
    accent: '#eab308',
    cheek: '#fca5a5',
    personality: 'Starry-eyed nerd with tiny glasses and wiggly sensor arms. Loves scanning weird new mutations!',
    fact: 'Dendritic cells capture germ blueprints (antigens) and deliver them to T-cells to start the adaptive immune response.',
    quotes: [
      'Fascinating mutation!',
      'Scanning antigen pattern...!',
      'Blueprint sent to T-Squad!',
      'Aha! Weak spot detected!',
    ],
    radius: 23,
    speed: 74,
  },
  helperT: {
    id: 'helperT',
    name: 'Commander T',
    title: 'Helper T-Cell • Team Strategist',
    emoji: '📣',
    color: '#dcfce7',
    accent: '#22c55e',
    cheek: '#fda4af',
    personality: 'Peppy cheerleader-commander with a whistle! Boosts everyone with sparkling morale buffs.',
    fact: 'Helper T-cells coordinate the whole immune army, activating B-cells to make antibodies and Killer T-cells to attack.',
    quotes: [
      'Squad, form up!!',
      'B-Cells, craft antibodies!',
      'You got this, team! ✨',
      'Adaptive defense: GO!',
    ],
    radius: 21,
    speed: 84,
  },
  bCell: {
    id: 'bCell',
    name: 'Sparkle B',
    title: 'B-Cell • Antibody Crafter',
    emoji: '🏹',
    color: '#e0e7ff',
    accent: '#6366f1',
    cheek: '#f9a8d4',
    personality: 'Magical-girl inventor who fires custom Y-shaped antibodies that stick right onto matching germs!',
    fact: 'B-cells produce millions of Y-shaped antibodies engineered to lock onto a specific germ’s surface proteins.',
    quotes: [
      'Antibody beam, fire! ✨',
      'Custom-made just for you!',
      'Y-locks engaged!',
      'Stick to ’em, antibodies!',
    ],
    radius: 22,
    speed: 70,
  },
  killerT: {
    id: 'killerT',
    name: 'Ninja K-T',
    title: 'Killer T-Cell • Elite Striker',
    emoji: '🗡️',
    color: '#cffafe',
    accent: '#0891b2',
    cheek: '#fda4af',
    personality: 'Cool, dramatic anime hero with a flowing scarf. Pulls off flashy combos on antibody-tagged germs.',
    fact: 'Killer T-cells (cytotoxic T-cells) destroy infected cells and tough pathogens with precision strikes.',
    quotes: [
      'Target locked...',
      'Swift Strike Slash!',
      'Consider yourself neutralized.',
      'Stand back. I got this.',
    ],
    radius: 23,
    speed: 122,
  },
  memoryCell: {
    id: 'memoryCell',
    name: 'Archive Memo',
    title: 'Memory Cell • Wise Librarian',
    emoji: '📚',
    color: '#fae8ff',
    accent: '#c026d3',
    cheek: '#f9a8d4',
    personality: 'Cozy glowing bookworm who never forgets a germ’s face. Remembers past battles to win faster next time!',
    fact: 'Memory B and T cells stay in your body for years, letting your immune system recognize returning germs almost instantly.',
    quotes: [
      'I remember this germ!',
      'Checking the Immune Archive...',
      'New mutation recorded! 📖',
      'We’ve beaten this trick before!',
    ],
    radius: 22,
    speed: 54,
  },
};

export const GERM_SPECIES = {
  virus: {
    id: 'virus',
    label: 'VIRUS',
    emoji: '🦠',
    baseColor: '#a855f7',
    glowColor: '#e879f9',
    baseSpeed: 88,
    baseHp: 85,
    personality: 'Sneaky, giggly little troublemaker covered in spiky crowns who loves zooming around fast!',
    fact: 'Viruses are tiny genetic packets that hijack body cells to copy themselves — antibodies block their entry spikes.',
    namePrefixes: ['Zippy', 'Crowny', 'Sneaky', 'Glitchy', 'Sneezy', 'Hyper', 'Fuzzy'],
    nameRoots: ['Rhino', 'Fluffy-Flu', 'Viro', 'Sniffle', 'Achoo', 'Spikelet', 'Coughy'],
  },
  bacteria: {
    id: 'bacteria',
    label: 'BACTERIA',
    emoji: '🧫',
    baseColor: '#10b981',
    glowColor: '#6ee7b7',
    baseSpeed: 64,
    baseHp: 115,
    personality: 'Sturdy jellybean bully with wiggly flagella tails who tries to split into twins when nobody looks!',
    fact: 'Bacteria are single-celled living organisms that divide rapidly; white blood cells engulf and digest them.',
    namePrefixes: ['Chonky', 'Wiggly', 'Grumpy', 'Bouncy', 'Slimy', 'Turbo', 'Mighty'],
    nameRoots: ['Strep', 'Bacilli', 'Cocci', 'Goo-Bug', 'Plaque', 'Tummy-Bug', 'Rody'],
  },
  fungus: {
    id: 'fungus',
    label: 'FUNGUS',
    emoji: '🍄',
    baseColor: '#f97316',
    glowColor: '#fdba74',
    baseSpeed: 56,
    baseHp: 125,
    personality: 'Puffy mushroom rascal that puffs out tickly spore clouds and bounces around with a goofy grin!',
    fact: 'Fungi spread through spores and have tough cell walls that require teamwork from macrophages and neutrophils.',
    namePrefixes: ['Puffy', 'Sporey', 'Tickly', 'Shroomy', 'Dusty', 'Cloudy', 'Bloop'],
    nameRoots: ['Mildew', 'Sporella', 'Toady', 'Fuzzcap', 'Puffball', 'Moldy', 'Capster'],
  },
  parasite: {
    id: 'parasite',
    label: 'PARASITE',
    emoji: '🐛',
    baseColor: '#ec4899',
    glowColor: '#f9a8d4',
    baseSpeed: 78,
    baseHp: 105,
    personality: 'Squiggly, dramatic diva critter that dodges attacks with fancy flips and steals snacks!',
    fact: 'Parasites are clever organisms that try to evade immune detection by changing their surface coats.',
    namePrefixes: ['Squiggly', 'Tricky', 'Wobbly', 'Slinky', 'Noodle', 'Zippy', 'Crafty'],
    nameRoots: ['Wiggler', 'Proto', 'Slink', 'Amoeba', 'Twisty', 'Nibbler', 'Critter'],
  },
};

// Antigens / Mutation Traits that the Immune System learns over time!
export const ANTIGEN_TRAITS = [
  {
    id: 'spike',
    name: 'Crown Spikes',
    icon: '📌',
    color: '#f43f5e',
    effect: 'High attack push',
    powerBonus: 0.12,
    speedMod: 1.0,
    hpMod: 1.0,
  },
  {
    id: 'armor',
    name: 'Jelly Armor',
    icon: '🛡️',
    color: '#3b82f6',
    effect: 'Extra tough shell',
    powerBonus: 0.1,
    speedMod: 0.9,
    hpMod: 1.28,
  },
  {
    id: 'turbo',
    name: 'Turbo Flagella',
    icon: '⚡',
    color: '#f59e0b',
    effect: 'Zooms super fast',
    powerBonus: 0.1,
    speedMod: 1.32,
    hpMod: 0.95,
  },
  {
    id: 'stealth',
    name: 'Cloak Mist',
    icon: '👻',
    color: '#8b5cf6',
    effect: 'Harder to scan at first',
    powerBonus: 0.14,
    speedMod: 1.05,
    hpMod: 1.05,
  },
  {
    id: 'split',
    name: 'Rapid Split',
    icon: '💧',
    color: '#10b981',
    effect: 'Multiplies faster',
    powerBonus: 0.13,
    speedMod: 1.0,
    hpMod: 0.92,
  },
  {
    id: 'toxin',
    name: 'Sour Slime',
    icon: '🧪',
    color: '#84cc16',
    effect: 'Slows nearby cells',
    powerBonus: 0.11,
    speedMod: 0.95,
    hpMod: 1.1,
  },
];

export const GERM_QUOTES = [
  'Hehehe! Mutation time!',
  'Catch me if you can~!',
  'More copies! Let’s party!',
  'Ooh, cozy bloodstream!',
  'Bleh! You can’t stop me!',
  'Time to make ’em sneeze!',
];

export function generateMutatedGerm(hourSeed, generationNumber) {
  // Deterministic-ish or random mutation per hour
  const speciesKeys = Object.keys(GERM_SPECIES);
  const speciesId = speciesKeys[Math.floor(Math.random() * speciesKeys.length)];
  const species = GERM_SPECIES[speciesId];

  // Pick 2 or 3 unique mutation traits
  const shuffled = [...ANTIGEN_TRAITS].sort(() => Math.random() - 0.5);
  const traitCount = Math.random() < 0.45 ? 3 : 2;
  const traits = shuffled.slice(0, traitCount);

  const prefix = species.namePrefixes[Math.floor(Math.random() * species.namePrefixes.length)];
  const root = species.nameRoots[Math.floor(Math.random() * species.nameRoots.length)];
  const strainCode = `Mk.${generationNumber}`;

  // Slight hue variation so each mutation looks distinct
  const hueShift = Math.floor(Math.random() * 50) - 25;

  // Base threat scales gently with generation so even a smart immune system gets exciting battles!
  const mutationDifficulty = 0.85 + Math.random() * 0.42 + Math.min(0.45, generationNumber * 0.025);

  return {
    id: `germ-${hourSeed}-${Date.now()}`,
    name: `${prefix} ${root}`,
    strainCode,
    speciesId,
    species,
    traits,
    hueShift,
    difficulty: mutationDifficulty,
    quote: GERM_QUOTES[Math.floor(Math.random() * GERM_QUOTES.length)],
  };
}
