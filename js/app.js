import { IMMUNE_CELL_TYPES, ANTIGEN_TRAITS } from './data.js';
import { ImmuneMemory } from './memory.js';
import { SoundFX } from './audio.js';
import { BodySimulation } from './simulation.js';
import { BodyRenderer } from './renderer.js';

const memory = new ImmuneMemory();
const sound = new SoundFX();

// DOM elements
const canvas = document.getElementById('body-canvas');
const arenaPanel = canvas.parentElement;
const digitalTimeEl = document.getElementById('digital-time');
const hourCountdownEl = document.getElementById('hour-countdown');
const hourRingFill = document.getElementById('hour-ring-fill');
const phasePill = document.getElementById('phase-pill');

const immuneScorePct = document.getElementById('immune-score-pct');
const germScorePct = document.getElementById('germ-score-pct');
const currentGermName = document.getElementById('current-germ-name');
const currentGermType = document.getElementById('current-germ-type');
const germCountLabel = document.getElementById('germ-count-label');
const tugBarImmune = document.getElementById('tug-bar-immune');
const tugMarker = document.getElementById('tug-marker');
const germTraitsRow = document.getElementById('germ-traits-row');

const statWins = document.getElementById('stat-wins');
const statLosses = document.getElementById('stat-losses');
const statIQ = document.getElementById('stat-iq');
const squadListEl = document.getElementById('squad-list');
const antigenListEl = document.getElementById('antigen-list');
const recognitionPill = document.getElementById('recognition-pill');
const historyListEl = document.getElementById('history-list');

const resultBanner = document.getElementById('result-banner');
const resultCard = document.getElementById('result-card');
const resultEmoji = document.getElementById('result-emoji');
const resultTitle = document.getElementById('result-title');
const resultSubtitle = document.getElementById('result-subtitle');
const resultLearned = document.getElementById('result-learned');

const inspectorCard = document.getElementById('inspector-card');
const closeInspectorBtn = document.getElementById('close-inspector');
const inspectorAvatar = document.getElementById('inspector-avatar');
const inspectorName = document.getElementById('inspector-name');
const inspectorRole = document.getElementById('inspector-role');
const inspectorQuote = document.getElementById('inspector-quote');
const inspectorPersonality = document.getElementById('inspector-personality');
const inspectorFactText = document.getElementById('inspector-fact-text');

const renderer = new BodyRenderer(canvas);
let bannerTimeout = null;

const sim = new BodySimulation(memory, sound, {
  onNewHour: () => {
    refreshGermHUD();
    refreshMemoryUI();
    refreshHistoryUI();
    refreshStatsUI();
  },
  onHourResolved: ({ germ, immuneWon, learned }) => {
    showResultBanner(germ, immuneWon, learned);
    refreshMemoryUI();
    refreshHistoryUI();
    refreshStatsUI();
  },
});

function handleResize() {
  const rect = arenaPanel.getBoundingClientRect();
  renderer.resize(rect.width, rect.height);
  sim.resize(rect.width, rect.height);
}
window.addEventListener('resize', handleResize);
handleResize();

// ==================== UI RENDERERS ====================
function buildSquadList() {
  const counts = {};
  for (const c of sim.immuneCells) {
    counts[c.typeId] = (counts[c.typeId] || 0) + 1;
  }

  squadListEl.innerHTML = '';
  for (const spec of Object.values(IMMUNE_CELL_TYPES)) {
    const card = document.createElement('div');
    card.className = 'squad-card';
    card.innerHTML = `
      <div class="squad-icon" style="background: ${spec.color}; border: 2px solid ${spec.accent};">${spec.emoji}</div>
      <div class="squad-info">
        <div class="squad-name-row">
          <span class="squad-name">${spec.name}</span>
          <span class="squad-count">×${counts[spec.id] || 0}</span>
        </div>
        <div class="squad-role">${spec.title}</div>
      </div>
    `;
    card.addEventListener('click', () => {
      const sample = sim.immuneCells.find((c) => c.typeId === spec.id);
      if (sample) {
        sample.moraleBoost = 3.5;
        sample.squash = 1.3;
        sim.say(sample, spec.quotes[Math.floor(Math.random() * spec.quotes.length)], 3.2);
        sound.playCheer();
      }
      openInspector({
        emoji: spec.emoji,
        name: spec.name,
        role: spec.title,
        quote: spec.quotes[0],
        personality: spec.personality,
        fact: spec.fact,
      });
    });
    squadListEl.appendChild(card);
  }
}

