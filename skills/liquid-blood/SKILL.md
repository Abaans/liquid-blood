---
name: liquid-blood
description: Draw liquid glass with the liquid-blood command: icons, logos, badges and shapes made of translucent glass that overlaps, fuses, bends what is behind it and moves, as PNG, animated PNG or video frames. Use when somebody asks for a glass look, liquid glass, frosted or refracting shapes, glass icons, or a short glass animation.
---

# Liquid Blood

Liquid Blood draws glass from scenes, which are plain text with one shape per line. It runs without a window and never asks a question.

If the command is missing, ask the user before you install it. This is the whole installation, for macOS on Apple silicon and Linux on x86-64:

```sh
curl -fsSL https://raw.githubusercontent.com/Abaans/liquid-blood/main/install.sh | sh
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

## What makes it look like glass

- One hue for the whole drawing. Let the overlaps make the other tones.
- `body` above `hide`, so overlaps get brighter.
- A dark or colourful background. On plain white there is little for glass to bend.
- Something behind it, when you want to show that it bends light.
- Leave the settings alone at first. The ones you do not write are tuned to go together.

## Exit codes

0 the work is done. 1 the scene has a mistake. 2 the command could not run.
