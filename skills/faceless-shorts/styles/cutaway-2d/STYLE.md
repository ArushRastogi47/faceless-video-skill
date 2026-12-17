# Cutaway 2D: dramatic 2D puppet stories on continuous cross-section dioramas, 9:16

Curious, urgent, story-driven. Thick-outlined 2D cartoon characters with large pale-white round heads and thin black stick
limbs acting across a continuous, multi-layered 2D cutaway diorama (bright daytime street above, textured soil strata,
brick shafts, and moody lit chambers below). Instead of unrelated cuts, a virtual camera zooms, pulls back, and
whip-pans vertically between levels with motion blur, paired with fast 1-2 word solid-white outlined captions.
Example to study and copy: `example/` = **WHY YOU NEVER CLIMB DOWN AFTER THEM** (36 s, 12 shots). Style sheet: `style-sheet.png`.

## 1. The look (rules from the sheet: do not break them)
- **Pale-white round-head puppets, stick limbs.** Heads are `#F5F2EC` with thick `#14151C` outlines; oval white eyes with
  small black pupils (or `-` closed lines when unconscious), expressive brows, shaded torsos (`hivis`, `vest`, `fire`,
  `coat`), and thin single-stroke black stick arms & legs with cast ground shadows.
- **Continuous cutaway world, not isolated slides.** Build one shared vertical or panoramic world (surface + underground /
  building cross-section / cabin-to-engine) and drive a virtual camera `{ x, y, zoom }` with vertical whip-pan motion
  blur (`blurY`) between levels.
- **Daylight above, moody below.** Bright sky (`#5CB6EA` → `#CFEBFB`) and cast shadows above ground; warm terracotta
  bricks (`#4E1C19` / `#68241E`), earthy soil strata (`#9E6D43` → `#683F22`), soft floor glow, and edge vignette below.
- **Atmospheric overlays, not UI clutter.** Show invisible hazards with translucent tinted gas/water bands, rising bubbles
  or fume specks, and pale-white translucent **ghost** silhouettes (`ghost: 0.45`)—no stat pills, no hook banners, no
  labeled diagrams.
- **Captions:** Fast **1-2 word** chunks in bold solid white (`#FFFFFF`) Inter Black with a thick black outline (`#0A0B0F`)
  and soft drop shadow at `y = 1320`. No keyword color highlight; words keep their punctuation.
- **No gore.** Injury or fatality is represented via closed `-` eyes, collapsed horizontal poses, or ghostly silhouettes.

## 2. Format
- **1080x1920, 30 fps, 30-45 s.** Lead silence 0.35 s, outro 0.9 s (in `script.json`).
- **Story shape:** dramatic crisis on screen → would-be hero rushes in → experienced character stops them (crowd
  misunderstands) → **whip-pan into the cutaway** showing the hidden hazard (toxic gas / physics / ghost silhouettes) →
  clever external solution or safety protocol → safe rescue & punchy closing beat.
- **One line = 1-2 shots**, splitting long sentences at natural pauses (`Wd(word, line)`), moving the virtual camera in
  every shot (push-ins, pull-backs showing the full cross-section, or rapid vertical whip-pans with `blurY`).
- **Narration:** crisp, urgent storyteller (`am_michael` or `am_puck` x1.05). Music `"tension"` (low drone + pulse) for
  hazards/mysteries or `"bed"` for lighter explainers. Numbers spelled as said.

