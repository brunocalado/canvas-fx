# Unreleased

- [Added] ScreenBorder `pulse` option, also in the Builder and the Demo: `false` shows a steady border instead of a pulsing one, and `glowOpacity` sets how strong its glow is.
- [Added] ScreenBorder `edge` option: `"glow"` is a soft glow fading in from the screen edge with no solid line, `"hard"` keeps the previous solid border. A pulsing glow now animates only its opacity instead of repainting a blur on every frame.
- [Added] Builder: an Audio Volume field on Flash, Glass Shatter, Sci-Fi Level Up and ScreenCover.
- [Added] "Flash (Thunder)" in the Demo.
- [Changed] The Builder's Reset also clears the effects on screen.
- [Changed] ScreenBorder defaults to `edge: "glow"`, so existing calls lose the solid line; pass `edge: "hard"` for the old look. `thickness` is the glow's reach in that mode.
- [Changed] `volume: 0` mutes an effect's sound, Flash `interval: 0` leaves no gap between flashes, and Slideshow `fade: 0` cuts straight to the next image. Before, 0 gave the default.
- [Fixed] Builder: a number field left blank uses the effect's default. Before, a Text with a blank duration never left the screen of whoever played it.
- [Fixed] `Clear()` also stops the sounds of effects, including those of a Sequence that has already ended.
- [Fixed] A client that hasn't been clicked yet skips an effect's sound. Before, all the sounds it had missed played at once on the first click.
- [Fixed] Slideshow waits for an image to load before showing it, and every image stays for `interval` seconds counted from when it appears. Before, the last one stayed twice as long.

# 1.1.2

- [Added] Sequence in the Builder (steps edited as JSON) and the Demo.
- [Added] `CanvasFX.Sequence()`: a timed series of full-screen images and plain frames, each with its own sound and optional fades, preloaded on every client before it starts so cuts are hard and every step keeps its time.
- [Fixed] Frost no longer flashes a full-screen frosted box for a frame or two before the frost edge appears.

# 1.1.1

- [Added] ScreenCover videos play their own sound, at the new videoVolume option (default 0.8, 0 mutes), scaled by the Interface volume.

# 1.1.0

- [Added] `CanvasFX.Frost()`: frost creeping in from the screen edges, combinable with the other filters. Also in the Builder and the Demo.
- [Added] Recipes in the Demo and `docs/API.md`: Chapter Title, Damage Hit, Flashback and Earthquake, built from existing effects.
- [Added] `CanvasFX.FilmGrain()`: an old-film overlay with grain, scratches and flicker that combines with the other filters. Also in the Builder and the Demo.
- [Added] `CanvasFX.Sepia()` filter, also in the Builder and the Demo.
- [Changed] Screen filters (Blur, BlackAndWhite, NightVision, Colorfy, Vignette) now combine instead of replacing each other. Calling the same filter again replaces it; pass `active: false` to remove one filter without clearing everything.
- [Changed] Versions are now published as GitHub releases. The manifest URL moved to `https://github.com/brunocalado/canvas-fx/releases/latest/download/module.json`; the old one keeps pointing to it.
- [Changed] The macro reference is now `docs/API.md`, linked from the README.
- [Fixed] A timed effect (Text, ScreenCover, Blur, Colorfy, NightVision, BlackAndWhite, Vignette, Curtain) no longer hides a newer effect on the same layer when its own time runs out, and Clear() now also stops a Flash in progress.
- [Fixed] A slideshow reaching its last image no longer clears every other effect on screen.
- [Fixed] Slideshow skips video files in the folder instead of showing a blank slide for them, and now also accepts the other image formats Foundry supports (SVG, AVIF, APNG, BMP, TIFF).
- [Fixed] ScreenShake after a Spin shakes at full strength again instead of a faint drift.
- [Fixed] Rain and RainImage called without a count spawn 20 particles, as documented, instead of nothing.
- [Fixed] Countdown keeps start and end within 0–1000 as intended.
- [Fixed] Vignette now uses its color option instead of always being black.
- [Fixed] ScreenBorder and Vignette keep the hue of translucent colors (rgba, hsla, 8-digit hex) and apply their transparency, instead of turning red; an invalid color uses the default instead of black.
- [Fixed] Vignette with `intensity: 0` is fully transparent instead of falling back to 0.8.
- [Added] ScreenShake takes a `direction` option: "both" (default), "horizontal" or "vertical". The "Shake Screen (Vertical / Heavy)" demo now really shakes vertically.
- [Changed] Text and ScreenCover with `duration: 0` now stay on screen until `CanvasFX.Clear()`, like the screen filters; before, 0 fell back to the default duration.
- [Fixed] Builder: "Create Macro" works with quotes or backslashes in the text or path, and no longer says the macro was created when it was not.
- [Changed] Builder: fields now start at the effects' defaults (Blur, Flash, Glass Shatter, Rain, Rain Image, Sci-Fi Level Up, Text), and ScreenShake has a Direction field.
- [Changed] Pulsate called without `iterations` now beats 5 times instead of forever. Pass `iterations: "infinite"` to keep it running until `Clear()`.
- [Fixed] Calling CanvasFX.Builder() or CanvasFX.Demo() while the window is already open brings it forward instead of replacing it and losing what was typed.
- [Changed] `docs/API.md` now documents every option with the default the code actually uses.

