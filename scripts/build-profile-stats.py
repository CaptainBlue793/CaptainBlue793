"""Render profile statistics using the GitHub CLI and Python's standard library."""

from collections import Counter
from html import escape
import json
from pathlib import Path
import subprocess


OUTPUT = Path(__file__).resolve().parents[1] / "Icons" / "tech"
QUERY = """
query($endCursor: String) {
  user(login: "CaptainBlue793") {
    followers { totalCount }
    pullRequests { totalCount }
    issues { totalCount }
    contributionsCollection {
      totalPullRequestReviewContributions
      totalCommitContributions
      totalPullRequestContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { contributionCount } }
      }
    }
    repositories(first: 100, after: $endCursor, privacy: PUBLIC, ownerAffiliations: OWNER) {
      pageInfo { hasNextPage endCursor }
      nodes { isFork stargazerCount primaryLanguage { name } }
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


def yearly_activity(collection):
    calendar = collection["contributionCalendar"]
    active = longest = streak = 0
    for week in calendar["weeks"]:
        for day in week["contributionDays"]:
            if day["contributionCount"]:
                active += 1
                streak += 1
                longest = max(longest, streak)
            else:
                streak = 0
    return [
        ("Contributions", calendar["totalContributions"]),
        ("Commits", collection["totalCommitContributions"]),
        ("Pull requests", collection["totalPullRequestContributions"]),
        ("Active days", active),
        ("Longest streak", f"{longest} days"),
    ]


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


class Card:
    def __init__(self, theme, width, title, description):
        if theme == "dark":
            self.ink, self.muted, self.rule, self.accent = "#f0f6fc", "#adb9c6", "#30363d", "#58a6ff"
        else:
            self.ink, self.muted, self.rule, self.accent = "#1f2328", "#59636e", "#d1d9e0", "#0969da"
        self.svg = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="220" '
            f'viewBox="0 0 {width} 220" role="img" aria-labelledby="title desc" '
            'font-family="Segoe UI,Helvetica,Arial,sans-serif">',
            f'<title id="title">{escape(title)}</title><desc id="desc">{escape(description)}</desc>',
            f'<rect x="1" y="1" width="{width-7}" height="208" rx="10" stroke="{self.rule}" fill="none"/>',
        ]
        self.text(22, 34, title, size=17, bold=True)

    def text(self, x, y, label, size=14, *, bold=False, color=None, anchor="start"):
        self.svg.append(
            f'<text x="{x}" y="{y}" text-anchor="{anchor}" fill="{color or self.ink}" '
            f'font-size="{size}" font-weight="{600 if bold else 400}">{escape(str(label))}</text>'
        )

    def save(self, name):
        (OUTPUT / name).write_text("\n".join([*self.svg, "</svg>", ""]), encoding="utf-8", newline="\n")


def activity_card(theme, user, stars):
    activity = yearly_activity(user["contributionsCollection"])
    tier, score = readme_rank(user, stars)
    summary = ", ".join(f"{value} {label.lower()}" for label, value in activity)
    card = Card(theme, 382, "Past year", f"{summary}. GitHub Readme Stats tier {tier}.")
    for index, (label, value) in enumerate(activity):
        y = 67 + index * 29
        card.text(22, y, label, color=card.muted)
        card.text(197, y, f"{value:,}" if isinstance(value, int) else value, bold=True, anchor="end")

    card.svg.extend([
        f'<circle cx="289" cy="93" r="42" stroke="{card.rule}" stroke-width="6" fill="none"/>',
        f'<circle cx="289" cy="93" r="42" stroke="{card.accent}" stroke-width="6" fill="none" '
        f'pathLength="100" stroke-dasharray="{score * 100:.2f} 100" stroke-linecap="round" '
        'transform="rotate(-90 289 93)"/>',
    ])
    card.text(289, 104, tier, 32, bold=True, anchor="middle")
    card.text(289, 168, "README Stats tier", 13, color=card.muted, anchor="middle")
    return card


def repos_card(theme, repos, stars):
    languages = primary_languages([repo for repo in repos if not repo["isFork"]])
    total = sum(count for _, count in languages)
    description = ", ".join(f"{name} ({count})" for name, count in languages)
    card = Card(theme, 342, f"{len(repos)} public repos", f"{stars} stars. Primary languages by repository: {description}.")
    card.text(314, 34, f"★  {stars} stars", color=card.muted, anchor="end")
    card.text(22, 65, "Primary language by repository", color=card.muted)
    colors = ["#3572a5", "#da5b0b", "#36b49f", "#a371f7"]
    offset = 0
    for index, (name, count) in enumerate(languages):
        x = 22 + round(294 * offset / total)
        offset += count
        end = 22 + round(294 * offset / total)
        color = colors[index]
        y = 116 + index * 23
        card.svg.extend([
            f'<rect x="{x}" y="79" width="{max(1, end-x-2)}" height="9" rx="3" fill="{color}"/>',
            f'<circle cx="27" cy="{y-5}" r="5" fill="{color}"/>',
        ])
        card.text(42, y, name)
        card.text(314, y, count, bold=True, anchor="end")
    return card


if __name__ == "__main__":
    user, repos = fetch()
    stars = sum(repo["stargazerCount"] for repo in repos)
    for theme in ("light", "dark"):
        activity_card(theme, user, stars).save(f"stats-{theme}.svg")
        repos_card(theme, repos, stars).save(f"repos-{theme}.svg")
    print("GitHub Readme Stats tier", readme_rank(user, stars)[0])
