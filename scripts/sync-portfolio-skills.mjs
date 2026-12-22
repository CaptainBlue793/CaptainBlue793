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
  { title: 'Languages', categories: ['Programming Languages'], additions: ['JavaScript'], iconCount: 5 },
  { title: 'Tools', categories: ['Development'], additions: ['Anaconda'], iconCount: 3 },
  { title: 'Databases', categories: ['Databases'], iconCount: 3 },
  { title: 'Web/Cloud', categories: ['Web Interfaces', 'APIs', 'Cloud'], iconCount: 7 },
  { title: 'ML/AI', categories: ['AI/ML'], additions: ['Hugging Face'], iconCount: 8 },
  { title: 'Agents', additions: ['Ollama', 'Claude', 'Codex', 'LangGraph', 'LangChain'], iconCount: 5 },
];

const assets = {
  Python: 'python.svg', Java: 'java.svg', MySQL: 'mysql.svg',
  ChromaDB: 'chromadb.svg', 'scikit-learn': 'scikitlearn.svg', OpenCV: 'opencv.svg',
  NLTK: 'nltk.png', LangGraph: 'langgraph.png', LangChain: 'langchain.png',
  Angular: 'angular.svg', AWS: 'aws.svg', Jupyter: 'jupyter.svg',
  'Hugging Face': 'huggingface.svg',
};
const localAssets = { Azure: 'azure.svg', Claude: 'claude.svg', Codex: 'codex.svg' };
const simple = {
  'C++': 'siCplusplus', TypeScript: 'siTypescript',
  JavaScript: 'siJavascript', Anaconda: 'siAnaconda',
  Snowflake: 'siSnowflake', PyTorch: 'siPytorch', TensorFlow: 'siTensorflow',
  spaCy: 'siSpacy', 'NVIDIA CUDA': 'siNvidia', Ollama: 'siOllama',
  Streamlit: 'siStreamlit', FastAPI: 'siFastapi',
  GraphQL: 'siGraphql', Git: 'siGit',
};
const themes = {
  dark: { text: '#F0F6FC', ink: '#ffffff' },
  light: { text: '#24292F', ink: '#181717' },
};
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
function icon(name, theme, accent) {
  const key = name.startsWith('AWS') ? 'AWS' : name.startsWith('Azure') ? 'Azure' : name;
  if (localAssets[key] || assets[key]) {
    const file = key === 'AWS' && theme === 'dark' ? 'aws-dark.svg' : localAssets[key] ?? assets[key];
    const directory = localAssets[key] ? resolve(root, 'Icons/tech') : resolve(portfolio, 'public/images/brands');
    const data = readFileSync(resolve(directory, file));
    if (file.endsWith('.png')) {
      const background = key === 'NLTK' ? '<rect width="24" height="24" rx="2" fill="#ffffff"/>' : '';
      return `${background}<image width="24" height="24" href="data:image/png;base64,${data.toString('base64')}"/>`;
    }
    // Nest the original vector geometry so proportions and gradients are retained.
    let svg = data.toString('utf8').replace(/<\?xml[^>]*\?>/g, '').replace(/<svg\b([^>]*)>/, (_, attributes) => {
      const resized = attributes.replace(/\s(?:width|height)="[^"]*"/g, '');
      return `<svg${resized} width="24" height="24">`;
    });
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
  if (key !== 'REST APIs') throw new Error(`Missing portfolio icon: ${key}`);
  const path = '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-16-2 20"/>';
  return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="${accent}" stroke-width="1.6">${path}</svg>`;
}

// Keep the profile's selection when DevDen adds more tools.
const supported = new Set([...Object.keys(assets), ...Object.keys(localAssets), ...Object.keys(simple), 'REST APIs']);
for (const group of groups) {
  const portfolioItems = (group.categories ?? []).flatMap(category => {
    const names = categories.get(category);
    if (!names) throw new Error(`Missing portfolio category: ${category}`);
    return names.map(name => name.replace(/^(AWS|Azure)\s*\(.*\)$/, '$1'));
  });
  group.items = [...new Set([...portfolioItems, ...(group.additions ?? [])])]
    .filter(name => supported.has(name));
  if (group.items.length !== group.iconCount) throw new Error(`Unexpected logo count for ${group.title}`);
}

for (const [theme, palette] of Object.entries(themes)) {
  const rule = theme === 'dark' ? '#30363d' : '#d0d7de';
  const description = groups.map(g => `${g.title}: ${g.items.join(', ')}`).join('. ');
  for (const layout of ['wide', 'narrow']) {
    const narrow = layout === 'narrow';
    const width = style.width[layout];
    const titleWidth = Math.round(width * 0.18);
    const rowHeight = narrow ? 44 : 52;
    const height = rowHeight * groups.length;
    const inset = narrow ? 6 : 10;
    const iconSize = narrow ? 16 : 24;
    const captionSize = narrow ? 7 : 8;
    const captionLineHeight = captionSize + 1;
    const wrappedCaptions = {
      'NVIDIA CUDA': ['NVIDIA', 'CUDA'],
      'Hugging Face': ['Hugging', 'Face'],
      'scikit-learn': ['scikit-', 'learn'],
    };
    const slotCount = Math.max(...groups.map(group => group.items.length));

    const panels = groups.map((group, i) => {
      const y = i * rowHeight;
      const rowSlots = narrow ? Math.max(7, group.items.length) : slotCount;
      const slotWidth = (width - titleWidth - inset * 2) / rowSlots;
      const logos = group.items.map((name, index) => {
        const center = titleWidth + inset + (index + 0.5) * slotWidth;
        const left = (center - iconSize / 2).toFixed(2);
        const top = narrow ? 6 : 8;
        const captionLines = narrow ? (wrappedCaptions[name] ?? [name]) : [name];
        const caption = captionLines.map((line, lineIndex) =>
          `<tspan x="${center.toFixed(2)}" y="${top + iconSize + captionSize + 3 + lineIndex * captionLineHeight}">${escape(line)}</tspan>`
        ).join('');
        return `<g aria-label="${escape(name)}"><title>${escape(name)}</title>
<g transform="translate(${left} ${top}) scale(${iconSize / 24})">${icon(name, theme, palette.text)}</g>
<text text-anchor="middle" font-size="${captionSize}" fill="${palette.text}">${caption}</text>
</g>`;
      });
      return `<g transform="translate(0 ${y})">
<text x="${inset}" y="${rowHeight / 2}" dominant-baseline="central" fill="${style.headingColor[theme]}" font-weight="600">${escape(group.title)}</text>
${logos.join('\n')}
</g>`;
    });
    const horizontalRules = [...groups.map((_, i) => i * rowHeight + 0.5), height - 0.5]
      .map(y => `M0 ${y}H${width}`).join(' ');
    const verticalRule = `M${titleWidth + 0.5} 0.5V${height - 0.5}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="${style.fontFamily}" font-size="${style.fontSize}">
<title id="title">Tech stack</title>
<desc id="desc">${escape(description)}</desc>
<path d="${horizontalRules} ${verticalRule}" stroke="${rule}" fill="none" vector-effect="non-scaling-stroke"/>
${panels.join('\n')}
</svg>
`;
    writeFileSync(resolve(root, `Icons/tech/stack-${layout}-${theme}.svg`), svg);
  }
}
console.log(`Generated ${groups.length} tech groups in wide and narrow layouts for both themes.`);
