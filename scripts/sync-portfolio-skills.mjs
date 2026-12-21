// Run from this repository: node scripts/sync-portfolio-skills.mjs [portfolio-path]
// Uses the portfolio's existing assets and installed Simple Icons package.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const style = JSON.parse(readFileSync(resolve(root, 'scripts/profile-style.json'), 'utf8'));
const portfolio = resolve(process.argv[2] ?? resolve(root, '../DevDen'));
const require = createRequire(resolve(portfolio, 'package.json'));
const icons = require('simple-icons');
const content = readFileSync(resolve(portfolio, 'src/content.ts'), 'utf8');
const section = content.split("id: 'skills',")[1]?.split("id: 'work',")[0];
if (!section) throw new Error('Cannot locate the portfolio Skills section.');
const categories = new Map([...section.matchAll(/title: '([^']+)',\s*description: '([^']+)'/g)]
  .map(([, title, description]) => [title, description.split(' · ')]));
const groups = [
  {
    title: 'Languages & tools', categories: ['Programming Languages', 'Development'],
    path: 'M2 3h12v10H2zM5 6l2 2-2 2m4 0h2.5',
  },
  {
    title: 'Machine learning', categories: ['AI/ML'],
    path: 'M4 4h8v8H4zM6.5 6.5h3v3h-3zM6 1v3m4-3v3m-4 8v3m4-3v3M1 6h3m-3 4h3m8-4h3m-3 4h3',
  },
  {
    title: 'Data & agents', categories: ['Databases', 'Agent Systems'],
    path: 'M2 4a6 2.5 0 1 0 12 0 6 2.5 0 1 0-12 0v8a6 2.5 0 0 0 12 0V4M2 8a6 2.5 0 0 0 12 0',
  },
  {
    title: 'Web & cloud', categories: ['Web Interfaces', 'APIs', 'Cloud'],
    path: 'M4.5 13A3.5 3.5 0 0 1 4 6a4.5 4.5 0 0 1 8.8 1.1A3 3 0 0 1 12 13Z',
  },
];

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
  dark: { text: '#F0F6FC', blue: '#58a6ff', ink: '#ffffff' },
  light: { text: '#24292F', blue: '#0969da', ink: '#181717' },
};
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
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
    let svg = data.toString('utf8').replace(/<\?xml[^>]*\?>/g, '').replace(/<svg\b([^>]*)>/, (_, attributes) => {
      const resized = attributes.replace(/\s(?:width|height)="[^"]*"/g, '');
      return `<svg${resized} width="24" height="24">`;
    });
    if (key === 'Oracle') svg = svg.replaceAll('#100f0e', '#C74634');
    if (theme === 'dark' && key === 'MySQL') svg = svg.replaceAll('#00618A', '#63bde6');
    if (theme === 'dark' && key === 'Java') svg = svg.replaceAll('#0074BD', '#58b5ed');
    return svg;
  }
  const brand = icons[simple[key]];
  if (brand) {
    const darkBlue = { 'C++': '#51a9e2', TypeScript: '#539de4' };
    const fill = (theme === 'dark' && darkBlue[key]) ||
      (['000000', '181717', '0F0F11'].includes(brand.hex) ? themes[theme].ink : `#${brand.hex}`);
    return `<svg viewBox="0 0 24 24" width="24" height="24"><path fill="${fill}" d="${brand.path}"/></svg>`;
  }
  if (key !== 'SQL' && key !== 'REST APIs') throw new Error(`Missing portfolio icon: ${key}`);
  const path = key === 'SQL'
    ? '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>'
    : '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-16-2 20"/>';
  return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${accent}" stroke-width="1.6">${path}</svg>`;
}

// Keep the profile's selection when DevDen adds more tools.
const supported = new Set([...Object.keys(assets), ...Object.keys(simple), 'SQL', 'Azure', 'REST APIs']);
for (const group of groups) {
  group.items = group.categories.flatMap(category => {
    const names = categories.get(category);
    if (!names) throw new Error(`Missing portfolio category: ${category}`);
    return names.map(name => name.replace(/^(AWS|Azure)\s*\(.*\)$/, '$1'));
  }).filter(name => supported.has(name));
  if (group.items.length !== 7) throw new Error(`Check the seven logos for ${group.title}`);
}

// Embed the gradient so the rules don't each occupy a separate README line.
const divider = readFileSync(resolve(root, 'Icons/section-divider.svg'), 'utf8')
  .replace('<svg ', '<svg id="divider" ');

for (const [theme, palette] of Object.entries(themes)) {
  const rule = theme === 'dark' ? '#30363d' : '#d0d7de';
  const description = groups.map(g => `${g.title}: ${g.items.join(', ')}`).join('. ');
  for (const layout of ['wide', 'narrow']) {
    // Both layouts keep the four groups in a 2 x 2 grid.
    const narrow = layout === 'narrow';
    // Match the metrics viewBox so both graphics scale text identically.
    const width = style.width[layout];
    const rowHeight = narrow ? 51 : 68;
    const height = rowHeight * 2;
    const columnStep = width / 2 + (narrow ? 5 : 8);
    const iconStep = narrow ? 21.5 : 46;
    const panels = groups.map((group, i) => {
      const x = (i % 2) * columnStep;
      const y = Math.floor(i / 2) * rowHeight;
      const logos = group.items.map((name, index) => {
        const left = (narrow ? 7 : 10) + index * iconStep;
        return `<g transform="translate(${left} ${narrow ? 25 : 32}) scale(${narrow ? 0.6875 : 1})" aria-label="${escape(name)}"><title>${escape(name)}</title>${icon(name, theme, palette.text)}</g>`;
      });
      return `<g transform="translate(${x} ${y})">
<path transform="translate(${narrow ? 6 : 9} ${narrow ? 7 : 9}) scale(${narrow ? 0.75 : 0.875})" d="${group.path}" fill="none" stroke="${palette.blue}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
<text x="${narrow ? 22 : 32}" y="${narrow ? 17 : 21}" fill="${palette.blue}" font-weight="600">${escape(group.title)}</text>
${logos.join('\n')}
</g>`;
    });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="${style.fontFamily}" font-size="${style.fontSize}">
<title id="title">Tech stack</title>
<desc id="desc">${escape(description)}</desc>
${divider}
<use href="#divider" y="${height - 2}"/>
<path d="M0 ${rowHeight + 0.5}H${width} M${width/2 + 0.5} 8V${height - 8}" stroke="${rule}" fill="none" vector-effect="non-scaling-stroke"/>
${panels.join('\n')}
</svg>
`;
    writeFileSync(resolve(root, `Icons/tech/stack-${layout}-${theme}.svg`), svg);
  }
}
console.log(`Generated ${groups.length} tech groups in wide and narrow layouts for both themes.`);
