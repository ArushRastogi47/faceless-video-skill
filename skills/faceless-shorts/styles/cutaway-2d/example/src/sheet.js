// Cutaway 2D style sheet (1920x1080): drawn directly by the style's own 2D engine.
import { ctx } from './core/lib.js';
import { startBoard, panel, frame, small, swatches, rules } from './core/board.js';
import { drawChar, PROPS } from './core/toon.js';
import { drawStreetSurface, drawManholeCutaway, drawGasAndAir, drawVignette, GROUND_Y, CHAMBER_FLOOR_Y } from './core/sets.js';
import { captionText } from './core/captions.js';

await document.fonts.load('900 40px Inter');
await document.fonts.load('800 40px Inter');
const B = startBoard(document.getElementById('cv'), {
  title: 'CUTAWAY 2D: VIDEO STYLE SHEET', bg: '#14161B', line: '#3B4150', head: '#F4F1EA', accent: '#FFD43B',
});

const SWEEPER = { body: '#E87A35', pattern: 'hivis', patCol: '#F1F5F9', shirtCol: '#334155', hat: 'cap', hatCol: '#64748B', hairCol: '#7C8594', extra: ['mustache'] };
const WAITER = { body: '#F8FAFC', pattern: 'vest', patCol: '#1E222B', hair: 'curly', hairCol: '#5B3A29', neck: 'bowtie', neckCol: '#1E222B' };
const WORKER = { body: '#84CC16', pattern: 'hivis', patCol: '#FEF08A', shirtCol: '#365314', hat: 'helmet', hatCol: '#F8FAFC', headlamp: true, handCol: '#FACC15' };
const FIREMAN = { body: '#1E293B', pattern: 'fire', patCol: '#F2C94C', hat: 'firehelmet', handCol: '#FDE047' };
const BYSTANDER = { body: '#3B82F6', pattern: 'coat', hair: 'bob', hairCol: '#EAB308', hat: 'headband', hatCol: '#DC2626' };

function drawCrossSection(g, zoom = 0.62, cy = 2050, opts = {}) {
  g.save();
  g.fillStyle = '#12151C'; g.fillRect(0, 0, 1080, 1920);
  g.translate(540, 960); g.scale(zoom, zoom); g.translate(-540, -cy);
  drawStreetSurface(g, 1.5);
  drawManholeCutaway(g, 1.5);
  drawChar(g, 330, CHAMBER_FLOOR_Y - 12, 0.96, WORKER, { legs: 'collapsed', lean: -86, mood: 'unconscious' });
  drawChar(g, 760, CHAMBER_FLOOR_Y - 12, 0.96, WORKER, { legs: 'collapsed', lean: 86, flip: true, mood: 'unconscious' });
  if (opts.ghost) drawChar(g, 550, CHAMBER_FLOOR_Y - 10, 0.95, WAITER, { legs: 'stand', mood: 'dizzy', ghost: 0.55 });
  drawGasAndAir(g, 1.5, { levelY: 2260, density: opts.gas ?? 0.85, cleanAir: opts.air ?? 0 });
  if (opts.street) {
    drawChar(g, 410, GROUND_Y, 0.98, WAITER, { mood: 'shock', armR: [75, 25] });
    drawChar(g, 695, GROUND_Y, 1.0, SWEEPER, { flip: true, mood: 'angry', armR: [85, 15], holdL: PROPS.broom });
  }
  g.restore();
  if (opts.vig) drawVignette(g, opts.vig);
}

// 1 · HERO FRAME
let b = panel(20, 80, 560, 520, 1, 'HERO FRAME');
frame(b.x + 6, b.y, 240, () => {
  drawCrossSection(ctx, 0.62, 2060, { street: true, gas: 0.9, air: 0.3 });
  captionText('collapsed', 540, 1590, 1.15);
});
small('PALE ROUND HEADS,\nSTICK LIMBS', b.x + 270, b.y + 40, 'left', 16);
small('ONE CONTINUOUS\nCUTAWAY WORLD', b.x + 270, b.y + 130, 'left', 16);
small('VERTICAL WHIP-PAN\nMOTION BLUR', b.x + 270, b.y + 220, 'left', 16);
small('1-2 WORD SOLID\nWHITE CAPTIONS', b.x + 270, b.y + 310, 'left', 16);

