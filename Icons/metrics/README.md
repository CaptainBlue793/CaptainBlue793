# Profile metrics

The README scales the metrics to the animated header's width of 72.1%.
The overview and contribution calendar sit side by side above 680 px and
stack at narrower widths. The overview gives equal space to its statistics
table and tier ring. The calendar reserves about 73% of its width for the
3D contributions and the rest for the period and streaks.

## Refresh

From the repository root, run `python scripts/profile_metrics.py` with Python
3.10+ and an authenticated GitHub CLI. No Python packages are required. The
workflow uses GitHub's built-in token and runs daily at 02:23 UTC or manually
from Actions. It updates only the four SVGs in this directory.

A personal token may see different contribution totals than the workflow.
Use the workflow's output for the public profile.

## What the charts measure

- The overview shows owned public repositories, total pull requests, and
  GitHub's rolling-year commit and contribution counts.
- The ring uses the default [GitHub Readme Stats ranking formula](https://github.com/anuraghazra/github-readme-stats/blob/master/src/calculateRank.js).
  It combines past-year commits and reviews with stars, followers, issues and
  pull requests. The grade is a community metric. The arc shows the weighted
  score. See the [MIT notice](../../scripts/GITHUB-README-STATS-LICENSE.txt).
- The calendar shows the latest 26 GitHub calendar weeks. Each column is one
  day. Height follows the square root of daily contributions to keep quieter
  days visible. Streaks use the rolling year. Today can still be in progress.

## Source research

The rendering code is local. The design draws on the
[isometric calendar](https://github.com/lowlighter/metrics/blob/master/source/plugins/isocalendar/index.mjs)
from lowlighter/metrics. Related implementations reviewed include
[GitHub Profile 3D Contrib](https://github.com/yoshi389111/github-profile-3d-contrib/blob/main/src/create-3d-contrib.ts),
[Streak Stats](https://github.com/DenverCoder1/github-readme-streak-stats/blob/main/src/stats.php).

For README layout and SVG embedding, see
[GitHub Profile README Generator](https://github.com/rahuldkjain/github-profile-readme-generator),
[ProfileMe](https://github.com/danielcranney/profileme-dev) and
[Profilinator](https://github.com/rishavanand/github-profilinator).
