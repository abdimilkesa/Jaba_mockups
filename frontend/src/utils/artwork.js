export const VIEWS = [
  ['Front', ''],
  ['Tilted', 'rotate(-14 400 300)'],
  ['Side angle', 'matrix(.82 .14 0 1 72 -56)'],
  ['Close-up', ''],
  ['Kraft paper', ''],
  ['Black surface', ''],
  ['Concrete', ''],
];

export const TILES = [
  ['cup', 'Paper cup with the JABAA logo'],
  ['bag', 'Tote bag with the JABAA logo'],
  ['box', 'Packaging box with the JABAA logo'],
  ['cards', 'Business cards with the JABAA logo'],
];

export const WE_ALTS = [
  'Hang tag with the JABAA logo',
  'Business cards with the JABAA logo',
  'Shopping bag with the JABAA logo',
];

export const SCENE_NAMES = [
  'Studio Stationery Set',
  'Stacked Business Cards',
  'Coffee Pouch Packaging',
];

const THEMED_SHOT_IDS = new Set([7, 8, 9]);

export function getAccentHex(theme) {
  return theme === 'dark' ? '#fec700' : '#02462e';
}

export function getLogoSrc(theme) {
  return theme === 'dark' ? '/assets/logo-dark.png' : '/assets/logo-light.png';
}

export function getPhotoSrc() {
  return '/assets/photo-light.jpg';
}

export function getTileSrc(cls, theme) {
  return `/assets/tile-${cls}-${theme === 'dark' ? 'dark' : 'light'}.jpg`;
}

export function getWeSrc(index, theme) {
  return `/assets/we-${index}-${theme === 'dark' ? 'dark' : 'light'}.jpg`;
}

export function getSceneSrc(index, theme) {
  return `/assets/scene-${index}-${theme === 'dark' ? 'dark' : 'light'}.svg`;
}

export function getNightSrc(theme) {
  return `/assets/night-${theme === 'dark' ? 'dark' : 'light'}.jpg`;
}

export function generateMockupSvg(it, view = 0, theme = 'light') {
  const accent = getAccentHex(theme);
  const logoHref = `${window.location.origin}${getLogoSrc(theme)}`;
  const baseColor = it.c?.toUpperCase() === '#FF6500' ? accent : it.c || accent;
  const c =
    view === 4 && (it.cat === 'T-shirt' || it.cat === 'Packaging')
      ? '#b08a5e'
      : baseColor;
  const bg = view === 5 ? '#141414' : view === 6 ? '#9a9a96' : '#e9e6e1';
  const ink = c.toLowerCase() === '#d9d4cc' || c.toLowerCase() === '#fec700' ? '#111' : '#fff';

  const t = (x, y, s, f = ink, w = 'JABAA') =>
    `<text x="${x}" y="${y}" font-family="Arial Black,sans-serif" font-weight="900" font-size="${s}" fill="${f}" text-anchor="middle">${w}</text>`;
  const r = (x, y, w, h, f, x2 = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${x2}/>`;
  const sh = 'style="filter:drop-shadow(0 22px 20px #0006)"';
  const L = (x, y, w) =>
    `<image href="${logoHref}" x="${x - w / 2}" y="${y - w * 0.36}" width="${w}" height="${w * 0.72}"/>`;

  const bodies = {
    Logo:
      r(150, 90, 500, 420, '#fff', sh) +
      L(400, 270, 250) +
      t(400, 450, 40, '#04472F', 'JABAA CREATIVITY'),
    Branding:
      r(90, 60, 310, 440, '#fff', sh) +
      L(170, 115, 80) +
      r(130, 200, 230, 10, '#ccc') +
      r(130, 230, 200, 10, '#ccc') +
      r(130, 260, 230, 10, '#ccc') +
      r(90, 470, 310, 30, c) +
      r(440, 80, 270, 180, c, sh) +
      r(505, 110, 140, 120, '#fff', 'rx="12"') +
      L(575, 170, 110) +
      `<g transform="rotate(-8 560 420)">${r(440, 340, 260, 155, '#fff', sh)}${L(
        570,
        405,
        120
      )}${t(570, 475, 18, '#111', 'JABAA CREATIVITY')}</g>`,
    'Business Card': `<g transform="rotate(-12 400 300)">${r(150, 120, 400, 240, c, sh)}${t(
      350,
      255,
      48
    )}${r(260, 270, 400, 240, '#fff', sh)}${L(460, 390, 190)}</g>`,
    Packaging:
      `<path d="M270 90H530L560 520Q400 555 240 520Z" fill="${c}" ${sh}/>` +
      r(270, 90, 260, 35, '#0003') +
      r(300, 220, 200, 210, '#fff', 'rx="8"') +
      L(400, 300, 140) +
      t(400, 400, 18, '#111', 'PRODUCT NAME'),
    'T-shirt':
      `<path d="M300 90Q400 150 500 90L660 170L600 285L540 255V530H260V255L200 285L140 170Z" fill="${c}" ${sh}/>` +
      r(335, 240, 130, 110, '#fff', 'rx="55"') +
      L(400, 295, 100),
    'Poster & Banner':
      r(220, 40, 360, 520, '#fff', sh) +
      r(220, 400, 360, 160, c) +
      L(400, 230, 240) +
      t(400, 475, 48) +
      t(400, 515, 26, ink, 'CREATIVITY'),
    'Social Media':
      r(265, 30, 270, 540, '#0A0A0A', 'rx="38" ' + sh) +
      r(280, 90, 240, 300, '#fff') +
      L(400, 240, 180) +
      r(280, 410, 150, 14, c) +
      r(280, 440, 220, 14, '#666'),
  };

  const body = bodies[it.cat] || bodies.Logo;
  const viewBox = view === 3 ? '200 150 400 300' : '0 0 800 600';
  const transformedBody =
    view === 4
      ? body
          .replace(/(height="\d+" )fill="#fff"/g, '$1fill="#c9a577"')
          .replace(/fill="#f5efe6"/g, 'fill="#c9a577"')
      : body;

  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="${viewBox}">${r(
        0,
        0,
        800,
        600,
        bg
      )}<g transform="${VIEWS[view][1] || ''}">${transformedBody}</g></svg>`
    )
  );
}

