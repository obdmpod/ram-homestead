#!/bin/sh
set -eu

# Check committed paths, including on the first publication. Never upload the
# working directory or copy local media into a deployment directory.
cd "$(git rev-parse --show-toplevel)"
test "$(git branch --show-current)" = main || { echo "Switch to main to publish." >&2; exit 1; }
git diff --quiet HEAD -- game || { echo "Commit your game changes before publishing." >&2; exit 1; }
# Check every new commit, including files added and removed between releases.
base=
if git rev-parse --verify --quiet refs/remotes/origin/main >/dev/null; then
  base=^refs/remotes/origin/main
fi
for commit in $(git rev-list HEAD $base); do
  git ls-tree -r "$commit" | awk '
  $1 == "100644" && $2 == "blob" && NF == 4 && $4 ~ /^game\/([a-zA-Z0-9_-]+\.(js|css)|index\.html|\.nojekyll)$/ {next}
  $1 == "100644" && NF == 4 && ($4 == ".gitignore" || $4 == ".github/README.md") {next}
  $1 == "100755" && NF == 4 && $4 == "publish.sh" {next}
  {print "Unexpected file, stopping publication:", $0; bad=1}
  END {exit bad}
  '
done
site=$(git subtree split --prefix=game HEAD)
git push --atomic origin HEAD:refs/heads/main "$site:refs/heads/gh-pages"
