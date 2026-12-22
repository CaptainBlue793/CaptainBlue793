# Profile technology icons

The README uses wide and narrow versions of the stack in light and dark
themes. Each section uses the same 72.1% width as the five 14.42% letters
in each row of the name. Both versions use three rows and two columns.
The rows are Languages and Tools, Databases and Web/Cloud, and ML/AI and
Agents. At 680 px and below, the same layout uses smaller logos. Plain,
theme-aware rules separate the stack from the header and metrics. The
hover label and alternative text name all 30 technologies.

Run `node scripts/sync-portfolio-skills.mjs` from this repository to refresh
both themes from the sibling DevDen checkout with its dependencies installed.
An alternate checkout path can be supplied as the first argument. The script
uses the portfolio's skill categories, brand assets and Simple Icons package.
If the selection changes, update the image titles and alternative text
in the README too.

The profile README pins the stack image URLs to a Git commit so each revision
gets a fresh URL. After committing regenerated SVGs, point the four stack
URLs in the README at that commit.

The original `skills-light.svg` and `skills-dark.svg` remain available as
the previous design. The Cascadia Mono label outlines belong to that version.

## Sources

Icons copied from the portfolio retain their original geometry. Oracle uses its
portfolio brand red. AWS and black Simple Icons marks adapt to the theme.
Dark mode uses lighter blues for Java, MySQL, C++ and TypeScript.

- Devicon (MIT): Python, Java, MySQL, scikit-learn, OpenCV, Angular, AWS, and Jupyter.
  See [the license](../DEVICON-LICENSE.txt) and https://github.com/devicons/devicon.
- Simple Icons (CC0): C++, TypeScript, Snowflake, PyTorch, TensorFlow,
  spaCy, NVIDIA, Ollama, Streamlit, FastAPI, GraphQL, and Git.
  https://github.com/simple-icons/simple-icons
- Chroma: https://www.trychroma.com/ (colored logomark).
- Oracle: https://static.oracle.com/cdn/fnd/gallery/2610.0.0/images/ico-oracle-o.svg
- NLTK: https://www.nltk.org/_static/img/favicon-32x32.png
- LangGraph and LangChain: https://www.langchain.com/brand-assets and
  https://docs.langchain.com/oss/python/langgraph/overview (official standalone icons).
- SQL and REST APIs use the portfolio's generic database and code glyphs.
- Azure reuses the local vector mark from `stack-grid.svg` in `azure.svg`.
- Claude and Codex reuse the local assets in `claude.svg` and `codex.svg`.
  See [the LobeHub license](../LOBEHUB-ICONS-LICENSE.txt) for the Codex mark.
- Category outlines: Microsoft Cascadia Mono, https://github.com/microsoft/cascadia-code.
  See `CASCADIA-MONO-LICENSE.txt`. The font file itself is not redistributed.
- `wave-footer.svg` retains the original Capsule Render gradient and animations,
  with a shallower profile and a gradient rule above the wave. Source: https://github.com/kyechan99/capsule-render (MIT).

Brand names and marks belong to their respective owners.
