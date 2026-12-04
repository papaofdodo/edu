const missionEffects = (() => {
  const launchDelay = 7;
  const flightFrames = 36;
  const skyTones = [
    null,
    ['#a1549d', '#ffc5e8'],
    ['#358064', '#7eeecb'],
    ['#675fc5', '#bbc0ff'],
    ['#b47a54', '#ffce8a'],
    ['#3085aa', '#8fe8fb'],
    ['#a45667', '#ff9eab'],
  ];
  let starSprite;

  function tintSky(canvas, width, height, step) {
    const tone = skyTones[step % skyTones.length];
    if (!tone) return;
    const [color, glow] = tone;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = .70;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = .22;
    const mist = ctx.createRadialGradient(width * .82, height * .80, 0,
      width * .82, height * .80, Math.max(width, height) * .68);
    mist.addColorStop(0, `${glow}a0`);
    mist.addColorStop(1, `${glow}00`);
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function makeStarSprite() {
    const image = document.createElement('canvas');
    image.width = image.height = 100;
    const ctx = image.getContext('2d');
    ctx.translate(50, 50);
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 49);
    halo.addColorStop(0, '#fff5b7');
    halo.addColorStop(.46, '#ffc65d6e');
    halo.addColorStop(1, '#ff9c3500');
    ctx.fillStyle = halo;
    ctx.fillRect(-50, -50, 100, 100);
    ctx.beginPath();
    for (let corner = 0; corner < 10; corner++) {
      const angle = corner * Math.PI / 5 - Math.PI / 2;
      const radius = corner % 2 ? 13 : 28;
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    ctx.closePath();
    const body = ctx.createLinearGradient(0, -22, 0, 29);
    body.addColorStop(0, '#fffcee');
    body.addColorStop(.45, '#ffe48a');
    body.addColorStop(1, '#ffb647');
    ctx.fillStyle = body;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.3;
    ctx.strokeStyle = '#fff5cd';
    ctx.stroke();
    return image;
  }

  class StarFlight {
    constructor(x, y, target, onArrival) {
      this.elapsed = 0;
      this.onArrival = onArrival;
      this.retarget(x, y, target);
      starSprite ??= makeStarSprite();
    }

    retarget(x, y, target) {
      this.x = x;
      this.y = y;
      this.dx = target.x - x;
      this.dy = target.y - y;
      const distance = Math.hypot(this.dx, this.dy) || 1;
      const curve = Math.min(25, distance * .10);
      this.bendX = -this.dy / distance * curve;
      this.bendY = this.dx / distance * curve;
      this.orientation = Math.atan2(this.dy, this.dx) + Math.PI / 2;
    }

    at(progress) {
      const travel = progress * (1.24 - .24 * progress);
      const bend = Math.sin(travel * Math.PI * 2);
      return [this.x + this.dx * travel + this.bendX * bend,
        this.y + this.dy * travel + this.bendY * bend];
    }

    draw(ctx, frames) {
      this.elapsed += frames;
      if (this.elapsed < launchDelay) return false;
      if (this.elapsed >= launchDelay + flightFrames) return true;
      const progress = (this.elapsed - launchDelay) / flightFrames;
      const [x, y] = this.at(progress);
      const tail = Math.max(0, progress - .29);
      const [tailX, tailY] = this.at(tail);
      ctx.save();
      if (progress > .015) {
        const flame = ctx.createLinearGradient(tailX, tailY, x, y);
        flame.addColorStop(0, '#ffae3f00');
        flame.addColorStop(.62, '#ffb75075');
        flame.addColorStop(1, '#fff3bc');
        ctx.lineCap = 'round';
        ctx.lineWidth = 4.2;
        ctx.strokeStyle = flame;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(...this.at((progress + tail) / 2));
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      for (let index = 1; index <= 5; index++) {
        const ringProgress = progress - index * .054;
        if (ringProgress <= 0) break;
        const [ringX, ringY] = this.at(ringProgress);
        ctx.globalAlpha = .77 - index * .115;
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = index < 3 ? '#ffe5a2' : '#ffb554';
        ctx.beginPath();
        ctx.ellipse(ringX, ringY, 7 + index * 1.7, 3 + index * .68, this.orientation, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const size = 49 - progress * 19 + Math.sin(Math.PI * progress) * 8;
      ctx.translate(x, y);
      ctx.rotate(progress * 1.5);
      ctx.drawImage(starSprite, -size / 2, -size / 2, size, size);
      ctx.restore();
      return false;
    }
  }

  return {StarFlight, tintSky};
})();
