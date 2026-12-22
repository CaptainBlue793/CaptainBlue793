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
  { title: 'Languages', categories: ['Programming Languages'], iconCount: 5 },
  { title: 'Tools', categories: ['Development'], iconCount: 2 },
  { title: 'Databases', categories: ['Databases'], iconCount: 4 },
  { title: 'Web/Cloud', categories: ['Web Interfaces', 'APIs', 'Cloud'], iconCount: 7 },
  { title: 'ML/AI', categories: ['AI/ML'], iconCount: 7 },
  { title: 'Agents', categories: ['Agent Systems'], iconCount: 3 },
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
  if (group.items.length !== group.iconCount) throw new Error(`Unexpected logo count for ${group.title}`);
}

// Embed the gradient so the rules don't each occupy a separate README line.
const divider = readFileSync(resolve(root, 'Icons/section-divider.svg'), 'utf8')
  .replace('<svg ', '<svg id="divider" ');

for (const [theme, palette] of Object.entries(themes)) {
  const rule = theme === 'dark' ? '#30363d' : '#d0d7de';
  const description = groups.map(g => `${g.title}: ${g.items.join(', ')}`).join('. ');
  for (const layout of ['wide', 'narrow']) {
    const narrow = layout === 'narrow';
    const width = style.width[layout];
    const columns = 3;
    const columnWidth = width / columns;
    const firstRowHeight = narrow ? 49 : 63;
    const height = firstRowHeight + (narrow ? 68 : 63);
    const inset = narrow ? 7 : 11;
    const iconSize = narrow ? 16 : 24;
    const iconGap = narrow ? 4 : 5;

    const panels = groups.map((group, i) => {
      const x = (i % columns) * columnWidth;
      const y = i < columns ? 0 : firstRowHeight;
      // Keep the seven-logo groups legible on phones by wrapping within their cells.
      const logosPerLine = narrow && group.items.length > 5 ? 4 : group.items.length;
      const logos = group.items.map((name, index) => {
        const left = inset + (index % logosPerLine) * (iconSize + iconGap);
        const top = (narrow ? 24 : 30) + Math.floor(index / logosPerLine) * (iconSize + iconGap);
        return `<g transform="translate(${left} ${top}) scale(${iconSize / 24})" aria-label="${escape(name)}"><title>${escape(name)}</title>${icon(name, theme, palette.text)}</g>`;
      });
      return `<g transform="translate(${x.toFixed(2)} ${y})">
<text x="${inset}" y="${narrow ? 16 : 19}" fill="${palette.blue}" font-weight="600">${escape(group.title)}</text>
${logos.join('\n')}
</g>`;
    });
    const columnRules = [columnWidth, columnWidth * 2]
      .map(x => `M${x.toFixed(2)} 7V${height - 7}`).join(' ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="${style.fontFamily}" font-size="${style.fontSize}">
<title id="title">Tech stack</title>
<desc id="desc">${escape(description)}</desc>
${divider}
<use href="#divider" y="${height - 2}"/>
<path d="M0 ${firstRowHeight + 0.5}H${width} ${columnRules}" stroke="${rule}" fill="none" vector-effect="non-scaling-stroke"/>
${panels.join('\n')}
</svg>
`;
    writeFileSync(resolve(root, `Icons/tech/stack-${layout}-${theme}.svg`), svg);
  }
}
console.log(`Generated ${groups.length} tech groups in wide and narrow layouts for both themes.`);
