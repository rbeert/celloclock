import {
  IMMUNE_CELL_TYPES,
  generateMutatedGerm,
  GERM_QUOTES,
} from './data.js';

export class BodySimulation {
  constructor(memory, sound, callbacks = {}) {
    this.memory = memory;
    this.sound = sound;
    this.callbacks = callbacks;

    this.width = 960;
    this.height = 600;

    // Clock state
    this.speedMultiplier = 1; // 1 = real-time, 60 = 1hr/min, 360 = 1hr/10s
    this.simTimeMs = Date.now();
    this.currentHourKey = null;

    // Battle state
    this.currentGermSpec = null;
    this.recognitionScore = 0; // 0..1 from Memory Cells
    this.scanProgress = 0; // 0..1 during the hour
    this.balance = 50; // 0 = germ win, 100 = immune win
    this.phase = 1;
    this.phaseLabel = 'Phase 1: Invasion';
    this.hourResolved = false;

    // Entities
    this.rbcs = [];
    this.platelets = [];
    this.immuneCells = [];
    this.germs = [];
    this.antibodies = [];
    this.particles = [];
    this.popups = []; // comic text like "BONK!", "NOM!", "SCAN!"

    this.elapsed = 0;
    this.spawnTimer = 0;
    this.chatterTimer = 2.0;

    this.initAmbientEntities();
    this.startNewHour(new Date(this.simTimeMs), true);
  }

  resize(width, height) {
    this.width = Math.max(320, width);
    this.height = Math.max(260, height);
    // Keep entities inside new bounds
    for (const c of this.immuneCells) {
      c.x = Math.min(this.width - 40, Math.max(40, c.x));
      c.y = Math.min(this.height - 65, Math.max(65, c.y));
    }
    for (const g of this.germs) {
      g.x = Math.min(this.width - 40, Math.max(40, g.x));
      g.y = Math.min(this.height - 65, Math.max(65, g.y));
    }
  }

  setSpeed(mult) {
    if (mult === 1) {
      // Re-sync to live wall clock
      this.simTimeMs = Date.now();
      const now = new Date(this.simTimeMs);
      const hourKey = this.getHourKey(now);
      if (hourKey !== this.currentHourKey) {
        this.startNewHour(now, false);
      }
    }
    this.speedMultiplier = mult;
  }

  triggerNextHour() {
    // Advance clock to the top of the next hour
    const d = new Date(this.simTimeMs);
    d.setMinutes(0, 0, 0);
    d.setHours(d.getHours() + 1);
    this.simTimeMs = d.getTime();
    this.startNewHour(d, false);
  }

