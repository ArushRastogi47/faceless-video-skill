// Cutaway 2D puppet characters: large pale-white round/oval heads with thick black outlines, oval eyes + expressive brows,
// shaded outfits (hi-vis vest, suit/vest, turnout gear, everyday coats), and thin black single-stroke stick limbs.
//
//   drawChar(g, x, y, scale, look, st)  — draws character anchored at feet (x, y); at scale = 1 height is ~360 world px.
//
// look = { body, pattern: 'plain'|'hivis'|'vest'|'fire'|'coat', patCol, hair: 'none'|'curly'|'spiky'|'bob'|'bun',
//          hairCol, hat: 'none'|'cap'|'helmet'|'headband'|'firehelmet', hatCol, headlamp,
//          neck: 'none'|'tie'|'bowtie'|'collar', neckCol, handCol, extra: ['mustache','glasses','blush'] }
// st   = { mood: 'neutral'|'shock'|'worried'|'angry'|'happy'|'sad'|'tired'|'dizzy'|'unconscious',
//          look: [dx, dy], blink: 0..1, talk: 0..1, armL: [sh°, el°], armR: [sh°, el°],
//          legs: 'stand'|'walk'|'run'|'climb'|'collapsed', phase, lean, bob, flip, ghost: 0..1, shadow: true|false,
//          holdL / holdR: (g, hx, hy, ang, side) => void }
export const INK = '#14151C';
const R2D = Math.PI / 180;

export function shadeOf(hex, k = 0.78) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + ((1 << 24) + (f(r) << 16) + (f(gg) << 8) + f(b)).toString(16).slice(1);
}

