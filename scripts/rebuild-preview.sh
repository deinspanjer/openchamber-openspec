#!/usr/bin/env bash
# Rebuild the personal preview branch: the upstream base (BASE) plus every unlanded feature branch,
# versioned <base version>-dre.<N> so a Git install from #preview sees each build as an update.
#
#   bash scripts/rebuild-preview.sh              merge, check, commit and push
#   bash scripts/rebuild-preview.sh --continue DIR   resume in DIR after fixing a stop
#
# Independent branches overlap (for example package.json scripts, and the panel-ID declaration
# both direct-archive and dev-process add), so a merge or `npm run check` can stop. The script
# then leaves its worktree in place: resolve, commit the merge (rerere records it for next time),
# finish any remaining merges by hand, and run --continue. Drop a branch once upstream lands it.
set -euo pipefail

# Upstream base: a release tag, or upstream/dev once it carries what the branches build on.
BASE=upstream/dev

# Left out: v2/panel-id-constant (landed as 7d7549c), v2/optional-goal (dropped by the user), and
# v2/touch-targets, v2/keyboard-insets, v2/no-touch-autofocus (1.4.0-rc.1's b13ab82, 5799b24 and
# a96da8e cover their main behaviour; trimmed residuals would need rework).
# Upstream commits not yet on BASE, cherry-picked first. 1a9c9a4 fixes #17 (b13ab82 doubles
# Android's bottom inset); drop it once BASE contains it.
PICKS=(1a9c9a4)

BRANCHES=(
  origin/v2/profile-actions
  origin/v2/telemetry-automated-only
  origin/v2/subagent-refresh
  origin/v2/archived-not-landed
  origin/v2/bulk-archive
  origin/v2/direct-archive
  origin/v2/attach-picker-dev
)

self=$(cd "$(dirname "$0")" && pwd)/$(basename "$0")
common=$(git rev-parse --path-format=absolute --git-common-dir)
git config rerere.enabled true
git config rerere.autoUpdate true

if [[ ${1:-} == --continue ]]; then
  work=$2
  cd "$work"
else
  gtimeout -k 5s 60s git fetch --prune --tags upstream
  gtimeout -k 5s 60s git fetch --prune origin
  work=$(mktemp -d "${TMPDIR:-/tmp}/openspec-preview.XXXXXX")
  git worktree add --detach "$work" "$BASE" >/dev/null
  cp "$self" "$work/.rebuild-preview.sh"
  cd "$work"
  for pick in "${PICKS[@]}"; do
    git merge-base --is-ancestor "$pick" HEAD || git cherry-pick -x "$pick"
  done
  for branch in "${BRANCHES[@]}"; do
    if ! git merge --no-edit --no-ff "$branch" -m "Merge $branch into preview"; then
      if [[ -z $(git diff --name-only --diff-filter=U) ]]; then
        git commit --no-edit
      else
        echo "Stopped merging $branch in $work. Resolve, commit, merge the rest, then:" >&2
        echo "  bash $self --continue $work" >&2
        exit 1
      fi
    fi
  done
fi

# Preview-only override: keep Work Status on even while upstream's release flag hides it, so the
# preview shows it and its skip-when-disabled tests run. Restores the manifest contribution the
# README names for re-enabling it. Idempotent, so --continue can rerun it.
node -e '
const fs = require("fs");
const flags = JSON.parse(fs.readFileSync("src/release-features.json", "utf8"));
flags.workStatus = true;
fs.writeFileSync("src/release-features.json", JSON.stringify(flags, null, 2) + "\n");
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const contributes = pkg.openchamber.contributes;
if (!contributes.statusSection) {
  const next = {};
  for (const [key, value] of Object.entries(contributes)) {
    next[key] = value;
    if (key === "page")
      next.statusSection = { entry: "panel/status.html", title: "OpenSpec", height: 160, requiresProject: true };
  }
  pkg.openchamber.contributes = next;
  fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
}'

base_version=$(git show "$BASE":package.json | node -pe 'JSON.parse(require("fs").readFileSync(0)).version')
previous=$(git show origin/preview:package.json 2>/dev/null | node -pe 'JSON.parse(require("fs").readFileSync(0)).version' 2>/dev/null || true)
n=1
if [[ $previous =~ ^${base_version//./\\.}-dre\.([0-9]+)$ ]]; then n=$((BASH_REMATCH[1] + 1)); fi
version="$base_version-dre.$n"

node -e '
const fs = require("fs");
for (const file of ["package.json", "package-lock.json"]) {
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  data.version = process.argv[1];
  if (data.packages?.[""]) data.packages[""].version = process.argv[1];
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}' "$version"

npm ci --no-audit --no-fund
if ! npm run check; then
  echo "npm run check failed in $work. Fix and commit, then: bash $self --continue $work" >&2
  exit 1
fi
mkdir -p scripts
[[ -f .rebuild-preview.sh ]] && mv .rebuild-preview.sh scripts/rebuild-preview.sh
bundles=(panel/main.js panel/status.js service/main.js)
[[ -f panel/attach.js ]] && bundles+=(panel/attach.js)
git add -f package.json package-lock.json src/release-features.json "${bundles[@]}" scripts/rebuild-preview.sh
git commit -m "chore: build preview $version

Personal preview of $BASE plus unlanded feature branches, rebuilt by
scripts/rebuild-preview.sh.

$(printf -- '- %s\n' "${BRANCHES[@]}")"
gtimeout -k 5s 60s git push --force-with-lease=preview origin HEAD:refs/heads/preview
echo "Pushed preview $version at $(git rev-parse --short HEAD)"
cd /
git -C "$(dirname "$common")" worktree remove --force "$work"
