"""Render profile statistics using the GitHub CLI and Python's standard library."""

from html import escape
from math import sqrt
import json
from pathlib import Path
import subprocess


STYLE = json.loads(Path(__file__).with_name("profile-style.json").read_text(encoding="utf-8"))
OUTPUT = Path(__file__).resolve().parents[1] / "Icons" / "metrics"
QUERY = """
query($endCursor: String) {
  user(login: "CaptainBlue793") {
    followers { totalCount }
    pullRequests { totalCount }
    issues { totalCount }
    contributionsCollection {
      totalPullRequestReviewContributions
      totalCommitContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { contributionCount weekday } }
      }
    }
    repositories(first: 100, after: $endCursor, privacy: PUBLIC, ownerAffiliations: OWNER) {
      pageInfo { hasNextPage endCursor }
      nodes { stargazerCount }
    }
  }
}
"""


def fetch():
    result = subprocess.check_output(
        ["gh", "api", "graphql", "--paginate", "--slurp", "-f", f"query={QUERY}"],
        timeout=90,
    )
    users = [page["data"]["user"] for page in json.loads(result)]
    repos = [repo for user in users for repo in user["repositories"]["nodes"]]
    return users[0], repos


def streaks(days):
    current = best = 0
    for i, day in enumerate(days):
        if day["contributionCount"]:
            current += 1
            best = max(current, best)
        elif i < len(days) - 1:  # Today is still in progress.
            current = 0
    return current, best


def readme_rank(user, stars):
    """Default GitHub Readme Stats formula. See GITHUB-README-STATS-LICENSE.txt."""
    # https://github.com/anuraghazra/github-readme-stats/blob/master/src/calculateRank.js
    year = user["contributionsCollection"]
    commits = year["totalCommitContributions"]
    reviews = year["totalPullRequestReviewContributions"]
    followers = user["followers"]["totalCount"]
    pulls = user["pullRequests"]["totalCount"]
    issues = user["issues"]["totalCount"]
    score = (
        2 * (1 - 2 ** (-commits / 250))
        + 3 * (1 - 2 ** (-pulls / 50))
        + (1 - 2 ** (-issues / 25))
        + (1 - 2 ** (-reviews / 2))
        + 4 * stars / (stars + 50)
        + followers / (followers + 10)
    ) / 12
    thresholds = (1, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100)
    tiers = ("S", "A+", "A", "A-", "B+", "B", "B-", "C+", "C")
    tier = next(label for limit, label in zip(thresholds, tiers) if 100 * (1 - score) <= limit)
    return tier, score


# Small outline icons drawn on a 16-unit grid.
ICONS = {
    "overview": "M2 13V3M2 13H15M5 10V7M9 10V3M13 10V5",
    "calendar": "M2 3H14V14H2ZM2 7H14M5 1V5M11 1V5",
}


class Panel:
    def __init__(self, theme):
        dark = theme == "dark"
        self.ink = "#e6edf3" if dark else "#1f2328"
        self.muted = "#a3afbd" if dark else "#59636e"
        self.accent = STYLE["headingColor"][theme]
        self.rule = "#30363d" if dark else "#d8dee4"
        self.green = ["#212830", "#0e4429", "#006d32", "#26a641", "#39d353"] if dark else [
            "#eaeef2", "#aceebb", "#4ac26b", "#2da44e", "#116329"]
        self.items = []
        self.labels = []

    def text(self, x, y, label, color=None, anchor="start"):
        self.items.append(f'<text x="{x}" y="{y}" fill="{color or self.ink}" '
                          f'text-anchor="{anchor}">{escape(str(label))}</text>')

    def heading(self, symbol, label):
        self.labels.append(label)
        self.items.append(
            f'<path transform="translate(9 7) scale(.875)" d="{ICONS[symbol]}" fill="none" '
            f'stroke="{self.accent}" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"/>'
        )
        self.items.append(
            f'<text x="32" y="19" fill="{self.accent}" font-size="{STYLE["fontSize"]}" '
            f'font-weight="600">{escape(label)}</text>'
        )

    def rule_path(self, path):
        self.items.append(
            f'<path d="{path}" stroke="{self.rule}" fill="none" vector-effect="non-scaling-stroke"/>'
        )

    def table(self, rows, *, left, right, first_baseline, row_height):
        for index, (label, value) in enumerate(rows):
            y = first_baseline + index * row_height
            self.labels.append(f"{label}: {value}")
            self.text(left, y, f"{label}:", self.muted)
            self.text(right, y, value, anchor="end")
            if index < len(rows) - 1:
                self.rule_path(f"M{left} {y + 6.5}H{right}")


