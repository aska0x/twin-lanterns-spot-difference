// main.js — boots Twin Lanterns: canvas, input, the frame loop and the
// last-ten-seconds tick that makes the timer pressure audible.

import { createGame, tick } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { playTick } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();
const start = performance.now() / 1000;
const clock = () => performance.now() / 1000 - start;

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(game, shot, clock());
attachInput(canvas, game, clock);

let last = clock();
let lastWholeSecond = -1;
function frame() {
  const now = clock();
  tick(game, Math.min(0.05, now - last), now);
  last = now;
  if (game.screen === 'play' && game.secondsLeft <= 10 && game.secondsLeft > 0) {
    const whole = Math.ceil(game.secondsLeft);
    if (whole !== lastWholeSecond) { lastWholeSecond = whole; playTick(); }
  }
  drawGame(ctx, game, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
