import { ANTIGEN_TRAITS } from './data.js';

const STORAGE_KEY = 'celloclock_immune_memory_v1';

export class ImmuneMemory {
  constructor() {
    this.data = this.load();
  }

  getDefaultState() {
    const mastery = {};
    for (const trait of ANTIGEN_TRAITS) {
      mastery[trait.id] = 0; // 0 to 100
    }
    return {
      wins: 0,
      losses: 0,
      generation: 1,
      mastery,
      history: [], // recent battles
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this.getDefaultState();
      const parsed = JSON.parse(raw);
      const base = this.getDefaultState();
      return {
        ...base,
        ...parsed,
        mastery: { ...base.mastery, ...(parsed.mastery || {}) },
        history: Array.isArray(parsed.history) ? parsed.history.slice(0, 24) : [],
      };
    } catch {
      return this.getDefaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // ignore storage quota errors
    }
  }

  reset() {
    this.data = this.getDefaultState();
    this.save();
  }

  getMastery(traitId) {
    return this.data.mastery[traitId] || 0;
  }

  // Returns 0..1 recognition score for a germ's combination of traits
  getRecognitionForGerm(germ) {
    if (!germ || !germ.traits.length) return 0;
    let total = 0;
    for (const t of germ.traits) {
      total += this.getMastery(t.id);
    }
    return total / (germ.traits.length * 100);
  }

  getImmuneIQ() {
    const values = Object.values(this.data.mastery);
    const avg = values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
    return 1 + Math.floor(avg / 10);
  }

  // Record battle outcome & teach Memory Cells!
  recordBattle(germ, immuneWon, hourLabel, finalBalance) {
    if (immuneWon) {
      this.data.wins += 1;
    } else {
      this.data.losses += 1;
    }
    this.data.generation += 1;

    // Even when a germ wins (you catch a cold!), the immune system still learns a lot from fighting it!
    const learnedGains = [];
    for (const t of germ.traits) {
      const prev = this.data.mastery[t.id] || 0;
      const gain = immuneWon ? Math.round(14 + Math.random() * 8) : Math.round(18 + Math.random() * 10);
      const next = Math.min(100, prev + gain);
      this.data.mastery[t.id] = next;
      learnedGains.push({
        id: t.id,
        name: t.name,
        icon: t.icon,
        gain: next - prev,
        level: next,
      });
    }

    this.data.history.unshift({
      hourLabel,
      germName: `${germ.name} (${germ.strainCode})`,
      speciesLabel: germ.species.label,
      speciesEmoji: germ.species.emoji,
      traits: germ.traits.map((t) => `${t.icon} ${t.name}`),
      immuneWon,
      finalBalance: Math.round(finalBalance),
    });

    if (this.data.history.length > 24) {
      this.data.history.length = 24;
    }

    this.save();
    return learnedGains;
  }
}