export function getMockupArt(it, view = 0, theme = 'light') {
  if (!view && it?.img) {
    return it.img;
  }
  if (view > 0 && Array.isArray(it?.gallery) && it.gallery[view - 1]) {
    return it.gallery[view - 1];
  }
  if (!view && THEMED_SHOT_IDS.has(it.id)) {
    return `/assets/shot-${it.id}-${theme === 'dark' ? 'dark' : 'light'}.jpg`;
  }
  return generateMockupSvg(it, view, theme);
}

export function getMockupHeroArt(it, theme = 'light') {
  if (it?.img) {
    return it.img;
  }
  if (it.id === 9) {
    return getNightSrc(theme);
  }
  return getMockupArt(it, 0, theme);
}

export async function makeFile(it, fmt, theme = 'light') {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  const src = getMockupArt(it, 0, theme);
  img.src = src;
  await img.decode();

  const cv = document.createElement('canvas');
  cv.width = img.naturalWidth || 1200;
  cv.height = img.naturalHeight || 900;
  const ctx = cv.getContext('2d');
  ctx.drawImage(img, 0, 0, cv.width, cv.height);

  if (fmt === 'PNG') {
    return new Promise((resolve, reject) =>
      cv.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Failed to create PNG'))), 'image/png')
    );
  }

  // Generate flat RGB PSD file
  const w = cv.width;
  const h = cv.height;
  const px = ctx.getImageData(0, 0, w, h).data;
  const n = w * h;
  const out = new Uint8Array(40 + n * 3);
  const d = new DataView(out.buffer);
  out.set([56, 66, 80, 83]); // 8BPS
  d.setUint16(4, 1); // version 1
  d.setUint16(12, 3); // channels RGB
  d.setUint32(14, h); // height
  d.setUint32(18, w); // width
  d.setUint16(22, 8); // depth
  d.setUint16(24, 3); // RGB mode
  for (let ch = 0; ch < 3; ch++) {
    for (let i = 0; i < n; i++) {
      out[40 + ch * n + i] = px[i * 4 + ch];
    }
  }
  return new Blob([out], { type: 'image/vnd.adobe.photoshop' });
}

export function triggerDownload(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
