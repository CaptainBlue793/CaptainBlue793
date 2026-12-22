"""Render profile statistics using the GitHub CLI and Python's standard library."""

from collections import Counter
from datetime import datetime, timedelta, timezone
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
      nodes { isFork stargazerCount primaryLanguage { name color } }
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
    search = "search/commits?q=author:CaptainBlue793+is:public&sort=author-date&order=desc&per_page=100"
    ist = timezone(timedelta(hours=5, minutes=30))
    commits = {}
    for page in range(1, 6):
        result = subprocess.check_output(
            ["gh", "api", f"{search}&page={page}", "--jq",
             "[.items[] | [.sha, .commit.author.date]]"], timeout=30
        )
        batch = json.loads(result)
        for sha, timestamp in batch:
            commits[sha] = datetime.fromisoformat(timestamp.replace("Z", "+00:00")).astimezone(ist)
        if len(batch) < 100:
            break
    if not commits and users[0]["contributionsCollection"]["totalCommitContributions"]:
        raise RuntimeError("Empty commit search. Keeping the previous activity chart.")
    return users[0], repos, list(commits.values())


def streaks(days):
    current = best = 0
    for i, day in enumerate(days):
        if day["contributionCount"]:
            current += 1
            best = max(current, best)
        elif i < len(days) - 1:  # Today is still in progress.
            current = 0
    return current, best


def primary_languages(originals):
    counts = Counter(repo["primaryLanguage"]["name"] for repo in originals if repo["primaryLanguage"])
    languages = sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))
    if len(languages) > 4:
        languages = languages[:3] + [("Other", sum(count for _, count in languages[3:]))]
    return languages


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
    "repos": "M4 2H13V14H4a2 2 0 0 1 0-4H13M2 12V4a2 2 0 0 1 2-2M5 5H9",
    "stars": "M8 1l2.1 4.4 4.9.7-3.5 3.5.8 4.9L8 12.2l-4.3 2.3.8-4.9L1 6.1l4.9-.7Z",
    "people": "M9 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M1 14a5 5 0 0 1 10 0M11 2a3 3 0 0 1 0 6M12 10q3 1 3 4",
    "commit": "M1 8H5M11 8H15M11 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
    "pull": "M3 5V11M4.5 3.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M4.5 12.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M14 12.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M12.5 11V6Q12.5 4 10 4H7M9.5 1.5L7 4l2.5 2.5",
    "calendar": "M2 3H14V14H2ZM2 7H14M5 1V5M11 1V5",
    "activity": "M1 8H4L6 2L10 14L12 8H15",
    "time": "M15 8a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 4V8L11 10",
    "code": "M5 4L1 8L5 12M11 4L15 8L11 12M9 2L7 14",
}


class Panel:
    def __init__(self, theme):
        dark = theme == "dark"
        self.ink = "#e6edf3" if dark else "#1f2328"
        self.muted = "#a3afbd" if dark else "#59636e"
        self.blue = "#58a6ff" if dark else "#0969da"
        self.rule = "#30363d" if dark else "#d8dee4"
        self.green = ["#212830", "#0e4429", "#006d32", "#26a641", "#39d353"] if dark else [
            "#eaeef2", "#aceebb", "#4ac26b", "#2da44e", "#116329"]
        self.items = []
        self.labels = []

    def text(self, x, y, label, color=None, anchor="start", bold=False):
        label = escape(str(label))
        self.labels.append(label)
        self.items.append(f'<text x="{x}" y="{y}" fill="{color or self.ink}" '
                          f'font-weight="{600 if bold else 400}" text-anchor="{anchor}">{label}</text>')

    def icon(self, x, y, key, color):
        self.items.append(f'<path transform="translate({x} {y-12}) scale(.875)" d="{ICONS[key]}" fill="none" '
                          f'stroke="{color}" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"/>')

    def heading(self, y, icon, label):
        self.icon(9, y, icon, self.blue)
        self.text(32, y, label, self.blue, bold=True)

    def rect(self, x, y, width, height, fill, radius=2):
        self.items.append(f'<rect x="{x}" y="{y}" width="{width}" height="{height}" '
                          f'rx="{radius}" fill="{fill}"/>')


