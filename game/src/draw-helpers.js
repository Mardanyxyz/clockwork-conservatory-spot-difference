// Small canvas drawing helpers shared by every painted scene.
// All coordinates live in the panel's logical 600 x 352 space, so a
// difference hotspot means the same thing on both panels.

export const PANEL_WIDTH = 600;
export const PANEL_HEIGHT = 352;

export function roundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function fillRounded(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  roundedRect(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, colour, rotation = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, colour, width = 3, cap = 'round') {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function polygon(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function label(ctx, text, x, y, size, colour, align = 'center', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function verticalGradient(ctx, top, bottom, height = PANEL_HEIGHT) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  return gradient;
}

export function radialGlow(ctx, x, y, r, inner, outer) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Deterministic pseudo-random numbers: the same seed paints the same
// stars, leaves and bubbles on both panels, every single frame.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function leaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.55, -size * 0.42, size, 0);
  ctx.quadraticCurveTo(size * 0.55, size * 0.42, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,60,35,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(size - 3, 0);
  ctx.stroke();
  ctx.restore();
}

export function flower(ctx, x, y, r, petal, centre, petals = 6) {
  for (let i = 0; i < petals; i += 1) {
    const a = (i / petals) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.58, r * 0.38, petal, a);
  }
  circle(ctx, x, y, r * 0.42, centre);
  circle(ctx, x - r * 0.12, y - r * 0.12, r * 0.13, 'rgba(255,255,255,0.55)');
}

export function gear(ctx, x, y, r, teeth, colour, holeColour, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = colour;
  for (let i = 0; i < teeth; i += 1) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(r * 0.78, -r * 0.16, r * 0.34, r * 0.32);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = holeColour;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function star(ctx, x, y, r, colour, rotation = -Math.PI / 2) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const a = rotation + (i / 10) * Math.PI * 2;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function softShadow(ctx, x, y, rx, ry, alpha = 0.22) {
  ellipse(ctx, x, y, rx, ry, `rgba(10,18,28,${alpha})`);
}
