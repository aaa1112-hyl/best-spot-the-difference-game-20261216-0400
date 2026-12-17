// Procedural painters for the three Harbor Lights Duo scenes.
// Each painter draws one panel; `changed` is false for the left panel
// and true for the right, where the listed details quietly differ.
// Everything else is drawn from the same code, so the panels match
// exactly apart from the intended differences.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundBox(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeLine(ctx, x1, y1, x2, y2, width, colour) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.strokeStyle = colour;
  ctx.stroke();
}

function skyGradient(ctx, top, middle, bottom, horizonY) {
  const grad = ctx.createLinearGradient(0, 0, 0, horizonY);
  grad.addColorStop(0, top);
  grad.addColorStop(0.62, middle);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 560, horizonY);
}

// A tiny deterministic generator so star fields and sparkle never
// shimmer between the two panels.
function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function paintCloud(ctx, x, y, scale, colour) {
  ellipse(ctx, x, y, 42 * scale, 15 * scale, colour);
  ellipse(ctx, x - 26 * scale, y + 5 * scale, 28 * scale, 12 * scale, colour);
  ellipse(ctx, x + 28 * scale, y + 5 * scale, 30 * scale, 12 * scale, colour);
  ellipse(ctx, x + 2 * scale, y - 11 * scale, 26 * scale, 14 * scale, colour);
}

function paintGull(ctx, x, y, scale, colour) {
  ctx.beginPath();
  ctx.arc(x - 11 * scale, y, 11 * scale, Math.PI * 1.12, Math.PI * 1.88);
  ctx.arc(x + 11 * scale, y, 11 * scale, Math.PI * 1.12, Math.PI * 1.88);
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = 'round';
  ctx.strokeStyle = colour;
  ctx.stroke();
}

