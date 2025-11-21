let mode = localStorage.getItem('rh_theme') || 'dark';

function applyTheme() {
  const r = document.documentElement.style;
  if (mode === 'light') {
    r.setProperty('--bg', '#f6f7fb'); r.setProperty('--text', '#0b1021'); r.setProperty('--muted', '#4b5563'); r.setProperty('--card', '#ffffff'); r.setProperty('--border', '#e5e7eb');
  } else {
    r.setProperty('--bg', '#0b1021'); r.setProperty('--text', '#e5e7eb'); r.setProperty('--muted', '#9aa0aa'); r.setProperty('--card', '#12172b'); r.setProperty('--border', '#2a3144');
  }
}

function svgDecor(style, w, h, a, b) {
  if (style === 'aurora') {
    const s = [];
    for (let i = 0; i < 6; i++) {
      const rx = Math.floor(w * (0.15 + Math.random() * 0.7));
      const ry = Math.floor(h * (0.15 + Math.random() * 0.7));
      const cx = Math.floor(Math.random() * w);
      const cy = Math.floor(Math.random() * h);
      const color = i % 2 ? a : b;
      s.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}" opacity="0.08"/>`);
    }
    return s.join('');
  }
  if (style === 'waves') {
    const path = [];
    for (let k = 0; k < 3; k++) {
      const amp = 12 + k * 6;
      const y0 = h * (0.65 + k * 0.08);
      const color = k % 2 ? a : b;
      let d = `M 0 ${y0}`;
      for (let x = 0; x <= w; x += 24) {
        const y = y0 + Math.sin(x / 40 + k) * amp;
        d += ` L ${x} ${y}`;
      }
      path.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="2" opacity="0.35"/>`);
    }
    return path.join('');
  }
  if (style === 'grid') {
    const lines = [];
    for (let x = 0; x <= w; x += 40) lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${a}" opacity="0.12"/>`);
    for (let y = 0; y <= h; y += 40) lines.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${b}" opacity="0.12"/>`);
    return lines.join('');
  }
  if (style === 'glass') {
    const gw = Math.floor(w * 0.6);
    const gh = Math.floor(h * 0.5);
    return `<rect x="32" y="${Math.floor(h*0.25)}" width="${gw}" height="${gh}" rx="24" fill="#ffffff" opacity="0.08"/>`;
  }
  return '';
}

function svgData({ w, h, a, b, title, subtitle, emoji, style }) {
  const gId = 'g' + Math.random().toString(36).slice(2);
  const font = 'system-ui, -apple-system, Segoe UI, Roboto, Arial';
  const titleSize = Math.max(24, Math.floor(h * 0.12));
  const subSize = Math.max(16, Math.floor(h * 0.06));
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="${gId}" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="${a}"/>
      <stop offset="100%" stop-color="${b}"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="${w}" height="${h}" fill="url(#${gId})" rx="28"/>
  ${svgDecor(style, w, h, a, b)}
  <g>
    <text x="40" y="${Math.floor(h*0.42)}" font-size="${titleSize}" font-family="${font}" fill="#ffffff" font-weight="700">${emoji} ${title}</text>
    <text x="40" y="${Math.floor(h*0.42)+titleSize+24}" font-size="${subSize}" font-family="${font}" fill="rgba(255,255,255,.9)">${subtitle}</text>
  </g>
</svg>`;
}

function render() {
  const title = document.getElementById('title').value || '';
  const subtitle = document.getElementById('subtitle').value || '';
  const emoji = document.getElementById('emoji').value || '';
  const a = document.getElementById('colorA').value;
  const b = document.getElementById('colorB').value;
  const w = parseInt(document.getElementById('width').value, 10) || 1200;
  const h = parseInt(document.getElementById('height').value, 10) || 400;
  const style = document.getElementById('style').value;
  const svg = svgData({ w, h, a, b, title, subtitle, emoji, style });
  const preview = document.getElementById('previewCanvas');
  preview.innerHTML = svg;
  return { svg, w, h };
}

function svgToPng(svgString, w, h) {
  return new Promise((resolve) => {
    const img = new Image();
    const svg = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.src = svg;
  });
}

function download(name, dataUrl) {
  const a = document.createElement('a');
  a.href = dataUrl; a.download = name; a.click();
}

function init() {
  applyTheme();
  const inputs = ['title','subtitle','emoji','colorA','colorB','width','height','style'];
  inputs.forEach(id => document.getElementById(id).addEventListener('input', render));
  const themeBtn = document.getElementById('theme');
  themeBtn.addEventListener('click', () => { mode = mode === 'dark' ? 'light' : 'dark'; localStorage.setItem('rh_theme', mode); applyTheme(); });
  const { svg, w, h } = render();
  document.getElementById('downloadSvg').addEventListener('click', () => {
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    download('banner.svg', url);
  });
  document.getElementById('downloadPng').addEventListener('click', async () => {
    const png = await svgToPng(svg, w, h);
    download('banner.png', png);
  });
  document.getElementById('copyMd').addEventListener('click', () => {
    const md = '![' + (document.getElementById('title').value || 'banner') + '](./banner.svg)';
    navigator.clipboard.writeText(md);
  });
}

init();