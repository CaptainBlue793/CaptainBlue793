// Run from this repository: node scripts/sync-portfolio-skills.mjs [portfolio-path]
// Uses the portfolio's existing assets and installed Simple Icons package.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const portfolio = resolve(process.argv[2] ?? resolve(root, '../DevDen'));
const require = createRequire(resolve(portfolio, 'package.json'));
const icons = require('simple-icons');
const content = readFileSync(resolve(portfolio, 'src/content.ts'), 'utf8');
const section = content.split("id: 'skills',")[1]?.split("id: 'work',")[0];
if (!section) throw new Error('Cannot locate the portfolio Skills section.');
const categories = [...section.matchAll(/title: '([^']+)',\s*description: '([^']+)'/g)]
  .map(([, title, description]) => ({ title, items: description.split(' · ') }));
if (!categories.length) throw new Error('No portfolio skills found.');
// Keep profile-specific edits when refreshing from the portfolio.
const categoryLabels = {
  'Programming Languages': 'Languages',
  'Agent Systems': 'Agents',
  'Web Interfaces': 'Frontend',
  Development: 'Tools',
};
const layout = [
  ['Languages', 'Tools'],
  ['AI/ML'],
  ['Databases', 'Agents'],
  ['Frontend', 'APIs', 'Deployment'],
];
const rows = layout.flat().map(title => {
  const row = categories.find(c => (categoryLabels[c.title] ?? c.title) === title ||
    (title === 'Deployment' && c.title === 'Cloud'));
  if (!row) throw new Error(`Missing portfolio category: ${title}`);
  row.title = title;
  if (title === 'Deployment') {
    row.items = row.items.map(name => name.replace(/^(AWS|Azure)\s*\(.*\)$/, '$1'));
    if (!row.items.includes('Azure')) {
      row.items.push('Azure');
    }
  }
  return row;
});

const assets = {
  Python: 'python.svg', Java: 'java.svg', Oracle: 'oracle.svg', MySQL: 'mysql.svg',
  ChromaDB: 'chromadb.svg', 'scikit-learn': 'scikitlearn.svg', OpenCV: 'opencv.svg',
  NLTK: 'nltk.png', LangGraph: 'langgraph.png', LangChain: 'langchain.png',
  Angular: 'angular.svg', AWS: 'aws.svg', Jupyter: 'jupyter.svg',
};
const simple = {
  'C++': 'siCplusplus', TypeScript: 'siTypescript',
  Snowflake: 'siSnowflake', PyTorch: 'siPytorch', TensorFlow: 'siTensorflow',
  spaCy: 'siSpacy', 'NVIDIA CUDA': 'siNvidia', Ollama: 'siOllama',
  Streamlit: 'siStreamlit', FastAPI: 'siFastapi',
  GraphQL: 'siGraphql', Git: 'siGit',
};
const themes = {
  dark: { text: '#F0F6FC', caption: '#c9d1d9', ink: '#ffffff', rule: '#343d48' },
  light: { text: '#24292F', caption: '#475462', ink: '#181717', rule: '#d0d7de' },
};
for (const row of rows) {
  row.items = row.items.filter(name => assets[name] || simple[name] || ['Azure', 'SQL', 'REST APIs'].includes(name));
}
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const canvasWidth = 672;
const iconSize = 36;
const iconStep = canvasWidth / 7;
const rowHeight = 90;
const categoryFont = JSON.parse(readFileSync(resolve(root, 'Icons/tech/cascadia-category-labels.json'), 'utf8'));
const categoryScale = 14 / categoryFont.unitsPerEm;
function icon(name, theme, accent) {
  const key = name.startsWith('AWS') ? 'AWS' : name.startsWith('Azure') ? 'Azure' : name;
  if (key === 'Azure') return readFileSync(resolve(root, 'Icons/tech/azure.svg'), 'utf8');
  if (assets[key]) {
    const file = key === 'AWS' && theme === 'dark' ? 'aws-dark.svg' : assets[key];
    const data = readFileSync(resolve(portfolio, 'public/images/brands', file));
    if (file.endsWith('.png')) {
      const background = key === 'NLTK' ? '<rect width="24" height="24" rx="2" fill="#ffffff"/>' : '';
      return `${background}<image width="24" height="24" href="data:image/png;base64,${data.toString('base64')}"/>`;
    }
    // Nest the original vector geometry so proportions and gradients are retained.
    return data.toString('utf8').replace(/<\?xml[^>]*\?>/g, '').replace(/<svg\b([^>]*)>/, (_, attributes) => {
      const resized = attributes.replace(/\s(?:width|height)="[^"]*"/g, '');
      return `<svg${resized} width="24" height="24">`;
    }).replaceAll(key === 'Oracle' ? '#100f0e' : '__unused__', '#C74634');
  }
  const brand = icons[simple[key]];
  if (brand) {
    const fill = ['000000', '181717', '0F0F11'].includes(brand.hex) ? themes[theme].ink : `#${brand.hex}`;
    return `<svg viewBox="0 0 24 24" width="24" height="24"><path fill="${fill}" d="${brand.path}"/></svg>`;
  }
  if (key !== 'SQL' && key !== 'REST APIs') throw new Error(`Missing portfolio icon: ${key}`);
  const path = key === 'SQL'
    ? '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>'
    : '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-16-2 20"/>';
  return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${accent}" stroke-width="1.6">${path}</svg>`;
}

