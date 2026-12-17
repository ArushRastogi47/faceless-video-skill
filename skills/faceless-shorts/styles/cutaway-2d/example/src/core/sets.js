// Cutaway 2D worlds & virtual camera: continuous surface-to-underground cross-section dioramas
// with directional whip-pan motion blur, cast shadows, atmospheric lighting, gas bands, and airflow streams.
import { ctx, W, H, TAU, clamp, lerp, rnd, rr, circle, ell } from './lib.js';
import { INK } from './toon.js';

export const GROUND_Y = 1280;
export const CHAMBER_FLOOR_Y = 2940;

const blurBuf = document.createElement('canvas');
blurBuf.width = W; blurBuf.height = H;
const blurCtx = blurBuf.getContext('2d');

/**
 * Render a world-space scene through virtual camera { x, y, zoom } with optional vertical whip-pan motion blur (px).
 * Inside drawWorld(g), coordinates live in continuous world space (surface y <= 1280, underground y > 1280).
 */
export function renderCamera(cam, blurY, drawWorld) {
  const { x = 540, y = 960, zoom = 1 } = cam;
  const applyCam = (g, dy = 0) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#12151C'; g.fillRect(0, 0, W, H);
    g.save();
    g.translate(W / 2, H / 2);
    g.scale(zoom, zoom);
    g.translate(-x, -(y + dy));
  };

  if (Math.abs(blurY) <= 2) {
    applyCam(ctx, 0);
    drawWorld(ctx);
    ctx.restore();
    return;
  }

  // multi-tap vertical whip-pan motion blur on offscreen buffer
  const taps = 5;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#12151C'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < taps; i++) {
    const f = (i / (taps - 1) - 0.5) * blurY / Math.max(0.4, zoom);
    applyCam(blurCtx, f);
    drawWorld(blurCtx);
    blurCtx.restore();
    ctx.globalAlpha = i === 0 ? 1 : 1 / (i + 1);
    ctx.drawImage(blurBuf, 0, 0);
  }
  ctx.globalAlpha = 1;
}

