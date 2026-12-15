// shots.js — deterministic screenshot poses (?shot=cover|market|hint|clear).
// Each pose puts the real game into a real mid-hunt state: finds are made
// through markAt itself, so markers, counters and scores are the game's own.

import { DIFFERENCES } from './config.js';
import { startLevel, markAt, useHint } from './state.js';

function find(game, id, now) {
  const d = DIFFERENCES[id];
  markAt(game, d.x, d.y, now);
}

export function applyShot(game, name, now) {
  if (name === 'cover') {
    // Harbour Dusk mid-hunt: 3 found, 2 still hiding, twin lens on the sail.
    startLevel(game, 0, now - 40);
    game.secondsLeft = 96; game.totalScore = 0;
    find(game, 'bird', now - 2.2); find(game, 'lantern', now - 1.4); find(game, 'window', now - 0.55);
    game.mouse = { x: 438, y: 356 }; game.cursor = { x: 438, y: 356, panel: 1 };
    game.frozen = true;
  } else if (name === 'market') {
    // Night Market: 4 of 7 found, combo running.
    startLevel(game, 2, now - 60);
    game.totalScore = 1850; game.secondsLeft = 112;
    find(game, 'moon', now - 2.4); find(game, 'lantern', now - 1.7);
    find(game, 'cat', now - 1.0); find(game, 'awning', now - 0.4);
    game.mouse = null; game.frozen = true;
  } else if (name === 'hint') {
    // Lantern Festival, timer nearly out, a hint ring shrinking.
    startLevel(game, 5, now - 150);
    game.totalScore = 4920; game.secondsLeft = 24; game.mistakes = 2;
    find(game, 'moon', now - 3); find(game, 'bird', now - 2.2);
    find(game, 'lantern', now - 1.5); find(game, 'smoke', now - 0.8);
    useHint(game, now - 1.1);
    game.hintRing = { id: 'sign', born: now - 1.1 };
    game.mouse = null; game.frozen = true;
  } else if (name === 'clear') {
    // Scene-clear card with stars and the score breakdown.
    startLevel(game, 1, now - 90);
    game.totalScore = 1240; game.secondsLeft = 58;
    for (const id of ['cloud', 'smoke', 'sign', 'apples', 'flowers']) find(game, id, now - 5);
    find(game, 'barrels', now - 0.2);
    game.mouse = null; game.frozen = true;
  }
}
