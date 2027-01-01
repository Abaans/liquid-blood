---
name: liquid-blood
description: Draw liquid glass with the liquid-blood command: icons, logos, badges and shapes made of translucent glass that overlaps, fuses, bends what is behind it and moves, as PNG, animated PNG or video frames. Use when somebody asks for a glass look, liquid glass, frosted or refracting shapes, glass icons, a short glass animation, or to add any of these to a website or an app.
---

# Liquid Blood

Liquid Blood draws glass from scenes, which are plain text with one shape per line. It runs without a window and never asks a question.

If the command is missing, ask the user before you install it. This is the whole installation, for macOS on Apple silicon and Linux on x86-64:

```sh
curl -fsSL https://raw.githubusercontent.com/Abaans/liquid-blood/main/install.sh -o /tmp/liquid-blood.sh && sh /tmp/liquid-blood.sh
```

If `liquid-blood` is connected as an MCP server, the `glass_*` tools do the same work as the verbs below.

Before you write a scene, run `liquid-blood guide` and read all of it. It holds the shapes, the settings and the motion. This page does not repeat them.

## The loop

1. **Write the scene.** Two to six large, simple shapes that overlap. Glass shows itself where sheets lie on each other, so a drawing of thin lines will not look like glass.
2. **Check it.** `liquid-blood check scene.glass --json`. A mistake names its line.
3. **Draw it.** `liquid-blood draw scene.glass --size 512 -o scene.png --json`
4. **Look.** Open the PNG and view it. Is every overlap a clear new tone? Is the middle of each sheet calm? Does it still read at the size it will be used? If not, go back to step 1.
5. **Move it,** when it should move. Draw three or four moments with `--time` and view them before you make the film with `liquid-blood film scene.glass -o scene-film.png`.

Never call a picture finished before you have looked at it.

## Put it into a project

When somebody wants glass in something they are building, finish the job there. Do not stop at a loose file.

1. Look at how the project keeps its pictures, and what sizes and names it uses.
2. Keep the scene next to the picture, for example `logo.glass` beside `logo.png`, so that it can be drawn again.
3. Leave out `back`, so that the background stays see-through.
4. Draw every size from the scene. Never scale a PNG up.
5. Wire it in, then open the page or the app and look at it there.

| Where | How |
| --- | --- |
| Website | `draw` at twice the shown size, then `<img src="logo.png" width="256" alt="…">`. For motion, `film` an animated PNG, and show the still when the visitor prefers reduced motion |
| iPhone or Mac app | `draw` 1x, 2x and 3x into the asset catalogue |
| Android app | `draw` one PNG for each density |
| App icon | `draw` at 1024 pixels, with a tile of its own as the first sheet |
| Video | `film` into a folder of frames |
| Light, dark or tinted versions | Draw the same scene again with `--tone clear` or `--tone "#rrggbb"`. Do not write a second scene |
| Any program | Run the command with `--json`, or send the scene on stdin with `-` |
| Blood program | The `glass` package draws live. See the README |

An existing logo comes in as SVG path data: one sheet for each part, with `path`. Turn strokes into outlines first. Use only artwork the user has the right to use.

## What makes it look like glass

- One hue for the whole drawing. Let the overlaps make the other tones.
- `body` above `hide`, so overlaps get brighter.
- A dark or colourful background. On plain white there is little for glass to bend.
- Something behind it, when you want to show that it bends light. The edge of another sheet is enough: give the top one `bend 3`, and the line under it curls at the rim.
- Leave the settings alone at first. The ones you do not write are tuned to go together.

## Exit codes

0 the work is done. 1 the scene has a mistake. 2 the command could not run.
