![color4bg.js](https://rs.magicface.co/color4bg/github/header.jpg)



# color4bg.js [![npm version](https://img.shields.io/npm/v/color4bg.svg)](https://www.npmjs.com/package/color4bg) [![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)
Super easily generate dynamic, abstract, and visually stunning background images for your web pages based on WebGL and JavaScript. High performance.


## Demo
Please visit: [color4bg.com](https://www.color4bg.com)

![color4bg.js](https://rs.magicface.co/color4bg/github/screencap.webp)


## 🚀 Features
- Customizable Colors: You can specify an array of up to 6 colors that will be used to generate the background pattern.
- Dynamic Animation: The generated background can be set to loop, creating a mesmerizing, fluid animation. Every animation repeats seamlessly every 628 frames (about 10 seconds at 60 fps), so recordings loop without a jump.
- Consistent Patterns: By providing a seed value, you can ensure that the same pattern is generated every time, making it easy to integrate into your web design.
- Easy Integration: Simply import the **Bg class and create an instance with your desired settings.


## 📦 Installation

Install color4bg via npm:

```bash
npm install color4bg
```

Or via yarn:

```bash
yarn add color4bg
```

Or via pnpm:

```bash
pnpm add color4bg
```


## 📖 Usage
To use color4bg.js, follow these steps:

> For example, if you want to add Aesthetic Fluid Bg:

1. Import the AestheticFluidBg class from the package:
```javascript
import { AestheticFluidBg } from "color4bg"
```

2. Create an instance of AestheticFluidBg with your customized settings:
```javascript
let colorbg = new AestheticFluidBg({
    dom: "box",
    colors: ["#D1ADFF", "#98D69B", "#FAE390", "#FFACD8", "#7DD5FF", "#D1ADFF"],
    seed: 1000,
    loop: true
})
```

### Integrations

#### React

For React projects, you can use the `@color4bg/react` package which provides a ready-to-use React component.

**Installation:**

```bash
npm install @color4bg/react
```

**Quick Start:**

```jsx
import { Color4Bg } from '@color4bg/react'

function App() {
  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative' }}>
      <Color4Bg style="abstract-shape" />
      <h1>Your content here</h1>
    </div>
  )
}
```

**With Custom Colors:**

```jsx
<Color4Bg 
  style="aesthetic-fluid"
  colors={["#D1ADFF", "#98D69B", "#FAE390", "#FFACD8", "#7DD5FF", "#D1ADFF"]}
  loop={true}
  seed={1000}
/>
```

> 📚 **For more details, examples, and API documentation, please visit the [@color4bg/react package directory](./packages/react)**


## All Background(Bg) Types

![Color4bg.JS background gallery with generator names and color palettes](./docs/backgrounds.webp)

### Available Background Classes

You can import any of the following background classes:

```javascript
import {
  AbstractShapeBg,
  AestheticFluidBg,
  AmbientLightBg,
  BigBlobBg,
  BlurDotBg,
  BlurGradientBg,
  ChaosWavesBg,
  CurveGradientBg,
  GildedAgateBg,
  GridArrayBg,
  RandomCubesBg,
  StepGradientBg,  // Draft, excluded from the gallery and manifest
  SwirlingCurvesBg,
  TrianglesMosaicBg,
  WavyWavesBg,
  ColorBg  // Base class
} from "color4bg"
```

### Gilded agate

The first five colors tint the mineral layers. The sixth sets the foil color. Set `foil` to zero to remove the metallic veins.

```javascript
import { GildedAgateBg } from "color4bg"

const agate = new GildedAgateBg({
    dom: "box",
    colors: ["#E72570", "#FFE3C4", "#008467", "#009ED4", "#321057", "#F6AC36"],
    seed: 1000,
    loop: true,
    options: { scale: 1, flow: 1, foil: 1, grain: 0.45 }
})
```

### Configuration Options

| Key | Value     | Describe                       |
| :-------- | :------- | :-------------------------------- |
| `dom`      | `string` | Id of DOM element where to append colorbg, no need to add "#" |
| `colors`      | `Array` | An array of up to 6 hexadecimal color values |
| `seed`      | `Number` | A Pseudo-random numerical value used to generate a  consistent pattern. |
| `loop`      | `Bool` | Determines whether the background should animated looply or not |
| `options`   | `Object` | Initial values of the background's adjustable params, e.g. `{ scale: 0.2 }`. See [Manifest](#manifest) for the params of each background |

### Methods

| Method | Describe |
| :-------- | :-------------------------------- |
| `colors(colors)` | Change the colors |
| `reset(seed)` | Regenerate the pattern with a new seed |
| `update(name, value)` | Change an adjustable param, e.g. `update("scale", 0.2)` |
| `destroy()` | Stop the animation, remove the canvas and release the WebGL context |

### Manifest

`color4bg/manifest` describes every background without loading any WebGL code. It is useful for building a background picker or a settings panel.

```javascript
import { generators, LOOP_FRAMES } from "color4bg/manifest"

// generators: [{ id, className, colors, seed, loop, params: [{ name, label, min, max, step, default }] }]
// LOOP_FRAMES: number of frames after which every animation repeats (628)
```

- `colors`: number of colors the background uses
- `seed`: whether the seed changes the pattern
- `loop`: whether the animation repeats seamlessly
- `params`: adjustable params, usable in `options` and `update()`



#### For more usage, see examples


## 🛠 Development

Each background lives in its own folder under `src/color4bg/generators/` and is written with `defineGenerator`.

```bash
npm run generate   # Update index.js, manifest.js and the React map after adding or renaming a background
npm test           # Check every background in headless Chrome and write previews to test/previews
npm run compare -- main   # Compare the output with another branch, commit or tag
npm run build      # Build build/js and build/jsm
```

`npm test` and `npm run compare` need Chrome installed. Set `CHROME_PATH` if it is in an unusual location.

To add a new background, see [docs/new-generator.md](./docs/new-generator.md).


## License
This project is licensed under the MIT License.
