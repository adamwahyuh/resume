// Bikin resume (ATS) dan portofolio PDF dari src/data.js, versi id & en.
// Jalankan: npm run pdf → hasil di pdf/; `node scripts/pdf.mjs dist` dipakai saat build supaya PDF ikut ter-deploy
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, process.argv[2] || 'pdf')
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
mkdirSync(out, { recursive: true })

// data.js memakai import.meta.env dari Vite; ganti dengan path file public/ supaya bisa di-import Node
const src = readFileSync(join(root, 'src/data.js'), 'utf8')
  .replace('import.meta.env.BASE_URL', JSON.stringify(pathToFileURL(join(root, 'public')).href + '/'))
const tmp = join(out, '.data.mjs')
writeFileSync(tmp, src)
const d = await import(pathToFileURL(tmp).href)
rmSync(tmp)

const SITE = 'https://adamwahyuh.github.io/resume/'
const GITHUB = 'github.com/adamwahyuh'
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

const L = {
  id: {
    summary: 'Ringkasan', exp: 'Pengalaman Kerja', proj: 'Proyek', skills: 'Keahlian', edu: 'Pendidikan',
    cert: 'Sertifikasi & Pelatihan', research: 'Penelitian', portfolio: 'Portofolio', selected: 'Proyek pilihan',
    more: 'Proyek lainnya', full: 'Versi interaktif', stack: 'Teknologi',
  },
  en: {
    summary: 'Summary', exp: 'Work Experience', proj: 'Projects', skills: 'Skills', edu: 'Education',
    cert: 'Certification & Training', research: 'Research', portfolio: 'Portfolio', selected: 'Selected projects',
    more: 'More projects', full: 'Interactive version', stack: 'Stack',
  },
}

