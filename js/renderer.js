export class BodyRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
  }

  resize(width, height) {
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  render(sim) {
    const ctx = this.ctx;
    const w = sim.width;
    const h = sim.height;
    const t = sim.elapsed;

    // 1. Pulsing bloodstream background
    this.drawBloodstream(ctx, w, h, t);

    // 2. Background Red Blood Cells (RBC-chan!)
    for (const rbc of sim.rbcs) {
      this.drawRBC(ctx, rbc, t);
    }

    // 3. Blood vessel endothelial walls + cute cheering Platelets
    this.drawVesselWalls(ctx, w, h, t);
    for (const p of sim.platelets) {
      this.drawPlatelet(ctx, p, t);
    }

    // 4. Subtle Memory Archive Sanctuary glow on left
    this.drawMemoryZone(ctx, h, t, sim.recognitionScore);

    // 5. Flying Y-shaped Antibodies
    for (const ab of sim.antibodies) {
      this.drawAntibody(ctx, ab.x, ab.y, ab.angle, ab.color, 1);
    }

    // 6. Germs
    for (const g of sim.germs) {
      this.drawGerm(ctx, g, t);
    }

    // 7. Immune Cells
    for (const c of sim.immuneCells) {
      this.drawImmuneCell(ctx, c, t);
    }

    // 8. Particles (sparkles, hearts, pops)
    this.drawParticles(ctx, sim.particles);

    // 9. Comic popups ("BONK!", "NOM!", "SCAN!")
    this.drawPopups(ctx, sim.popups);

    // 10. Speech bubbles on top so they're always readable
    for (const c of sim.immuneCells) {
      if (c.speech && c.speechTimer > 0) {
        this.drawSpeechBubble(ctx, c.x, c.y - c.r - 14, c.speech, '#ffffff', '#3b1728');
      }
    }
    for (const g of sim.germs) {
      if (g.speech && g.speechTimer > 0) {
        this.drawSpeechBubble(ctx, g.x, g.y - g.r - 14, g.speech, '#fff0f6', '#9d174d');
      }
    }
  }

  drawBloodstream(ctx, w, h, t) {
    const pulse = 1 + Math.sin(t * 2.6) * 0.04;
    const grad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      30,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72 * pulse
    );
    grad.addColorStop(0, '#9d2b57');
    grad.addColorStop(0.55, '#6e193d');
    grad.addColorStop(1, '#3d0c24');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Soft floating plasma bokeh bubbles
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const bx = ((i * 173 + t * (12 + (i % 4) * 5)) % (w + 80)) - 40;
      const by = 75 + ((i * 97) % Math.max(100, h - 150)) + Math.sin(t + i) * 10;
      const br = 8 + (i % 5) * 6;
      ctx.fillStyle = 'rgba(255, 182, 210, 0.07)';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawVesselWalls(ctx, w, h, t) {
    const wallH = 44;

    // Top endothelial bumpy wall
    ctx.save();
    const topGrad = ctx.createLinearGradient(0, 0, 0, wallH + 14);
    topGrad.addColorStop(0, '#ff7597');
    topGrad.addColorStop(1, '#c9184a');
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, wallH);
    for (let x = w; x >= 0; x -= 48) {
      const wave = Math.sin(x * 0.03 + t * 1.6) * 5;
      ctx.quadraticCurveTo(x - 24, wallH + 14 + wave, x - 48, wallH + wave * 0.4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 204, 218, 0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Bottom endothelial bumpy wall
    const botGrad = ctx.createLinearGradient(0, h - wallH - 14, 0, h);
    botGrad.addColorStop(0, '#c9184a');
    botGrad.addColorStop(1, '#ff7597');
    ctx.fillStyle = botGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w, h);
    ctx.lineTo(w, h - wallH);
    for (let x = w; x >= 0; x -= 48) {
      const wave = Math.cos(x * 0.03 + t * 1.6) * 5;
      ctx.quadraticCurveTo(x - 24, h - wallH - 14 + wave, x - 48, h - wallH + wave * 0.4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawMemoryZone(ctx, h, t, recognition) {
    ctx.save();
    const glow = 0.14 + Math.sin(t * 2) * 0.04 + recognition * 0.16;
    const grad = ctx.createRadialGradient(78, h * 0.5, 10, 78, h * 0.5, 95);
    grad.addColorStop(0, `rgba(232, 121, 249, ${glow})`);
    grad.addColorStop(1, 'rgba(232, 121, 249, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(78, h * 0.5, 95, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawRBC(ctx, rbc, t) {
    ctx.save();
    ctx.translate(rbc.x, rbc.y);
    ctx.globalAlpha = 0.35 + rbc.depth * 0.35;
    const r = rbc.r;

    // Biconcave cute red blood cell disc
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.12, r * 0.85, Math.sin(t + rbc.wobble) * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner dimple
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.55, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny cute kawaii eyes on larger RBCs
    if (r > 16) {
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.arc(-4, -1, 1.5, 0, Math.PI * 2);
      ctx.arc(4, -1, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawPlatelet(ctx, p, t) {
    ctx.save();
    const hop = Math.abs(Math.sin(p.hopPhase)) * 5;
    const y = p.topWall ? p.y + hop : p.y - hop;
    ctx.translate(p.x, y);

    // Chibi platelet body
    ctx.fillStyle = '#fff5f7';
    ctx.strokeStyle = '#4a1530';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute tiny yellow platelet cap!
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -5, 8, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Tiny happy eyes
    ctx.fillStyle = '#4a1530';
    ctx.beginPath();
    ctx.arc(-3.2, 1, 1.4, 0, Math.PI * 2);
    ctx.arc(3.2, 1, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawImmuneCell(ctx, c, t) {
    ctx.save();
    ctx.translate(c.x, c.y);

    const sx = c.squash;
    const sy = 2 - c.squash;
    ctx.scale(sx, sy);

    const r = c.r;

    // Morale boost aura
    if (c.moraleBoost > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6 + Math.sin(t * 8) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Soft drop shadow
    ctx.fillStyle = 'rgba(42, 13, 28, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, r + 3, r * 0.78, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dendritic Cell has cute wiggly sensor branches behind body
    if (c.typeId === 'dendritic') {
      ctx.strokeStyle = '#4a1530';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.sin(t * 2.5 + i) * 0.16;
        const x2 = Math.cos(a) * (r + 12);
        const y2 = Math.sin(a) * (r + 12);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r - 2), Math.sin(a) * (r - 2));
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.strokeStyle = '#4a1530';
        ctx.lineWidth = 6;
      }
    }

    // Killer T-Cell flowing ninja scarf tail
    if (c.typeId === 'killerT') {
      ctx.fillStyle = '#06b6d4';
      ctx.strokeStyle = '#4a1530';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r + 4, 4);
      ctx.quadraticCurveTo(-r - 14, 2 + Math.sin(t * 9) * 6, -r - 20, 10 + Math.sin(t * 9) * 5);
      ctx.lineTo(-r - 12, 16);
      ctx.quadraticCurveTo(-r - 6, 10, -r + 6, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Main squishy anime cell body
    ctx.fillStyle = c.spec.color;
    ctx.strokeStyle = '#4a1530';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    const lobes = c.typeId === 'macrophage' ? 7 : 0;
    if (lobes > 0) {
      // Slightly cloud-like cozy Macrophage silhouette
      for (let i = 0; i <= 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const rr = r + Math.sin(a * lobes + t * 2) * 2.3;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else {
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // Inner glossy anime highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -r * 0.38, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Signature Accessories per cell type!
    this.drawCellAccessory(ctx, c, r, t);

    // Cute Anime Face (eyes, blush cheeks, mouth)
    this.drawKawaiiFace(ctx, c.blinking, c.expression, c.spec.cheek, r * 0.045, c.typeId === 'dendritic');

    ctx.restore();
  }

  drawCellAccessory(ctx, c, r, t) {
    ctx.save();
    ctx.strokeStyle = '#4a1530';
    ctx.lineWidth = 2;

    if (c.typeId === 'neutrophil') {
      // Cute white-blood-cell patrol cap with blue stripe
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -r + 3, r * 0.65, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cap visor
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(3, -r + 3, r * 0.72, 4, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (c.typeId === 'macrophage') {
      // Cute rosy apron ribbon at bottom
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(-5, r - 6, 4.5, 0, Math.PI * 2);
      ctx.arc(5, r - 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (c.typeId === 'helperT') {
      // Commander headband & gold star
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-r + 3, -r * 0.55, (r - 3) * 2, 5);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, -r * 0.52, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (c.typeId === 'bCell') {
      // Floating mini Y-shaped antibody wand!
      this.drawAntibody(ctx, r + 6, -4 + Math.sin(t * 5) * 3, -0.5, '#6366f1', 0.85);
    } else if (c.typeId === 'killerT') {
      // Cool ninja scarf collar
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.55, r * 0.88, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (c.typeId === 'memoryCell') {
      // Floating glowing Immune Archive book!
      const by = -r - 8 + Math.sin(t * 3.5) * 3;
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(-9, by - 5, 18, 11);
      ctx.strokeRect(-9, by - 5, 18, 11);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-7, by - 3, 6, 7);
      ctx.fillRect(1, by - 3, 6, 7);
    }

    ctx.restore();
  }

  drawKawaiiFace(ctx, blinking, expression, cheekColor, scale = 1, hasGlasses = false) {
    ctx.save();
    ctx.scale(scale, scale);

    // Rosy anime cheeks
    ctx.fillStyle = cheekColor;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(-11, 4, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(11, 4, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Eyes
    ctx.strokeStyle = '#3b1728';
    ctx.fillStyle = '#3b1728';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';

    if (blinking || expression === 'excited') {
      // Happy anime ^ ^ arcs
      ctx.beginPath();
      ctx.arc(-7.5, -1, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7.5, -1, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (expression === 'dizzy') {
      // Cute > < eyes when bonked
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-5, -1);
      ctx.lineTo(-10, 2);
      ctx.moveTo(10, -4);
      ctx.lineTo(5, -1);
      ctx.lineTo(10, 2);
      ctx.stroke();
    } else {
      // Shiny big anime eyes
      ctx.beginPath();
      ctx.arc(-7.5, -2, 3.8, 0, Math.PI * 2);
      ctx.arc(7.5, -2, 3.8, 0, Math.PI * 2);
      ctx.fill();

      // White sparkle highlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8.7, -3.4, 1.4, 0, Math.PI * 2);
      ctx.arc(6.3, -3.4, 1.4, 0, Math.PI * 2);
      ctx.fill();

      if (expression === 'determined') {
        // Cute determined eyebrows
        ctx.beginPath();
        ctx.moveTo(-11, -7.5);
        ctx.lineTo(-4.5, -5.5);
        ctx.moveTo(11, -7.5);
        ctx.lineTo(4.5, -5.5);
        ctx.stroke();
      }
    }

    // Optional cute round glasses (Prof. Dendri!)
    if (hasGlasses) {
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-7.5, -2, 5.8, 0, Math.PI * 2);
      ctx.moveTo(-1.7, -2);
      ctx.lineTo(1.7, -2);
      ctx.moveTo(13.3, -2);
      ctx.arc(7.5, -2, 5.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Tiny cute mouth
    ctx.strokeStyle = '#3b1728';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (expression === 'excited') {
      ctx.arc(0, 3, 3.8, 0, Math.PI);
    } else if (expression === 'dizzy') {
      ctx.arc(0, 6, 3, Math.PI, 0);
    } else {
      ctx.arc(0, 2.5, 3, 0.15 * Math.PI, 0.85 * Math.PI);
    }
    ctx.stroke();

    ctx.restore();
  }

  drawGerm(ctx, g, t) {
    ctx.save();
    ctx.translate(g.x, g.y);

    const sx = g.squash;
    const sy = 2 - g.squash;
    ctx.scale(sx, sy);

    const r = g.r;
    const sp = g.spec.speciesId;
    const baseColor = g.hitFlash > 0 ? '#ffffff' : g.spec.species.baseColor;

    // Jelly Armor trait visual ring
    if (g.spec.traits.some((tr) => tr.id === 'armor')) {
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.65)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Species silhouette!
    ctx.fillStyle = baseColor;
    ctx.strokeStyle = '#3b0764';
    ctx.lineWidth = 2.6;

    if (sp === 'virus') {
      // Spiky crown proteins around virus ball
      const spikes = 9;
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2 + t * 0.9;
        const x1 = Math.cos(a) * (r - 1);
        const y1 = Math.sin(a) * (r - 1);
        const x2 = Math.cos(a) * (r + 8);
        const y2 = Math.sin(a) * (r + 8);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.fillStyle = g.spec.species.glowColor;
        ctx.beginPath();
        ctx.arc(x2, y2, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (sp === 'bacteria') {
      // Wiggly flagella tails!
      ctx.strokeStyle = g.spec.species.glowColor;
      ctx.lineWidth = 2.5;
      for (let f = -1; f <= 1; f++) {
        ctx.beginPath();
        ctx.moveTo(r * 0.8, f * 5);
        ctx.quadraticCurveTo(
          r + 10,
          f * 5 + Math.sin(t * 10 + f) * 7,
          r + 18,
          f * 5 - Math.sin(t * 10 + f) * 5
        );
        ctx.stroke();
      }
      // Pill capsule body
      ctx.fillStyle = baseColor;
      ctx.strokeStyle = '#064e3b';
      ctx.beginPath();
      ctx.roundRect(-r * 1.15, -r * 0.78, r * 2.3, r * 1.56, r * 0.78);
      ctx.fill();
      ctx.stroke();
    } else if (sp === 'fungus') {
      // Cute mushroom cap + stubby stem
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.roundRect(-r * 0.55, 0, r * 1.1, r * 0.95, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.arc(0, 2, r * 1.08, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute cap spots
      ctx.fillStyle = '#fff7ed';
      ctx.beginPath();
      ctx.arc(-7, -7, 3.5, 0, Math.PI * 2);
      ctx.arc(6, -9, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Parasite: squiggly playful blob!
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const rr = r + Math.sin(a * 4 + t * 5) * 3.5;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Cheeky mischievous anime germ face!
    this.drawGermFace(ctx, g.blinking, r * 0.046);

    // Stuck Y-shaped Antibodies clinging onto tagged germs!
    for (let k = 0; k < g.taggedCount; k++) {
      const a = k * 1.5 + t * 0.4;
      this.drawAntibody(ctx, Math.cos(a) * (r + 5), Math.sin(a) * (r + 5), a + Math.PI, '#38bdf8', 0.72);
    }

    // Tiny HP bar when damaged
    if (g.hp < g.maxHp) {
      const pct = Math.max(0, g.hp / g.maxHp);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(-16, -r - 12, 32, 4.5);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(-16, -r - 12, 32 * pct, 4.5);
    }

    ctx.restore();
  }

  drawGermFace(ctx, blinking, scale = 1) {
    ctx.save();
    ctx.scale(scale, scale);
    ctx.fillStyle = '#1f102e';
    ctx.strokeStyle = '#1f102e';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';

    if (!blinking) {
      ctx.beginPath();
      ctx.arc(-6.5, -1, 3.4, 0, Math.PI * 2);
      ctx.arc(6.5, -1, 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-7.5, -2.2, 1.3, 0, Math.PI * 2);
      ctx.arc(5.5, -2.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-9, -1);
      ctx.lineTo(-4, -1);
      ctx.moveTo(4, -1);
      ctx.lineTo(9, -1);
      ctx.stroke();
    }

    // Mischievous angled eyebrows
    ctx.beginPath();
    ctx.moveTo(-10, -7);
    ctx.lineTo(-3.5, -4.5);
    ctx.moveTo(10, -7);
    ctx.lineTo(3.5, -4.5);
    ctx.stroke();

    // Cheeky zig-zag / smirk grin
    ctx.beginPath();
    ctx.arc(0, 4, 4.2, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  drawAntibody(ctx, x, y, angle, color = '#38bdf8', scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(1, 0);
    ctx.lineTo(7, -6);
    ctx.moveTo(1, 0);
    ctx.lineTo(7, 6);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.restore();
  }

  drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.fillStyle = p.color;

      if (p.shape === 'sparkle') {
        const s = p.r * 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.35, -s * 0.35);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.35, s * 0.35);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.35, s * 0.35);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.35, -s * 0.35);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'heart') {
        const s = p.r * 0.9;
        ctx.beginPath();
        ctx.arc(-s * 0.6, -s * 0.3, s * 0.65, 0, Math.PI * 2);
        ctx.arc(s * 0.6, -s * 0.3, s * 0.65, 0, Math.PI * 2);
        ctx.moveTo(-s * 1.2, 0);
        ctx.lineTo(0, s * 1.3);
        ctx.lineTo(s * 1.2, 0);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawPopups(ctx, popups) {
    ctx.save();
    ctx.font = '700 13px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    for (const pop of popups) {
      ctx.globalAlpha = Math.min(1, pop.life * 1.4);
      ctx.strokeStyle = '#3b1728';
      ctx.lineWidth = 3.5;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  drawSpeechBubble(ctx, x, y, text, bgColor, textColor) {
    ctx.save();
    ctx.font = '700 11.5px Nunito, sans-serif';
    const padX = 9;
    const w = ctx.measureText(text).width + padX * 2;
    const h = 22;

    // Keep bubble inside canvas
    const bx = Math.max(w / 2 + 8, Math.min(this.canvas.width / this.dpr - w / 2 - 8, x));
    const by = Math.max(24, y);

    ctx.fillStyle = bgColor;
    ctx.strokeStyle = '#4a1530';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx - w / 2, by - h, w, h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx, by - h / 2);
    ctx.restore();
  }
}
