/**
 * The pictures WhatsApp, Facebook and LinkedIn show with a link.
 *
 * Usage: node scripts/build-share-cards.mjs
 * Output: public/share/<page>.jpg, one for every page of the site, and
 *         api/_card.js, the same frame for api/og.js, which puts the photograph
 *         of a note or an opportunity into it when its link is shared.
 *
 * 1200×630, a rounded photograph on the paper of the site. The logo is in the
 * middle so it survives the square crop of a small preview.
 */
import fs from 'node:fs';
import sharp from 'sharp';

const [W, H] = [1200, 630];
const PAPER = '#fbfbf6';
const GALLERY = 'src/assets/greenhill/galery green hill/';
const LOGO = 'src/assets/greenhill/logo-green-hill/logo-green-hill-desktop.webp';

/** page: [part of the file name, how far down the crop starts] */
const PAGES = {
  home: ['730891018', 0.37],
  properties: ['774128465', 0.3],
  private: ['774088321', 0.33],
  'why-lombok': ['730854483', 0.28],
  about: ['778587363', 0.53],
  'buying-in-lombok': ['774192110', 0.29],
  intelligence: ['774925011', 0.35],
  enquire: ['732646629', 0.3],
};

async function frame(logoWidth) {
  const logo = await sharp(LOGO).trim().resize(logoWidth).png().toBuffer();
  const { height: logoHeight } = await sharp(logo).metadata();
  const edge = 20;
  const r = 42;
  const tabW = logoWidth + 96;
  const tabH = logoHeight + 44;
  const [l, t, right, b] = [edge, edge, W - edge, H - edge];
  const [x1, x2, y] = [(W - tabW) / 2, (W + tabW) / 2, b - tabH];
  const c = 34;
  const photo = `M${l + r} ${t}H${right - r}A${r} ${r} 0 0 1 ${right} ${t + r}V${b - r}A${r} ${r} 0 0 1 ${right - r} ${b}H${x2 + c}A${c} ${c} 0 0 1 ${x2} ${b - c}V${y + c}A${c} ${c} 0 0 0 ${x2 - c} ${y}H${x1 + c}A${c} ${c} 0 0 0 ${x1} ${y + c}V${b - c}A${c} ${c} 0 0 1 ${x1 - c} ${b}H${l + r}A${r} ${r} 0 0 1 ${l} ${b - r}V${t + r}A${r} ${r} 0 0 1 ${l + r} ${t}Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path fill="${PAPER}" fill-rule="evenodd" d="M0 0H${W}V${H}H0Z${photo}"/></svg>`;
  return sharp(Buffer.from(svg))
    .composite([{ input: logo, left: Math.round((W - logoWidth) / 2), top: Math.round(y + (H - y - logoHeight) / 2) }])
    .png({ compressionLevel: 9, palette: true, quality: 95 })
    .toBuffer();
}

const plain = await frame(330);
const grand = await frame(470);
fs.mkdirSync('public/share', { recursive: true });
const files = fs.readdirSync(GALLERY);
for (const [page, [name, from]] of Object.entries(PAGES)) {
  const source = fs.readFileSync(GALLERY + files.find((file) => file.includes(name)));
  const { width, height } = await sharp(source).metadata();
  const cut = Math.round((width * H) / W);
  const photo = await sharp(source).extract({ left: 0, top: Math.min(height - cut, Math.round(height * from)), width, height: cut }).resize(W, H).toBuffer();
  const out = await sharp(photo).composite([{ input: page === 'home' ? grand : plain }]).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  fs.writeFileSync(`public/share/${page}.jpg`, out);
  console.log(`public/share/${page}.jpg`, `${Math.round(out.length / 1024)} KB`);
}
fs.writeFileSync('api/_card.js', `// Made by scripts/build-share-cards.mjs.\nexport const FRAME = '${plain.toString('base64')}';\n`);
console.log('api/_card.js', `${Math.round(plain.length / 1024)} KB`);
