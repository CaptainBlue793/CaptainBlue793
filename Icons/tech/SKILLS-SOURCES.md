# Profile technology icons

The README uses four pairs of `stack-*-light.svg` and `stack-*-dark.svg`
graphics. Each 330 × 98 group contains a heading and seven logos. At desktop
width the two columns line up with the metrics. Each group can wrap onto
a separate line on a narrow screen. The README image titles list the tools
on hover, and the alternative text identifies every group and technology.

Run `node scripts/sync-portfolio-skills.mjs` from this repository to refresh
both themes from the sibling DevDen checkout with its dependencies installed.
An alternate checkout path can be supplied as the first argument. The script
uses the portfolio's skill categories, brand assets and Simple Icons package.
The profile keeps its original 28 technologies. If the selection changes,
update the image titles and alternative text in the README too.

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
- Category outlines: Microsoft Cascadia Mono, https://github.com/microsoft/cascadia-code.
  See `CASCADIA-MONO-LICENSE.txt`. The font file itself is not redistributed.
- `wave-footer.svg` retains the original Capsule Render gradient and animations,
  with 28 units of empty top space cropped. Source: https://github.com/kyechan99/capsule-render (MIT).

Brand names and marks belong to their respective owners.
