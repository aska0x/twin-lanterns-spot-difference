// scenes.js — paints one 600x500 picture. The same painter draws both
// panels; the right panel passes the set of difference ids that are changed
// there, and each named element checks that set before it paints. All art is
// drawn in code: no images, no fonts, nothing fetched.

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function drawSky(ctx, theme, changed, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 500);
  g.addColorStop(0, theme.skyTop); g.addColorStop(0.62, theme.skyBot);
  g.addColorStop(0.63, theme.ground); g.addColorStop(1, theme.groundDark);
  rect(ctx, 0, 0, 600, 500, g);
  if (theme.night > 0.4) { // stars, fixed pattern so both panels agree
    for (let i = 0; i < 70; i++) {
      const x = (i * 83) % 600, y = (i * 47) % 210;
      circle(ctx, x, y, i % 5 === 0 ? 2 : 1.2, 'rgba(255,244,214,' + (0.35 + (i % 4) * 0.16) + ')');
    }
  }
  // sun or moon, top left
  circle(ctx, 84, theme.sunY, 30, theme.sun);
  circle(ctx, 84, theme.sunY, 40, 'rgba(255,230,160,0.18)');
  if (theme.night > 0.4) {
    circle(ctx, 96, theme.sunY - 8, 24, theme.skyTop); // crescent bite
    if (changed.has('moon')) circle(ctx, 72, theme.sunY + 10, 6, 'rgba(180,160,120,0.85)');
  }
  drawCloud(ctx, 250, 62, 1, theme);
  drawCloud(ctx, 468, 76, 0.72, theme, changed.has('cloud'));
  drawCloud(ctx, 540, 130, 0.55, theme);
  drawBirds(ctx, changed, t);
}

function drawCloud(ctx, x, y, s, theme, gone) {
  if (gone) return;
  const fill = theme.night > 0.4 ? 'rgba(90,80,140,0.85)' : 'rgba(255,252,245,0.92)';
  circle(ctx, x, y, 22 * s, fill); circle(ctx, x + 24 * s, y + 4 * s, 17 * s, fill);
  circle(ctx, x - 24 * s, y + 5 * s, 15 * s, fill); rect(ctx, x - 26 * s, y, 54 * s, 14 * s, fill);
}

function drawBirds(ctx, changed, t) {
  const birds = [[150, 104], [196, 84], [238, 108], [286, 76]];
  birds.forEach(([x, y], i) => {
    if (i === 1 && changed.has('bird')) return;
    const bob = Math.sin(t * 2 + i * 1.7) * 3, flap = Math.sin(t * 6 + i) * 5;
    ctx.strokeStyle = 'rgba(30,28,60,0.9)'; ctx.lineWidth = 2.6; ctx.beginPath();
    ctx.moveTo(x - 13, y + bob + flap); ctx.quadraticCurveTo(x - 4, y - 6 + bob, x, y + bob);
    ctx.quadraticCurveTo(x + 4, y - 6 + bob, x + 13, y + bob + flap); ctx.stroke();
  });
}

function drawHills(ctx, theme) {
  tri(ctx, -20, 320, 150, 168, 330, 320, theme.hillFar);
  tri(ctx, 240, 320, 430, 150, 620, 320, theme.hillFar);
  if (theme.snow) { tri(ctx, 118, 204, 150, 168, 184, 206, '#ffffff'); tri(ctx, 396, 188, 430, 150, 466, 190, '#ffffff'); }
  ctx.fillStyle = theme.hill; ctx.beginPath();
  ctx.moveTo(0, 330); ctx.quadraticCurveTo(160, 282, 320, 322);
  ctx.quadraticCurveTo(470, 356, 600, 318); ctx.lineTo(600, 380); ctx.lineTo(0, 380);
  ctx.closePath(); ctx.fill();
}