function paintHarborDawn(ctx, changed) {
  skyGradient(ctx, '#7fb2dd', '#f6c48b', '#ffe3ae', 262);

  // The rising sun: bold and rayed on the left, small and blushing right.
  if (!changed) {
    ctx.save();
    ctx.translate(104, 74);
    ctx.strokeStyle = 'rgba(255,176,66,0.75)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
      ctx.lineTo(Math.cos(a) * 54, Math.sin(a) * 54);
      ctx.stroke();
    }
    ctx.restore();
    circle(ctx, 104, 74, 31, '#ffbe3c');
    circle(ctx, 104, 74, 24, '#ffd76a');
  } else {
    circle(ctx, 104, 74, 20, '#f49bb4');
    circle(ctx, 104, 74, 14, '#f8c3d2');
  }

  paintCloud(ctx, 238, 48, 0.8, 'rgba(255,244,224,0.92)');
  if (!changed) paintCloud(ctx, 392, 62, 1.0, 'rgba(255,238,214,0.95)');
  paintCloud(ctx, 500, 118, 0.62, 'rgba(255,240,220,0.85)');

  paintGull(ctx, 206, 112, 0.9, '#31506e');
  if (!changed) paintGull(ctx, 288, 96, 1.15, '#27445f');
  paintGull(ctx, 352, 128, 0.75, '#31506e');

  // Far headland and the harbour water.
  poly(ctx, [[0, 262], [0, 222], [120, 196], [268, 232], [360, 262]], '#5d7f9e');
  poly(ctx, [[360, 262], [452, 226], [560, 244], [560, 262]], '#4d6f8e');
  const sea = ctx.createLinearGradient(0, 262, 0, 420);
  sea.addColorStop(0, '#3f83a8');
  sea.addColorStop(1, '#1f5578');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 262, 560, 158);
  const sparkle = seededRandom(712367);
  ctx.strokeStyle = 'rgba(255,226,160,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i += 1) {
    const x = 16 + sparkle() * 528;
    const y = 274 + sparkle() * 128;
    const len = 8 + sparkle() * 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  // Sun path on the water.
  ctx.fillStyle = 'rgba(255,196,92,0.28)';
  poly(ctx, [[78, 262], [132, 262], [162, 420], [44, 420]], 'rgba(255,196,92,0.22)');

  // Shore cottages on the left.
  box(ctx, 28, 196, 108, 66, '#f3e2c2');
  poly(ctx, [[18, 198], [82, 160], [146, 198]], '#a84a3c');
  box(ctx, 118, 214, 62, 48, '#e8d3ae');
  poly(ctx, [[112, 216], [149, 190], [186, 216]], '#8c3f34');
  box(ctx, 66, 198, 32, 32, '#6b4a33');
  box(ctx, 70, 202, 24, 24, changed ? '#33475e' : '#ffd76a');
  strokeLine(ctx, 82, 202, 82, 226, 3, '#6b4a33');
  strokeLine(ctx, 70, 214, 94, 214, 3, '#6b4a33');
  box(ctx, 132, 226, 20, 20, '#ffe9a8');
  box(ctx, 40, 232, 18, 30, '#7a4b2e');

  // The harbour flag on its pole above the dock.
  strokeLine(ctx, 168, 150, 168, 308, 5, '#5a4230');
  if (!changed) {
    poly(ctx, [[168, 154], [214, 168], [168, 186]], '#e4572e');
    circle(ctx, 184, 169, 6, '#fff3d6');
  } else {
    poly(ctx, [[168, 154], [214, 168], [168, 186]], '#2e86ab');
    poly(ctx, [[168, 154], [190, 161], [168, 170]], '#fff3d6');
  }

  // Fishing boat with its sail.
  strokeLine(ctx, 238, 196, 238, 306, 5, '#5a4230');
  if (!changed) {
    poly(ctx, [[244, 204], [244, 292], [302, 292]], '#fff6e3');
    poly(ctx, [[232, 216], [232, 292], [192, 292]], '#f2ddba');
  } else {
    poly(ctx, [[244, 204], [244, 292], [302, 292]], '#f28c38');
    poly(ctx, [[252, 232], [272, 262], [244, 262]], '#fff6e3');
    poly(ctx, [[232, 216], [232, 292], [192, 292]], '#f2ddba');
  }
  poly(ctx, [[182, 300], [316, 300], [292, 330], [206, 330]], '#8c4a32');
  box(ctx, 182, 294, 134, 9, '#6e3826');
  circle(ctx, 228, 314, 6, '#ffe9a8');
  circle(ctx, 256, 314, 6, '#ffe9a8');
  circle(ctx, 284, 314, 6, '#ffe9a8');

  // A second, smaller boat far off.
  poly(ctx, [[356, 250], [356, 282], [386, 282]], '#fdf3dd');
  poly(ctx, [[344, 284], [398, 284], [386, 298], [354, 298]], '#5d6f8e');

  // Lighthouse on its rocks; the bands change colour.
  poly(ctx, [[414, 420], [430, 300], [516, 300], [544, 420]], '#5b5f6e');
  poly(ctx, [[438, 420], [452, 330], [506, 330], [522, 420]], '#6d7284');
  const band = changed ? '#1f7a8c' : '#d64541';
  poly(ctx, [[448, 300], [456, 196], [490, 196], [498, 300]], '#f7f1e1');
  poly(ctx, [[452, 262], [454, 232], [492, 232], [494, 262]], band);
  poly(ctx, [[455, 214], [456, 196], [490, 196], [491, 214]], band);
  box(ctx, 458, 168, 30, 28, '#33475e');
  box(ctx, 463, 173, 20, 18, '#ffd76a');
  poly(ctx, [[452, 170], [473, 142], [494, 170]], '#33475e');
  box(ctx, 466, 272, 14, 28, '#5a4230');

  // Dock planks, crates and barrels along the bottom.
  box(ctx, 0, 372, 560, 48, '#7a5a3e');
  for (let x = 8; x < 560; x += 46) strokeLine(ctx, x, 374, x, 418, 3, '#654a32');
  strokeLine(ctx, 0, 374, 560, 374, 4, '#8d6a48');
  roundBox(ctx, 286, 332, 44, 40, 4, '#a9764a');
  strokeLine(ctx, 286, 352, 330, 352, 3, '#8a5f38');
  roundBox(ctx, 300, 306, 34, 28, 4, '#bd8757');
  if (!changed) {
    roundBox(ctx, 340, 334, 34, 42, 9, '#8c5a36');
    strokeLine(ctx, 340, 348, 374, 348, 4, '#5f3d24');
    strokeLine(ctx, 340, 364, 374, 364, 4, '#5f3d24');
  } else {
    roundBox(ctx, 340, 340, 34, 36, 9, '#3f7d5a');
    strokeLine(ctx, 340, 352, 374, 352, 4, '#2c5a40');
    strokeLine(ctx, 340, 366, 374, 366, 4, '#2c5a40');
  }
  // Coiled rope and a bucket.
  ctx.beginPath();
  ctx.arc(96, 392, 20, 0, Math.PI * 2);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#c9a86a';
  ctx.stroke();
  poly(ctx, [[150, 386], [178, 386], [172, 412], [156, 412]], '#b8c4cc');

  // Pier lamp: glowing at dawn, or already switched off.
  strokeLine(ctx, 512, 312, 512, 392, 6, '#33475e');
  if (!changed) {
    circle(ctx, 512, 300, 26, 'rgba(255,214,106,0.35)');
    circle(ctx, 512, 300, 13, '#ffd76a');
  } else {
    circle(ctx, 512, 300, 12, '#93a7b8');
  }
  poly(ctx, [[496, 292], [512, 278], [528, 292]], '#33475e');
}

