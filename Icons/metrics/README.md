# Profile metrics

The two panels sit between the original skill graphic and the wave footer.
Each is 330 px wide and scales down independently. GitHub can wrap them onto
separate lines when space is limited. Both panels have transparent backgrounds.

## Refresh

From the repository root, run `python scripts/profile_metrics.py` with Python
3.10+ and an authenticated GitHub CLI. No Python packages are required. The
workflow uses GitHub's built-in token and runs daily at 02:23 UTC or manually
from Actions. It updates only the four SVGs in this directory.

A personal token may see different contribution totals than the workflow.
Use the workflow's output for the public profile. No raw commit records or
email addresses are written to the repository.

## What the charts measure

- The overview counts owned public repositories, stars on those repositories,
  followers and total pull requests. Commits and contributions cover GitHub's
  rolling year.
- The ring uses the default [GitHub Readme Stats ranking formula](https://github.com/anuraghazra/github-readme-stats/blob/master/src/calculateRank.js).
  It combines past-year commits and reviews with stars, followers, issues and
  pull requests. The grade is a community metric. The arc shows the weighted
  score. See the [MIT notice](../../scripts/GITHUB-README-STATS-LICENSE.txt).
- The calendar shows the latest 26 GitHub calendar weeks. Each column is one
  day. Height follows the square root of daily contributions to keep quieter
  days visible. Streaks use the rolling year. Today can still be in progress.
- Hour and weekday bars use up to 500 recent public commits returned by
  GitHub commit search, deduplicated by SHA and grouped by author time in
  India (UTC+05:30). The two charts scale independently.
- Each public, non-fork repository with a detected primary language counts
  once. When more than four languages appear, the chart groups everything
  after the top three into Other.

## Source research

The rendering code is local. The design draws on the
[isometric calendar](https://github.com/lowlighter/metrics/blob/master/source/plugins/isocalendar/index.mjs)
and [coding habits](https://github.com/lowlighter/metrics/blob/master/source/plugins/habits/index.mjs)
from lowlighter/metrics. Related implementations reviewed include
[GitHub Profile 3D Contrib](https://github.com/yoshi389111/github-profile-3d-contrib/blob/main/src/create-3d-contrib.ts),
[Profile Summary Cards](https://github.com/vn7n24fzkq/github-profile-summary-cards/blob/main/src/github-api/productive-time.ts),
[Streak Stats](https://github.com/DenverCoder1/github-readme-streak-stats/blob/main/src/stats.php)
and [Readme Activity Graph](https://github.com/Ashutosh00710/github-readme-activity-graph).

For README layout and SVG embedding, see
[GitHub Profile README Generator](https://github.com/rahuldkjain/github-profile-readme-generator),
[ProfileMe](https://github.com/danielcranney/profileme-dev) and
[Profilinator](https://github.com/rishavanand/github-profilinator).
