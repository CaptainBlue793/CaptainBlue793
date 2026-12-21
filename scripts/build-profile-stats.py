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
    contributionsCollection {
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
    return users[0]["contributionsCollection"], repos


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
        ("Best streak", f"{longest}d"),
    ]


def primary_languages(originals):
    counts = Counter(repo["primaryLanguage"]["name"] for repo in originals if repo["primaryLanguage"])
    languages = sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))
    if len(languages) > 4:
        languages = languages[:3] + [("Other", sum(count for _, count in languages[3:]))]
    return languages


def render(theme, activity, repos):
    originals = [repo for repo in repos if not repo["isFork"]]
    stars = sum(repo["stargazerCount"] for repo in originals)
    languages = primary_languages(originals)
    if theme == "dark":
        ink, muted, rule = "#f0f6fc", "#b6c2cf", "#343d48"
        colors = ["#a68aff", "#53b9ff", "#33d6bc", "#f58cd5"]
    else:
        ink, muted, rule = "#24292f", "#475462", "#d0d7de"
        colors = ["#7451da", "#2284ce", "#079786", "#d14b9c"]

    summary = f"{len(repos)} public repos · {stars} stars"
    description = ", ".join(f"{value} {label.lower()}" for label, value in activity)
    breakdown = ", ".join(f"{name} ({count})" for name, count in languages)
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="672" height="208" viewBox="0 0 672 208" '
        'role="img" aria-labelledby="title desc" font-family="Arial,Helvetica,sans-serif">',
        '<title id="title">GitHub stats for CaptainBlue793</title>',
        f'<desc id="desc">Past year: {description}. {summary}. '
        f'Primary languages by non-fork repository: {escape(breakdown)}.</desc>',
    ]

    def text(x, y, label, size, color=ink, anchor="start", weight=400):
        svg.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" fill="{color}" '
                   f'font-size="{size}" font-weight="{weight}">{escape(str(label))}</text>')

    svg.append(f'<path d="M10 15H662" stroke="{rule}"/>')
    text(10, 43, "GITHUB STATS", 16, weight=700)
    text(662, 43, "Past year", 14, muted, "end")
    for index, (label, value) in enumerate(activity):
        x = 76 + 130 * index
        text(x, 83, f"{value:,}" if isinstance(value, int) else value, 29, ink, "middle", 700)
        text(x, 104, label, 14, muted, "middle")
    svg.append(f'<path d="M10 122H662" stroke="{rule}"/>')
    text(10, 148, "PRIMARY LANGUAGES", 14, weight=700)
    text(662, 148, summary, 14, muted, "end")

    total = sum(count for _, count in languages)
    # Spread the legend over the bar, allowing for names such as Jupyter Notebook.
    widths = [44 + len(name) * 7 for name, _ in languages]
    gap = (652 - sum(widths)) / max(1, len(widths) - 1)
    label_x = 10
    offset = 0
    for index, (name, count) in enumerate(languages):
        x = 10 + round(652 * offset / total)
        offset += count
        end = 10 + round(652 * offset / total)
        color = colors[index]
        svg.append(f'<rect x="{x}" y="161" width="{max(1, end - x - 2)}" height="9" rx="3" fill="{color}"/>')
        svg.append(f'<circle cx="{label_x + 5}" cy="190" r="5" fill="{color}"/>')
        text(label_x + 17, 195, f"{name} · {count}", 14, muted)
        label_x += round(widths[index] + gap)
    return "\n".join([*svg, "</svg>", ""])


if __name__ == "__main__":
    collection, repos = fetch()
    activity = yearly_activity(collection)
    for theme in ("light", "dark"):
        target = OUTPUT / f"stats-{theme}.svg"
        target.write_text(render(theme, activity, repos), encoding="utf-8", newline="\n")
    print(dict(activity))