/** Draw one cutaway-2D character with feet centered at (x, y) */
export function drawChar(g, x, y, scale = 1, look = {}, st = {}) {
  const L = {
    body: '#E87A35', head: '#F5F2EC', pattern: 'plain', hair: 'none', hairCol: '#593A28',
    hat: 'none', hatCol: '#6B7280', neck: 'none', handCol: INK, extra: [], ...look,
  };
  const S = {
    mood: 'neutral', look: [0, 0], blink: 0, talk: 0, armL: [14, 8], armR: [14, 8],
    legs: 'stand', phase: 0, lean: 0, bob: 0, flip: false, ghost: 0, shadow: true, ...st,
  };

  g.save();
  g.translate(x, y);
  g.scale(scale, scale);

  // dark cast ground shadow under feet (skipped for ghosts or climbing)
  if (S.shadow && !S.ghost && S.legs !== 'climb') {
    g.fillStyle = S.legs === 'collapsed' ? 'rgba(10,12,18,0.42)' : 'rgba(10,12,18,0.28)';
    g.beginPath();
    if (S.legs === 'collapsed') g.ellipse(0, -10, 145, 22, 0, 0, Math.PI * 2);
    else g.ellipse(0, 2, 72, 16, 0, 0, Math.PI * 2);
    g.fill();
  }

  if (S.ghost > 0) g.globalAlpha = S.ghost;
  // normalize internal coordinates so 1.0 unit ≈ 1000 px scaled by 0.38 -> ~380 px tall at scale=1
  g.scale(0.38, 0.38);
  g.translate(-256, -1000);
  if (S.flip) { g.translate(512, 0); g.scale(-1, 1); }

  // collapsed pose rotates whole character horizontally near ground
  if (S.legs === 'collapsed') {
    g.translate(256, 940);
    g.rotate((S.lean || -86) * R2D);
    g.translate(-256, -640);
  } else {
    g.translate(256, 1000);
    g.rotate((S.lean || 0) * R2D);
    g.translate(-256, -1000);
  }

  g.lineCap = 'round';
  g.lineJoin = 'round';

  const by = (S.bob || 0) + (L.kid ? 160 : 0);
  const bx = 256, top = 360 + by, bot = 635 + by, bw = 88, hipY = bot - 22;

  // ---- legs (single-stroke stick limbs + boots) ----
  const limbCol = S.ghost > 0 ? '#E8EFF8' : INK;
  g.strokeStyle = limbCol;
  g.lineWidth = 17;
  const drawLeg = (sx, side) => {
    let kx, ky, fx, fy;
    if (S.legs === 'walk' || S.legs === 'run') {
      const amp = S.legs === 'run' ? 1.05 : 0.6, a = Math.sin(S.phase + (side > 0 ? Math.PI : 0)) * amp;
      const lift = Math.max(0, -Math.cos(S.phase + (side > 0 ? Math.PI : 0))) * (S.legs === 'run' ? 75 : 38);
      kx = sx + a * 26 + side * 6; ky = hipY + 185 - lift * 0.6; fx = sx + a * 42 + side * 10; fy = 1000 - lift;
    } else if (S.legs === 'climb') {
      const a = Math.sin(S.phase + (side > 0 ? Math.PI : 0));
      kx = sx + side * 34; ky = hipY + 145 + a * 35; fx = sx + side * 18; fy = 945 + a * 55;
    } else if (S.legs === 'collapsed') {
      kx = sx + side * 18; ky = hipY + 175; fx = sx + side * 26; fy = 965;
    } else {
      kx = sx + side * 5; ky = hipY + 190; fx = sx + side * 12; fy = 1000;
    }
    g.beginPath(); g.moveTo(sx, hipY); g.quadraticCurveTo(kx, ky, fx, fy); g.stroke();
    g.fillStyle = limbCol;
    g.beginPath(); g.ellipse(fx + side * 12, fy - 4, 24, 12, 0, 0, Math.PI * 2); g.fill();
  };
  drawLeg(bx - 38, -1);
  drawLeg(bx + 38, 1);

  // ---- torso (tapered rounded pill/rectangle with thick outline) ----
  const body = new Path2D();
  body.moveTo(bx - 56, top + 8);
  body.bezierCurveTo(bx - 82, top + 36, bx - bw - 4, bot - 110, bx - bw, bot - 42);
  body.bezierCurveTo(bx - bw + 4, bot + 10, bx + bw - 4, bot + 10, bx + bw, bot - 42);
  body.bezierCurveTo(bx + bw + 4, bot - 110, bx + 82, top + 36, bx + 56, top + 8);
  body.bezierCurveTo(bx + 26, top - 8, bx - 26, top - 8, bx - 56, top + 8);
  body.closePath();

  g.fillStyle = S.ghost > 0 ? '#FFFFFF' : L.body;
  g.fill(body);
  if (S.ghost === 0) {
    g.save(); g.clip(body);
    drawOutfit(g, L, bx, top, bot, bw);
    // right-side flat shading + soft left highlight
    g.fillStyle = shadeOf(L.body, 0.8); g.globalAlpha = 0.45;
    g.beginPath(); g.ellipse(bx + bw + 34, (top + bot) / 2, 62, 240, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1; g.restore();
    drawNeck(g, L, bx, top);
  }
  g.strokeStyle = limbCol; g.lineWidth = 10; g.stroke(body);

  // ---- arms ----
  const drawArm = (side, [a, e], hold) => {
    const sx = bx + side * 66, sy = top + 44, u = 116, lo = 108;
    const a1 = a * R2D, a2 = (a + e) * R2D;
    const ex = sx + side * Math.sin(a1) * u, ey = sy + Math.cos(a1) * u;
    const hx = ex + side * Math.sin(a2) * lo, hy = ey + Math.cos(a2) * lo;
    g.strokeStyle = limbCol; g.lineWidth = 15;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke();
    if (hold && S.ghost === 0) { g.save(); hold(g, hx, hy, side * (a + e) * R2D, side); g.restore(); }
    g.fillStyle = S.ghost > 0 ? '#FFFFFF' : L.handCol;
    g.beginPath(); g.ellipse(hx, hy, 18, 19, 0, 0, Math.PI * 2); g.fill();
    if (L.handCol !== INK && S.ghost === 0) { g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  };
  drawArm(-1, S.armL, S.holdL);
  drawArm(1, S.armR, S.holdR);

  // ---- big round pale-white head ----
  const hx = 256, hy = 192 + by, r = 148;
  if (L.hair === 'bun' && S.ghost === 0) {
    g.fillStyle = L.hairCol; g.beginPath(); g.arc(hx + 18, hy - r + 4, 48, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
  }
  const head = new Path2D();
  head.ellipse(hx, hy, r, r * 0.96, 0, 0, Math.PI * 2);
  g.fillStyle = S.ghost > 0 ? '#FFFFFF' : L.head;
  g.fill(head);
  if (S.ghost === 0) {
    g.save(); g.clip(head);
    g.fillStyle = shadeOf(L.head, 0.91);
    g.beginPath(); g.arc(hx + 56, hy + 46, r, 0, Math.PI * 2); g.rect(hx - 400, hy - 400, 800, 800); g.fill('evenodd');
    g.restore();
  }
  g.strokeStyle = limbCol; g.lineWidth = 11; g.stroke(head);

  if (S.ghost === 0) {
    drawFace(g, L, S, hx, hy);
    drawHairAndHat(g, L, hx, hy, r);
  } else {
    // ghostly closed eyes + open O mouth
    g.strokeStyle = '#9AA8BA'; g.lineWidth = 7;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + s * 46 - 16, hy + 4); g.lineTo(hx + s * 46 + 16, hy + 4); g.stroke(); }
  }
  g.restore();
}

function drawOutfit(g, L, bx, top, bot, bw) {
  if (L.pattern === 'hivis') {
    // bright safety vest over darker base shirt + reflective horizontal & vertical strips
    g.fillStyle = L.patCol || '#EAEFF5';
    g.fillRect(bx - 120, top + 148, 240, 26);
    g.fillRect(bx - 120, top + 204, 240, 26);
    g.fillRect(bx - 52, top - 10, 24, 165);
    g.fillRect(bx + 28, top - 10, 24, 165);
    g.fillStyle = L.shirtCol || '#334155';
    g.fillRect(bx - 24, top - 10, 48, 95);
  } else if (L.pattern === 'vest') {
    g.fillStyle = '#FFFFFF';
    g.beginPath(); g.moveTo(bx - 38, top - 8); g.lineTo(bx + 38, top - 8); g.lineTo(bx, top + 125); g.closePath(); g.fill();
    g.fillStyle = L.patCol || '#1E2028';
    g.fillRect(bx - 120, top + 125, 240, bot - top);
    g.fillStyle = '#D6DCE5';
    [145, 190, 235].forEach((dy) => { g.beginPath(); g.arc(bx, top + dy, 6, 0, Math.PI * 2); g.fill(); });
  } else if (L.pattern === 'fire') {
    g.fillStyle = L.patCol || '#F2C94C';
    g.fillRect(bx - 120, top + 150, 240, 24);
    g.fillRect(bx - 120, top + 202, 240, 24);
    g.fillStyle = '#CBD5E1';
    g.fillRect(bx - 120, top + 158, 240, 8);
    g.fillRect(bx - 120, top + 210, 240, 8);
  } else if (L.pattern === 'coat') {
    g.fillStyle = shadeOf(L.body, 0.82);
    g.fillRect(bx - 8, top + 30, 16, bot - top);
    g.fillStyle = '#E2E8F0';
    [70, 125, 180].forEach((dy) => { g.beginPath(); g.arc(bx + 18, top + dy, 6, 0, Math.PI * 2); g.fill(); });
  }
}

function drawNeck(g, L, bx, top) {
  if (L.neck === 'bowtie') {
    const y = top + 24, c = L.neckCol || '#1F2430';
    g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(bx, y); g.lineTo(bx - 36, y - 20); g.lineTo(bx - 36, y + 20); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + 36, y - 20); g.lineTo(bx + 36, y + 20); g.closePath(); g.fill(); g.stroke();
  } else if (L.neck === 'tie') {
    g.fillStyle = L.neckCol || '#B9382F'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(bx - 12, top + 8); g.lineTo(bx + 12, top + 8); g.lineTo(bx + 18, top + 120); g.lineTo(bx, top + 148); g.lineTo(bx - 18, top + 120); g.closePath(); g.fill(); g.stroke();
  }
}