// 2 · PALETTE & CAST
b = panel(590, 80, 660, 520, 2, 'PALETTE & CAST');
const yy = swatches(b, [
  ['SKY', '#5CB6EA'], ['BRICK', '#B85442'], ['SOIL', '#9E6D43'], ['CHAMBER', '#4E1C19'],
  ['GAS', '#B0C63A'], ['AIR', '#3B82F6'], ['HEAD', '#F5F2EC'], ['INK', '#14151C'],
]);
{
  const box = { x: b.x, y: yy + 4, w: b.w, h: 255 };
  B.save(); B.beginPath(); B.roundRect(box.x, box.y, box.w, box.h, 12); B.clip();
  B.fillStyle = '#CFEBFB'; B.fillRect(box.x, box.y, box.w, box.h - 46);
  B.fillStyle = '#C9B9A2'; B.fillRect(box.x, box.y + box.h - 46, box.w, 46);
  const cast = [
    [SWEEPER, 'SWEEPER', { armR: [35, 15], holdL: PROPS.broom }],
    [WAITER, 'WAITER', { mood: 'shock', armR: [65, 25] }],
    [WORKER, 'WORKER', { mood: 'worried' }],
    [FIREMAN, 'FIREMAN', { armR: [25, 15] }],
    [BYSTANDER, 'CROWD', { armR: [75, 45], holdR: PROPS.phone }],
  ];
  cast.forEach(([look, label, st], i) => {
    const cx = box.x + (i + 0.5) * (box.w / cast.length);
    drawChar(B, cx, box.y + box.h - 32, 0.5, look, st);
    small(label, cx, box.y + box.h - 10, 'center', 12, '#14151C');
  });
  B.restore();
  small('THICK OUTLINES · EXPRESSIVE EYES · DISTINCT OUTFITS', b.x + b.w / 2, yy + 286, 'center', 13, '#C9CDD6');
}

// 3 · CUTAWAY & EFFECTS
b = panel(1260, 80, 640, 520, 3, 'CUTAWAY & EFFECTS');
{
  const mw = 180, mx = (i) => b.x + 12 + i * (mw + 18);
  frame(mx(0), b.y + 10, mw, () => { drawCrossSection(ctx, 1.05, 2780, { gas: 0.95, vig: 0.35 }); });
  frame(mx(1), b.y + 10, mw, () => { drawCrossSection(ctx, 1.12, 2780, { ghost: true, gas: 0.85, vig: 0.35 }); });
  frame(mx(2), b.y + 10, mw, () => { drawCrossSection(ctx, 1.05, 2760, { gas: 0.15, air: 0.95, vig: 0.25 }); });
  ['TOXIC GAS POOL', 'GHOST SILHOUETTE', 'FRESH AIR TUBE'].forEach((t, i) => small(t, mx(i) + mw / 2, b.y + mw * 16 / 9 + 34, 'center', 13, '#CFEFFF'));
}

// 4 · SCENES
b = panel(20, 610, 760, 456, 4, 'SCENES');
const sw = 200, sx = (i) => b.x + 20 + i * (sw + 45);
frame(sx(0), b.y, sw, () => { drawCrossSection(ctx, 1.05, 1080, { street: true }); });
frame(sx(1), b.y, sw, () => { drawCrossSection(ctx, 0.58, 2060, { street: true, gas: 0.85 }); });
frame(sx(2), b.y, sw, () => { drawCrossSection(ctx, 1.08, 2800, { gas: 0.85, ghost: true, vig: 0.38 }); });
['(A) DAYTIME STREET', '(B) FULL CUTAWAY', '(C) CHAMBER'].forEach((t, i) => small(t, sx(i) + sw / 2, b.y + sw * 16 / 9 + 26, 'center', 14));

// 5 · CAPTIONS
b = panel(790, 610, 520, 456, 5, 'CAPTIONS');
{
  B.save(); B.beginPath(); B.roundRect(b.x, b.y, b.w, b.h - 10, 12); B.clip();
  B.fillStyle = '#5F2B24'; B.fillRect(b.x, b.y, b.w, b.h);
  const mid = b.x + b.w / 2;
  [['Two workers', 95], ['collapsed', 195], ['in seconds.', 295]].forEach(([txt, y]) => {
    B.save(); B.translate(mid, b.y + y); B.scale(0.68, 0.68);
    captionText(txt, 0, 0, 1);
    B.restore();
  });
  small('BOLD SANS · 1-2 WORDS · SOLID WHITE · BLACK STROKE', mid, b.y + b.h - 30, 'center', 13, '#FFFFFF');
  B.restore();
}

// 6 · RULES
b = panel(1320, 610, 580, 456, 6, 'RULES');
rules(b, [
  'PALE ROUND HEADS WITH STICK LIMBS.',
  'ONE CONTINUOUS CUTAWAY DIORAMA.',
  'WHIP-PAN WITH BLUR BETWEEN LEVELS.',
  'DAYLIGHT ABOVE, MOODY BRICK BELOW.',
  'GAS BANDS + GHOSTS, NO STAT PILLS.',
  '1-2 WORD SOLID WHITE CAPTIONS.',
  'MOOD: URGENT, CLEAR, STORY-DRIVEN.',
], b.y + 26, 17, 52);

window.SHEET_READY = true;