function drawHouse(ctx, theme, changed, t) {
  // cottage, left
  rect(ctx, 62, 276, 118, 92, theme.wall);
  tri(ctx, 50, 280, 121, 222, 192, 280, theme.roof);
  rect(ctx, 166, 232, 16, 34, '#7a5a44'); // chimney
  if (!changed.has('smoke')) {
    for (let i = 0; i < 4; i++) {
      const y = 222 - i * 16 - (t * 9 + i * 7) % 14;
      circle(ctx, 176 + Math.sin(t + i) * 4 + i * 3, y, 7 + i * 2.4, 'rgba(245,242,238,0.75)');
    }
  }
  rect(ctx, 100, 282, 36, 40, changed.has('window') ? '#3a3f5c' : '#ffd76e');
  line(ctx, 118, 282, 118, 322, '#7a5a44', 3); line(ctx, 100, 302, 136, 302, '#7a5a44', 3);
  rect(ctx, 146, 318, 26, 50, '#6e4530'); circle(ctx, 166, 344, 3, '#ffd76e');
  rect(ctx, 70, 330, 22, 26, '#ffd76e'); line(ctx, 81, 330, 81, 356, '#7a5a44', 2.4);
  // roof cat
  if (!changed.has('cat')) {
    circle(ctx, 152, 250, 11, '#2e2a4a'); circle(ctx, 163, 242, 8, '#2e2a4a');
    tri(ctx, 157, 238, 160, 229, 164, 237, '#2e2a4a'); tri(ctx, 165, 237, 170, 230, 171, 239, '#2e2a4a');
    ctx.strokeStyle = '#2e2a4a'; ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(142, 254); ctx.quadraticCurveTo(130, 242, 136, 228); ctx.stroke();
    circle(ctx, 161, 241, 1.6, '#ffd76e'); circle(ctx, 167, 241, 1.6, '#ffd76e');
  }
}

function drawTowerAndStall(ctx, theme, changed) {
  // lighthouse tower, right
  rect(ctx, 508, 214, 42, 140, '#f2ead8');
  rect(ctx, 508, 244, 42, 20, '#c94f5e'); rect(ctx, 508, 292, 42, 20, '#c94f5e');
  rect(ctx, 502, 196, 54, 20, '#3a3f5c'); circle(ctx, 529, 206, 8, '#ffe9a3');
  line(ctx, 529, 196, 529, 172, '#3a3f5c', 3);
  tri(ctx, 529, 172, 529, 190, 556, 181, changed.has('flag') ? '#2a9d8f' : '#e4572e');
  rect(ctx, 520, 322, 18, 32, '#6e4530');
  // market stall, centre right
  rect(ctx, 404, 306, 96, 58, '#8a623f');
  for (let i = 0; i < 6; i++) {
    const a = changed.has('awning') ? (i % 2 ? '#2a9d8f' : '#f4f1de') : (i % 2 ? '#e4572e' : '#f4f1de');
    rect(ctx, 398 + i * 18, 278, 18, 30, a);
  }
  rect(ctx, 398, 304, 108, 6, '#6e4530');
  for (let i = 0; i < 5; i++) circle(ctx, 420 + i * 18, 330, 8, ['#e4572e', '#f2a65a', '#e9c46a', '#c94f5e', '#f4a261'][i]);
  rect(ctx, 412, 340, 80, 8, '#6e4530');
  // tea sign on a post
  line(ctx, 248, 368, 248, 316, '#6e4530', 5);
  rect(ctx, 216, 316, 64, 36, '#fdf3d8'); rect(ctx, 216, 316, 64, 6, theme.roof);
  ctx.fillStyle = '#5c3a21'; ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center'; ctx.fillText(changed.has('sign') ? 'PIE' : theme.sign, 248, 342);
}

function drawTreesAndProps(ctx, theme, changed) {
  const tree = (x, y, s, apples) => {
    rect(ctx, x - 5 * s, y, 10 * s, 44 * s, '#6e4530');
    circle(ctx, x, y - 22 * s, 34 * s, theme.tree);
    circle(ctx, x - 26 * s, y - 4 * s, 24 * s, theme.tree);
    circle(ctx, x + 26 * s, y - 4 * s, 24 * s, theme.tree);
    if (apples) [[-16, -30], [10, -42], [22, -12], [-4, -8], [-28, -14]].forEach(([dx, dy]) =>
      circle(ctx, x + dx * s, y + dy * s, 5 * s, '#e4572e'));
  };
  tree(548, 356, 1, !changed.has('apples'));
  tree(300, 368, 0.8, false);
  tree(36, 372, 0.66, false);
  // barrels by the cottage
  const barrel = (x, y) => { rect(ctx, x, y, 26, 34, '#9a6b43'); rect(ctx, x, y + 7, 26, 4, '#6e4530'); rect(ctx, x, y + 23, 26, 4, '#6e4530'); };
  barrel(30, 392); if (!changed.has('barrels')) barrel(58, 392);
  // flower bed, bottom left
  const blooms = changed.has('flowers') ? 3 : 5;
  for (let i = 0; i < blooms; i++) {
    const x = 52 + i * 22, y = 458 + (i % 2) * 10;
    line(ctx, x, y + 16, x, y, '#2e7d5b', 3);
    for (let p = 0; p < 5; p++) circle(ctx, x + Math.cos(p * 1.256) * 6, y + Math.sin(p * 1.256) * 6, 5, i % 2 ? '#f2a7c3' : '#ffd76e');
    circle(ctx, x, y, 3.4, '#e4572e');
  }
}