function drawFace(g, L, S, hx, hy) {
  const m = S.mood, ex = 48, ey = hy + 6;
  const [lx, ly] = S.look;
  const brow = {
    neutral: [4, 0], shock: [24, -4], worried: [10, -18], angry: [-10, 24],
    happy: [10, 0], sad: [8, -20], tired: [-2, 0], dizzy: [14, 0], unconscious: [0, 0],
  }[m] || [4, 0];

  // expressive eyebrows
  g.strokeStyle = INK; g.lineWidth = 11;
  [-1, 1].forEach((s) => {
    const y = ey - 46 - brow[0], tilt = brow[1] * s;
    g.beginPath(); g.moveTo(hx + s * (ex - 26), y + tilt * 0.5);
    g.quadraticCurveTo(hx + s * ex, y - 7, hx + s * (ex + 26), y - tilt * 0.5);
    g.stroke();
  });

  // oval white eyes + small black pupils (or closed '-' lines when unconscious)
  [-1, 1].forEach((s) => {
    const x = hx + s * ex, y = ey;
    if (m === 'unconscious' || (S.blink || 0) > 0.65) {
      g.strokeStyle = INK; g.lineWidth = 9;
      g.beginPath(); g.moveTo(x - 20, y + 4); g.lineTo(x + 20, y + 4); g.stroke();
      return;
    }
    if (m === 'happy') {
      g.strokeStyle = INK; g.lineWidth = 9;
      g.beginPath(); g.arc(x, y + 10, 19, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      return;
    }
    if (m === 'dizzy') {
      g.strokeStyle = INK; g.lineWidth = 6;
      g.beginPath(); for (let a = 0; a < 11; a += 0.35) g.lineTo(x + Math.cos(a * s) * a * 1.8, y + Math.sin(a * s) * a * 1.8); g.stroke();
      return;
    }
    const ry = m === 'shock' ? 28 : 24;
    g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.ellipse(x, y, 22, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = INK;
    g.beginPath(); g.arc(x + lx * 7, y + ly * 7, m === 'shock' ? 7 : 8.5, 0, Math.PI * 2); g.fill();
  });

  if (L.extra.includes('glasses')) {
    g.strokeStyle = INK; g.lineWidth = 5;
    [-1, 1].forEach((s) => { g.beginPath(); g.arc(hx + s * ex, ey, 30, 0, Math.PI * 2); g.stroke(); });
    g.beginPath(); g.moveTo(hx - 18, ey - 2); g.lineTo(hx + 18, ey - 2); g.stroke();
  }
  if (L.extra.includes('mustache')) {
    g.fillStyle = L.hairCol || '#7A818D'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.ellipse(hx - 20, ey + 44, 24, 11, -0.18, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(hx + 20, ey + 44, 24, 11, 0.18, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // mouth
  const my = ey + 64, t = S.talk || 0;
  g.strokeStyle = INK; g.lineWidth = 8;
  if (m === 'shock' || t > 0.25) {
    const h = m === 'shock' ? 20 : 8 + t * 14;
    g.fillStyle = '#331A24'; g.beginPath(); g.ellipse(hx, my + 4, 16, h, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (m === 'happy') {
    g.beginPath(); g.moveTo(hx - 28, my - 4); g.quadraticCurveTo(hx, my + 24, hx + 28, my - 4); g.stroke();
  } else if (m === 'worried' || m === 'sad' || m === 'angry') {
    g.beginPath(); g.moveTo(hx - 24, my + 12); g.quadraticCurveTo(hx, my - 10, hx + 24, my + 12); g.stroke();
  } else {
    g.beginPath(); g.moveTo(hx - 22, my + 2); g.lineTo(hx + 22, my + 2); g.stroke();
  }
}

function drawHairAndHat(g, L, hx, hy, r) {
  g.strokeStyle = INK; g.lineWidth = 9;
  if (L.hair === 'curly') {
    g.fillStyle = L.hairCol;
    for (const [dx, dy, cr] of [[-86, -86, 38], [-38, -124, 44], [22, -128, 44], [78, -94, 40], [108, -42, 30], [-108, -42, 30]]) {
      g.beginPath(); g.arc(hx + dx, hy + dy, cr, 0, Math.PI * 2); g.fill(); g.stroke();
    }
  } else if (L.hair === 'spiky') {
    g.fillStyle = L.hairCol;
    g.beginPath(); g.moveTo(hx - 110, hy - 55);
    g.lineTo(hx - 115, hy - 135); g.lineTo(hx - 55, hy - 115);
    g.lineTo(hx - 20, hy - 175); g.lineTo(hx + 25, hy - 122);
    g.lineTo(hx + 85, hy - 160); g.lineTo(hx + 115, hy - 60);
    g.quadraticCurveTo(hx, hy - 105, hx - 110, hy - 55);
    g.closePath(); g.fill(); g.stroke();
  } else if (L.hair === 'bob') {
    g.fillStyle = L.hairCol;
    g.beginPath(); g.arc(hx, hy - 20, r + 8, Math.PI * 0.9, Math.PI * 2.1); g.fill(); g.stroke();
  }

  if (L.hat === 'cap') {
    g.fillStyle = L.hatCol;
    g.beginPath(); g.arc(hx, hy - 48, r * 0.94, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(hx + 66, hy - 46, 92, 16, 0.08, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (L.hat === 'helmet' || L.hat === 'firehelmet') {
    const col = L.hat === 'firehelmet' ? '#D62839' : (L.hatCol || '#F4F4F5');
    g.fillStyle = col;
    g.beginPath(); g.arc(hx, hy - 42, r * 1.04, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(hx - r * 1.12, hy - 52, r * 2.24, 24, 12); g.fill(); g.stroke();
    if (L.hat === 'firehelmet') {
      g.fillStyle = '#F2C94C'; g.beginPath(); g.roundRect(hx - 28, hy - r * 1.1, 56, 48, 10); g.fill(); g.stroke();
    }
    if (L.headlamp) {
      g.fillStyle = '#1F2430'; g.beginPath(); g.roundRect(hx - 22, hy - 96, 44, 30, 8); g.fill(); g.stroke();
      g.fillStyle = '#FEF08A'; g.beginPath(); g.arc(hx, hy - 81, 10, 0, Math.PI * 2); g.fill();
    }
  } else if (L.hat === 'headband') {
    g.strokeStyle = L.hatCol || '#D62839'; g.lineWidth = 18;
    g.beginPath(); g.arc(hx, hy - 14, r * 0.96, Math.PI * 1.14, Math.PI * 1.86); g.stroke();
  }
}

/** Small holdable cartoon props drawn in hand space */
export const PROPS = {
  phone: (g, hx, hy) => {
    g.translate(hx, hy); g.rotate(-0.2);
    g.fillStyle = '#1F2937'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.roundRect(-18, -36, 36, 64, 8); g.fill(); g.stroke();
    g.fillStyle = '#93C5FD'; g.fillRect(-12, -28, 24, 46);
  },
  broom: (g, hx, hy) => {
    g.translate(hx, hy); g.rotate(0.15);
    g.strokeStyle = '#9A6B3E'; g.lineWidth = 12;
    g.beginPath(); g.moveTo(0, -160); g.lineTo(0, 120); g.stroke();
    g.fillStyle = '#D9B061'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.roundRect(-45, 115, 90, 42, 8); g.fill(); g.stroke();
  },
  blower: (g, hx, hy) => {
    g.translate(hx, hy);
    g.fillStyle = '#E67E22'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.roundRect(-46, -28, 92, 56, 16); g.fill(); g.stroke();
    g.fillStyle = '#374151';
    g.beginPath(); g.roundRect(42, -16, 62, 32, 8); g.fill(); g.stroke();
    g.fillStyle = '#1F2937';
    g.beginPath(); g.roundRect(-24, -46, 44, 22, 8); g.fill(); g.stroke();
  },
};
