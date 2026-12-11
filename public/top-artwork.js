(function () {
  const GOLD = '#d9bc83';
  const WHITE = '#f6f1e8';

  function lines(ctx, text, x, y, width, fontSize, maxLines, color = WHITE) {
    ctx.fillStyle = color;
    ctx.font = `500 ${fontSize}px "Avenir Next", "Segoe UI", sans-serif`;
    const characters = Array.from(text);
    for (let line = 0; line < maxLines && characters.length; line++) {
      let output = '';
      while (characters.length && ctx.measureText(output + characters[0]).width <= width) {
        output += characters.shift();
      }
      if (characters.length && line === maxLines - 1) {
        while (output && ctx.measureText(`${output}…`).width > width) output = output.slice(0, -1);
        output += '…';
      } else if (characters.length && output.includes(' ') && characters[0] !== ' ') {
        const split = output.lastIndexOf(' ');
        characters.unshift(...Array.from(output.slice(split + 1)));
        output = output.slice(0, split);
      }
      while (characters[0] === ' ') characters.shift();
      ctx.fillText(output, x, y + line * fontSize * 1.3);
    }
  }

  function poster(ctx, image, x, y, width, height) {
    ctx.save();
    ctx.shadowColor = '#00000066';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#242a31';
    ctx.fillRect(x, y, width, height);
    ctx.restore();
    if (image) {
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const sw = width / scale;
      const sh = height / scale;
      ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2,
        sw, sh, x, y, width, height);
    } else {
      lines(ctx, 'SIN CARTEL', x + 12, y + height / 2, width - 24, 16, 1, '#a8a6a0');
    }
    ctx.strokeStyle = '#ead3a855';
    ctx.strokeRect(x, y, width, height);
  }

  function filigree(ctx, x, y, scaleX, scaleY) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scaleX, scaleY);
    const gold = ctx.createLinearGradient(0, 0, 360, 460);
    gold.addColorStop(0, '#e8c47e15');
    gold.addColorStop(0.45, '#e8c47e40');
    gold.addColorStop(1, '#e8c47e08');
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(12, 10);
    ctx.bezierCurveTo(160, 20, 20, 180, 158, 230);
    ctx.bezierCurveTo(264, 268, 292, 170, 218, 156);
    ctx.bezierCurveTo(162, 145, 164, 222, 230, 252);
    ctx.bezierCurveTo(326, 300, 234, 390, 350, 448);
    ctx.moveTo(12, 10);
    ctx.bezierCurveTo(100, 75, 20, 210, 140, 270);
    ctx.bezierCurveTo(208, 304, 230, 358, 216, 420);
    ctx.stroke();
    for (const [leafX, leafY, angle] of [[74, 106, -0.5], [108, 200, 0.4], [273, 310, -0.3], [220, 378, 0.7]]) {
      ctx.save();
      ctx.translate(leafX, leafY);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-40, -10, -48, -44, -30, -66);
      ctx.bezierCurveTo(-6, -50, 8, -24, 0, 0);
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(34, 2, 58, -18, 54, -44);
      ctx.bezierCurveTo(22, -42, 4, -22, 0, 0);
      ctx.stroke();
      ctx.restore();
    }
    for (const [lightX, lightY] of [[92, 75], [235, 246], [302, 388]]) {
      const glow = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, 80);
      glow.addColorStop(0, '#e9b65b20');
      glow.addColorStop(1, '#e9b65b00');
      ctx.fillStyle = glow;
      ctx.fillRect(lightX - 80, lightY - 80, 160, 160);
      ctx.strokeStyle = '#f3d9a06b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lightX - 5, lightY);
      ctx.lineTo(lightX + 5, lightY);
      ctx.moveTo(lightX, lightY - 5);
      ctx.lineTo(lightX, lightY + 5);
      ctx.stroke();
      ctx.strokeStyle = gold;
    }
    ctx.restore();
  }

  function clapperboard(ctx, x, y, width) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width / 112, width / 112);
    const body = ctx.createLinearGradient(4, 42, 108, 106);
    body.addColorStop(0, '#42505b');
    body.addColorStop(0.45, '#26333e');
    body.addColorStop(1, '#121b24');
    ctx.fillStyle = body;
    ctx.strokeStyle = '#d9bc83b3';
    ctx.lineWidth = 1.5;
    ctx.save();
    ctx.shadowColor = '#00000066';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.beginPath();
    ctx.roundRect(4, 40, 104, 66, 6);
    ctx.fill();
    ctx.restore();
    ctx.stroke();
    ctx.strokeStyle = '#e6d6b766';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(15, 77);
    ctx.lineTo(97, 77);
    ctx.moveTo(15, 96);
    ctx.lineTo(97, 96);
    ctx.moveTo(74, 62);
    ctx.lineTo(74, 96);
    ctx.stroke();
    ctx.fillStyle = '#e6d6b7b3';
    ctx.font = '600 6px "Avenir Next", "Segoe UI", sans-serif';
    ctx.fillText('ESCENA', 16, 69);
    ctx.fillText('TOMA', 80, 69);
    ctx.fillText('MIS FAVORITAS', 16, 89);
    for (const opened of [false, true]) {
      ctx.save();
      ctx.translate(4, 42);
      if (opened) ctx.rotate(-0.21);
      const top = opened ? -20 : 0;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(0, top, 104, 17, 2);
      ctx.clip();
      ctx.fillStyle = '#17212b';
      ctx.fillRect(0, top, 104, 17);
      const ivory = ctx.createLinearGradient(0, top, 0, top + 17);
      ivory.addColorStop(0, '#fff8e9');
      ivory.addColorStop(1, '#cebea0');
      ctx.fillStyle = ivory;
      for (let stripe = -20; stripe < 130; stripe += 30) {
        ctx.beginPath();
        ctx.moveTo(stripe, top);
        ctx.lineTo(stripe + 15, top);
        ctx.lineTo(stripe + (opened ? 27 : 3), top + 17);
        ctx.lineTo(stripe + (opened ? 12 : -12), top + 17);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#e6d6b7b3';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(0, top, 104, 17, 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.roundRect(5, 39, 11, 24, 3);
    ctx.fill();
    ctx.fillStyle = '#26333e';
    ctx.beginPath();
    ctx.arc(10.5, 44, 2, 0, Math.PI * 2);
    ctx.arc(10.5, 58, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw(canvas, { format, size, year, author, films, images }) {
    const story = format === 'story';
    canvas.width = story ? 1080 : 1600;
    canvas.height = story ? 1920 : 1000;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#243340');
    gradient.addColorStop(0.55, '#141b25');
    gradient.addColorStop(1, '#30251f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    for (const [x, y, radius, color] of [
      [width * 0.9, height * 0.06, width * 0.75, '#d8a45638'],
      [width * 0.05, height * 0.8, width * 0.7, '#8470b52b']
    ]) {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, color);
      glow.addColorStop(1, '#00000000');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    }
    const ornamentScale = story ? 1 : 0.8;
    filigree(ctx, width - 48, 48, -ornamentScale, ornamentScale);
    filigree(ctx, 48, height - 48, ornamentScale, -ornamentScale);
    ctx.strokeStyle = '#d9bc831c';
    ctx.lineWidth = 1;
    ctx.strokeRect(36, 36, width - 72, height - 72);
    for (const radius of [160, 190, 220]) {
      ctx.beginPath();
      ctx.arc(width - 50, 45, radius, Math.PI * 0.1, Math.PI * 0.95);
      ctx.stroke();
    }
    const margin = story ? 76 : 80;
    const headerY = story ? 195 : 90;
    ctx.fillStyle = WHITE;
    ctx.font = `400 ${story ? 108 : 82}px Georgia, serif`;
    const title = `Top ${size}`;
    const titleY = headerY + (story ? 112 : 90);
    const clapperWidth = story ? 104 : 84;
    ctx.fillText(title, margin + clapperWidth + 26, titleY);
    clapperboard(ctx, margin, titleY - (story ? 98 : 79), clapperWidth);
    ctx.fillStyle = GOLD;
    ctx.font = `400 ${story ? 108 : 82}px Georgia, serif`;
    ctx.textAlign = 'right';
    ctx.fillText(year || '—', width - margin, headerY + (story ? 112 : 90));
    ctx.textAlign = 'left';
    lines(ctx, 'Mi top de pelis del año', margin, headerY + (story ? 172 : 137), width - margin * 2, 25, 1, '#b9b9b5');
    const accent = ctx.createLinearGradient(margin, 0, width - margin, 0);
    accent.addColorStop(0, '#e8c47e');
    accent.addColorStop(0.35, '#d9bc8355');
    accent.addColorStop(1, '#d9bc8300');
    ctx.fillStyle = accent;
    ctx.fillRect(margin, headerY + (story ? 210 : 170), width - margin * 2, 2);

    for (let index = 0; index < size; index++) {
      const film = films[index];
      let x, y, pw, ph, tx, ty, tw, font;
      if (story) {
        const twoColumns = size === 10;
        x = margin + (twoColumns ? index % 2 * 480 : 0);
        y = 450 + (twoColumns ? Math.floor(index / 2) : index) * 248;
        pw = twoColumns ? 138 : 158;
        ph = twoColumns ? 207 : 224;
        tx = x + pw + 24;
        ty = y + 40;
        tw = twoColumns ? 270 : 640;
        font = twoColumns ? 27 : 36;
      } else {
        const twoRows = size === 10;
        x = margin + index % 5 * 294;
        y = 300 + Math.floor(index / 5) * 280;
        pw = twoRows ? 132 : 248;
        ph = twoRows ? 198 : 360;
        tx = twoRows ? x + 148 : x;
        ty = twoRows ? y + 32 : y + 405;
        tw = twoRows ? 130 : 258;
        font = twoRows ? 22 : 28;
      }
      poster(ctx, film ? images.get(film.key) : null, x, y, pw, ph);
      const rankSize = story ? 28 : 23;
      ctx.fillStyle = index === 0 ? GOLD : '#d9bc831a';
      ctx.beginPath();
      ctx.roundRect(tx - 4, ty - rankSize - 7, story ? 66 : 58, rankSize + 20, 7);
      ctx.fill();
      lines(ctx, String(index + 1).padStart(2, '0'), tx + 8, ty, tw, rankSize, 1, index === 0 ? '#202731' : GOLD);
      lines(ctx, film?.title || 'Tu próxima favorita', tx, ty + (story ? 52 : 38), tw, font,
        story ? (size === 10 ? 4 : 3) : (size === 10 ? 5 : 2), film ? WHITE : '#92948f');
    }
    const footerY = story ? 1744 : 918;
    ctx.strokeStyle = '#d9bc8344';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin, footerY - 38);
    ctx.lineTo(width - margin, footerY - 38);
    ctx.stroke();
    lines(ctx, author || 'Una selección personal', margin, footerY, width - margin * 2 - 280, 24, 1, GOLD);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#aaa9a4';
    ctx.font = '20px "Avenir Next", "Segoe UI", sans-serif';
    ctx.fillText('FA EXPLORER', width - margin, footerY);
    ctx.textAlign = 'left';
  }

  window.topArtwork = { draw };
}());