# 1.0.9

### Removed
- All bundled assets (`assets/` — 7 audio files, 9 images including the module logo and the
  slideshow set, and 1 demo video) have been removed from the module. Effects and the Builder
  that used them as defaults now start blank/silent instead of pointing at a bundled file.
- The README's "Images and audio assets are public domain (CC0)" line, since the module no longer
  bundles any image or audio assets.

### Changed
- **Demo gallery** (`CanvasFX.Demo()`): the icon on every entry changed from the module's logo to
  Foundry's core `icons/svg/explosion.svg`. Entries that existed only to showcase bundled sample
  media — "Full Screen Cover (Image)", "Full Screen Cover (Video)", "Rain Effects (Image)" — were
  removed; `ScreenCover` and `RainImage` themselves are unaffected and still available through
  `CanvasFX.Builder()` for your own files.
- **Sci-Fi Level Up**: no longer ships a built-in default sound. Silent by default now unless you
  pass your own path in `audio`.
- Builder (`CanvasFX.Builder()`): the audio/image/folder fields for Countdown, Curtain, Flash,
  GlassShatter, RainImage, ScreenCover, and Slideshow now default to blank instead of a bundled
  sample path — pick your own file via the file picker.

# 1.0.8

### Added
- **Sci-Fi Level Up**: now plays a sound by default (`assets/audio/victory.mp3`). Pass your own path in `audio`, or an empty string to run the effect silently. It is the only effect that ships a built-in default sound; the others stay silent unless given one.
- Builder (`CanvasFX.Builder()`): fields that take a file path now use Foundry's file picker — a text box plus a browse button — instead of a bare text input. Covers every audio field (Countdown, Flash, GlassShatter, ScreenCover, Sci-Fi Level Up) as well as the image, image/video, and folder fields (RainImage, Curtain, ScreenCover, Slideshow).

### Changed
- **Sci-Fi Level Up**: rebuilt visually. A burst of warp streaks now draws a chamfered HUD frame out of nothing; the outline thickens into beveled glass, instrument readouts and circuit traces populate it, and a flare at the center punches the text in. This replaces the previous concentric rings, glass panels, and gyroscopic reactor core.
- **Sci-Fi Level Up**: long messages are measured once laid out and scaled down to fit inside the frame, instead of overflowing past its inner edge.
- The Builder's styles moved from `styles/styles.css` into their own `styles/builder.css`, keeping one stylesheet per application.

### Fixed
- **Sci-Fi Level Up**: the 3D canvas was given a class (`cfx-hud-canvas`) that no CSS rule matched, so it was never absolutely positioned and only happened to land in the right place through normal document flow.

# 1.0.7

### Added
- **Sci-Fi Level Up** (`CanvasFX.SciFiLevelUp(options)`): a centered 3D holographic HUD (Three.js) announcing a level-up. Particles sampled from the text's own glyph shape erupt outward once it fully forms. Supports custom text, a solid or transparent background (solid black by default), custom accent colors, and a configurable duration with a 7-second minimum. Available in `CanvasFX.Builder()` and `CanvasFX.Demo()`.

# 1.0.6

### Added
- Builder (`CanvasFX.Builder()`): a "?" button next to the effect selector shows a tooltip describing what the selected effect does.
- Builder: a "Reset" button restores the selected effect's fields to their default values.

### Changed
- Builder: redesigned with a single consistent dark theme instead of mixed light/dark surfaces, and added spacing between the effect selector and its options.
- Builder: action buttons now stretch to fill the full width of the window instead of leaving dead space, and the window is wider so button labels no longer wrap.

# 1.0.5

### Changed
- The demo macros shown in `CanvasFX.Demo()` are no longer stored in a compendium pack. They now live in `scripts/demo-macros.js` as plain data, so the module no longer ships a `packs/` LevelDB folder.

### Fixed
- Demo dialog: long macro names could word-wrap and get vertically clipped inside the button. Names are now single-line with an ellipsis when they don't fit, and the full name is available as a tooltip.

# 1.0.4

### Fixed
- Demo dialog (`CanvasFX.Demo()`): macro icons were rendering oversized and overlapping the button labels. Buttons now use a horizontal layout with a fixed 24x24px icon on the left and the macro name on the right.
