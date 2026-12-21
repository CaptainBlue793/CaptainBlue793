# Profile skills

`skills-dark.svg` and `skills-light.svg` use the technology names and brand icons
from the sibling DevDen portfolio. The generator selects the eight profile
categories and the technologies with matching icons. It groups them into
four rows of seven, with each category name centered above its icons.
The 672 × 351 graphics use 36-unit logos and 12-unit captions.
Category labels use Cascadia Mono Bold outlines, preserving the font on all
devices without requiring an installed font. Technology captions retain Arial.
All eight categories and 28 technologies are displayed.
Technology names remain in accessible labels, SVG
titles/descriptions, and the README image's alternative text.
All images are embedded locally; no icon service is needed to display them.

To refresh from the sibling portfolio with its dependencies installed, run from
this repository:

```powershell
node scripts/sync-portfolio-skills.mjs
```

An alternate portfolio path can be supplied as the first argument.
The README uses relative URLs for the skills SVGs so it displays the version
from the current commit. The wave footer URL remains pinned to a published commit.

## GitHub stats

The daily `profile-stats.yml` workflow runs `python3 scripts/build-profile-stats.py`
with the built-in GitHub token. It commits the two SVGs only when they change.
Use the Actions tab to refresh manually. For a local preview, run the script
with Python 3.10+ and an authenticated GitHub CLI. The contribution totals
reflect the activity visible to the token, so check the public profile before
publishing graphics generated with a personal account.

The first row uses GitHub's past-year contribution calendar. Any day with
contributions counts as active. The longest run of consecutive active days
in that window is the best streak. The repository count includes all owned
public repositories. Stars and primary languages exclude forks. Each
repository with a detected primary language counts once in the bar.
If there are more than four languages, the remaining languages after the
top three appear under Other.

## Asset sources

To rebuild the category outlines after changing labels, run
`scripts/build-category-labels.py` with the `starGPU` Python environment. It uses
fontTools and the installed `C:/Windows/Fonts/CascadiaMono.ttf` by default;
an alternate font file can be supplied with `--font`.

Icons copied from the portfolio retain their original geometry. Oracle uses its
portfolio brand red; AWS and black Simple Icons marks adapt to the theme.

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
  with 28 units of empty top space cropped. The README places it immediately
  below the stats in the same paragraph. Original hosted markup is preserved
  in a README comment. Source: https://github.com/kyechan99/capsule-render (MIT).

Brand names and marks belong to their respective owners.