for (const [theme, palette] of Object.entries(themes)) {
  const core = ['Python', 'TypeScript', 'PyTorch', 'LangGraph', 'FastAPI', 'Azure'];
  const strip = core.map((name, i) => {
    const center = 38 + i * 86;
    return `<g transform="translate(${center} 0)"><g transform="translate(-15 3) scale(1.25)">${icon(name, theme, palette.text)}</g><text y="54" fill="${palette.text}" text-anchor="middle" font-size="14">${name}</text></g>`;
  }).join('\n');
  writeFileSync(resolve(root, `Icons/tech/core-${theme}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" width="506" height="60" viewBox="0 0 506 60" font-family="Arial,Helvetica,sans-serif" role="img">\n<title>${core.join(', ')}</title>\n${strip}\n</svg>\n`);

  const height = layout.length * rowHeight - 9;
  let column = 0;
  const body = rows.map(({ title, items }) => {
    const line = layout.findIndex(group => group.includes(title));
    const top = line * rowHeight;
    const start = column * iconStep;
    column += items.length;
    if (layout[line].at(-1) === title) {
      if (column !== 7) throw new Error(`Expected seven skills on line ${line + 1}, found ${column}`);
      column = 0;
    }
    const technologies = items.map((name, itemIndex) => {
      const center = start + (itemIndex + 0.5) * iconStep;
      const x = center - iconSize / 2;
      return `<g aria-label="${escape(name)}"><title>${escape(name)}</title><g transform="translate(${x} ${top + 24}) scale(${iconSize / 24})">${icon(name, theme, palette.text)}</g><text x="${center}" y="${top + 76}" fill="${palette.caption}" font-size="12" text-anchor="middle">${escape(name)}</text></g>`;
    }).join('\n');
    const category = categoryFont.labels[title];
    if (!category) throw new Error(`Missing Cascadia Mono category label: ${title}`);
    const end = start + items.length * iconStep;
    const middle = (start + end) / 2;
    const halfLabel = title.length * 4.4;
    const rules = `M${start + 10} ${top + 9}H${middle - halfLabel - 10}M${middle + halfLabel + 10} ${top + 9}H${end - 10}`;
    return `<g data-category="${escape(title)}"><path d="${rules}" stroke="${palette.rule}"/><path data-font="Cascadia Mono" aria-label="${escape(title.toUpperCase())}" d="${category.path}" transform="translate(${middle - halfLabel} ${top + 14}) scale(${categoryScale} -${categoryScale})" fill="${palette.text}"><title>${escape(title.toUpperCase())}</title></path>\n${technologies}</g>`;
  }).join('\n');
  const description = rows.map(row => `${row.title}: ${row.items.join(', ')}`).join('; ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth}" height="${height}" viewBox="0 0 ${canvasWidth} ${height}" role="img" aria-labelledby="title desc" font-family="Arial,Helvetica,sans-serif">\n<title id="title">Palak Deb Patra — Skills</title>\n<desc id="desc">${escape(description)}</desc>\n${body}\n</svg>\n`;
  writeFileSync(resolve(root, `Icons/tech/skills-${theme}.svg`), svg);
}
console.log(`Synced ${rows.length} categories and ${rows.reduce((count, row) => count + row.items.length, 0)} technologies from ${portfolio}.`);