## 3. Captions
`script.json` line: `{ "text": "Two workers collapsed at the bottom,", "caps": "Two | workers | collapsed | at the | bottom," }`
- `|` splits the line into 1-2 word chunks; without `caps`, `captions.js` auto-pairs short words ("at the", "in a").
- No `*` yellow highlight (if present, `*` is stripped). Solid white `Inter Black 92 px`, thick black stroke, `y 1320`.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, voice, speed, lead, outro, gap, music (`tension`·`bed`·`none`·`audio/x.mp3`), sources, lines `{text, caps, gap}` |
| `src/shots.js` | **the per-video file**: shared world render helper + shot list + sound cues |
| `src/core/toon.js` | `drawChar(g, x, y, scale, look, st)` + `PROPS` (`phone`, `broom`, `blower`) + `INK`, `shadeOf` |
| `src/core/sets.js` | `renderCamera(cam, blurY, drawWorld)`, `drawStreetSurface`, `drawManholeCutaway`, `drawGasAndAir`, `drawVignette`, `GROUND_Y`, `CHAMBER_FLOOR_Y` |
| `src/core/lib.js` | `W H FPS clamp lerp seg eo eio eob rnd rr circle ell line` |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/core/captions.js` | 1-2 word white outlined captions (`CAP.y = 1320`), `captionText(text, x, y)` |
| `src/main.js` | boot, time loop, fades, `window.OP` for capture |
| `tools/capture.mjs` | `check` · `cues` · `sheet` · `frames` · `video [start end] [--draft]` · `preview` |
| `tools/mix.py` | voice + music (ducked) + procedural effects → `data/mix.wav` |

## 5. Character & world API
**`drawChar(g, x, y, scale, look, st)`** (feet at `x, y`; `scale = 1` ≈ 380 world px tall):
- `look`: `{ body, pattern: 'plain'|'hivis'|'vest'|'fire'|'coat', patCol, shirtCol, hair: 'none'|'curly'|'spiky'|'bob'|'bun', hairCol, hat: 'none'|'cap'|'helmet'|'headband'|'firehelmet', hatCol, headlamp, neck: 'none'|'tie'|'bowtie', neckCol, handCol, extra: ['mustache','glasses'] }`
- `st`: `{ mood: 'neutral'|'shock'|'worried'|'angry'|'happy'|'sad'|'tired'|'dizzy'|'unconscious', look: [dx, dy], blink, talk, armL / armR: [sh°, el°], legs: 'stand'|'walk'|'run'|'climb'|'collapsed', phase, lean, flip, ghost: 0..1, shadow, holdL / holdR }`
**`renderCamera({ x, y, zoom }, blurY, (g) => { ... })`**:
- Whip-pan smoothly between `GROUND_Y` (`1280`) and `CHAMBER_FLOOR_Y` (`2940`): compute `vy = (cy - prevCy)` and pass `blurY` proportional to speed during fast vertical pans.

## 6. A shot
```js
const st = cut(4);
add({ id: 'S05', at: st, note: 'whip-pan down shaft into gas-filled sewer chamber',
  draw(lt, d, t) {
    const k = eio(seg(lt, 0, 0.55));
    const y = lerp(1100, 2650, k), blur = k > 0.05 && k < 0.95 ? 110 * Math.sin(k * Math.PI) : 0;
    renderCamera({ x: 540, y, zoom: lerp(0.95, 1.08, k) }, blur, (g) => drawWorld(g, t, st + lt));
  } });
cue(st, 'whoosh', { gain: 0.9 });
```
Keep key action between `25%` and `62%` of the frame height so captions at `y = 1320` never cover faces or focal props.

**Sound cues** `cue(t, type, { gain, dur })`: `whoosh` (whip-pans & cuts) · `slide` (climbing/airflow) · `pop` · `thud` (collapse / stop) · `slam` · `alarm` (toxic gas / hazard pulse) · `bubbles` (sewer gas) · `sparkle` (rescue / relief).

## 7. QA pitfalls
- **Motion blur tearing or static cuts:** Only apply `blurY` during the fast pan window (`0.05 < k < 0.95`) so settled frames stay razor-sharp.
- **Characters floating above ground or floor:** Stand surface characters at `GROUND_Y` (`1280`) and chamber characters at `CHAMBER_FLOOR_Y` (`2940`).
- **Captions covering fallen workers:** Frame chamber shots around `cam.y = 2680–2780` so collapsed workers sit in the middle third of the screen above `y = 1320`.
- **Inconsistent cast across shots:** Define the cast (`sweeper`, `youngMan`, `worker1`, `worker2`, `crowd`, `fireman`) once in `drawWorld()` as pure functions of `t`.
