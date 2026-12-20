"""Snapshot commit evidence for each public project repo into src/data/evidence.json.

Usage: python3 scripts/evidence-snapshot.py <dir-with-bare-clones>
Each clone is named <repo>.git (git clone --bare --filter=blob:none ...).
"""
import json, subprocess, sys, datetime, pathlib

REPOS = {
    "pipelineiq": "PipelineIQ",
    "workbench": "workbench",
    "labellens": "food-label-scanner-backend",
    "highlight-extractor": "highlight-extractor",
    "ibvap": "IBVAP_SOLUTION",
    "racksense": "racksense",
    "pqbench": "Cryptoreseacrh",
}

def git(repo, *args):
    return subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True, check=True).stdout

root = pathlib.Path(sys.argv[1])
out = {}
for slug, name in REPOS.items():
    repo = str(root / f"{name}.git")
    head = git(repo, "symbolic-ref", "--short", "HEAD").strip()
    lines = git(repo, "log", head, "--format=%H%x09%cI%x09%s").strip().splitlines()
    commits = [dict(zip(("sha", "date", "subject"), line.split("\t", 2))) for line in lines]
    dates = [datetime.datetime.fromisoformat(c["date"]).date() for c in commits]
    first, last = min(dates), max(dates)
    days = {}
    for d in dates:
        days[d.isoformat()] = days.get(d.isoformat(), 0) + 1
    out[slug] = {
        "repo": f"AkshatGo/{name}",
        "branch": head,
        "total": len(commits),
        "first": first.isoformat(),
        "last": last.isoformat(),
        "activeDays": len(days),
        "byDay": dict(sorted(days.items())),
        "recent": [{"sha": c["sha"][:7], "date": c["date"][:10], "subject": c["subject"][:110]} for c in commits[:6]],
    }
out = {"capturedAt": datetime.date.today().isoformat(), "repos": out}
pathlib.Path("src/data/evidence.json").write_text(json.dumps(out, indent=2) + "\n")
print({k: (v["total"], v["first"], v["last"]) for k, v in out["repos"].items()})
