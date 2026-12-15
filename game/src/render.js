// render.js — everything the player sees: the twin panels, gold markers on
// finds, the remaining counter, timer pressure, the twin magnifier lens and
// the title / clear / game-over cards. Reads state, never changes it.

import { BOARD, LEVELS, DIFFERENCES } from './config.js';
import { drawScene } from './scenes.js';
import { levelOf, remaining } from './state.js';

const INK = '#f6ead2', GOLD = '#ffc94d', TEAL = '#2ee6c8', BAD = '#ff7a6e';

const panelCanvas = [document.createElement('canvas'), document.createElement('canvas')];
panelCanvas.forEach((c) => { c.width = BOARD.panelW; c.height = BOARD.panelH; });

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill();
}
function text(ctx, s, x, y, size, fill, align = 'left', weight = 'bold') {
  ctx.fillStyle = fill; ctx.font = weight + ' ' + size + 'px Georgia, serif';
  ctx.textAlign = align; ctx.fillText(s, x, y);
}

export function drawGame(ctx, game, now) {
  const level = levelOf(game);
  ctx.fillStyle = '#1b1745'; ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  drawHeader(ctx, game, level, now);
  const shake = now < game.shakeUntil ? Math.sin(now * 70) * 5 : 0;
  const changed = new Set(level.diffs);
  drawScene(panelCanvas[0].getContext('2d'), level, new Set(), now);
  drawScene(panelCanvas[1].getContext('2d'), level, changed, now);
  drawPanel(ctx, game, 0, BOARD.leftX + shake, now);
  drawPanel(ctx, game, 1, BOARD.rightX + shake, now);
  drawTwinLens(ctx, game);
  drawFooter(ctx, game, level);
  if (game.screen !== 'play') drawOverlay(ctx, game, level);
}

function drawHeader(ctx, game, level, now) {
  text(ctx, 'TWIN LANTERNS', 24, 40, 30, GOLD);
  text(ctx, 'spot the difference', 26, 64, 16, '#b9b3e0', 'left', 'normal');
  text(ctx, 'Scene ' + (game.levelIndex + 1) + ' of ' + LEVELS.length + ' · ' + level.name,
    640, 38, 21, INK, 'center');
  const left = remaining(game);
  roundRect(ctx, 520, 50, 240, 38, 19, left ? '#7a2e4f' : '#1f7a5c');
  text(ctx, left ? left + ' LEFT TO FIND' : 'ALL FOUND!', 640, 76, 22, '#ffffff', 'center');
  text(ctx, 'Score ' + (game.totalScore + (game.screen === 'play' ? game.score : 0)), 1256, 38, 22, INK, 'right');
  const secs = Math.ceil(game.secondsLeft);
  const urgent = game.screen === 'play' && secs <= 30;
  text(ctx, 'Time ' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'),
    1256, 66, 20, urgent ? BAD : TEAL, 'right');
  // timer bar: the pressure you can feel without reading numbers
  const frac = Math.max(0, game.secondsLeft / level.seconds);
  roundRect(ctx, 980, 76, 276, 10, 5, '#332d6e');
  roundRect(ctx, 980, 76, 276 * frac, 10, 5, urgent ? BAD : TEAL);
  if (game.banner && now < game.bannerUntil) {
    roundRect(ctx, 340, 620, 600, 34, 17, 'rgba(20,16,52,0.88)');
    text(ctx, game.banner, 640, 643, 19, GOLD, 'center');
  }
}

function drawPanel(ctx, game, side, x, now) {
  const y = BOARD.panelY;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, BOARD.panelW, BOARD.panelH); ctx.clip();
  ctx.drawImage(panelCanvas[side], x, y);
  // gold markers on every find, mirrored on both pictures
  for (const id of game.found) {
    const d = DIFFERENCES[id];
    const pulse = 1 + Math.sin(now * 4) * 0.06;
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + d.x, y + d.y, d.r * 0.82 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x + d.x, y + d.y, d.r * 0.82 * pulse + 4, 0, Math.PI * 2); ctx.stroke();
  }
  if (game.hintRing) { // shrinking hint ring: near, never exact
    const d = DIFFERENCES[game.hintRing.id];
    const age = now - game.hintRing.born;
    const r = Math.max(d.r + 14, 130 - age * 26);
    ctx.strokeStyle = TEAL; ctx.lineWidth = 3.4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(x + d.x, y + d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const p of game.particles) {
    const age = now - p.born;
    ctx.fillStyle = 'rgba(255,201,77,' + Math.max(0, 1 - age) + ')';
    ctx.beginPath(); ctx.arc(x + p.x + p.vx * age, y + p.y + p.vy * age + 90 * age * age, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const f of game.floaters) {
    const age = now - f.born;
    text(ctx, f.text, x + f.x, y + f.y - age * 44, 24, f.bad ? BAD : GOLD, 'center');
  }
  ctx.restore();
  ctx.strokeStyle = side ? '#8a5aa0' : '#4a6ea8'; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, BOARD.panelW, BOARD.panelH);
  roundRect(ctx, x + 10, y + 10, 92, 26, 13, 'rgba(20,16,52,0.75)');
  text(ctx, side ? 'CHANGED' : 'ORIGINAL', x + 56, y + 28, 14, INK, 'center');
}