function build(lang) {
  const t = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] : v)
  const l = L[lang]
  const p = d.profile
  const name = p.name.join(' ')
  const contacts = [
    `<a href="mailto:${p.email}">${p.email}</a>`,
    `${t(p.location)}, ${p.country}`,
    `<a href="https://${GITHUB}">${GITHUB}</a>`,
    `<a href="${SITE}">${bare(SITE)}</a>`,
  ].join(' · ')
  const link = (pr) => (pr.links ?? []).map((l) => `<a href="${l.href}">${esc(bare(l.href))}</a>`).join(' · ')

  // ATS: satu kolom, teks biasa, tanpa gambar/tabel
  const resume = `
<header class="r-head">
  <h1>${esc(name)}</h1>
  <p class="role">${esc(p.role)}</p>
  <p class="contact">${contacts}</p>
</header>
<h2>${l.summary}</h2>
<p>${esc(t(p.summary))} ${esc(t(p.summary3))}</p>
<h2>${l.exp}</h2>
${d.jobs.map((j) => `
<div class="item">
  <div class="row"><h3>${esc(j.role)} | ${esc(j.company)}</h3><span>${esc(t(j.period))}</span></div>
  <p class="sub">${esc(t(j.type))}</p>
  <ul>${t(j.points).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
</div>`).join('')}
<h2>${l.proj}</h2>
${d.projects.filter((x) => x.big || x.links?.some((l) => l.kind === 'site')).map((x) => `
<div class="item">
  <div class="row"><h3>${esc(t(x.name))} | ${esc(t(x.tag))}</h3><span>${esc(t(x.date))}</span></div>
  <p class="sub">${esc(x.stack)}${x.links?.length ? ` · ${link(x)}` : ''}</p>
  <p>${esc(t(x.text))}</p>
</div>`).join('')}
<h2>${l.skills}</h2>
<ul class="plain">${d.skills.map(([k, v]) => `<li><b>${esc(t(k))}:</b> ${esc(t(v).join(', '))}</li>`).join('')}</ul>
<h2>${l.edu}</h2>
${d.education.map((e) => `<div class="row"><h3>${esc(t(e.title))} | ${esc(e.place)}</h3><span>${esc(e.period)}</span></div>`).join('')}
<h2>${l.research}</h2>
<ul>${d.research.map((r) => `<li>${esc(r.title)} (${esc(t(r.role))})</li>`).join('')}</ul>
<h2>${l.cert}</h2>
<ul>${d.training.map((c) => `<li>${esc(t(c.title))}, ${esc(t(c.place))}${c.period ? ` (${esc(t(c.period))})` : ''}${c.url ? ` · <a href="${c.url}">${esc(bare(c.url))}</a>` : ''}</li>`).join('')}</ul>`

  const card = (x, i) => `
<article class="card${x.big ? ' big' : ''}">
  <div class="card-top"><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="date">${esc(t(x.date))}</span></div>
  <h3>${esc(t(x.name))}</h3>
  <p class="tag">${esc(t(x.tag))}</p>
  <p>${esc(t(x.text))}</p>
  <ul class="chips">${x.stack.split(', ').map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
  ${x.links?.length ? `<p class="link">↗ ${link(x)}</p>` : ''}
</article>`
  const big = d.projects.filter((x) => x.big)
  const rest = d.projects.filter((x) => !x.big)

  const portfolio = `
<section class="cover">
  <img class="photo" src="${d.asset('images/foto-body.webp')}" alt="${esc(t(d.ui.photoAlt))}">
  <div class="cover-text">
    <p class="kicker">${l.portfolio} · 2026</p>
    <h1>${esc(p.name[0])}<br>${esc(p.name[1])}</h1>
    <p class="role"><mark>${esc(p.role)}</mark></p>
    <p>${esc(t(p.summary))}</p>
    <p>${esc(t(p.summary2))}</p>
    <p>${esc(t(p.summary3))}</p>
    <p class="contact">${contacts}</p>
  </div>
</section>
<section class="page">
  <h2>${l.selected}</h2>
  <div class="grid">${big.map(card).join('')}</div>
  <h2>${l.more}</h2>
  <div class="grid">${rest.map((x, i) => card(x, i + big.length)).join('')}</div>
  <h2>${l.exp}</h2>
  ${d.jobs.map((j) => `<div class="row"><h3>${esc(j.role)} · ${esc(j.company)}</h3><span>${esc(t(j.period))}</span></div>`).join('')}
</section>
<section class="page">
  <h2>${l.research}</h2>
  <div class="research">${d.research.map((r) => `
    <figure><img src="${r.image.src}" alt="${esc(t(r.alt))}"><figcaption><b>${esc(r.title)}</b><br>${esc(t(r.role))}</figcaption></figure>`).join('')}
  </div>
  <h2>${l.skills}</h2>
  <dl class="skills">${d.skills.map(([k, v]) => `<dt>${esc(t(k))}</dt><dd>${esc(t(v).join(' · '))}</dd>`).join('')}</dl>
  <h2>${l.edu}</h2>
  ${d.education.map((e) => `<div class="row"><h3>${esc(t(e.title))} · ${esc(e.place)}</h3><span>${esc(e.period)}</span></div>`).join('')}
  <p class="foot">${l.full}: <a href="${SITE}">${bare(SITE)}</a></p>
</section>`

  return { resume, portfolio, name }
}

