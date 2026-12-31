# 🟣 Polka Dots Animation

A JavaScript experiment by [Gustavo Vitor](https://github.com/GustavoVitorS). Dots fall under gravity, bounce off the edges and light up as a ripple passes through them.

[Live Demo](https://gustavovitors.github.io/Polka-dots-animation/) · [Repository](https://github.com/GustavoVitorS/Polka-dots-animation) · [Animation Gallery](https://github.com/GustavoVitorS/Animations-made-with-javascript)

## ✨ Current Version — V2

[![Glowing polka dots on a dark blue canvas](docs/polka-v2.png)](https://gustavovitors.github.io/Polka-dots-animation/)

Click or tap anywhere to send a ring of light across the canvas. Each dot brightens as the ring reaches it. Try tapping two corners in quick succession to see the waves overlap.

Press **Space** to pause or resume. If your device requests reduced motion, the scene starts paused.

## 🕰️ Original Version — V1

![The original ten particles in motion](docs/polka-v1.png)

The first version launched ten dots from the center of the screen. Each followed its own path under gravity. V2 keeps the bouncing motion and starts with the dots spread across the screen.

## 🔄 What Changed?

| Feature | V1 | V2 |
| --- | --- | --- |
| Color | Flat circles in purple, pink and blue | Twelve colors with translucent rims, halos and flecks |
| Layout | Dimensions captured at startup | Positions scale with the viewport, including orientation changes |
| Motion | Fixed steps per frame | Elapsed time drives gravity and movement |
| Interaction | Automatic playback | Pointer and touch waves, keyboard pause |
| Rendering | Canvas resized on every frame | Reusable dot textures and a capped pixel budget |

## 📱 Portrait Mode

<img src="docs/mobile.png" width="260" alt="Polka Dots V2 in a portrait viewport">

The shorter side of the screen sets the radius scale. Wider and taller screens gain extra dots to keep the spacing consistent. Each bounce reaches a slightly different height so the dots fall out of sync.

## 🛠️ Technologies and Files

- `index.html` provides the HTML canvas and its accessible description.
- `style.css` draws the background and the blue edge lighting.
- `script.js` handles Canvas 2D rendering, physics, resizing and controls. It caches one texture per color and pauses the animation loop when the tab is hidden.
- `docs/` contains browser screenshots of both versions.

## 🚀 Running Locally

Open `index.html` directly in a browser or start a local server.

```bash
git clone https://github.com/GustavoVitorS/Polka-dots-animation.git
cd Polka-dots-animation
python3 -m http.server 8765 --bind 127.0.0.1
```

Visit [localhost:8765](http://localhost:8765/). All visuals are generated locally with HTML, CSS and vanilla JavaScript. No build step or external assets are required.
