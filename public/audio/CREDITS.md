# Sounds

All sound effects (sign tube flicker, crickets, birds, radio crackle) are generated in the browser
with the Web Audio API in `src/sound.js`. No audio files are downloaded or bundled for them.

Music: put the song at `public/audio/music.mp3` (only a file you have the rights to use).
The start point and volume are set in `SOUND` at the top of `src/sound.js` (default start: 0:47).