function drawTwinLens(ctx, game) {
  // The twin lens: wherever you point on one picture, both pictures show a
  // magnified circle at the same spot, so tiny changes can be compared.
  if (game.screen !== 'play' || !game.mouse) return;
  const { x, y } = game.mouse;
  if (x < 0 || x > BOARD.panelW || y < 0 || y > BOARD.panelH) return;
  [BOARD.leftX, BOARD.rightX].forEach((px, side) => {
    ctx.save();
    ctx.beginPath(); ctx.arc(px + x, BOARD.panelY + y, 62, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(panelCanvas[side], x - 31, y - 31, 62, 62, px + x - 62, BOARD.panelY + y - 62, 124, 124);
    ctx.restore();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px + x, BOARD.panelY + y, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,201,77,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px + x - 10, BOARD.panelY + y); ctx.lineTo(px + x + 10, BOARD.panelY + y);
    ctx.moveTo(px + x, BOARD.panelY + y - 10); ctx.lineTo(px + x, BOARD.panelY + y + 10); ctx.stroke();
  });
  // keyboard cursor ring
  const cx = (game.cursor.panel ? BOARD.rightX : BOARD.leftX) + game.cursor.x;
  ctx.strokeStyle = TEAL; ctx.lineWidth = 2.4; ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.arc(cx, BOARD.panelY + game.cursor.y, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
}

function drawFooter(ctx, game, level) {
  const y = 668;
  // progress lanterns: one per difference, lit as you find them
  level.diffs.forEach((id, i) => {
    const x = 44 + i * 44, lit = game.found.has(id);
    ctx.fillStyle = lit ? GOLD : '#3a3570';
    ctx.beginPath(); ctx.ellipse(x, y, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5c3a21'; ctx.fillRect(x - 6, y - 20, 12, 5); ctx.fillRect(x - 6, y + 15, 12, 5);
    if (lit) { ctx.fillStyle = 'rgba(255,201,77,0.22)'; ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill(); }
  });
  text(ctx, 'Found ' + game.found.size + ' of ' + level.diffs.length +
    '  ·  Hints left: ' + game.hintsLeft + '  (H)', 640, y + 6, 19, INK, 'center');
  text(ctx, game.combo > 1 ? 'Combo x' + game.combo + '!' : 'Click a difference · arrows + Enter · twin lens follows your mouse',
    1256, y + 6, 17, game.combo > 1 ? GOLD : '#b9b3e0', 'right', 'normal');
  text(ctx, 'Mistakes: ' + game.mistakes, 24, 706, 16, '#b9b3e0', 'left', 'normal');
  text(ctx, 'Wrong clicks cost 5 seconds · hints ring the area, never the exact spot',
    1256, 706, 15, '#8f89c4', 'right', 'normal');
}

function drawOverlay(ctx, game, level) {
  ctx.fillStyle = 'rgba(16,12,44,0.72)'; ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  roundRect(ctx, 340, 170, 600, 380, 22, '#241d5e');
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.strokeRect(340, 170, 600, 380);
  const cx = 640;
  if (game.screen === 'title') {
    text(ctx, 'TWIN LANTERNS', cx, 250, 52, GOLD, 'center');
    text(ctx, 'Two pictures. A handful of quiet changes.', cx, 292, 21, INK, 'center', 'normal');
    text(ctx, 'Click each difference on either picture before time runs out.', cx, 330, 19, '#cfc9f2', 'center', 'normal');
    text(ctx, 'Six scenes, five to ten differences, hints that ring the area.', cx, 360, 19, '#cfc9f2', 'center', 'normal');
    text(ctx, 'The twin lens magnifies both pictures where you point.', cx, 390, 19, '#cfc9f2', 'center', 'normal');
    roundRect(ctx, 500, 430, 280, 56, 28, '#7a2e4f');
    text(ctx, 'START HUNTING', cx, 466, 24, '#ffffff', 'center');
    text(ctx, 'mouse or arrows + Enter · H for a hint', cx, 522, 16, '#b9b3e0', 'center', 'normal');
  } else if (game.screen === 'clear' || game.screen === 'win') {
    const b = game.clearBreakdown || { finds: 0, timeBonus: 0, cleanBonus: 0 };
    text(ctx, game.screen === 'win' ? 'FESTIVAL COMPLETE!' : 'SCENE CLEAR!', cx, 244, 42, GOLD, 'center');
    const stars = game.stars[game.levelIndex] || 1;
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), cx, 296, 44, GOLD, 'center');
    text(ctx, 'Finds +' + b.finds + '   Time bonus +' + b.timeBonus +
      (b.cleanBonus ? '   Flawless +' + b.cleanBonus : ''), cx, 342, 20, INK, 'center', 'normal');
    text(ctx, 'Scene score ' + game.score + ' · Total ' + game.totalScore, cx, 378, 22, TEAL, 'center');
    text(ctx, game.screen === 'win' ? 'Every lantern lit. Press Enter to play again.'
      : 'Next: ' + LEVELS[game.levelIndex + 1].name + ' — press Enter', cx, 430, 20, INK, 'center', 'normal');
    text(ctx, 'Best combo x' + game.bestCombo + ' · mistakes ' + game.mistakes, cx, 466, 17, '#b9b3e0', 'center', 'normal');
  } else if (game.screen === 'over') {
    text(ctx, 'THE LANTERNS DIM…', cx, 256, 42, BAD, 'center');
    text(ctx, remaining(game) + ' differences stayed hidden in ' + level.name + '.', cx, 306, 21, INK, 'center', 'normal');
    text(ctx, 'Score so far ' + game.totalScore, cx, 348, 22, TEAL, 'center');
    text(ctx, 'Press Enter to retry this scene', cx, 420, 21, INK, 'center', 'normal');
  }
}
