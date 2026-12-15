// state.js — the hunt itself: levels, finds, mistakes, hints, score, timer.
// Pure rules, no drawing: render.js reads this, input.js feeds it clicks.

import { LEVELS, DIFFERENCES, SCORE } from './config.js';

export function createGame() {
  return {
    screen: 'title', // title | play | clear | over | win
    levelIndex: 0, score: 0, totalScore: 0,
    found: new Set(), mistakes: 0, hintsLeft: 0, hintRing: null,
    secondsLeft: 0, combo: 0, bestCombo: 0, stars: [],
    banner: '', bannerUntil: 0, floaters: [], particles: [],
    cursor: { x: 300, y: 250, panel: 0 }, mouse: null,
    shakeUntil: 0, lastFindAt: 0, frozen: false,
  };
}

export function startLevel(game, index, now) {
  const level = LEVELS[index];
  game.levelIndex = index;
  game.screen = 'play';
  game.found = new Set();
  game.mistakes = 0;
  game.hintsLeft = level.hints;
  game.hintRing = null;
  game.secondsLeft = level.seconds;
  game.combo = 0;
  game.score = 0;
  game.banner = level.name + ' — find ' + level.diffs.length + ' differences';
  game.bannerUntil = now + 2.6;
  game.floaters = []; game.particles = [];
}

export function levelOf(game) { return LEVELS[game.levelIndex]; }
export function remaining(game) { return levelOf(game).diffs.length - game.found.size; }

// A click (or keyboard mark) at scene coordinates. Returns what happened so
// input.js can play the right sound: 'find' | 'miss' | 'done' | null.
export function markAt(game, x, y, now) {
  if (game.screen !== 'play') return null;
  const level = levelOf(game);
  for (const id of level.diffs) {
    if (game.found.has(id)) continue;
    const d = DIFFERENCES[id];
    if (Math.hypot(x - d.x, y - d.y) <= d.r) {
      game.found.add(id);
      game.combo = now - game.lastFindAt < 12 ? game.combo + 1 : 1;
      game.bestCombo = Math.max(game.bestCombo, game.combo);
      game.lastFindAt = now;
      const gained = SCORE.find + (game.combo - 1) * SCORE.comboStep;
      game.score += gained;
      game.banner = 'Found it! ' + d.label;
      game.bannerUntil = now + 2.4;
      game.floaters.push({ x, y: y - 34, text: '+' + gained, born: now });
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        game.particles.push({ x, y, vx: Math.cos(a) * (40 + (i % 5) * 16),
          vy: Math.sin(a) * (40 + (i % 5) * 16) - 30, born: now });
      }
      if (game.hintRing && game.hintRing.id === id) game.hintRing = null;
      if (remaining(game) === 0) { finishLevel(game, now); return 'done'; }
      return 'find';
    }
  }
  game.mistakes++;
  game.combo = 0;
  game.secondsLeft = Math.max(0, game.secondsLeft - SCORE.mistakeSeconds);
  game.shakeUntil = now + 0.35;
  game.banner = 'Not there — minus ' + SCORE.mistakeSeconds + ' seconds';
  game.bannerUntil = now + 1.6;
  game.floaters.push({ x, y: y - 26, text: '-' + SCORE.mistakeSeconds + 's', born: now, bad: true });
  return 'miss';
}

// A hint never points at the exact spot: it rings a shrinking circle around
// one unfound difference, so the player still has to spot it.
export function useHint(game, now) {
  if (game.screen !== 'play' || game.hintsLeft <= 0) return false;
  const left = levelOf(game).diffs.filter((id) => !game.found.has(id));
  if (!left.length) return false;
  const id = left[Math.floor(Math.random() * left.length)];
  game.hintsLeft--;
  game.score = Math.max(0, game.score - SCORE.hintCost);
  game.hintRing = { id, born: now };
  game.banner = 'Hint: look inside the shrinking ring';
  game.bannerUntil = now + 2.2;
  return true;
}

function finishLevel(game, now) {
  const timeBonus = Math.round(game.secondsLeft) * 5;
  const cleanBonus = game.mistakes === 0 ? 300 : 0;
  game.clearBreakdown = { finds: game.score, timeBonus, cleanBonus };
  game.score += timeBonus + cleanBonus;
  game.totalScore += game.score;
  const stars = game.mistakes === 0 ? 3 : game.mistakes <= 3 ? 2 : 1;
  game.stars[game.levelIndex] = Math.max(game.stars[game.levelIndex] || 0, stars);
  game.screen = game.levelIndex === LEVELS.length - 1 ? 'win' : 'clear';
  game.bannerUntil = 0;
}

export function tick(game, dt, now) {
  if (game.screen === 'play' && !game.frozen) {
    game.secondsLeft -= dt;
    if (game.secondsLeft <= 0) {
      game.secondsLeft = 0;
      game.screen = 'over';
    }
  }
  game.floaters = game.floaters.filter((f) => now - f.born < 1.5);
  game.particles = game.particles.filter((p) => now - p.born < 0.9);
  if (game.hintRing && now - game.hintRing.born > 4) game.hintRing = null;
}