function refreshStatsUI() {
  statWins.textContent = memory.data.wins;
  statLosses.textContent = memory.data.losses;
  statIQ.textContent = `Lv.${memory.getImmuneIQ()}`;
}

function refreshGermHUD() {
  const germ = sim.currentGermSpec;
  if (!germ) return;

  currentGermName.textContent = `${germ.name} (${germ.strainCode})`;
  currentGermType.textContent = `${germ.species.emoji} ${germ.species.label}`;

  germTraitsRow.innerHTML = '';
  for (const trait of germ.traits) {
    const mastery = memory.getMastery(trait.id);
    const known = mastery >= 35;
    const chip = document.createElement('span');
    chip.className = `trait-chip ${known ? 'known' : ''}`;
    chip.title = `${trait.effect} — Immune Memory: ${mastery}%`;
    chip.textContent = `${trait.icon} ${trait.name}${known ? ' ✓' : ''}`;
    germTraitsRow.appendChild(chip);
  }
}

function refreshMemoryUI() {
  const recPct = Math.round(sim.recognitionScore * 100);
  recognitionPill.textContent = `Current Germ Match: ${recPct}%`;

  const activeIds = new Set((sim.currentGermSpec?.traits || []).map((t) => t.id));
  antigenListEl.innerHTML = '';

  for (const trait of ANTIGEN_TRAITS) {
    const level = memory.getMastery(trait.id);
    const isActive = activeIds.has(trait.id);
    const row = document.createElement('div');
    row.className = `antigen-row ${isActive ? 'active-trait' : ''}`;
    row.innerHTML = `
      <div class="antigen-top">
        <span>${trait.icon} ${trait.name} ${isActive ? '⭐' : ''}</span>
        <span>${level}%</span>
      </div>
      <div class="antigen-bar-bg">
        <div class="antigen-bar-fill" style="width: ${level}%"></div>
      </div>
    `;
    antigenListEl.appendChild(row);
  }
}

function refreshHistoryUI() {
  const list = memory.data.history;
  if (!list.length) {
    historyListEl.innerHTML =
      '<div class="empty-state">No completed hour battles yet. Watch the current hour unfold or try 60× speed!</div>';
    return;
  }

  historyListEl.innerHTML = '';
  for (const item of list) {
    const card = document.createElement('div');
    card.className = `history-card ${item.immuneWon ? '' : 'loss'}`;
    card.innerHTML = `
      <div class="history-top">
        <span>${item.immuneWon ? '🎉 Immune Win' : '🤧 Germ Win'} • ${item.speciesEmoji} ${item.germName}</span>
        <span class="history-time">${item.hourLabel}</span>
      </div>
      <div class="history-meta">${item.traits.join(' • ')}</div>
    `;
    historyListEl.appendChild(card);
  }
}

function showResultBanner(germ, immuneWon, learned) {
  resultCard.className = `result-card ${immuneWon ? '' : 'germ-win'}`;
  resultEmoji.textContent = immuneWon ? '🎉🛡️✨' : '🤧🦠💨';
  resultTitle.textContent = immuneWon ? 'IMMUNE VICTORY!' : 'ACHOO! GERM WON!';
  resultSubtitle.textContent = immuneWon
    ? `Your Immune Squad defeated ${germ.name} and saved its blueprint!`
    : `${germ.name} snuck past this hour — but Memory Cells learned its tricks for next time!`;

  resultLearned.innerHTML = '';
  for (const item of learned) {
    const chip = document.createElement('span');
    chip.className = 'trait-chip known';
    chip.textContent = `${item.icon} ${item.name} +${item.gain}% (${item.level}%)`;
    resultLearned.appendChild(chip);
  }

  resultBanner.classList.remove('hidden');
  clearTimeout(bannerTimeout);
  const showMs = sim.speedMultiplier >= 360 ? 2200 : 4200;
  bannerTimeout = setTimeout(() => {
    resultBanner.classList.add('hidden');
  }, showMs);
}