  getHourKey(date) {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`;
  }

  getHourProgress(date) {
    const secs = date.getMinutes() * 60 + date.getSeconds() + date.getMilliseconds() / 1000;
    return Math.min(1, Math.max(0, secs / 3600));
  }

  initAmbientEntities() {
    this.rbcs = [];
    for (let i = 0; i < 18; i++) {
      this.rbcs.push({
        x: Math.random() * this.width,
        y: 70 + Math.random() * (this.height - 140),
        vx: 18 + Math.random() * 26,
        vy: (Math.random() - 0.5) * 8,
        r: 12 + Math.random() * 10,
        depth: 0.4 + Math.random() * 0.6,
        wobble: Math.random() * Math.PI * 2,
      });
    }

    this.platelets = [];
    for (let i = 0; i < 6; i++) {
      const topWall = i % 2 === 0;
      this.platelets.push({
        x: 90 + (i / 6) * (this.width - 180),
        y: topWall ? 44 : this.height - 44,
        topWall,
        hopPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  startNewHour(date, isInitial = false) {
    this.currentHourKey = this.getHourKey(date);
    this.hourResolved = false;

    const progress = this.getHourProgress(date);
    this.currentGermSpec = generateMutatedGerm(this.currentHourKey, this.memory.data.generation);
    this.recognitionScore = this.memory.getRecognitionForGerm(this.currentGermSpec);
    this.scanProgress = Math.min(1, this.recognitionScore * 0.65 + progress * 0.9);

    // Slight starting tilt based on immune recognition vs germ difficulty
    const baseTilt = (this.recognitionScore - 0.35) * 14;
    this.balance = Math.max(38, Math.min(62, 50 + baseTilt));

    this.antibodies = [];
    this.particles = [];
    this.popups = [];
    this.spawnImmuneSquad();
    this.spawnInitialGerms(progress);

    // Announce memory recognition if Memory Cell recognizes this germ!
    const memo = this.immuneCells.find((c) => c.typeId === 'memoryCell');
    if (memo) {
      if (this.recognitionScore >= 0.45) {
        this.say(memo, 'I remember these spikes! Boost ready! 📖✨', 4.5);
      } else if (this.recognitionScore > 0.12) {
        this.say(memo, 'Hmm, looks familiar! Checking archives...', 4.0);
      } else {
        this.say(memo, 'Brand new mutation! Scan it, team!', 4.0);
      }
    }

    if (!isInitial && this.callbacks.onNewHour) {
      this.callbacks.onNewHour(this.currentGermSpec, this.recognitionScore);
    }
  }

  spawnImmuneSquad() {
    this.immuneCells = [];
    const roster = [
      { typeId: 'neutrophil', count: 3 },
      { typeId: 'macrophage', count: 2 },
      { typeId: 'dendritic', count: 1 },
      { typeId: 'helperT', count: 2 },
      { typeId: 'bCell', count: 2 },
      { typeId: 'killerT', count: 2 },
      { typeId: 'memoryCell', count: 1 },
    ];

    let idx = 0;
    for (const entry of roster) {
      const spec = IMMUNE_CELL_TYPES[entry.typeId];
      for (let i = 0; i < entry.count; i++) {
        this.immuneCells.push({
          id: `cell-${idx++}`,
          typeId: entry.typeId,
          spec,
          x: 90 + Math.random() * (this.width * 0.48),
          y: 95 + Math.random() * (this.height - 190),
          vx: (Math.random() - 0.5) * 40,
          vy: (Math.random() - 0.5) * 40,
          r: spec.radius,
          angle: 0,
          blinkTimer: 1 + Math.random() * 4,
          blinking: false,
          expression: 'happy', // happy, determined, excited, dizzy
          expressionTimer: 0,
          actionCooldown: 0.4 + Math.random() * 1.0,
          speech: null,
          speechTimer: 0,
          squash: 1,
          moraleBoost: 0,
          wobble: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  spawnInitialGerms(hourProgress = 0) {
    this.germs = [];
    const count = 4 + Math.floor(hourProgress * 4);
    for (let i = 0; i < count; i++) {
      this.spawnOneGerm(this.width * (0.58 + Math.random() * 0.34), 95 + Math.random() * (this.height - 190));
    }
  }

  spawnOneGerm(x, y) {
    const spec = this.currentGermSpec;
    if (!spec) return;

    let speedMod = 1;
    let hpMod = 1;
    for (const t of spec.traits) {
      speedMod *= t.speedMod;
      hpMod *= t.hpMod;
    }

    const maxHp = Math.round(spec.species.baseHp * hpMod * spec.difficulty);
    this.germs.push({
      id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      spec,
      x: x ?? this.width - 55,
      y: y ?? 95 + Math.random() * (this.height - 190),
      vx: -30 - Math.random() * 35,
      vy: (Math.random() - 0.5) * 50,
      r: 18 + Math.random() * 7,
      hp: maxHp,
      maxHp,
      speed: spec.species.baseSpeed * speedMod,
      taggedCount: 0, // number of Y-antibodies stuck to this germ!
      hitFlash: 0,
      blinkTimer: 1 + Math.random() * 3.5,
      blinking: false,
      speech: null,
      speechTimer: 0,
      squash: 1,
      wobble: Math.random() * Math.PI * 2,
      attackCooldown: 1 + Math.random() * 1.5,
    });
  }

  say(entity, text, duration = 2.8) {
    entity.speech = text;
    entity.speechTimer = duration;
  }

  addPopup(x, y, text, color = '#fff') {
    this.popups.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      vy: -36,
    });
  }

  addParticles(x, y, color, count = 7, shape = 'circle') {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 85;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 2.5 + Math.random() * 3.5,
        color,
        shape,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
      });
    }
  }

  update(dt) {
    const safeDt = Math.min(0.05, dt);
    this.elapsed += safeDt;

    // Advance clock
    if (this.speedMultiplier === 1) {
      this.simTimeMs = Date.now();
    } else {
      this.simTimeMs += safeDt * 1000 * this.speedMultiplier;
    }

    const now = new Date(this.simTimeMs);
    const hourKey = this.getHourKey(now);
    const progress = this.getHourProgress(now);

    // Did the hour roll over? Resolve battle & launch next mutated germ!
    if (hourKey !== this.currentHourKey) {
      this.resolveCurrentHour(now);
      this.startNewHour(now, false);
      return;
    }

    // Update battle phase
    this.updatePhase(progress);

    // Slowly build scan progress over first half of hour (faster with Memory Cells!)
    const scanRate = 0.015 + this.recognitionScore * 0.04;
    this.scanProgress = Math.min(1, this.scanProgress + safeDt * scanRate);

    // Update ambient background
    this.updateAmbient(safeDt);

    // Keep germ waves active across the whole hour
    this.updateSpawning(safeDt, progress);

    // Update immune cells, germs, antibodies, particles
    this.updateImmuneCells(safeDt, progress);
    this.updateGerms(safeDt, progress);
    this.updateAntibodies(safeDt);
    this.updateEffects(safeDt);

    // Ambient cute chatter
    this.chatterTimer -= safeDt;
    if (this.chatterTimer <= 0) {
      this.chatterTimer = 3.2 + Math.random() * 3.5;
      this.triggerRandomChatter();
    }

    // Clamp balance nicely so the hour stays tense until the very end
    const maxCap = progress < 0.85 ? 86 : 98;
    const minCap = progress < 0.85 ? 14 : 2;
    this.balance = Math.max(minCap, Math.min(maxCap, this.balance));
  }

  updatePhase(progress) {
    if (progress < 0.22) {
      this.phase = 1;
      this.phaseLabel = 'Phase 1: Invasion!';
    } else if (progress < 0.52) {
      this.phase = 2;
      this.phaseLabel = 'Phase 2: Antigen Scan';
    } else if (progress < 0.88) {
      this.phase = 3;
      this.phaseLabel = 'Phase 3: Climax Clash!';
    } else {
      this.phase = 4;
      this.phaseLabel = 'Phase 4: Final Push!';
    }
  }

  resolveCurrentHour(nextHourDate) {
    if (this.hourResolved || !this.currentGermSpec) return;
    this.hourResolved = true;

    const immuneWon = this.balance >= 50;
    const prevHour = new Date(nextHourDate.getTime() - 60000);
    const hourLabel = prevHour.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const learned = this.memory.recordBattle(
      this.currentGermSpec,
      immuneWon,
      hourLabel,
      this.balance
    );

    if (immuneWon) {
      this.sound.playVictory();
    } else {
      this.sound.playGermWin();
    }

    if (this.callbacks.onHourResolved) {
      this.callbacks.onHourResolved({
        germ: this.currentGermSpec,
        immuneWon,
        balance: this.balance,
        learned,
      });
    }
  }

  updateAmbient(dt) {
    for (const rbc of this.rbcs) {
      rbc.wobble += dt * 2.2;
      rbc.x += rbc.vx * rbc.depth * dt;
      rbc.y += Math.sin(rbc.wobble) * 10 * dt;
      if (rbc.x > this.width + 35) {
        rbc.x = -35;
        rbc.y = 70 + Math.random() * (this.height - 140);
      }
    }

    for (const p of this.platelets) {
      p.hopPhase += dt * 4.5;
      p.y = p.topWall ? 42 : this.height - 42;
    }
  }

  updateSpawning(dt, progress) {
    this.spawnTimer -= dt;
    const hasSplitTrait = this.currentGermSpec.traits.some((t) => t.id === 'split');
    const desiredGerms = Math.round(
      5 + progress * 6 + (hasSplitTrait ? 2 : 0) + (this.balance < 45 ? 2 : 0)
    );

    if (this.spawnTimer <= 0 && this.germs.length < Math.min(14, desiredGerms)) {
      this.spawnTimer = hasSplitTrait ? 2.1 : 3.0;
      this.spawnOneGerm(this.width - 42, 90 + Math.random() * (this.height - 180));
    }
  }

  updateImmuneCells(dt, progress) {
    const adaptiveReady = this.phase >= 2 || this.recognitionScore > 0.35;
    // Immune power grows with memory recognition and scan progress
    const immunePower = 1 + this.recognitionScore * 0.72 + this.scanProgress * 0.35;

    for (const c of this.immuneCells) {
      c.wobble += dt * 3.5;
      c.squash += (1 - c.squash) * Math.min(1, dt * 8);
      if (c.moraleBoost > 0) c.moraleBoost = Math.max(0, c.moraleBoost - dt);
      if (c.speechTimer > 0) c.speechTimer -= dt;
      if (c.expressionTimer > 0) {
        c.expressionTimer -= dt;
        if (c.expressionTimer <= 0) c.expression = 'happy';
      }

      // Blinking
      c.blinkTimer -= dt;
      if (c.blinkTimer <= 0) {
        c.blinking = !c.blinking;
        c.blinkTimer = c.blinking ? 0.13 : 2.2 + Math.random() * 3.2;
      }

      c.actionCooldown -= dt;

      // Find nearest germ
      const target = this.findNearestGerm(c.x, c.y);
      const speed = c.spec.speed * (c.moraleBoost > 0 ? 1.25 : 1);

      if (c.typeId === 'memoryCell') {
        // Floats near the left Memory Archive zone and radiates wisdom buffs
        const homeX = 88 + Math.sin(this.elapsed * 0.8) * 28;
        const homeY = this.height * 0.5 + Math.cos(this.elapsed * 0.9) * (this.height * 0.24);
        this.steerToward(c, homeX, homeY, speed, dt);
        if (c.actionCooldown <= 0 && this.recognitionScore > 0.1) {
          c.actionCooldown = 4.2;
          this.addParticles(c.x, c.y, '#e879f9', 6, 'sparkle');
          this.balance += 0.45 * this.recognitionScore;
        }
      } else if (c.typeId === 'bCell') {
        // Stays mid-range and fires Y-shaped antibodies!
        if (target) {
          const dist = Math.hypot(target.x - c.x, target.y - c.y);
          if (dist > 250) {
            this.steerToward(c, target.x, target.y, speed, dt);
          } else if (dist < 130) {
            this.steerAway(c, target.x, target.y, speed * 0.8, dt);
          } else {
            this.wander(c, speed * 0.4, dt);
          }

          const fireRate = Math.max(0.8, 2.3 - this.recognitionScore * 1.1 - (adaptiveReady ? 0.4 : 0));
          if (c.actionCooldown <= 0 && adaptiveReady) {
            c.actionCooldown = fireRate;
            this.fireAntibody(c, target, immunePower);
            c.squash = 1.24;
            c.expression = 'determined';
            c.expressionTimer = 0.7;
          }
        } else {
          this.wander(c, speed * 0.5, dt);
        }
      } else if (c.typeId === 'dendritic') {
        // Approaches germs to scan them and boost learning
        if (target) {
          const dist = Math.hypot(target.x - c.x, target.y - c.y);
          if (dist > 110) {
            this.steerToward(c, target.x, target.y, speed, dt);
          } else {
            this.wander(c, speed * 0.5, dt);
            if (c.actionCooldown <= 0) {
              c.actionCooldown = 2.6;
              this.scanProgress = Math.min(1, this.scanProgress + 0.08);
              this.addParticles(target.x, target.y, '#facc15', 6, 'sparkle');
              this.addPopup(c.x, c.y - 26, 'SCAN! 🔬', '#fef08a');
              c.expression = 'excited';
              c.expressionTimer = 1.0;
            }
          }
        }
      } else if (c.typeId === 'helperT') {
        // Rallies around allies and hands out morale boosts
        this.wander(c, speed * 0.65, dt);
        if (c.actionCooldown <= 0) {
          c.actionCooldown = 3.6;
          for (const ally of this.immuneCells) {
            if (Math.hypot(ally.x - c.x, ally.y - c.y) < 190) {
              ally.moraleBoost = 2.5;
            }
          }
          this.addParticles(c.x, c.y, '#4ade80', 7, 'heart');
          this.addPopup(c.x, c.y - 26, 'RALLY! ✨', '#86efac');
          c.squash = 1.25;
        }
      } else {
        // Neutrophil, Macrophage, Killer T: engage germs directly!
        let preferredTarget = target;
        if (c.typeId === 'killerT') {
          // Killer T prioritizes antibody-tagged germs!
          const tagged = this.germs.find((g) => g.taggedCount > 0);
          if (tagged) preferredTarget = tagged;
        }

        if (preferredTarget) {
          const dist = Math.hypot(preferredTarget.x - c.x, preferredTarget.y - c.y);
          this.steerToward(c, preferredTarget.x, preferredTarget.y, speed, dt);

          if (dist < c.r + preferredTarget.r + 8 && c.actionCooldown <= 0) {
            const isMacro = c.typeId === 'macrophage';
            const isKiller = c.typeId === 'killerT';
            c.actionCooldown = isMacro ? 1.5 : isKiller ? 0.95 : 1.1;

            let dmg = (isMacro ? 26 : isKiller ? 28 : 19) * immunePower;
            if (isKiller && preferredTarget.taggedCount > 0) {
              dmg *= 1.45;
            }
            if (progress > 0.5) dmg *= 1.12;

            preferredTarget.hp -= dmg;
            preferredTarget.hitFlash = 0.22;
            preferredTarget.squash = 0.72;
            c.squash = 1.28;
            c.expression = 'determined';
            c.expressionTimer = 0.8;

            const knockAngle = Math.atan2(preferredTarget.y - c.y, preferredTarget.x - c.x);
            preferredTarget.vx += Math.cos(knockAngle) * 75;
            preferredTarget.vy += Math.sin(knockAngle) * 75;

            const word = isMacro ? 'NOM! 🍽️' : isKiller ? 'SLASH! ⚡' : 'BONK! 💥';
            this.addPopup(preferredTarget.x, preferredTarget.y - 24, word, '#ffffff');
            this.addParticles(preferredTarget.x, preferredTarget.y, c.spec.accent, 6);
            this.sound.playPop(isMacro ? 420 : 620);

            // Slight balance nudge in favor of immune system
            this.balance += 0.28 * immunePower;
          }
        } else {
          this.wander(c, speed * 0.5, dt);
        }
      }

      // Integrate & keep inside blood vessel walls
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= 0.96;
      c.vy *= 0.96;
      this.keepInVessel(c);
    }
  }

  fireAntibody(bCell, target, power) {
    const angle = Math.atan2(target.y - bCell.y, target.x - bCell.x);
    const speed = 250;
    this.antibodies.push({
      x: bCell.x,
      y: bCell.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle,
      damage: 14 * power,
      color: '#60a5fa',
      life: 2.2,
    });
    this.sound.playZap();
  }

  updateGerms(dt, progress) {
    const germThreat = this.currentGermSpec.difficulty * (1 + progress * 0.35);

    for (let i = this.germs.length - 1; i >= 0; i--) {
      const g = this.germs[i];
      g.wobble += dt * 4.4;
      g.squash += (1 - g.squash) * Math.min(1, dt * 8);
      if (g.hitFlash > 0) g.hitFlash -= dt;
      if (g.speechTimer > 0) g.speechTimer -= dt;
      g.attackCooldown -= dt;

      // Blinking
      g.blinkTimer -= dt;
      if (g.blinkTimer <= 0) {
        g.blinking = !g.blinking;
        g.blinkTimer = g.blinking ? 0.14 : 1.8 + Math.random() * 3.0;
      }

      // Slowed down if covered in Y-shaped antibodies!
      const slowFactor = Math.max(0.45, 1 - g.taggedCount * 0.14);
      const speed = g.speed * slowFactor;

      // Move mischievously toward left/center or nearest immune cell
      const targetCell = this.findNearestImmuneCell(g.x, g.y);
      if (targetCell && Math.hypot(targetCell.x - g.x, targetCell.y - g.y) < 170) {
        this.steerToward(g, targetCell.x, targetCell.y, speed * 0.85, dt);
        const dist = Math.hypot(targetCell.x - g.x, targetCell.y - g.y);
        if (dist < g.r + targetCell.r + 6 && g.attackCooldown <= 0) {
          g.attackCooldown = 1.65;
          g.squash = 1.22;
          targetCell.expression = 'dizzy';
          targetCell.expressionTimer = 0.65;
          this.addParticles(targetCell.x, targetCell.y, '#ff4d8d', 5);
          // Germ pushes the tug-of-war back!
          const push = 0.58 * germThreat * (1 - this.recognitionScore * 0.25);
          this.balance -= push;
        }
      } else {
        // Drift & wiggle inside the bloodstream
        const goalX = this.width * (0.3 + Math.sin(this.elapsed * 0.6 + i) * 0.25);
        const goalY = this.height * (0.5 + Math.cos(this.elapsed * 0.7 + i * 1.7) * 0.28);
        this.steerToward(g, goalX, goalY, speed * 0.7, dt);
      }

      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.vx *= 0.96;
      g.vy *= 0.96;
      this.keepInVessel(g);

      // Defeated germ!
      if (g.hp <= 0) {
        this.addParticles(g.x, g.y, g.spec.species.glowColor, 14, 'sparkle');
        this.addPopup(g.x, g.y - 18, 'POOF! ✨', '#fde047');
        this.balance += 1.45 + this.recognitionScore * 0.65;
        this.germs.splice(i, 1);
      }
    }

    // Subtle background pressure from germ count vs immune readiness so tug-of-war stays dynamic
    const netPressure = (this.germs.length - 6.5) * 0.14 * germThreat;
    this.balance -= netPressure * dt;
  }

  updateAntibodies(dt) {
    for (let i = this.antibodies.length - 1; i >= 0; i--) {
      const ab = this.antibodies[i];
      ab.life -= dt;
      ab.x += ab.vx * dt;
      ab.y += ab.vy * dt;

      let hit = false;
      for (const g of this.germs) {
        if (Math.hypot(g.x - ab.x, g.y - ab.y) < g.r + 8) {
          g.hp -= ab.damage;
          g.taggedCount = Math.min(4, g.taggedCount + 1);
          g.hitFlash = 0.16;
          this.addParticles(ab.x, ab.y, '#38bdf8', 5, 'sparkle');
          this.balance += 0.24;
          hit = true;
          break;
        }
      }

      if (hit || ab.life <= 0 || ab.x < 0 || ab.x > this.width || ab.y < 0 || ab.y > this.height) {
        this.antibodies.splice(i, 1);
      }
    }
  }

  updateEffects(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
  }

  triggerRandomChatter() {
    const pickGerm = Math.random() < 0.3 && this.germs.length > 0;
    if (pickGerm) {
      const g = this.germs[Math.floor(Math.random() * this.germs.length)];
      const q = GERM_QUOTES[Math.floor(Math.random() * GERM_QUOTES.length)];
      this.say(g, q, 2.8);
    } else if (this.immuneCells.length > 0) {
      const c = this.immuneCells[Math.floor(Math.random() * this.immuneCells.length)];
      const quotes = c.spec.quotes;
      this.say(c, quotes[Math.floor(Math.random() * quotes.length)], 2.8);
    }
  }

  // Interactive click on canvas!
  handleClick(x, y) {
    // Check immune cells first
    for (const c of this.immuneCells) {
      if (Math.hypot(c.x - x, c.y - y) <= c.r + 12) {
        c.moraleBoost = 4.0;
        c.squash = 1.32;
        c.expression = 'excited';
        c.expressionTimer = 2.0;
        const q = c.spec.quotes[Math.floor(Math.random() * c.spec.quotes.length)];
        this.say(c, q, 3.5);
        this.addParticles(c.x, c.y, '#fde047', 10, 'heart');
        this.balance = Math.min(96, this.balance + 0.8);
        this.sound.playCheer();
        return { kind: 'immune', entity: c };
      }
    }

    // Check germs
    for (const g of this.germs) {
      if (Math.hypot(g.x - x, g.y - y) <= g.r + 12) {
        g.squash = 0.75;
        const q = GERM_QUOTES[Math.floor(Math.random() * GERM_QUOTES.length)];
        this.say(g, q, 3.2);
        this.addParticles(g.x, g.y, g.spec.species.glowColor, 8);
        this.sound.playPop(340);
        return { kind: 'germ', entity: g };
      }
    }

    return null;
  }

  findNearestGerm(x, y) {
    let best = null;
    let bestD = Infinity;
    for (const g of this.germs) {
      const d = Math.hypot(g.x - x, g.y - y);
      if (d < bestD) {
        bestD = d;
        best = g;
      }
    }
    return best;
  }

  findNearestImmuneCell(x, y) {
    let best = null;
    let bestD = Infinity;
    for (const c of this.immuneCells) {
      const d = Math.hypot(c.x - x, c.y - y);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  steerToward(ent, tx, ty, speed, dt) {
    const dx = tx - ent.x;
    const dy = ty - ent.y;
    const d = Math.hypot(dx, dy) || 1;
    ent.vx += (dx / d) * speed * dt * 2.4;
    ent.vy += (dy / d) * speed * dt * 2.4;
    const mag = Math.hypot(ent.vx, ent.vy);
    if (mag > speed) {
      ent.vx = (ent.vx / mag) * speed;
      ent.vy = (ent.vy / mag) * speed;
    }
  }

  steerAway(ent, tx, ty, speed, dt) {
    this.steerToward(ent, ent.x + (ent.x - tx), ent.y + (ent.y - ty), speed, dt);
  }

  wander(ent, speed, dt) {
    ent.vx += (Math.random() - 0.5) * speed * dt * 3;
    ent.vy += (Math.random() - 0.5) * speed * dt * 3;
    const mag = Math.hypot(ent.vx, ent.vy);
    if (mag > speed) {
      ent.vx = (ent.vx / mag) * speed;
      ent.vy = (ent.vy / mag) * speed;
    }
  }

  keepInVessel(ent) {
    const marginY = 66;
    const marginX = 36;
    if (ent.x < marginX) {
      ent.x = marginX;
      ent.vx = Math.abs(ent.vx);
    } else if (ent.x > this.width - marginX) {
      ent.x = this.width - marginX;
      ent.vx = -Math.abs(ent.vx);
    }
    if (ent.y < marginY) {
      ent.y = marginY;
      ent.vy = Math.abs(ent.vy);
    } else if (ent.y > this.height - marginY) {
      ent.y = this.height - marginY;
      ent.vy = -Math.abs(ent.vy);
    }
  }
}
