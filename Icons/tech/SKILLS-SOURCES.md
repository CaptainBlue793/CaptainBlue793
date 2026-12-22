# Profile technology icons

The README uses wide and narrow versions of the stack in light and dark
themes. Each section uses the same 72.1% width as the five 14.42% letters
in each row of the name. Both versions use six rows with the category title
on the left and its logos on the right. The title column takes 18% of the
width. Every logo fits on one line in its category, with a short caption
underneath. Plain, theme-aware rules separate the rows and columns.
The captions, hover label and alternative text identify all 31 technologies.

Run `node scripts/sync-portfolio-skills.mjs` from this repository to refresh
both themes from the sibling DevDen checkout with its dependencies installed.
An alternate checkout path can be supplied as the first argument. The script
uses the portfolio's skill categories, brand assets and Simple Icons package.
JavaScript, Anaconda and Hugging Face are added directly to the profile's
selection. The Agents row defines its own order.
If the selection changes, update the image titles and alternative text
in the README too.

The profile README pins the stack image URLs to a Git commit so each revision
gets a fresh URL. After committing regenerated SVGs, point the four stack
URLs in the README at that commit.

The original `skills-light.svg` and `skills-dark.svg` remain available as
the previous design. The Cascadia Mono label outlines belong to that version.

## Sources

Icons copied from the portfolio retain their original geometry. AWS and
black Simple Icons marks adapt to the theme.
Dark mode uses lighter blues for Java, MySQL, C++ and TypeScript.

- Devicon (MIT): Python, Java, MySQL, scikit-learn, OpenCV, Angular, AWS, and Jupyter.
  See [the license](../DEVICON-LICENSE.txt) and https://github.com/devicons/devicon.
- Simple Icons (CC0): C++, TypeScript, JavaScript, Anaconda, Snowflake, PyTorch, TensorFlow,
  spaCy, NVIDIA, Ollama, Streamlit, FastAPI, GraphQL, and Git.
  https://github.com/simple-icons/simple-icons
- Chroma: https://www.trychroma.com/ (colored logomark).
- NLTK: https://www.nltk.org/_static/img/favicon-32x32.png
- LangGraph and LangChain: https://www.langchain.com/brand-assets and
  https://docs.langchain.com/oss/python/langgraph/overview (official standalone icons).
- Hugging Face uses the portfolio's `huggingface.svg` brand asset.
- REST APIs uses the portfolio's generic code glyph.
- Azure reuses the local vector mark from `stack-grid.svg` in `azure.svg`.
- Claude and Codex reuse the local assets in `claude.svg` and `codex.svg`.
  See [the LobeHub license](../LOBEHUB-ICONS-LICENSE.txt) for the Codex mark.
- Category outlines: Microsoft Cascadia Mono, https://github.com/microsoft/cascadia-code.
  See `CASCADIA-MONO-LICENSE.txt`. The font file itself is not redistributed.
- `wave-footer.svg` retains the original Capsule Render gradient and animations,
  with a shallower profile and a gradient rule above the wave. Source: https://github.com/kyechan99/capsule-render (MIT).

Brand names and marks belong to their respective owners.