/** (A) Bright daytime surface street: sky, clouds, red-brick town building, trees, lamp, cones, manhole rim */
export function drawStreetSurface(g, t = 0) {
  // sky backdrop
  const sky = g.createLinearGradient(0, -600, 0, GROUND_Y);
  sky.addColorStop(0, '#5CB6EA');
  sky.addColorStop(0.65, '#9BD7F7');
  sky.addColorStop(1, '#CFEBFB');
  g.fillStyle = sky;
  g.fillRect(-1000, -900, 3080, GROUND_Y + 900);

  // drifting crisp white clouds
  for (const [cx0, cy, s, sp] of [[120, 420, 1.0, 12], [680, 310, 1.25, 9], [1160, 490, 0.9, 14], [-320, 360, 1.1, 10]]) {
    const cx = ((cx0 + t * sp + 1200) % 2400) - 600;
    g.fillStyle = '#FFFFFF';
    for (const [dx, dy, rx, ry] of [[0, 0, 115, 42], [-58, 10, 68, 32], [64, 12, 62, 30]]) {
      g.beginPath(); g.ellipse(cx + dx * s, cy + dy * s, rx * s, ry * s, 0, 0, TAU); g.fill();
    }
  }

  // red-brick town hall / colonial facade in background left-center
  g.fillStyle = '#B85442';
  g.fillRect(-260, 560, 740, 720);
  g.fillStyle = '#9C4233';
  g.fillRect(-260, 560, 740, 26);
  // brick subtle bands
  g.fillStyle = 'rgba(70,22,16,0.12)';
  for (let by = 600; by < GROUND_Y; by += 36) g.fillRect(-260, by, 740, 4);
  // triangular pediment + clock
  g.fillStyle = '#E8DFCF';
  g.beginPath(); g.moveTo(-290, 560); g.lineTo(110, 370); g.lineTo(510, 560); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(110, 488, 42, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(110, 488); g.lineTo(110, 462); g.moveTo(110, 488); g.lineTo(130, 496); g.stroke();
  // white-framed windows
  for (const wx of [-140, 45, 230]) {
    for (const wy of [650, 910]) {
      g.fillStyle = '#FFFFFF'; g.fillRect(wx, wy, 120, 175);
      g.fillStyle = '#4B6B8A'; g.fillRect(wx + 12, wy + 12, 96, 151);
      g.fillStyle = '#FFFFFF'; g.fillRect(wx + 56, wy + 12, 8, 151); g.fillRect(wx + 12, wy + 84, 96, 8);
    }
  }

  // stylized green trees on right
  for (const [tx, ty, ts] of [[1040, 960, 1.0], [1310, 1000, 0.85]]) {
    g.fillStyle = '#6D4C37'; g.fillRect(tx - 24 * ts, ty, 48 * ts, GROUND_Y - ty);
    g.fillStyle = '#4A934E'; g.beginPath(); g.arc(tx, ty - 30 * ts, 145 * ts, 0, TAU); g.fill();
    g.fillStyle = '#5EB062'; g.beginPath(); g.arc(tx - 32 * ts, ty - 55 * ts, 105 * ts, 0, TAU); g.fill();
  }

  // vintage streetlamp
  g.fillStyle = '#2A303C';
  g.fillRect(890, 680, 18, GROUND_Y - 680);
  g.fillRect(868, 1210, 62, 70);
  g.fillStyle = '#FDE68A';
  g.beginPath(); g.roundRect(865, 625, 68, 62, 14); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.stroke();

  // brick plaza / sidewalk pavement strip
  g.fillStyle = '#C9B9A2';
  g.fillRect(-1000, GROUND_Y - 36, 3080, 36);
  g.fillStyle = '#9D8E79';
  g.fillRect(-1000, GROUND_Y - 6, 3080, 12);

  // orange safety cones flanking the manhole
  for (const cx of [345, 735]) {
    g.fillStyle = 'rgba(10,12,18,0.25)'; g.beginPath(); g.ellipse(cx, GROUND_Y + 2, 42, 10, 0, 0, TAU); g.fill();
    g.fillStyle = '#EA580C';
    g.beginPath(); g.moveTo(cx - 32, GROUND_Y); g.lineTo(cx - 10, GROUND_Y - 96); g.lineTo(cx + 10, GROUND_Y - 96); g.lineTo(cx + 32, GROUND_Y); g.closePath(); g.fill();
    g.fillStyle = '#F8FAFC';
    g.beginPath(); g.moveTo(cx - 21, GROUND_Y - 38); g.lineTo(cx - 15, GROUND_Y - 62); g.lineTo(cx + 15, GROUND_Y - 62); g.lineTo(cx + 21, GROUND_Y - 38); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4;
    g.beginPath(); g.moveTo(cx - 32, GROUND_Y); g.lineTo(cx - 10, GROUND_Y - 96); g.lineTo(cx + 10, GROUND_Y - 96); g.lineTo(cx + 32, GROUND_Y); g.closePath(); g.stroke();
  }

  // open manhole rim + cast cover leaned to the side
  g.fillStyle = '#4B5563'; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.roundRect(408, GROUND_Y - 16, 264, 24, 6); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(270, GROUND_Y - 4, 64, 14, 0, 0, TAU); g.fill(); g.stroke();
}

/** (B) Underground cutaway: soil strata, buried pipes/rocks, brick manhole shaft, ladder, sewer chamber */
export function drawManholeCutaway(g, t = 0) {
  const shaftL = 425, shaftR = 655, chTop = 2440, chL = 70, chR = 1010;

  // earthy soil layers flanking the shaft & below chamber
  g.fillStyle = '#9E6D43';
  g.fillRect(-1000, GROUND_Y, 3080, 560);
  g.fillStyle = '#835430';
  g.fillRect(-1000, GROUND_Y + 560, 3080, 620);
  g.fillStyle = '#683F22';
  g.fillRect(-1000, GROUND_Y + 1180, 3080, 1400);

  // subtle strata waves & soil rocks + floating soil specks
  g.fillStyle = 'rgba(42,22,10,0.22)';
  for (let i = 0; i < 24; i++) {
    const rx = -200 + rnd(i * 3) * 1480, ry = GROUND_Y + 90 + rnd(i * 7 + 1) * 2100;
    if (rx > shaftL - 60 && rx < shaftR + 60 && ry < chTop) continue;
    if (ry > chTop - 40 && ry < CHAMBER_FLOOR_Y + 40 && rx > chL - 40 && rx < chR + 40) continue;
    g.beginPath(); g.ellipse(rx, ry, 24 + rnd(i + 2) * 32, 14 + rnd(i + 5) * 18, rnd(i) * 2, 0, TAU); g.fill();
  }

  // buried utility pipes & cables in the soil
  g.fillStyle = '#334155'; g.fillRect(-600, 1620, shaftL + 600, 44);
  g.fillStyle = '#475569'; g.fillRect(-600, 1626, shaftL + 600, 12);
  g.fillStyle = '#293548'; g.fillRect(shaftR, 1920, 1200, 54);
  g.strokeStyle = '#1E293B'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(-400, 1810); g.quadraticCurveTo(100, 1870, shaftL, 1830); g.stroke();

  // central brick shaft interior + stone walls
  const grad = g.createLinearGradient(0, GROUND_Y, 0, CHAMBER_FLOOR_Y);
  grad.addColorStop(0, '#3D1D1A');
  grad.addColorStop(0.5, '#54201C');
  grad.addColorStop(1, '#68241E');
  g.fillStyle = grad;
  g.fillRect(shaftL, GROUND_Y, shaftR - shaftL, chTop - GROUND_Y);

  // sewer chamber interior
  g.fillStyle = '#4E1C19';
  g.beginPath(); g.roundRect(chL, chTop, chR - chL, CHAMBER_FLOOR_Y - chTop, [36, 36, 0, 0]); g.fill();
  // arched side tunnels
  for (const ax of [chL + 50, chR - 50]) {
    g.fillStyle = '#240B0A';
    g.beginPath(); g.arc(ax, CHAMBER_FLOOR_Y - 120, 110, Math.PI, 0); g.lineTo(ax + 110, CHAMBER_FLOOR_Y); g.lineTo(ax - 110, CHAMBER_FLOOR_Y); g.closePath(); g.fill();
  }
  // moody red-amber floor glow
  const glow = g.createRadialGradient(540, CHAMBER_FLOOR_Y - 110, 40, 540, CHAMBER_FLOOR_Y - 110, 520);
  glow.addColorStop(0, 'rgba(235, 130, 90, 0.28)');
  glow.addColorStop(1, 'rgba(60, 15, 12, 0)');
  g.fillStyle = glow;
  g.fillRect(chL, chTop, chR - chL, CHAMBER_FLOOR_Y - chTop);

  // brick course texture inside shaft & chamber
  g.strokeStyle = 'rgba(255,210,190,0.09)'; g.lineWidth = 3;
  for (let y = GROUND_Y + 32; y < CHAMBER_FLOOR_Y; y += 34) {
    const x0 = y < chTop ? shaftL : chL, x1 = y < chTop ? shaftR : chR;
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  }

  // thick brick/stone cutaway framing walls
  g.fillStyle = '#C9B393'; g.strokeStyle = INK; g.lineWidth = 8;
  g.fillRect(shaftL - 26, GROUND_Y, 26, chTop - GROUND_Y); g.strokeRect(shaftL - 26, GROUND_Y, 26, chTop - GROUND_Y);
  g.fillRect(shaftR, GROUND_Y, 26, chTop - GROUND_Y); g.strokeRect(shaftR, GROUND_Y, 26, chTop - GROUND_Y);
  // chamber floor concrete slab
  g.fillStyle = '#8F8D88';
  g.fillRect(chL - 30, CHAMBER_FLOOR_Y, chR - chL + 60, 38);
  g.strokeRect(chL - 30, CHAMBER_FLOOR_Y, chR - chL + 60, 38);

  // sewer chamber props: red valve wheel on left wall + bucket on right
  g.strokeStyle = '#DC2626'; g.lineWidth = 10;
  g.beginPath(); g.arc(chL + 115, chTop + 165, 36, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(chL + 79, chTop + 165); g.lineTo(chL + 151, chTop + 165); g.moveTo(chL + 115, chTop + 129); g.lineTo(chL + 115, chTop + 201); g.stroke();
  g.fillStyle = '#64748B'; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.moveTo(chR - 140, CHAMBER_FLOOR_Y - 58); g.lineTo(chR - 90, CHAMBER_FLOOR_Y - 58); g.lineTo(chR - 96, CHAMBER_FLOOR_Y); g.lineTo(chR - 134, CHAMBER_FLOOR_Y); g.closePath(); g.fill(); g.stroke();

  // steel ladder down the center-left of the shaft
  const ladL = 472, ladR = 548;
  g.strokeStyle = '#94A3B8'; g.lineWidth = 10;
  g.beginPath(); g.moveTo(ladL, GROUND_Y + 10); g.lineTo(ladL, CHAMBER_FLOOR_Y); g.moveTo(ladR, GROUND_Y + 10); g.lineTo(ladR, CHAMBER_FLOOR_Y); g.stroke();
  g.lineWidth = 8;
  for (let ry = GROUND_Y + 60; ry < CHAMBER_FLOOR_Y - 30; ry += 64) {
    g.beginPath(); g.moveTo(ladL, ry); g.lineTo(ladR, ry); g.stroke();
  }
}

/**
 * Translucent sickly yellow-green toxic gas pool + rising fume wisps + bubbles.
 * density 0..1 controls opacity; cleanAir 0..1 shows fresh cyan-white airflow pushing gas away.
 */
export function drawGasAndAir(g, t = 0, { levelY = 2320, density = 0.8, cleanAir = 0 } = {}) {
  const chL = 70, chR = 1010;
  if (density > 0.02) {
    g.save();
    // gas pool gradient inside lower shaft + sewer chamber
    const gasG = g.createLinearGradient(0, levelY - 120, 0, CHAMBER_FLOOR_Y);
    gasG.addColorStop(0, 'rgba(182, 204, 62, 0)');
    gasG.addColorStop(0.22, `rgba(176, 198, 58, ${0.38 * density})`);
    gasG.addColorStop(1, `rgba(138, 168, 42, ${0.62 * density})`);
    g.fillStyle = gasG;
    g.fillRect(425, levelY - 120, 230, Math.max(0, 2440 - (levelY - 120)));
    g.fillRect(chL, Math.max(2440, levelY - 120), chR - chL, CHAMBER_FLOOR_Y - Math.max(2440, levelY - 120));

    // rising toxic bubbles & light specks
    for (let i = 0; i < 18; i++) {
      const ph = (t * 0.32 + rnd(i * 3)) % 1;
      const bx = chL + 70 + rnd(i * 5 + 2) * (chR - chL - 140) + Math.sin(t * 2 + i) * 14;
      const by = CHAMBER_FLOOR_Y - 20 - ph * 560;
      g.globalAlpha = (1 - ph) * 0.55 * density;
      g.fillStyle = i % 3 === 0 ? '#FEF08A' : '#BEF264';
      g.beginPath(); g.arc(bx, by, 5 + rnd(i) * 9, 0, TAU); g.fill();
    }
    g.restore();
  }

  // makeshift blue air-tube sleeve + fresh air burst when cleanAir > 0
  if (cleanAir > 0.02) {
    const reachY = lerp(GROUND_Y + 40, 2660, clamp(cleanAir * 1.15));
    g.save();
    g.strokeStyle = '#3B82F6'; g.lineWidth = 34; g.lineCap = 'round';
    g.beginPath(); g.moveTo(640, GROUND_Y - 85); g.quadraticCurveTo(605, GROUND_Y + 40, 595, reachY); g.stroke();
    g.strokeStyle = '#93C5FD'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(634, GROUND_Y - 85); g.quadraticCurveTo(599, GROUND_Y + 40, 589, reachY); g.stroke();
    // fresh airflow particles shooting out the bottom of the tube
    if (cleanAir > 0.6) {
      for (let i = 0; i < 14; i++) {
        const ph = (t * 1.4 + i / 14) % 1;
        const px = 595 + (i % 2 ? 1 : -1) * ph * 220 + Math.sin(i * 2) * 35;
        const py = reachY + Math.sin(ph * Math.PI) * 140 + (i % 3) * 28;
        g.globalAlpha = (1 - ph) * 0.75;
        g.fillStyle = '#E0F2FE';
        g.beginPath(); g.arc(px, py, 9 + (1 - ph) * 10, 0, TAU); g.fill();
      }
    }
    g.restore();
  }
}

/** Soft edge vignette in screen space for moody underground focus */
export function drawVignette(g, strength = 0.35) {
  if (strength <= 0) return;
  const vg = g.createRadialGradient(W / 2, H / 2, 340, W / 2, H / 2, 1180);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(8,10,16,${strength})`);
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);
}
