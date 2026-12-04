/* Optional build-time social export. Real captures only; typed cards for records without evidence. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');

const projects = vm.runInNewContext(fs.readFileSync('data.js', 'utf8') + '\nPROJECTS');
const version = bin => spawnSync(bin, ['-version'], { encoding: 'utf8' }).stdout?.includes('ImageMagick');
const rasterizer = ['magick', 'convert'].find(version);
if (!rasterizer) {
  console.log('Social cards: ImageMagick unavailable; using original source images.');
  return;
}

const colors = { web: '#eeb44c', education: '#91cbb5', engineering: '#ed9a7b', ai: '#b5b9ef' };
const target = path.resolve('site/assets/social');
fs.mkdirSync(target, { recursive: true });
const rows = [{ slug: 'field-notes', name: 'Yash Ganesh', category: 'SOFTWARE / DESIGN / ENGINEERING', images: [{ src: 'assets/img/portrait-lens.webp' }] }, ...projects];
let written = 0;
for (const p of rows) {
  if (!/^[a-z0-9-]+$/.test(p.slug)) continue;
  const output = path.join(target, p.slug + '.jpg');
  const clean = text => String(text || '').replace(/[\r\n\t]/g, ' ').replace(/^[@%]/, ' ').slice(0, 130);
  const acc = colors[p.archive?.group] || '#eeb44c';
  const capture = p.images?.find(i => /^assets\/img\/[a-zA-Z0-9_-]+\.(?:webp|jpe?g|png)$/.test(i.src) && fs.existsSync(i.src));
  const args = ['-size', '1200x630', 'xc:#142b2c', '-fill', acc, '-draw', 'rectangle 56,48 204,53'];
  const caption = (value, x, y, size, color, width, height, weight) => {
    args.push('(', '-background', 'none', '-fill', color, '-font', weight === 'bold' ? 'DejaVu-Sans-Bold' : 'DejaVu-Sans',
      '-gravity', 'NorthWest', '-pointsize', String(size), '-size', width + 'x' + height, 'caption:' + clean(value), ')',
      '-gravity', 'NorthWest', '-geometry', '+' + x + '+' + y, '-composite');
  };
  caption('FIELD NOTES / YASH GANESH', 56, 74, 18, acc, 505, 38);
  caption(p.name, 53, 179, p.name.length > 28 ? 50 : 65, '#f7ead1', capture ? 520 : 1010, 195, 'bold');
  caption(p.category, 56, 397, 23, acc, 505, 95);
  caption(capture ? 'PROJECT CAPTURE / FIELD RECORD' : 'FIELD RECORD / PROJECT PROFILE', 56, 547, 16, '#e9ddc7', 520, 40);
  if (capture) {
    args.push('-fill', '#f7ead1', '-draw', 'roundrectangle 588,89 1143,542 10,10',
      '(', capture.src, '-auto-orient', '-resize', '534x432', '-background', '#f7ead1', '-gravity', 'center', '-extent', '534x432', ')',
      '-gravity', 'NorthWest', '-geometry', '+599+100', '-composite');
  }
  const result = spawnSync(rasterizer, [...args, '-strip', '-quality', '85', output], { encoding: 'utf8' });
  if (result.status !== 0) {
    fs.rmSync(output, { force: true });
    console.warn('Social card unavailable for ' + p.slug + '; using original image.');
  } else written++;
}
console.log('Social cards: ' + written + '/' + rows.length + ' at 1200×630.');
