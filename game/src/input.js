// input.js — mouse and keyboard. Clicking either picture marks that spot;
// arrow keys move a ring cursor and Enter marks it, so the whole hunt is
// playable without a mouse. H asks for a hint, Enter advances the cards.

import { BOARD } from './config.js';
import { markAt, useHint, startLevel } from './state.js';
import { playFind, playMiss, playHint, playClear } from './audio.js';

function toScene(canvas, event) {
  const r = canvas.getBoundingClientRect();
  const x = (event.clientX - r.left) * (BOARD.width / r.width);
  const y = (event.clientY - r.top) * (BOARD.height / r.height);
  for (const [panel, px] of [[0, BOARD.leftX], [1, BOARD.rightX]]) {
    if (x >= px && x <= px + BOARD.panelW && y >= BOARD.panelY && y <= BOARD.panelY + BOARD.panelH) {
      return { panel, x: x - px, y: y - BOARD.panelY };
    }
  }
  return null;
}

function react(game, result) {
  if (result === 'find') playFind(game.combo);
  else if (result === 'miss') playMiss();
  else if (result === 'done') playClear();
}

export function attachInput(canvas, game, clock) {
  canvas.addEventListener('pointermove', (e) => {
    const spot = toScene(canvas, e);
    game.mouse = spot ? { x: spot.x, y: spot.y } : null;
    if (spot) game.cursor = { x: spot.x, y: spot.y, panel: spot.panel };
  });
  canvas.addEventListener('pointerleave', () => { game.mouse = null; });
  canvas.addEventListener('pointerdown', (e) => {
    const now = clock();
    if (game.screen === 'title') { startLevel(game, 0, now); return; }
    if (game.screen === 'clear') { startLevel(game, game.levelIndex + 1, now); return; }
    if (game.screen === 'over') { startLevel(game, game.levelIndex, now); return; }
    if (game.screen === 'win') { game.totalScore = 0; game.stars = []; startLevel(game, 0, now); return; }
    const spot = toScene(canvas, e);
    if (spot) react(game, markAt(game, spot.x, spot.y, now));
  });
  window.addEventListener('keydown', (e) => {
    const now = clock();
    const step = e.shiftKey ? 6 : 22;
    if (e.key === 'ArrowLeft') game.cursor.x = Math.max(10, game.cursor.x - step);
    else if (e.key === 'ArrowRight') game.cursor.x = Math.min(BOARD.panelW - 10, game.cursor.x + step);
    else if (e.key === 'ArrowUp') game.cursor.y = Math.max(10, game.cursor.y - step);
    else if (e.key === 'ArrowDown') game.cursor.y = Math.min(BOARD.panelH - 10, game.cursor.y + step);
    else if (e.key === 'Tab') { game.cursor.panel = 1 - game.cursor.panel; e.preventDefault(); }
    else if (e.key === 'h' || e.key === 'H') { if (useHint(game, now)) playHint(); }
    else if (e.key === 'Enter' || e.key === ' ') {
      if (game.screen === 'title') startLevel(game, 0, now);
      else if (game.screen === 'clear') startLevel(game, game.levelIndex + 1, now);
      else if (game.screen === 'over') startLevel(game, game.levelIndex, now);
      else if (game.screen === 'win') { game.totalScore = 0; game.stars = []; startLevel(game, 0, now); }
      else react(game, markAt(game, game.cursor.x, game.cursor.y, now));
      e.preventDefault();
    }
    game.mouse = { x: game.cursor.x, y: game.cursor.y };
  });
}