const css = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Archivo', Helvetica, Arial, sans-serif; color: #17191d; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
h1, h2, h3, p, ul, dl, dd, figure { margin: 0; }
a { color: inherit; }
.row { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
.row span { white-space: nowrap; color: #4f545c; }

/* resume */
.resume { padding: 14mm 16mm; font-size: 10pt; line-height: 1.4; }
.resume h1 { font-size: 22pt; line-height: 1.1; }
.resume .role { font-size: 12pt; font-weight: 600; }
.resume .contact { color: #4f545c; margin-top: 2px; }
.resume h2 { font-size: 11pt; text-transform: uppercase; letter-spacing: .06em; border-bottom: 1.5px solid #17191d; padding-bottom: 2px; margin: 12px 0 6px; }
.resume h3 { font-size: 10.5pt; }
.resume .item { margin-bottom: 7px; break-inside: avoid; }
.resume .sub { color: #4f545c; font-size: 9.5pt; }
.resume ul { padding-left: 16px; }
.resume ul.plain { list-style: none; padding: 0; }

/* portfolio */
.portfolio { font-size: 9.5pt; line-height: 1.45; }
.cover { height: 297mm; display: grid; grid-template-columns: 78mm 1fr; background: #17191d; color: #e8eaed; break-after: page; }
.photo { width: 100%; height: 297mm; object-fit: cover; object-position: top; }
.cover-text { padding: 30mm 16mm 16mm; display: flex; flex-direction: column; gap: 10px; font-size: 10.5pt; }
.kicker { text-transform: uppercase; letter-spacing: .12em; color: #a3a9b3; font-size: 9pt; }
.cover h1 { font-size: 42pt; line-height: 1; font-weight: 800; }
.cover .role { font-size: 15pt; font-weight: 700; margin-bottom: 8px; }
mark { background: #ffcc00; color: #17191d; padding: 0 6px; }
.cover .contact { margin-top: auto; color: #a3a9b3; font-size: 9pt; }
.page { padding: 14mm 14mm; break-after: page; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.page:last-child { break-after: auto; }
.portfolio h2 { break-after: avoid; font-size: 18pt; font-weight: 800; margin: 0 0 8px; padding-bottom: 4px; border-bottom: 3px solid #ffcc00; }
.portfolio h2:not(:first-child) { margin-top: 16px; }
/* flex, bukan grid: Chrome memindahkan seluruh grid ke halaman berikutnya kalau tidak muat, judul jadi tertinggal sendirian */
.grid { display: flex; flex-wrap: wrap; gap: 8px; }
.grid > .card { width: calc(50% - 4px); }
.card { border: 1px solid #b7bcc4; border-radius: 6px; padding: 9px 11px; break-inside: avoid; display: flex; flex-direction: column; gap: 4px; }
.grid > .card.big:first-child { width: 100%; }
.card-top { display: flex; justify-content: space-between; color: #4f545c; font-size: 8.5pt; }
.num { background: #ffcc00; color: #17191d; font-weight: 700; padding: 0 5px; border-radius: 3px; }
.card h3 { font-size: 13pt; line-height: 1.15; }
.tag { color: #4f545c; font-weight: 600; }
.chips { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 4px; margin-top: auto; }
.chips li { background: #e8eaed; border-radius: 3px; padding: 1px 6px; font-size: 8pt; }
.link { font-size: 8.5pt; }
.portfolio .row { padding: 4px 0; border-bottom: 1px solid #e8eaed; }
.portfolio .row h3 { font-size: 10pt; }
.research { display: grid; grid-template-columns: 1.6fr 1fr; gap: 10px; align-items: start; }
.research img { width: 100%; max-height: 110mm; object-fit: cover; object-position: top; border-radius: 6px; display: block; }
figcaption { margin-top: 4px; font-size: 8.5pt; color: #4f545c; }
figcaption b { color: #17191d; }
.skills { display: grid; grid-template-columns: 38mm 1fr; gap: 4px 10px; }
.skills dt { font-weight: 700; }
.foot { margin-top: 14px; color: #4f545c; }
`

const page = (lang, title, body, cls) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>${css}</style></head><body class="${cls}">${body}</body></html>`

for (const lang of ['id', 'en']) {
  const { resume, portfolio, name } = build(lang)
  const docs = {
    [`CV-Adam-Wahyu-Hariyadi-${lang.toUpperCase()}`]: page(lang, `${name} – CV`, resume, 'resume'),
    [`Portfolio-Adam-Wahyu-Hariyadi-${lang.toUpperCase()}`]: page(lang, `${name} – ${L[lang].portfolio}`, portfolio, 'portfolio'),
  }
  for (const [file, html] of Object.entries(docs)) {
    const htmlPath = join(out, `.${file}.html`)
    writeFileSync(htmlPath, html)
    // virtual-time-budget memberi waktu font Google & gambar termuat sebelum dicetak
    execFileSync(chrome, ['--headless', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=5000',
      `--print-to-pdf=${join(out, file + '.pdf')}`, pathToFileURL(htmlPath).href], { stdio: 'ignore' })
    rmSync(htmlPath)
    console.log(join(out, file + '.pdf'))
  }
}
