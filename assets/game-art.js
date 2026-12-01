const spaceArt = (() => {
  const TAU = Math.PI * 2;
  const orbColors = [
    ['#ffd7f1', '#ff94cd', '#df58a1'], ['#cef5ff', '#71dcff', '#369fe8'],
    ['#fffbc4', '#ffe86f', '#f3b234'], ['#d4ffdc', '#8df6be', '#3dcc94'],
    ['#eee2ff', '#c9abff', '#9367e7'], ['#fff0d6', '#ffc39e', '#fc8b68']
  ];
  const sparkColors = ['#ffda8b', '#98f4e8', '#d4baff', '#98caff'];
  const inflowPaths = [
    [-95, -73, -47, -81, -14, -17], [101, -18, 68, -12, 22, 4], [-45, 96, -56, 62, -8, 22]
  ];
  const portalImage = new Image();
  portalImage.decoding = 'async';
  portalImage.fetchPriority = 'low';
  portalImage.src = 'assets/black-hole-guide-gold.webp';
  const portalArtwork = {source: portalImage, size: 216};
  let sprites;
  let fallbackPortal;

  function sizeCanvas(canvas, ctx, width, height, density, pixelBudget) {
    const ratio = Math.min(density, 2560 / Math.max(width, height), Math.sqrt(pixelBudget / (width * height)));
    canvas.width = Math.max(1, Math.floor(width * ratio));
    canvas.height = Math.max(1, Math.floor(height * ratio));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  }

  function disk(ctx, x, y, radius, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }

  function radial(ctx, x, y, radius, stops) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    return gradient;
  }

  function paintBackdrop(canvas, width, height, playing, dust) {
    const ctx = canvas.getContext('2d', {alpha: false});
    if (!ctx) return;
    sizeCanvas(canvas, ctx, width, height, 1, 900_000);
    ctx.fillStyle = playing ? '#16264c' : '#090c22';
    ctx.fillRect(0, 0, width, height);

    const span = Math.max(width, height);
    const clouds = playing ? [
      [.16, .86, .58, '#343659'], [.95, .62, .52, '#1f465c'], [.5, .45, .48, '#18274e']
    ] : [
      [.77, .24, .69, '#202a5a'], [.14, .88, .52, '#1b1741'], [.56, .58, .36, '#151e47']
    ];
    for (const [x, y, radius, color] of clouds) {
      ctx.fillStyle = radial(ctx, x * width, y * height, radius * span, [[0, color], [1, 'transparent']]);
      ctx.fillRect(0, 0, width, height);
    }
    if (playing && dust?.complete && dust.naturalWidth) {
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = .86;
      ctx.drawImage(dust, 0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
    }

    // 같은 화면에서 별의 위치를 유지해 크기 변경 중 깜빡임을 줄인다.
    let seed = 489734;
    const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    const starCount = Math.min(220, Math.max(85, Math.round(width * height / 6100)));
    const colors = ['#9caeea', '#d4deff', '#85cddc', '#ffdeb3'];
    for (let i = 0; i < starCount; i++) {
      const x = random() * width, y = random() * height;
      const size = random();
      const color = colors[i % colors.length];
      ctx.globalAlpha = .24 + random() * .50;
      if (i % 19 === 0) {
        disk(ctx, x, y, 10, radial(ctx, x, y, 10, [[0, `${color}90`], [1, `${color}00`]]));
        ctx.fillStyle = color;
        ctx.fillRect(x - 4, y - .4, 8, .8);
        ctx.fillRect(x - .4, y - 5, .8, 10);
      }
      disk(ctx, x, y, .38 + size * size * 1.07, color);
    }
    ctx.globalAlpha = 1;
  }

  function sprite(size, paint) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    sizeCanvas(canvas, ctx, size, size, 1.5, 160_000);
    ctx.translate(size / 2, size / 2);
    paint(ctx);
    return {source: canvas, size};
  }

  function paintOrb(ctx, [light, body, rim]) {
    disk(ctx, 0, 0, 50, radial(ctx, 0, 0, 50, [[.6, `${body}79`], [.78, `${body}28`], [1, `${body}00`]]));
    disk(ctx, 0, 0, 34, radial(ctx, -15, -21, 62, [[0, '#fffefb'], [.29, light], [.63, body], [.91, rim], [1, body]]));
    ctx.beginPath();
    ctx.arc(0, 0, 33, 0, TAU);
    const edge = ctx.createLinearGradient(-24, -28, 21, 28);
    for (const [offset, color] of [[0, '#fffffff2'], [.42, light], [.68, `${light}58`], [1, `${light}f0`]]) edge.addColorStop(offset, color);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-11, -19, 10, 3, -.56, 0, TAU);
    ctx.fillStyle = '#ffffffa6';
    ctx.fill();
    disk(ctx, 22, 14, 1.7, '#ffffffc9');
  }

  function paintPortalRings(ctx) {
    disk(ctx, 0, 0, 118, radial(ctx, 0, 0, 118, [[.35, '#a6602200'], [.56, '#d5994864'], [.75, '#a460274c'], [1, '#bd793b00']]));
    ctx.rotate(-.31);
    for (const [rx, ry, start, end, color, width] of [
      [111, 73, 0, TAU, '#d17f364d', 1], [99, 67, 0, TAU, '#e6aa6076', 2],
      [90, 61, 0, TAU, '#f3bf7889', 1], [81, 56, 0, TAU, '#e8a94ff0', 2],
      [100, 68, .12, 2.65, '#ffd79b85', 2], [99, 67, 2.95, 4.7, '#ffe1aeb6', 2],
      [109, 72, 3.3, 4.89, '#efb26982', 1], [85, 59, .32, 2.33, '#ffe0a6df', 2]
    ]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, start, end);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    disk(ctx, 87, 33, 2.2, '#fff0c7');
    disk(ctx, -76, -42, 2.0, '#ffe0a3');
    disk(ctx, -70, 54, 1.45, '#f6bf74');
  }

  function paintPortalCore(ctx) {
    disk(ctx, 0, 0, 66, radial(ctx, 0, 0, 66, [[.62, '#7a4e26'], [.81, '#d6a457'], [.89, '#ffd895'], [.93, '#b9793b8a'], [1, '#b9793b00']]));
    disk(ctx, 0, 0, 55, radial(ctx, -6, -8, 63, [[0, '#06050a'], [.64, '#0b0811'], [.84, '#241519'], [1, '#623b20']]));
    for (const [start, end, color, width] of [[3.3, 5.35, '#fff0c2', 2.8], [.32, 2.45, '#f8bc72', 2]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(0, 0, 56, start, end);
      ctx.stroke();
    }
    ctx.strokeStyle = '#d69d5478';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(1, 0, 39, 31, -.3, .1, 4.35);
    ctx.stroke();
    disk(ctx, 0, 0, 24, radial(ctx, 0, 0, 24, [[0, '#d99b5440'], [1, '#ba773500']]));
    ctx.fillStyle = '#ffdb9c';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(1.5, -2, 8, 0);
    ctx.quadraticCurveTo(1.5, 2, 0, 10);
    ctx.quadraticCurveTo(-1.5, 2, -8, 0);
    ctx.quadraticCurveTo(-1.5, -2, 0, -10);
    ctx.fill();
  }

  function paintSpark(ctx, color) {
    disk(ctx, 0, 0, 12, radial(ctx, 0, 0, 12, [[0, `${color}8a`], [1, `${color}00`]]));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(2, -2, 9, 0);
    ctx.quadraticCurveTo(2, 2, 0, 11);
    ctx.quadraticCurveTo(-2, 2, -9, 0);
    ctx.quadraticCurveTo(-2, -2, 0, -11);
    ctx.fill();
    disk(ctx, 0, 0, 1.7, '#fff9eb');
  }

  function getSprites() {
    return sprites ??= {
      orbs: orbColors.map(colors => sprite(100, ctx => paintOrb(ctx, colors))),
      sparks: sparkColors.map(color => sprite(26, ctx => paintSpark(ctx, color))),
      mote: sprite(18, ctx => disk(ctx, 0, 0, 8, radial(ctx, 0, 0, 8, [[0, '#ebdfff'], [.3, '#c4aeffbd'], [1, '#b39aff00']]))),
    };
  }

  function drawSprite(ctx, {source, size}, x, y, scale = 1) {
    const width = size * scale;
    ctx.drawImage(source, x - width / 2, y - width / 2, width, width);
  }

  function drawPortal(ctx, x, y, rotation, pulse, charge) {
    const scale = 1 + pulse + charge * .09;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    if (portalImage.complete && portalImage.naturalWidth) {
      drawSprite(ctx, portalArtwork, 0, 0, scale);
    } else {
      const {rings, core} = fallbackPortal ??= {
        rings: sprite(240, paintPortalRings),
        core: sprite(136, paintPortalCore),
      };
      drawSprite(ctx, rings, 0, 0, scale);
      ctx.rotate(-rotation);
      drawSprite(ctx, core, 0, 0, 1 + pulse * .55);
    }
    ctx.restore();
  }

  function curvePoint(start, control, end, t) {
    const rest = 1 - t;
    return rest * rest * start + 2 * t * rest * control + t * t * end;
  }

  function drawPortalInflow(ctx, x, y, rotation, scale, time, strength) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    inflowPaths.forEach(([sx, sy, cx, cy, ex, ey], lane) => {
      const head = (time + lane * .31) % 1;
      const tail = Math.max(0, head - .18);
      const mx = curvePoint(sx, cx, ex, head);
      const my = curvePoint(sy, cy, ey, head);
      ctx.beginPath();
      ctx.moveTo(curvePoint(sx, cx, ex, tail), curvePoint(sy, cy, ey, tail));
      const mid = (head + tail) / 2;
      ctx.lineTo(curvePoint(sx, cx, ex, mid), curvePoint(sy, cy, ey, mid));
      ctx.lineTo(mx, my);
      const alpha = strength * Math.min(1, head * 9, (1 - head) * 7);
      ctx.globalAlpha = alpha * .46;
      ctx.strokeStyle = '#f9a13e';
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffe7a2';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      disk(ctx, mx, my, 2.15, '#fff5c8');
    });
    ctx.restore();
  }

  return {TAU, sizeCanvas, paintBackdrop, getSprites, drawSprite, drawPortal, drawPortalInflow};
})();
