# Changelog

## [0.2.0] - 2026-12-15

This release also includes the fixes planned for 0.1.2, which was never published.

### Added
- `color4bg/manifest` lists every background with its class name, number of colors and adjustable params, without loading any WebGL code.

### Changed
- All animations now loop seamlessly every 628 frames. The first frame is unchanged, but `AmbientLightBg`, `BlurDotBg`, `BlurGradientBg`, `ChaosWavesBg`, `CurveGradientBg`, `GridArrayBg`, `StepGradientBg`, `SwirlingCurvesBg` and `TrianglesMosaicBg` move differently.
- Backgrounds are now written with `defineGenerator`, one folder per background in `src/color4bg/generators`. Class names and the public API are unchanged.
- Values passed in the `options` constructor parameter now take effect for every background. Previously only `AbstractShapeBg` read them.

### Fixed
- `ChaosWavesBg` and `SwirlingCurvesBg` now render the same image for a seed whether it is set when creating the background or through `reset()`.
- `AbstractShapeBg` no longer shows black edges in small containers.
- `destroy()` now stops the animation loop, removes the resize listener and releases the WebGL context.
- Fixed large black areas after enlarging the container at the same aspect ratio.
- Backgrounds created in a container with no width or height (for example inside a hidden tab or dialog) now start once the container has a size, instead of staying black. A console warning explains what is happening (possibly #9, #14).
- The canvas is no longer mis-sized when a parent element uses `transform: scale()` (#18).
- Fixed `Math.seedrandom is not a constructor` in some bundlers (#17). The library no longer patches the global `Math` object.
- `reset()` no longer leaks GPU buffers, and accepts `0` as a seed.
- `RandomCubesBg` now renders the same image when reset with the same seed.
- Animation speed no longer doubles on high refresh rate displays. It is capped at 60 frames per second.
- Shaders now use `highp` precision, which should avoid rendering errors on some mobile GPUs (possibly #10).
- `colors()` no longer modifies the array that is passed in.
- Fixed errors thrown by some `update()` options, and removed leftover debug logs.
- Several `.min.js` files can now be loaded on the same page.