function paintMarketSquare(ctx, changed) {
  skyGradient(ctx, '#8ec9ee', '#cdeffb', '#fdf3d0', 300);
  circle(ctx, 512, 52, 24, '#ffd76a');
  paintCloud(ctx, 96, 44, 0.75, 'rgba(255,255,255,0.95)');
  paintCloud(ctx, 420, 40, 0.65, 'rgba(255,255,255,0.9)');
  // Sun-warmed plaza floor behind the stalls and fountain.
  box(ctx, 0, 296, 560, 124, '#ead9b8');

  // Back row of townhouses.
  const houses = [
    [0, 128, 118, '#f6d8a8'],
    [118, 108, 104, '#f2b8a0'],
    [338, 112, 106, '#f6e3b4'],
    [444, 128, 116, '#efc3c8'],
  ];
  for (const [x, y, w, colour] of houses) {
    box(ctx, x, y, w, 196, colour);
    poly(ctx, [[x - 6, y], [x + w / 2, y - 34], [x + w + 6, y]], '#a84a3c');
  }
  // Windows on the back row.
  for (let i = 0; i < 5; i += 1) {
    box(ctx, 24 + i * 24, 150, 14, 22, '#7fb2dd');
    box(ctx, 356 + i * 22, 138, 13, 20, '#7fb2dd');
  }
  // Shutters beside one upstairs window.
  box(ctx, 440, 152, 24, 34, '#bfe3f5');
  const shutter = changed ? '#3f9d63' : '#2e6fb7';
  box(ctx, 428, 152, 10, 34, shutter);
  box(ctx, 466, 152, 10, 34, shutter);
  strokeLine(ctx, 452, 152, 452, 186, 3, '#8a6a4a');

  // Clock tower in the middle.
  box(ctx, 248, 96, 64, 224, '#e8d9b8');
  poly(ctx, [[240, 98], [280, 40], [320, 98]], '#7a4b6e');
  circle(ctx, 280, 78, 27, '#fff8e7');
  ctx.beginPath();
  ctx.arc(280, 78, 27, 0, Math.PI * 2);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#7a4b6e';
  ctx.stroke();
  strokeLine(ctx, 280, 78, 280, 60, 4, '#33475e');
  if (!changed) strokeLine(ctx, 280, 78, 280, 96, 4, '#33475e');
  else strokeLine(ctx, 280, 78, 298, 78, 4, '#33475e');
  circle(ctx, 280, 78, 4, '#33475e');
  box(ctx, 264, 150, 32, 48, '#c9b489');
  box(ctx, 270, 158, 20, 32, '#5a4230');
  box(ctx, 266, 258, 28, 62, '#7a4b2e');

  // Bunting strung across the square; one pennant changes.
  const pennants = ['#e4572e', '#ffb454', '#3f9d63', '#2e86ab', '#e4572e', '#ffb454', '#3f9d63'];
  ctx.beginPath();
  ctx.moveTo(16, 96);
  ctx.quadraticCurveTo(150, 150, 248, 104);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#7a5a3e';
  ctx.stroke();
  for (let i = 0; i < pennants.length; i += 1) {
    const t = 0.08 + i * 0.13;
    const x = 16 + (248 - 16) * t;
    const y = 96 + 54 * Math.sin(t * Math.PI) + (104 - 96) * t;
    const colour = changed && i === 3 ? '#8e44ad' : pennants[i];
    if (changed && i === 3) continue;
    poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], colour);
  }
  ctx.beginPath();
  ctx.moveTo(312, 104);
  ctx.quadraticCurveTo(430, 150, 548, 100);
  ctx.stroke();
  for (let i = 0; i < pennants.length; i += 1) {
    const t = 0.08 + i * 0.13;
    const x = 312 + (548 - 312) * t;
    const y = 104 + 44 * Math.sin(t * Math.PI) - 4 * t;
    poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], pennants[(i + 2) % pennants.length]);
  }

  // Apple tree on the left.
  box(ctx, 48, 196, 16, 96, '#7a4b2e');
  circle(ctx, 56, 152, 46, '#4e9b47');
  circle(ctx, 26, 176, 32, '#57ab50');
  circle(ctx, 88, 176, 32, '#43913e');
  if (!changed) {
    const apples = [[34, 132], [66, 120], [84, 152], [44, 170], [70, 178], [24, 156]];
    for (const [x, y] of apples) circle(ctx, x, y, 7, '#e23b3b');
  }

  // Bakery stall with its striped awning.
  box(ctx, 36, 252, 140, 84, '#f3e2c2');
  const awningA = changed ? '#1f7a8c' : '#d64541';
  for (let i = 0; i < 7; i += 1) {
    poly(
      ctx,
      [[30 + i * 22, 252], [52 + i * 22, 252], [46 + i * 22, 214], [38 + i * 22, 214]],
      i % 2 === 0 ? awningA : '#fff6e3',
    );
  }
  box(ctx, 52, 278, 108, 10, '#a9764a');
  for (let i = 0; i < 4; i += 1) ellipse(ctx, 70 + i * 26, 272, 11, 7, '#e0a458');

  // Fruit crates in front of the stall.
  roundBox(ctx, 104, 322, 92, 44, 5, '#a9764a');
  strokeLine(ctx, 104, 344, 196, 344, 4, '#8a5f38');
  const fruit = changed ? '#7ac74f' : '#f28c38';
  const fruitRows = [[122, 318], [148, 312], [174, 318], [135, 300], [161, 300], [148, 286]];
  for (const [x, y] of fruitRows) {
    circle(ctx, x, y, 13, fruit);
    ellipse(ctx, x + 5, y - 12, 6, 3, '#4e9b47');
  }

  // Cafe umbrella and table on the right.
  strokeLine(ctx, 420, 252, 420, 344, 5, '#5a4230');
  const umbrella = changed ? '#ffd23c' : '#ff7a59';
  poly(ctx, [[356, 258], [420, 202], [484, 258], [452, 246], [420, 258], [388, 246]], umbrella);
  ellipse(ctx, 420, 336, 40, 10, '#f7f1e1');
  strokeLine(ctx, 420, 336, 420, 366, 5, '#8a6a4a');
  circle(ctx, 406, 330, 6, '#d64541');
  circle(ctx, 434, 330, 6, '#2e86ab');

  // Hanging shop sign at the far right.
  strokeLine(ctx, 486, 272, 486, 292, 4, '#5a4230');
  if (!changed) {
    circle(ctx, 486, 316, 24, '#ffb454');
    circle(ctx, 486, 316, 15, '#ffd76a');
    circle(ctx, 479, 312, 3, '#7a4b2e');
    circle(ctx, 493, 312, 3, '#7a4b2e');
    ctx.beginPath();
    ctx.arc(486, 318, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#7a4b2e';
    ctx.stroke();
  } else {
    roundBox(ctx, 462, 292, 48, 48, 8, '#33475e');
    circle(ctx, 486, 316, 14, '#f7f1e1');
    circle(ctx, 494, 310, 12, '#33475e');
  }
  box(ctx, 452, 356, 68, 34, '#c98d5f');

  // Cobblestone square.
  box(ctx, 0, 368, 560, 52, '#cbb59a');
  const stones = seededRandom(99173);
  ctx.strokeStyle = 'rgba(122,90,62,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const x = stones() * 540;
    const y = 376 + stones() * 38;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + stones() * 14, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Fountain: basin, jet and one small duck.
  ellipse(ctx, 286, 362, 92, 26, '#9db8c8');
  ellipse(ctx, 286, 356, 92, 24, '#bfe3f5');
  box(ctx, 276, 308, 20, 44, '#9db8c8');
  ellipse(ctx, 286, 310, 34, 10, '#bfe3f5');
  ctx.strokeStyle = 'rgba(90,170,220,0.9)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const jetTop = changed ? 288 : 252;
  for (const spread of [-34, -16, 0, 16, 34]) {
    ctx.beginPath();
    ctx.moveTo(286, 306);
    ctx.quadraticCurveTo(286 + spread * 0.4, jetTop, 286 + spread * 1.7, 352);
    ctx.stroke();
  }
  circle(ctx, 286, jetTop + 8, 7, '#dff4ff');
  if (!changed) {
    ellipse(ctx, 330, 350, 17, 11, '#ffd23c');
    circle(ctx, 344, 340, 9, '#ffd23c');
    poly(ctx, [[351, 340], [362, 343], [351, 347]], '#f28c38');
    circle(ctx, 346, 338, 2, '#33475e');
  }
}