def overview(panel, user, repos):
    stars = sum(repo["stargazerCount"] for repo in repos)
    year = user["contributionsCollection"]
    tier, score = readme_rank(user, stars)
    panel.heading(19, "overview", "GitHub overview")
    rows = [
        (9, 42, 115, "repos", "Public repos", len(repos)),
        (9, 62, 115, "people", "Followers", user["followers"]["totalCount"]),
        (123, 42, 232, "stars", "Stars", stars),
        (123, 62, 232, "pull", "Pull requests", user["pullRequests"]["totalCount"]),
        (9, 82, 232, "commit", "Commits (12 mo)", year["totalCommitContributions"]),
        (9, 102, 232, "activity", "Contributions (12 mo)", year["contributionCalendar"]["totalContributions"]),
    ]
    for x, y, value_x, symbol, label, value in rows:
        panel.icon(x, y, symbol, panel.muted)
        panel.text(x + 20, y, label, panel.muted)
        panel.text(value_x, y, f"{value:,}", anchor="end")
    panel.items.extend([
        f'<circle cx="282" cy="52" r="20" stroke="{panel.rule}" stroke-width="4" fill="none"/>',
        f'<circle cx="282" cy="52" r="20" stroke="{panel.green[3]}" stroke-width="4" fill="none" '
        f'pathLength="100" stroke-dasharray="{score * 100:.2f} 100" stroke-linecap="round" '
        'transform="rotate(-90 282 52)"/>',
    ])
    panel.text(282, 56, tier, anchor="middle", bold=True)
    panel.text(282, 91, "README tier", panel.muted, "middle")


def coding_habits(panel, commits):
    panel.heading(19, "time", "Coding habits")
    panel.text(319, 19, f"{len(commits)} recent commits · IST", panel.muted, "end")
    hourly = Counter(stamp.hour for stamp in commits)
    daily = Counter(stamp.weekday() for stamp in commits)
    peak_hour = max(hourly, key=hourly.get, default=None)
    peak = hourly[peak_hour] or 1
    for hour in range(24):
        count = hourly[hour]
        x = 10 + 13 * hour
        height = max(2, round(17 * count / peak))
        shade = 0 if not count else (3 if count < peak else 4)
        panel.rect(x, 57 - height, 8, height, panel.green[shade], 3)
        if hour == peak_hour:
            panel.text(min(312, max(18, x+4)), 37, count, panel.muted, "middle")
        if hour % 3 == 0 or hour == 23:
            panel.text(x+4, 70, f"{hour:02}", panel.muted, "middle")
    for i, day in enumerate(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]):
        x = 10 + i * 45
        height = max(2, round(11 * daily[i] / max(daily.values(), default=1)))
        panel.rect(x, 88 - height, 36, height, panel.green[3 if daily[i] else 0])
        panel.text(x+18, 103, day, panel.muted, "middle")


def calendar(panel, weeks):
    panel.heading(19, "calendar", "Contribution calendar")
    panel.text(319, 19, "26 weeks", panel.muted, "end")
    days = [day for week in weeks for day in week["contributionDays"]]
    current, best = streaks(days)
    recent = weeks[-26:]
    peak = max((day["contributionCount"] for week in recent for day in week["contributionDays"]), default=0)
    # Keep the original projection and put the streaks beside the calendar.
    panel.items.append('<g transform="translate(3 12) scale(.68)">')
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
    for y, label, count in [(42, "Current streak", current), (82, "Best (12 mo)", best)]:
        panel.text(275, y, label, panel.muted, "middle")
        panel.text(275, y + 16, f"{count}d", anchor="middle", bold=True)


def languages(panel, repos):
    originals = [repo for repo in repos if not repo["isFork"]]
    groups = primary_languages(originals)
    colors = {r["primaryLanguage"]["name"]: r["primaryLanguage"]["color"]
              for r in originals if r["primaryLanguage"]}
    panel.heading(19, "code", "Top languages")
    panel.text(319, 19, "By repository", panel.muted, "end")
    total = sum(count for _, count in groups)
    for i, (name, count) in enumerate(groups):
        y = 41 + i * 20
        color = colors.get(name) or panel.muted
        panel.text(9, y, name)
        panel.rect(134, y-8, 130, 6, panel.rule, 3)
        panel.rect(134, y-8, max(2, round(130 * count / total)), 6, color, 3)
        panel.text(319, y, f"{count / total:.1%}", panel.muted, "end")


def render(theme, user, repos, commits):
    panels = [Panel(theme) for _ in range(4)]
    overview(panels[0], user, repos)
    calendar(panels[1], user["contributionsCollection"]["contributionCalendar"]["weeks"])
    coding_habits(panels[2], commits)
    languages(panels[3], repos)
    description = " · ".join(label for panel in panels for label in panel.labels)
    layouts = {
        "wide": (224, [(0, 0), (346, 0), (0, 112), (346, 112)],
                 "M0 112.5H676 M338.5 7V217"),
        "narrow": (448, [(0, 0), (0, 112), (0, 224), (0, 336)],
                   "M0 112.5H330 M0 224.5H330 M0 336.5H330"),
    }
    graphics = {}
    for layout, (height, positions, rules) in layouts.items():
        width = STYLE["width"][layout]
        svg = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
            f'viewBox="0 0 {width} {height}" font-family="{STYLE["fontFamily"]}" font-size="{STYLE["fontSize"]}" '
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