function openInspector({ emoji, name, role, quote, personality, fact }) {
  inspectorAvatar.textContent = emoji;
  inspectorName.textContent = name;
  inspectorRole.textContent = role;
  inspectorQuote.textContent = `"${quote}"`;
  inspectorPersonality.textContent = personality;
  inspectorFactText.textContent = fact;
  inspectorCard.classList.remove('hidden');
}

closeInspectorBtn.addEventListener('click', () => {
  inspectorCard.classList.add('hidden');
});

// ==================== CONTROLS & EVENTS ====================
document.querySelectorAll('[data-speed]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mult = Number(btn.dataset.speed);
    sim.setSpeed(mult);
    document.querySelectorAll('[data-speed]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    sound.playPop(540);
  });
});

document.getElementById('btn-next-hour').addEventListener('click', () => {
  resultBanner.classList.add('hidden');
  sim.triggerNextHour();
  sound.playCheer();
});

const soundBtn = document.getElementById('btn-sound');
soundBtn.addEventListener('click', () => {
  const on = sound.toggle();
  soundBtn.textContent = on ? '🔊' : '🔇';
});

document.getElementById('btn-reset-memory').addEventListener('click', () => {
  memory.reset();
  sim.recognitionScore = 0;
  refreshStatsUI();
  refreshGermHUD();
  refreshMemoryUI();
  refreshHistoryUI();
  sound.playPop(380);
});

// Side panel tabs
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tabId = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${tabId}`).classList.add('active');
  });
});

// Interactive canvas clicks
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const hit = sim.handleClick(x, y);
  if (!hit) {
    inspectorCard.classList.add('hidden');
    return;
  }

  if (hit.kind === 'immune') {
    const s = hit.entity.spec;
    openInspector({
      emoji: s.emoji,
      name: s.name,
      role: s.title,
      quote: hit.entity.speech || s.quotes[0],
      personality: s.personality,
      fact: s.fact,
    });
  } else if (hit.kind === 'germ') {
    const g = hit.entity.spec;
    const traitsStr = g.traits.map((t) => `${t.icon} ${t.name}`).join(', ');
    openInspector({
      emoji: g.species.emoji,
      name: `${g.name} (${g.strainCode})`,
      role: `${g.species.label} • Mutations: ${traitsStr}`,
      quote: hit.entity.speech || g.quote,
      personality: g.species.personality,
      fact: g.species.fact,
    });
  }
});

// ==================== MAIN LOOP ====================
const RING_CIRCUMFERENCE = 2 * Math.PI * 29;
let lastTime = performance.now();
let uiThrottle = 0;

function updateHUD() {
  const now = new Date(sim.simTimeMs);
  digitalTimeEl.textContent = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const progress = sim.getHourProgress(now);
  const secsLeft = Math.max(0, Math.round((1 - progress) * 3600));
  const minsLeft = Math.floor(secsLeft / 60);
  const remSecs = secsLeft % 60;
  hourCountdownEl.textContent = `Hour Battle: ${String(minsLeft).padStart(2, '0')}m ${String(remSecs).padStart(2, '0')}s left`;

  const offset = RING_CIRCUMFERENCE * (1 - progress);
  hourRingFill.style.strokeDashoffset = offset.toFixed(1);

  phasePill.textContent = sim.phaseLabel;

  const immunePct = Math.round(sim.balance);
  const germPct = 100 - immunePct;
  immuneScorePct.textContent = `${immunePct}%`;
  germScorePct.textContent = `${germPct}%`;
  germCountLabel.textContent = `Germs (${sim.germs.length})`;
  tugBarImmune.style.width = `${immunePct}%`;
  tugMarker.style.left = `${immunePct}%`;
}

function tick(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  sim.update(dt);
  renderer.render(sim);

  uiThrottle += dt;
  if (uiThrottle >= 0.12) {
    uiThrottle = 0;
    updateHUD();
  }

  requestAnimationFrame(tick);
}

// Initial UI setup
buildSquadList();
refreshStatsUI();
refreshGermHUD();
refreshMemoryUI();
refreshHistoryUI();
updateHUD();
requestAnimationFrame(tick);
