// WHY YOU NEVER CLIMB DOWN AFTER THEM: continuous 2D cutaway example for cutaway-2d.
import { clamp, lerp, seg, eo, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { drawChar, PROPS } from './core/toon.js';
import { renderCamera, drawStreetSurface, drawManholeCutaway, drawGasAndAir, drawVignette, GROUND_Y, CHAMBER_FLOOR_Y } from './core/sets.js';

// Cast definitions (reused consistently across the continuous cutaway world)
const SWEEPER = { body: '#E87A35', pattern: 'hivis', patCol: '#F1F5F9', shirtCol: '#334155', hat: 'cap', hatCol: '#64748B', hairCol: '#7C8594', extra: ['mustache'] };
const WAITER = { body: '#F8FAFC', pattern: 'vest', patCol: '#1E222B', hair: 'curly', hairCol: '#5B3A29', neck: 'bowtie', neckCol: '#1E222B' };
const WORKER1 = { body: '#84CC16', pattern: 'hivis', patCol: '#FEF08A', shirtCol: '#365314', hat: 'helmet', hatCol: '#F8FAFC', headlamp: true, handCol: '#FACC15' };
const WORKER2 = { body: '#EAB308', pattern: 'hivis', patCol: '#F8FAFC', shirtCol: '#713F12', hat: 'helmet', hatCol: '#F8FAFC', headlamp: true, handCol: '#FACC15' };
const FIREMAN = { body: '#1E293B', pattern: 'fire', patCol: '#F2C94C', hat: 'firehelmet', handCol: '#FDE047' };
const CROWD = [
  { body: '#3B82F6', pattern: 'coat', hair: 'bob', hairCol: '#EAB308', hat: 'headband', hatCol: '#DC2626' },
  { body: '#FACC15', pattern: 'plain', hair: 'spiky', hairCol: '#D97706' },
  { body: '#60A5FA', pattern: 'plain', hairCol: '#4B5563', neck: 'tie', neckCol: '#991B1B', extra: ['mustache'] },
  { body: '#7E22CE', pattern: 'coat', hair: 'bun', hairCol: '#CBD5E1', extra: ['glasses'] },
];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // Shared world-space scene drawer (all characters stand on GROUND_Y=1280 or CHAMBER_FLOOR_Y=2940)
  function drawWorld(g, t, o = {}) {
    drawStreetSurface(g, t);
    drawManholeCutaway(g, t);

    // collapsed sewer workers at bottom of chamber
    drawChar(g, 290, CHAMBER_FLOOR_Y - 12, 0.96, WORKER1, { legs: 'collapsed', lean: -86, mood: 'unconscious' });
    drawChar(g, 815, CHAMBER_FLOOR_Y - 12, 0.96, WORKER2, { legs: 'collapsed', lean: 86, flip: true, mood: 'unconscious' });

    // ghosts (to illustrate invisible suffocation danger)
    if (o.rescuerGhost) {
      drawChar(g, 555, CHAMBER_FLOOR_Y - 10, 0.95, WAITER, {
        legs: o.rescuerDown ? 'collapsed' : 'stand', lean: o.rescuerDown ? -84 : 0,
        mood: 'dizzy', ghost: o.rescuerGhost,
      });
    }
    if (o.extraGhosts) {
      drawChar(g, 540, 2240, 0.92, WORKER1, { legs: 'climb', phase: 1.2, ghost: 0.42 });
      drawChar(g, 435, CHAMBER_FLOOR_Y - 12, 0.94, WAITER, { legs: 'collapsed', lean: -84, ghost: 0.45 });
      drawChar(g, 665, CHAMBER_FLOOR_Y - 12, 0.94, CROWD[2], { legs: 'collapsed', lean: 84, ghost: 0.42 });
    }

    // gas pool & blower tube
    drawGasAndAir(g, t, { levelY: o.gasLevel ?? 2320, density: o.gasDensity ?? 0.78, cleanAir: o.cleanAir ?? 0 });

    // firefighter on ladder or surface
    if (o.firemanY != null) {
      drawChar(g, 510, o.firemanY, 0.98, FIREMAN, {
        legs: 'climb', phase: t * 6, armL: [145, 25], armR: [145, 25], mood: 'neutral',
      });
    }

    // crowd bystanders on left & right of street
    const crowdMood = o.crowdMood || 'angry';
    if (!o.hideCrowd) {
      drawChar(g, 115, GROUND_Y, 0.95, CROWD[0], { mood: crowdMood, look: [1, 0], armR: [75, 45], holdR: PROPS.phone });
      drawChar(g, 225, GROUND_Y, 0.95, CROWD[1], { mood: crowdMood, look: [1, 0], armR: crowdMood === 'angry' ? [115, 25] : [18, 12] });
      drawChar(g, 845, GROUND_Y, 0.95, CROWD[2], { mood: crowdMood, flip: true, look: [1, 0], armL: crowdMood === 'angry' ? [110, 20] : [15, 10] });
      drawChar(g, 955, GROUND_Y, 0.94, CROWD[3], { mood: crowdMood === 'angry' ? 'worried' : 'happy', flip: true, look: [1, 0] });
    }

    // waiter (would-be rescuer)
    if (o.waiterX != null) {
      drawChar(g, o.waiterX, GROUND_Y, 0.98, WAITER, o.waiterSt || {});
    }
    // older street sweeper
    if (o.sweeperX != null) {
      drawChar(g, o.sweeperX, GROUND_Y, 1.0, SWEEPER, o.sweeperSt || {});
    }
  }

  // 1 · chamber overview: two workers collapsed at the bottom
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'sewer chamber: two collapsed workers in toxic gas',
      draw(lt, d, t) {
        const k = eio(lt / d);
        renderCamera({ x: 540, y: lerp(2720, 2820, k), zoom: lerp(0.98, 1.12, k) }, 0, (g) => {
          drawWorld(g, t, { waiterX: 300, sweeperX: 660, hideCrowd: true });
        });
        drawVignette(document.getElementById('cv').getContext('2d'), 0.35);
      } });
    cue(st + 0.1, 'whoosh'); cue(st + Wd('collapsed', 0) - st, 'thud', { gain: 0.75 }); }

  // 2 · whip-pan UP to street: passerby sprints toward manhole
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'whip-pan up shaft to street as waiter sprints toward manhole',
      draw(lt, d, t) {
        const pan = eio(seg(lt, 0, 0.48));
        const blur = pan > 0.04 && pan < 0.94 ? -125 * Math.sin(pan * Math.PI) : 0;
        const wx = lerp(190, 445, eo(seg(lt, 0.25, d)));
        renderCamera({ x: 540, y: lerp(2660, 1080, pan), zoom: lerp(1.04, 1.0, pan) }, blur, (g) => {
          drawWorld(g, t, {
            waiterX: wx, waiterSt: { legs: 'run', phase: lt * 13, lean: 12, mood: 'worried', armL: [50, 40], armR: [70, 30] },
            sweeperX: 685, sweeperSt: { flip: true, mood: 'shock', armR: [90, 20], holdL: PROPS.broom },
            crowdMood: 'worried',
          });
        });
      } });
    cue(st, 'whoosh', { gain: 0.9 }); cue(st + 0.55, 'slide', { dur: 1.4, gain: 0.45 }); }

  // 3 · sweeper yanks him back by the collar (tight street confrontation)
  { const st = cut(2), yk = Wd('yanked', 2) - st;
    add({ id: 'S03', at: st, note: 'tight shot: sweeper grabs waiter and yanks him back',
      draw(lt, d, t) {
        const yank = eo(seg(lt, yk - 0.1, yk + 0.35));
        const wx = lerp(455, 575, yank);
        renderCamera({ x: 560, y: 1110, zoom: lerp(1.18, 1.32, eio(lt / d)) }, 0, (g) => {
          drawWorld(g, t, {
            waiterX: wx, waiterSt: { lean: -14 * yank, mood: 'shock', armL: [85, 25], armR: [65, 35], look: [1, 0] },
            sweeperX: 685, sweeperSt: { flip: true, mood: 'angry', armR: [95, 10], armL: [35, 20] },
            crowdMood: 'angry',
          });
        });
      } });
    cue(st, 'whoosh'); cue(st + yk, 'thud', { gain: 0.85 }); }

  // 4a · angry crowd confronts him -> 4b · sweeper grabs leaf blower & tube
  { const st = cut(3), grCut = Wd('grabbed', 3) - 0.12;
    add({ id: 'S04', at: st, note: 'angry crowd confronts sweeper on the street',
      draw(lt, d, t) {
        renderCamera({ x: 540, y: 1090, zoom: lerp(1.0, 1.08, eio(lt / d)) }, 0, (g) => {
          drawWorld(g, t, {
            waiterX: 390, waiterSt: { mood: 'angry', armR: [110, 20] },
            sweeperX: 675, sweeperSt: { flip: true, mood: 'neutral', look: [-1, 0] },
            crowdMood: 'angry',
          });
        });
      } });
    cue(st, 'whoosh');

    add({ id: 'S05', at: grCut, note: 'sweeper attaches blue plastic sleeve to leaf blower',
      draw(lt, d, t) {
        const feed = eo(seg(lt, 0.35, d));
        renderCamera({ x: 600, y: 1140, zoom: lerp(1.16, 1.28, eio(lt / d)) }, 0, (g) => {
          drawWorld(g, t, {
            waiterX: 380, waiterSt: { mood: 'shock' },
            sweeperX: 695, sweeperSt: { flip: true, mood: 'neutral', armR: [65, 25], holdR: PROPS.blower },
            crowdMood: 'worried', cleanAir: 0.25 * feed,
          });
        });
      } });
    cue(grCut, 'whoosh'); cue(grCut + 0.3, 'pop', { gain: 0.7 }); }

  // 5 · wide cutaway pull-back: entire street-to-sewer cross-section
  { const st = cut(4);
    add({ id: 'S06', at: st, note: 'wide full cross-section: street above and deadly gas shaft below',
      draw(lt, d, t) {
        const k = eio(lt / d);
        renderCamera({ x: 540, y: lerp(1480, 2080, k), zoom: lerp(0.86, 0.62, k) }, 0, (g) => {
          drawWorld(g, t, {
            waiterX: 380, waiterSt: { mood: 'worried' },
            sweeperX: 695, sweeperSt: { flip: true, armR: [65, 25], holdR: PROPS.blower },
            crowdMood: 'worried', cleanAir: 0.28,
          });
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'alarm', { dur: 2.0, gain: 0.45 }); }

  // 6 · whip-pan DOWN into toxic gas pool
  { const st = cut(5);
    add({ id: 'S07', at: st, note: 'whip-pan down shaft into pooling yellow-green toxic gas',
      draw(lt, d, t) {
        const pan = eio(seg(lt, 0, 0.5));
        const blur = pan > 0.04 && pan < 0.94 ? 120 * Math.sin(pan * Math.PI) : 0;
        renderCamera({ x: 540, y: lerp(2060, 2790, pan), zoom: lerp(0.66, 1.10, pan) }, blur, (g) => {
          drawWorld(g, t, { gasDensity: 0.92, gasLevel: 2240 });
        });
        drawVignette(document.getElementById('cv').getContext('2d'), 0.42 * pan);
      } });
    cue(st, 'whoosh', { gain: 0.85 }); cue(st + 0.35, 'bubbles', { dur: 3.2, gain: 0.55 }); }

  // 7 · one deep breath knocks a rescuer unconscious (ghost collapse)
  { const st = cut(6), knAt = Wd('knock', 6) - st;
    add({ id: 'S08', at: st, note: 'ghostly rescuer collapses inside toxic gas chamber',
      draw(lt, d, t) {
        const fall = lt > knAt;
        renderCamera({ x: 540, y: 2800, zoom: lerp(1.08, 1.24, eio(lt / d)) }, 0, (g) => {
          drawWorld(g, t, { rescuerGhost: 0.58, rescuerDown: fall, gasDensity: 0.95, gasLevel: 2240 });
        });
        drawVignette(document.getElementById('cv').getContext('2d'), 0.42);
      } });
    cue(st, 'whoosh'); cue(st + knAt, 'thud', { gain: 0.8 }); }

  // 8 · over 60% of deaths are would-be rescuers (ghost silhouettes in shaft + floor)
  { const st = cut(7);
    add({ id: 'S09', at: st, note: 'pull back in cutaway showing multiple ghost rescuers along shaft & floor',
      draw(lt, d, t) {
        const k = eio(lt / d);
        renderCamera({ x: 540, y: lerp(2760, 2420, k), zoom: lerp(1.12, 0.78, k) }, 0, (g) => {
          drawWorld(g, t, { extraGhosts: true, rescuerGhost: 0.45, rescuerDown: true, gasDensity: 0.9, gasLevel: 2200 });
        });
        drawVignette(document.getElementById('cv').getContext('2d'), 0.32);
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'alarm', { dur: 2.4, gain: 0.5 }); }

  // 9 · blower forces fresh air down the shaft, clearing toxic gas
  { const st = cut(8), outAt = Wd('out', 8) - st;
    add({ id: 'S10', at: st, note: 'blue tube blasts fresh air down shaft and pushes toxic gas out',
      draw(lt, d, t) {
        const air = eo(seg(lt, 0.1, d * 0.85));
        const clear = eo(seg(lt, outAt - 1.2, d));
        renderCamera({ x: 540, y: lerp(2360, 2720, eio(lt / d)), zoom: lerp(0.82, 1.02, eio(lt / d)) }, 0, (g) => {
          drawWorld(g, t, {
            sweeperX: 695, sweeperSt: { flip: true, armR: [65, 25], holdR: PROPS.blower },
            cleanAir: 0.3 + 0.7 * air,
            gasDensity: lerp(0.88, 0.06, clear),
            gasLevel: lerp(2240, 2860, clear),
          });
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slide', { dur: 2.6, gain: 0.65 }); }

  // 10 · firefighters climb down safely, whip-pan up to relieved crowd
  { const st = cut(9), safeAt = Wd('safely', 9) - st;
    add({ id: 'S11', at: st, note: 'firefighter climbs down safely, pan up to relieved crowd',
      draw(lt, d, t) {
        const climbY = lerp(1460, 2760, eio(seg(lt, 0, safeAt + 0.6)));
        const up = eio(seg(lt, safeAt, d));
        const blur = up > 0.05 && up < 0.92 ? -95 * Math.sin(up * Math.PI) : 0;
        renderCamera({ x: 540, y: lerp(2400, 1080, up), zoom: lerp(0.75, 0.96, up) }, blur, (g) => {
          drawWorld(g, t, {
            firemanY: climbY,
            gasDensity: 0, cleanAir: 1,
            waiterX: 400, waiterSt: { mood: 'happy', armR: [25, 15] },
            sweeperX: 695, sweeperSt: { flip: true, mood: 'happy', armR: [40, 35], holdL: PROPS.broom },
            crowdMood: 'happy',
          });
        });
      } });
    cue(st, 'whoosh'); cue(st + safeAt, 'sparkle', { dur: 1.2, gain: 0.65 }); }

  return { shots: S, cues: CUES };
}