function paintPine(ctx, x, y, scale, snowy) {
  box(ctx, x - 5 * scale, y, 10 * scale, 26 * scale, '#4a3428');
  const tiers = [[52, 0], [42, -38], [30, -72]];
  for (const [half, dy] of tiers) {
    poly(
      ctx,
      [[x - half * scale, y + dy * scale], [x + half * scale, y + dy * scale], [x, y + (dy - 52) * scale]],
      '#1e4d3a',
    );
    if (snowy) {
      poly(
        ctx,
        [
          [x - half * 0.55 * scale, y + (dy - 24) * scale],
          [x + half * 0.55 * scale, y + (dy - 24) * scale],
          [x, y + (dy - 52) * scale],
        ],
        'rgba(240,248,255,0.92)',
      );
    }
  }
}

function paintObservatoryNight(ctx, changed) {
  skyGradient(ctx, '#101d42', '#1d3263', '#33507e', 320);
  const stars = seededRandom(424242);
  for (let i = 0; i < 130; i += 1) {
    const x = stars() * 560;
    const y = stars() * 300;
    const r = 0.8 + stars() * 1.7;
    circle(ctx, x, y, r, `rgba(255,255,255,${0.45 + stars() * 0.55})`);
  }

  // Comet with a long tail, present on one side only.
  if (!changed) {
    const tail = ctx.createLinearGradient(96, 34, 168, 82);
    tail.addColorStop(0, 'rgba(143,208,255,0)');
    tail.addColorStop(1, 'rgba(191,227,245,0.85)');
    ctx.strokeStyle = tail;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(96, 34);
    ctx.lineTo(158, 74);
    ctx.stroke();
    circle(ctx, 162, 78, 10, '#eaf7ff');
    circle(ctx, 162, 78, 6, '#ffffff');
  }

  // Ringed planet; the ring vanishes on the right.
  circle(ctx, 322, 96, 19, '#e8b07d');
  ellipse(ctx, 315, 90, 12, 5, '#d99a5f');
  if (!changed) {
    ctx.beginPath();
    ctx.ellipse(322, 100, 36, 10, -0.32, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#f2d5a0';
    ctx.stroke();
    circle(ctx, 322, 96, 19, '#e8b07d');
    ctx.beginPath();
    ctx.ellipse(322, 100, 36, 10, -0.32, Math.PI * 0.05, Math.PI * 0.95);
    ctx.stroke();
  }

  // A bright little cluster that only one panel can see.
  if (changed) {
    const cluster = [[222, 138], [244, 126], [254, 152], [232, 164], [262, 138]];
    for (const [x, y] of cluster) {
      strokeLine(ctx, x - 8, y, x + 8, y, 2.5, '#cfeaff');
      strokeLine(ctx, x, y - 8, x, y + 8, 2.5, '#cfeaff');
      circle(ctx, x, y, 3.4, '#ffffff');
    }
  }

  // Moon: full and smiling, or a slim crescent.
  if (!changed) {
    circle(ctx, 478, 70, 34, 'rgba(255,240,190,0.25)');
    circle(ctx, 478, 70, 27, '#fdf3c9');
    circle(ctx, 466, 60, 6, '#ecd9a0');
    circle(ctx, 490, 82, 5, '#ecd9a0');
    circle(ctx, 486, 56, 4, '#ecd9a0');
  } else {
    circle(ctx, 478, 70, 27, '#fdf3c9');
    circle(ctx, 494, 60, 24, '#16264e');
  }

  // Snowy hills and ground.
  poly(ctx, [[0, 330], [120, 282], [280, 322], [420, 288], [560, 326], [560, 420], [0, 420]], '#dfeaf5');
  poly(ctx, [[0, 372], [180, 344], [380, 368], [560, 348], [560, 420], [0, 420]], '#f4f9fd');
  // Winding path from the cabin door.
  poly(ctx, [[452, 420], [478, 420], [468, 356], [458, 356]], '#c9d8e6');

  // Observatory building and dome.
  box(ctx, 84, 252, 150, 96, '#8d7a68');
  box(ctx, 84, 252, 150, 14, '#77634f');
  for (let i = 0; i < 4; i += 1) box(ctx, 100 + i * 34, 292, 18, 26, '#ffd76a');
  ctx.beginPath();
  ctx.arc(150, 252, 72, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#b8c4cc';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(150, 252, 72, Math.PI, 0);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#8fa3b0';
  ctx.stroke();
  if (!changed) {
    // Open slit with the telescope raised through it.
    poly(ctx, [[196, 252], [214, 196], [238, 204], [222, 252]], '#22344f');
  } else {
    poly(ctx, [[196, 252], [214, 196], [238, 204], [222, 252]], '#9db8c8');
    strokeLine(ctx, 214, 196, 222, 252, 3, '#7d97a8');
  }
  // Brass telescope, aimed high or resting low.
  const tipY = changed ? 252 : 214;
  const tube = changed ? '#7d97a8' : '#c9962e';
  strokeLine(ctx, 214, 268, 262, tipY, 15, tube);
  strokeLine(ctx, 252, tipY + 4, 268, tipY - 2, 19, changed ? '#5f7d90' : '#a87c22');
  strokeLine(ctx, 214, 268, 196, 300, 6, '#5a4230');
  strokeLine(ctx, 214, 268, 232, 300, 6, '#5a4230');
  circle(ctx, 214, 268, 9, '#5a4230');

  // Keeper's cabin on the right.
  box(ctx, 372, 262, 128, 92, '#7a4b2e');
  poly(ctx, [[360, 264], [436, 216], [512, 264]], '#5a3822');
  poly(ctx, [[360, 264], [436, 216], [512, 264], [496, 264], [436, 228], [376, 264]], '#f4f9fd');
  box(ctx, 402, 252, 34, 40, '#5a4230');
  box(ctx, 406, 256, 26, 32, changed ? '#33475e' : '#ffd76a');
  strokeLine(ctx, 419, 256, 419, 288, 3, '#5a4230');
  strokeLine(ctx, 406, 272, 432, 272, 3, '#5a4230');
  box(ctx, 452, 296, 30, 58, '#4a3428');
  circle(ctx, 475, 326, 3.5, '#ffd76a');
  if (!changed) {
    ctx.beginPath();
    ctx.arc(466, 318, 13, 0, Math.PI * 2);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#2e7d4f';
    ctx.stroke();
    circle(ctx, 456, 308, 4, '#e23b3b');
    circle(ctx, 476, 310, 4, '#e23b3b');
    circle(ctx, 466, 330, 4, '#e23b3b');
  }
  // Chimney smoke curls.
  circle(ctx, 486, 222, 9, 'rgba(230,238,248,0.8)');
  circle(ctx, 498, 206, 12, 'rgba(230,238,248,0.65)');
  circle(ctx, 514, 188, 15, 'rgba(230,238,248,0.5)');
  box(ctx, 476, 230, 18, 26, '#8d7a68');

  // Pines; the big one wears snow on one side only.
  paintPine(ctx, 64, 356, 1.05, !changed);
  paintPine(ctx, 540, 352, 0.9, true);
  paintPine(ctx, 352, 340, 0.62, true);

  // Path lamps guiding the way home.
  for (const [x, y] of [[322, 338], [392, 372]]) {
    strokeLine(ctx, x, y + 12, x, y + 44, 5, '#33475e');
    const lit = !(changed && x === 322);
    if (lit) circle(ctx, x, y, 22, 'rgba(255,214,106,0.32)');
    circle(ctx, x, y, 10, lit ? '#ffd76a' : '#93a7b8');
    poly(ctx, [[x - 13, y - 8], [x, y - 20], [x + 13, y - 8]], '#33475e');
  }

  // A snowman keeping watch.
  circle(ctx, 268, 388, 20, '#ffffff');
  circle(ctx, 268, 356, 14, '#ffffff');
  circle(ctx, 263, 352, 2.4, '#33475e');
  circle(ctx, 273, 352, 2.4, '#33475e');
  poly(ctx, [[268, 356], [284, 359], [268, 361]], '#f28c38');
  strokeLine(ctx, 254, 384, 234, 368, 4, '#7a4b2e');
  strokeLine(ctx, 282, 384, 302, 366, 4, '#7a4b2e');
}

const PAINTERS = {
  harbor: paintHarborDawn,
  market: paintMarketSquare,
  observatory: paintObservatoryNight,
};

export function paintScene(ctx, sceneId, changed) {
  const painter = PAINTERS[sceneId] || paintHarborDawn;
  painter(ctx, changed);
}