def overview(panel, user, repos):
    stars = sum(repo["stargazerCount"] for repo in repos)
    year = user["contributionsCollection"]
    tier, score = readme_rank(user, stars)
    panel.heading("overview", "GitHub Overview")
    panel.rule_path("M165.5 28V104")
    panel.table(
        [
            ("Public Repos", f"{len(repos):,}"),
            ("Pull Requests", f'{user["pullRequests"]["totalCount"]:,}'),
            ("Commits (12 mo)", f'{year["totalCommitContributions"]:,}'),
            ("Contributions (12 mo)", f'{year["contributionCalendar"]["totalContributions"]:,}'),
        ],
        left=10, right=154, first_baseline=39, row_height=19,
    )
    panel.labels.append(f"README Tier: {tier}")
    cx, cy, radius = 247.5, 74, 24
    ring = f'cx="{cx}" cy="{cy}" r="{radius}" stroke-width="7"'
    panel.text(cx, 38, "README Tier", panel.accent, anchor="middle")
    panel.items.extend([
        f'<circle {ring} stroke="{panel.rule}" fill="{panel.accent}" fill-opacity=".12"/>',
        f'<circle {ring} stroke="{panel.accent}" fill="none" '
        f'pathLength="100" stroke-dasharray="{score * 100:.2f} 100" stroke-linecap="round" '
        f'transform="rotate(-90 {cx} {cy})"/>',
        f'<text x="{cx}" y="{cy}" fill="{panel.ink}" font-size="18" '
        f'font-weight="700" text-anchor="middle" dominant-baseline="central">{escape(tier)}</text>',
    ])


def calendar(panel, weeks):
    panel.heading("calendar", "Contribution Calendar")
    days = [day for week in weeks for day in week["contributionDays"]]
    current, best = streaks(days)
    recent = weeks[-26:]
    panel.rule_path("M240.5 28V104")
    peak = max((day["contributionCount"] for week in recent for day in week["contributionDays"]), default=0)
    # The graph occupies the left 73% of the panel.
    panel.items.append('<g transform="translate(0 12) scale(.74 .67)">')
    # Draw the far side first, so a tall column hides the cells behind it.
    for w, week in enumerate(recent):
        for day in week["contributionDays"]:
            d, count = day["weekday"], day["contributionCount"]
            x = 74 + (w - d) * 9.25
            y = 58 + (w + d) * 2.15
            ratio = sqrt(count / max(1, peak))
            height = 1 + round(24 * ratio)
            level = 0 if not count else min(4, 1 + int(4 * ratio))
            color = panel.green[level]
            panel.items.append(
                f'<g transform="translate({x:.2f} {y-height:.2f})" fill="{color}">'
                f'<path d="M-9 0l9 2.05 9-2.05v{height}l-9 2.05-9-2.05Z"/>'
                f'<path d="M-9 0l9 2.05v{height}l-9-2.05Z" fill="#000" opacity=".18"/>'
                f'<path d="M9 0L0 2.05v{height}l9-2.05Z" fill="#000" opacity=".36"/>'
                '<path d="M0-2.05L9 0 0 2.05-9 0Z"/></g>'
            )
    panel.items.append("</g>")
    period = f"{len(recent)} {'week' if len(recent) == 1 else 'weeks'}"
    panel.table(
        [
            ("Period", period),
            ("Current Streak", f"{current}d"),
            ("Best (12 mo)", f"{best}d"),
        ],
        left=248, right=322, first_baseline=46, row_height=22,
    )


def render(theme, user, repos):
    panels = [Panel(theme) for _ in range(2)]
    overview(panels[0], user, repos)
    calendar(panels[1], user["contributionsCollection"]["contributionCalendar"]["weeks"])
    description = " · ".join(label for panel in panels for label in panel.labels)
    layouts = {
        "wide": (112, [(0, 0), (346, 0)], "M338.5 7V105"),
        "narrow": (224, [(0, 0), (0, 112)], "M0 112.5H330"),
    }
    graphics = {}
    for layout, (height, positions, rules) in layouts.items():
        width = STYLE["width"][layout]
        svg = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
            f'viewBox="0 0 {width} {height}" font-family="{STYLE["fontFamily"]}" font-size="{STYLE["bodyFontSize"]}" '
            'style="font-variant-numeric: tabular-nums" role="img" aria-labelledby="title desc">',
            f'<title id="title">GitHub metrics</title><desc id="desc">{description}</desc>',
            f'<path d="{rules}" stroke="{panels[0].rule}" fill="none" vector-effect="non-scaling-stroke"/>',
        ]
        for panel, (x, y) in zip(panels, positions):
            svg.extend([f'<g transform="translate({x} {y})">', *panel.items, '</g>'])
        graphics[f"stats-{layout}-{theme}.svg"] = "\n".join([*svg, "</svg>", ""])
    return graphics


if __name__ == "__main__":
    data = fetch()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for theme in ("light", "dark"):
        for name, content in render(theme, *data).items():
            (OUTPUT / name).write_text(content, encoding="utf-8", newline="\n")
            print(name)
