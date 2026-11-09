# For Tonight Ambient Audio Asset

Place the production ambient audio file at:

- **Filesystem path**: `public/audio/for-tonight/quiet-night-rain.mp3`
- **Public URL**: `/audio/for-tonight/quiet-night-rain.mp3`

## Sound Direction
- Quiet Japanese apartment at night: very soft rain, subtle room tone, distant city atmosphere, minimal warm ambient texture (delicate piano or soft pad), no vocals, no sudden transients.
- Duration target: 3–5 minutes, loop-friendly (`loop` attribute is enabled on `<audio>`).
- Behavior: `src/components/AmbientNightAudio.astro` checks for `public/audio/for-tonight/quiet-night-rain.mp3` at build time and runtime. When the file is absent, the control remains gracefully hidden (`hidden` / `data-audio-available="false"`). Once the `.mp3` file is placed here and the site is built, the control automatically activates on `/for-tonight/` and `/ja/for-tonight/`.
