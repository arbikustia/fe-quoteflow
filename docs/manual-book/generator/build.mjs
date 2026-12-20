// Builds the PDF from content.mjs and the screenshots. Run: node docs/manual-book/generator/build.mjs
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

import { CHAPTERS } from './content.mjs';

const path = (relative) => new URL(relative, import.meta.url).pathname;
const HTML = path('../manual.tmp.html');
const PDF = path('../Manual-Book-QuoteFlow.pdf');
const PAGE_WIDTH = 269;
const LEAD_HEIGHT = 170;
const rich = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
let figureNumber = 0;

/** Width / height of a JPEG. */
const ratio = (file) => {
  const data = readFileSync(file);

  for (let i = 2; i < data.length; i += 2 + data.readUInt16BE(i + 2)) {
    if (data[i + 1] >= 0xc0 && data[i + 1] <= 0xc2) return data.readUInt16BE(i + 7) / data.readUInt16BE(i + 5);
  }

  throw new Error(`No size in ${file}`);
};

/** Desktop and mobile screenshot side by side, sized to fit one page. */
const figure = ([id, caption]) => {
  const [desktop, mobile] = ['desktop', 'mobile'].map((mode) => path(`../screenshots/${mode}/${id}.jpg`));
  const hasMobile = existsSync(mobile);
  const mobileRatio = hasMobile ? ratio(mobile) : 0;
  const mobileHeight = mobileRatio < 0.42 ? 165 : 160;
  const mobileWidth = mobileHeight * mobileRatio;
  const desktopWidth = Math.min(hasMobile ? PAGE_WIDTH - mobileWidth - 8 : 200, (hasMobile ? mobileHeight : 122) * ratio(desktop));
  const image = (file, label, width) => `<div style="width:${width}mm"><span class="tag">${label}</span><img src="file://${file}" style="width:${width}mm" alt="${rich(caption)} (${label})"></div>`;

  figureNumber += 1;

  return `<figure><div class="pair">${image(desktop, 'Desktop', desktopWidth)}${hasMobile ? image(mobile, 'Mobile', mobileWidth) : ''}</div><figcaption>Gambar ${figureNumber}. ${rich(caption)}</figcaption></figure>`;
};
const table = ({ head, rows }) => `<table><thead><tr>${head.map((cell) => `<th>${rich(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${rich(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

/** First screenshot of a section: desktop under the text, mobile beside it. Sized by fitLeads. */
const lead = ([id, caption], text) => {
  const [desktop, mobile] = ['desktop', 'mobile'].map((mode) => path(`../screenshots/${mode}/${id}.jpg`));
  const hasMobile = existsSync(mobile);
  const mobileWidth = hasMobile ? Math.min(76, LEAD_HEIGHT * ratio(mobile)) : 0;

  figureNumber += 1;

  return `<div class="lead" style="grid-template-columns:1fr ${hasMobile ? `${mobileWidth}mm` : ''}"><div class="main">${text}<div class="shot"><span class="tag">Desktop</span><img class="fit" src="file://${desktop}" data-ratio="${ratio(desktop)}" alt="${rich(caption)} (Desktop)"><div class="caption">Gambar ${figureNumber}. ${rich(caption)}${hasMobile ? ' (desktop dan mobile)' : ''}</div></div></div>${hasMobile ? `<div class="shot"><span class="tag">Mobile</span><img src="file://${mobile}" style="width:${mobileWidth}mm" alt="${rich(caption)} (Mobile)"></div>` : ''}</div>`;
};

/** Runs in the page: give every lead desktop image the height its text leaves free. */
const fitLeads = (pageHeight) => {
  const mm = 96 / 25.4;

  return [...document.querySelectorAll('.lead')].flatMap((element) => {
    const image = element.querySelector('.fit');
    const main = element.querySelector('.main');

    image.style.width = '0';
    const free = pageHeight * mm - main.querySelector('.text').offsetHeight - 12 * mm;
    const width = Math.min(main.clientWidth, free * Number(image.dataset.ratio));

    image.style.width = `${width}px`;

    return free < 75 * mm ? [`${element.parentElement.id}: ${Math.round(free / mm)}mm`] : [];
  });
};
const section = (item, number, chapter) => {
  const side = [item.fields && table({ head: ['Kolom', 'Isi'], rows: item.fields }), item.notes && `<div class="note"><b>Catatan</b><ul>${item.notes.map((note) => `<li>${rich(note)}</li>`).join('')}</ul></div>`].filter(Boolean).join('');
  const steps = item.steps ? `<ol>${item.steps.map((step) => `<li>${rich(step)}</li>`).join('')}</ol>` : '';

  const [first, ...rest] = item.shots ?? [];
  // Next to a screenshot the table would leave the image too small.
  const isTableLast = Boolean(first);
  const text = `<div class="text">${chapter}<h2><span>${number}</span>${rich(item.title)}</h2><p>${rich(item.intro)}</p>
    ${item.flow ? `<div class="flow">${item.flow.map((step) => `<span>${rich(step)}</span>`).join('<i></i>')}</div>` : ''}
    ${steps && side ? `<div class="columns"><div>${steps}</div><div>${side}</div></div>` : steps}
    ${item.table && !isTableLast ? table(item.table) : ''}${steps ? '' : side}</div>`;

  return `<section id="${item.id}">${first ? lead(first, text) : text}${rest.map(figure).join('')}${item.table && isTableLast ? `<div class="last">${table(item.table)}</div>` : ''}</section>`;
};

const render = (pages) => {
  figureNumber = 0;
  const toc = CHAPTERS.map((chapter, i) => `<div><h3>${i + 1}. ${rich(chapter.title)}</h3>${chapter.sections.map((item, j) => `<a href="#${item.id}"><span>${i + 1}.${j + 1} ${rich(item.title)}</span><i></i><b>${pages[item.id] ?? '00'}</b></a>`).join('')}</div>`).join('');
  const body = CHAPTERS.map((chapter, i) => chapter.sections.map((item, j) => section(item, `${i + 1}.${j + 1}`, j === 0 ? `<h1 class="chapter">${i + 1}. ${rich(chapter.title)}</h1>` : `<div class="chapter">${i + 1}. ${rich(chapter.title)}</div>`)).join('')).join('');

  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Manual Book QuoteFlow</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet"><style>
@page{size:A4 landscape;margin:13mm 14mm 14mm;@bottom-left{content:"Manual Book QuoteFlow";font:8pt Poppins,sans-serif;color:#64748b}@bottom-right{content:counter(page);font:600 9pt Poppins,sans-serif;color:#334fd6}}
@page:first{margin:0;@bottom-left{content:none}@bottom-right{content:none}}
*{box-sizing:border-box}body{margin:0;font:10pt/1.5 Poppins,sans-serif;color:#0f172a;-webkit-print-color-adjust:exact}
.cover{width:297mm;height:209mm;padding:26mm;background:#fff;border-left:12mm solid #334fd6;display:flex;flex-direction:column;justify-content:space-between}
.cover img{width:62mm}.cover h1{font-size:46pt;line-height:1.1;margin:0 0 5mm}.cover p{font-size:14pt;margin:0;color:#475569}
.toc{break-before:page}.toc>h1{font-size:22pt;margin:0 0 5mm}.toc>div{columns:2;column-gap:14mm}.toc h3{font-size:10.5pt;margin:3mm 0 1mm;color:#334fd6;break-after:avoid}.toc a{display:flex;gap:2mm;color:inherit;text-decoration:none;font-size:9pt;line-height:1.62;break-inside:avoid}.toc a i{flex:1;border-bottom:1px dotted #94a3b8;margin-bottom:1.5mm}.toc a b{font-weight:600}
section{break-after:page}section:last-child{break-after:auto}.chapter{font-size:9pt;font-weight:600;color:#64748b;margin:0 0 1mm;break-after:avoid}
h2{font-size:18pt;line-height:1.25;margin:0 0 1.5mm;break-after:avoid}h2 span{color:#334fd6;margin-right:3mm}p{margin:0 0 3mm}
ol,ul{margin:0;padding-left:6mm}li{margin-bottom:.8mm}ol li::marker{font-weight:700;color:#334fd6}ol{margin-bottom:3mm}
.columns{display:grid;grid-template-columns:1fr 1fr;gap:9mm}.note{background:#eef2ff;border-radius:2mm;padding:2.5mm 4mm;margin-bottom:3mm;font-size:9pt;break-inside:avoid}
table{width:100%;border-collapse:collapse;font-size:9pt;margin-bottom:3mm}th{text-align:left;background:#334fd6;color:#fff;padding:1.2mm 3mm}td{border-bottom:1px solid #dbe1ea;padding:1.2mm 3mm;vertical-align:top}td:first-child{font-weight:600}tr{break-inside:avoid}
.lead{display:grid;gap:8mm;width:269mm;break-inside:avoid}.lead img{display:block;border:.3mm solid #cbd5e1;border-radius:1.5mm}.lead .columns{gap:6mm}.caption{font-size:8.5pt;color:#475569;margin-top:1mm}
.last{padding-top:3mm;break-inside:avoid}section:has(>.last){break-after:auto}section:has(>.last)+section{padding-top:8mm}
figure{margin:2mm 0 4mm;break-inside:avoid}.pair{display:flex;gap:8mm;align-items:flex-start;justify-content:center}.pair img{display:block;border:.3mm solid #cbd5e1;border-radius:1.5mm}.tag{display:block;font-size:8pt;font-weight:600;color:#334fd6;line-height:1.4}figcaption{text-align:center;font-size:8.5pt;color:#475569;margin-top:1mm}
.flow{display:flex;align-items:center;margin:4mm 0 5mm}.flow span{flex:1;background:#eef2ff;border:1px solid #334fd6;border-radius:2mm;padding:2mm 1mm;text-align:center;font-size:8pt;font-weight:600;line-height:1.3;min-height:13mm;display:grid;place-items:center}.flow i{width:0;border:1.5mm solid transparent;border-left-color:#334fd6;margin:0 0 0 1.2mm}
</style></head><body>
<div class="cover"><img src="file://${path('../../../src/assets/Sonicline-dark.png')}" alt="Sonicline Multimedia"><div><h1>Manual Book<br>QuoteFlow</h1><p>Panduan penggunaan untuk desktop dan mobile</p></div><p>${today}</p></div>
<div class="toc"><h1>Daftar Isi</h1><div>${toc}</div></div><div style="break-before:page">${body}</div></body></html>`;
};

/** Page number of every section, read from the named destinations Chromium writes. */
const findPages = (pdf) => {
  const text = pdf.toString('latin1');
  const objects = new Map([...text.matchAll(/(?:^|\n)(\d+) 0 obj\n([\s\S]*?)\nendobj/g)].map(([, id, value]) => [id, value]));
  const order = [];
  const walk = (id) => {
    const value = objects.get(id) ?? '';

    if (/\/Type \/Pages\b/.test(value)) [...value.match(/\/Kids \[([^\]]*)\]/)[1].matchAll(/(\d+) 0 R/g)].forEach(([, kid]) => walk(kid));
    else order.push(id);
  };

  walk(text.match(/\/Type \/Catalog[\s\S]*?\/Pages (\d+) 0 R/)[1]);

  return Object.fromEntries([...text.matchAll(/\/([\w-]+) \[(\d+) 0 R \/XYZ/g)].map(([, name, id]) => [name, order.indexOf(id) + 1]));
};

const browser = await chromium.launch();
const page = await browser.newPage();
const print = async (pages) => {
  writeFileSync(HTML, render(pages));
  await page.goto(`file://${HTML}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  await page.emulateMedia({ media: 'print' });
  const tight = await page.evaluate(fitLeads, LEAD_HEIGHT + 6);

  if (tight.length > 0) console.warn('Little room for the desktop image:', tight.join(', '));

  return page.pdf({ path: PDF, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
};
const pages = findPages(await print({}));
const missing = CHAPTERS.flatMap((chapter) => chapter.sections).filter((item) => !(pages[item.id] > 0)).map((item) => item.id);

if (missing.length > 0) throw new Error(`No page number for: ${missing.join(', ')}`);
await print(pages);
await browser.close();
rmSync(HTML);
console.log(PDF);
