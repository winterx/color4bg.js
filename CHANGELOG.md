# Changelog

## [0.1.2] - Unreleased

### Fixed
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
