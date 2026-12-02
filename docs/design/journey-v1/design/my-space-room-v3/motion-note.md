# Motion note · 我的空间 v3 round 2
Easing: ease-in-out sine throughout. Nothing bounces, nothing flashes.

## Floating drift (home features)
- Each feature drifts on its own slow loop: ±6–10 px vertical and ±4 px horizontal over 9–14 s, with offset phases so they never move together. Scale breathes 1.00–1.02.
- A: seals bob over the mist and their reflection follows at 40 % strength. B: tokens orbit the 玉璧 ellipse at one turn per 120 s and pause while any token is hovered. C: 题跋 sway ±1.5° from their thread, like hanging paper.
- Mist layers parallax at 2–6 px against the pointer (desktop only).

## Hover / tap intro
- Hover (desktop) or first tap (mobile): drift pauses, the feature grows 1.0→1.15 over 220 ms, and its 灵光 halo brightens. The 葫芦 turns to "point" and draws a dotted gold qi thread (stroke-dashoffset, 400 ms) to the intro card, which fades and rises 8 px (240 ms).
- Mobile: the intro opens as a bottom sheet. A second tap or the button enters.
- 灵光 on buttons: on hover or press, a short gold qi wisp runs along the top-right edge (600 ms) and 2–3 星点 fade out. Gold qi only, no star-burst sparkles.

## 葫芦 speak (master gourd from 21 Nov: one painted gourd rotated per pose, smoke as a separate layer)
- Idle: the gourd rests tilted about 15° with a thin S wisp rising from the mouth. The wisp sways slowly (a 6 s loop of a soft-masked smoke layer), a few fine particles drift up, and the tassel sways ±2°.
- Speak: the gourd tilts to about 35° (300 ms). The thin wisp widens into a flowing S ribbon of gold smoke (an animated mask on a painted smoke sprite, 700 ms) with particles streaming along it, and the speech line fades in as the ribbon reaches it. Then it eases back to idle.
- Hover intro (point): the gourd tilts toward the card and the wisp drifts sideways to the card's corner. The dotted qi thread continues from the end of the wisp. It is mirrored when the card is on the left (C).
- Low-day help (burst): tap 「！」 and the gourd rises upright beside the marker. A full soft gold glow cloud blooms from the mouth (scale 0.6→1, opacity 0→.85→.5, 600 ms) with a warm halo around the gourd and about 30 fine particles drifting up. The help card rises under the cloud. The suggested next step glows. Paid help has no glow.
- Implementation: transparent PNG/WebP plates per pose plus separate smoke and particle layers (or Lottie/Rive from the same art). Crossfade between poses over 200 ms. Never squash the gourd itself.

## 摇卦 cast (see cast.mp4 / cast.gif, 8.7 s)
- Each throw takes about 1.2 s. Shake (0–0.4): three 方孔钱 jitter and flip (scaleY squash) inside a faint qi ring, and the phone vibrates lightly. Fall (0.4–0.85): the coins spin down to the lake surface. Land (0.85–1): they settle with a shadow and the new 爻 draws in from the centre outward at the bottom of the stack. The stack builds 初爻→上爻 (bottom-up).
- After throw 6, the hexagram name 地天泰 fades in under the lines and the 葫芦 speaks.
- Trigger: shake the phone (DeviceMotion) or press and hold the button. Each throw needs its own gesture.

## Fly-in to an entry screen
- Click a feature: the camera pushes towards it (scale 1→1.6, 700 ms) while the home fades. The feature's 意境 (lake, stars, bamboo, peak or incense) crossfades in from the feature's position as a circular reveal. Title and button arrive last (200 ms stagger).
- 「回到我的空间」 plays the reverse.

## Reduced motion (prefers-reduced-motion)
- No floating drift, no orbit, no parallax, no camera fly-in (straight crossfade, 200 ms).
- 灵光 is a static glow, with no running wisps. The 葫芦 swaps between still pose plates (idle → speak → burst) with a 150 ms fade: no tilt, smoke drift or particles.
- Cast: each press shows the result at once. Coins appear already landed and the line appears with a 150 ms fade (see cast-reduced.png).

## C locked (21 Nov) · new motion
### Good day · ink-and-gold bloom (`dir-c/good-day-1440.png`)
- Total 2.4 s, once per day, never looped. First an ink dot spreads on the sky (0–0.6 s, opacity 0→.5). Then a gold core lights and the 22 willow strands draw outward with a slight droop (0.4–1.6 s). Finally the strands fade while their tips drift down 8–14 px (1.4–2.4 s).
- The 葫芦 switches to speak as the strands fade, and the suggestion card rises 12 px and fades in (0.3 s).
- No sound, no flashes, no screen shake. Peak strand opacity is .5 (most sit at .2–.4).
- Reduced motion (`good-day-reduced-1440.png`): a static warm glow fades in over 0.3 s, then the card appears. No strands or particles.
- 今日运势 chip: the same willow bloom in miniature (12 strands). It plays once with the big bloom, then rests as a small gold glow. Reduced: static glow only.
### 五行 room (`wuxing-*`)
- A tint: the element colour cross-fades onto the mountains over 1.2 s, and the edge bamboo sways ±1° on a 10 s loop. Reduced: the tint appears instantly and nothing sways.
- B seals: your seal glows on, then its 相生 neighbours light in order, 0.15 s apart. The chip popover rises 8 px and fades (0.25 s). Reduced: everything shows at once.
### First-visit tour (`tour-*`)
- The dark veil fades to .8 over 0.3 s, and the spotlight cut-out eases between targets over 0.45 s. The 葫芦 glides to each card along a short qi thread.
- 跳过导览 is always visible, and Esc skips. Reduced: the spotlight jumps without easing and the 葫芦 does not glide.
### Mobile
- Bottom sheets slide up 0.3 s. The 葫芦 point pose drifts 6 px toward the sheet. Reduced: they fade only.

## Master 葫芦 rig (21 Nov)
- Every pose is the same master PNG on a transform. The rotations are idle 16.9°, speak 32.6°, point 33.8° and burst 0°, with the smoke layer behind and its source at the mouth.
- Pose change: ease the rotation over 360 ms (ease-in-out) and cross-fade the smoke layers over 300 ms. The body never swaps artwork.
- Tassel: an optional ±3° sway on a 3.2 s loop, pivoting at the cord knot. It is not yet a separate layer, so for now the tassel is baked into the master.
- Reduced motion: no rotation tween or sway. Each pose is a static still with a soft static glow.

## 变爻 → 之卦 (`yishi-yiwen-flow/bianyao/b-transition.mp4`, 4 s)
- 0–0.8 s: 本卦 holds, and the moving line (gold ○) breathes once.
- 0.8–3.0 s: the yang line opens from its centre to a yin gap (smoothstep). The ○ fades at the halfway point.
- 3.0–4.0 s: 「地泽临 ䷒ · 坤上兑下」 fades in, then the CTA 「并排看看两卦」 appears.
- The changed line keeps a static gold glow in the 之卦 so the change stays readable.
- Reduced motion: the 之卦 is shown at once, with a static glow on the changed line and no opening animation (`b-reduced-motion-1440.png`).