function drawLanternString(ctx, theme, changed, t) {
  // a sagging string of lanterns across the scene — the game's namesake
  ctx.strokeStyle = 'rgba(40,34,70,0.75)'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(10, 118); ctx.quadraticCurveTo(300, 196, 590, 112); ctx.stroke();
  const colours = ['#e4572e', '#f2a65a', '#e9c46a', '#e4572e', '#f2a65a', '#e9c46a', '#e4572e'];
  for (let i = 0; i < 7; i++) {
    const u = 0.08 + i * 0.14;
    const x = (1 - u) * (1 - u) * 10 + 2 * (1 - u) * u * 300 + u * u * 590;
    const y = (1 - u) * (1 - u) * 118 + 2 * (1 - u) * u * 196 + u * u * 112;
    const sway = Math.sin(t * 1.6 + i * 1.3) * 2.4;
    let fill = colours[i];
    if (i === 3 && changed.has('lantern')) fill = '#2a9d8f';
    line(ctx, x, y, x + sway, y + 10, 'rgba(40,34,70,0.8)', 2);
    ctx.fillStyle = fill; ctx.beginPath();
    ctx.ellipse(x + sway, y + 24, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, x + sway, y + 24, 22, 'rgba(255,205,120,' + (theme.night > 0.4 ? 0.20 : 0.10) + ')');
    rect(ctx, x + sway - 6, y + 6, 12, 5, '#5c3a21'); rect(ctx, x + sway - 6, y + 37, 12, 5, '#5c3a21');
  }
}

function drawWaterAndBoat(ctx, theme, changed, t) {
  // sparkle rows on the water / ground
  for (let i = 0; i < 26; i++) {
    const x = (i * 97 + 30) % 580, y = 398 + ((i * 53) % 88);
    line(ctx, x, y, x + 22 + (i % 3) * 8, y, 'rgba(255,255,255,0.28)', 2.4);
  }
  // fishing boat, centre right
  const bob = Math.sin(t * 1.8) * 3;
  tri(ctx, 392, 420 + bob, 512, 420 + bob, 486, 452 + bob, '#7a3b2e');
  rect(ctx, 392, 412 + bob, 120, 10, '#9a5a3a');
  line(ctx, 452, 414 + bob, 452, 318 + bob, '#5c3a21', 5);
  tri(ctx, 458, 322 + bob, 458, 408 + bob, 512, 408 + bob, '#fdf6e3');
  if (!changed.has('sail')) { // coral stripe across the sail
    ctx.save(); ctx.beginPath(); ctx.moveTo(458, 322 + bob); ctx.lineTo(458, 408 + bob);
    ctx.lineTo(512, 408 + bob); ctx.closePath(); ctx.clip();
    rect(ctx, 452, 352 + bob, 70, 16, '#e4572e'); ctx.restore();
  }
  tri(ctx, 446, 330 + bob, 446, 406 + bob, 404, 406 + bob, '#f2dfbc');
  // boat lamp on the stern
  line(ctx, 500, 420 + bob, 500, 400 + bob, '#5c3a21', 3);
  circle(ctx, 500, 394 + bob, 7, changed.has('boatlamp') ? '#4a4a66' : '#ffe9a3');
  if (!changed.has('boatlamp')) circle(ctx, 500, 394 + bob, 15, 'rgba(255,220,140,0.25)');
  // jumping fish, centre
  if (!changed.has('fish')) {
    const fy = 442 + Math.sin(t * 2.6) * 4;
    ctx.fillStyle = '#f2a65a'; ctx.beginPath();
    ctx.ellipse(352, fy, 20, 9, -0.5, 0, Math.PI * 2); ctx.fill();
    tri(ctx, 334, fy + 8, 320, fy + 20, 342, fy + 16, '#e4572e');
    circle(ctx, 364, fy - 6, 2.6, '#26304d');
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.4; ctx.beginPath();
    ctx.ellipse(348, 466, 26, 6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // little rowboat, left
  tri(ctx, 150, 448, 238, 448, 220, 470, '#5c6e8a'); rect(ctx, 150, 442, 88, 8, '#7a8ca8');
  line(ctx, 196, 442, 226, 418, '#5c3a21', 4);
}

export function drawScene(ctx, level, changed, t) {
  const theme = level.theme;
  drawSky(ctx, theme, changed, t);
  drawHills(ctx, theme);
  drawHouse(ctx, theme, changed, t);
  drawTowerAndStall(ctx, theme, changed);
  drawTreesAndProps(ctx, theme, changed);
  drawLanternString(ctx, theme, changed, t);
  drawWaterAndBoat(ctx, theme, changed, t);
}
