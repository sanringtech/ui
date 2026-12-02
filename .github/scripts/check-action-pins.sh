#!/usr/bin/env bash
# Verifies that every SHA-pinned action in .github/workflows/*.yml
#   uses: owner/repo[/path]@<40-hex-sha> # vX.Y.Z
# points at the same commit as the tag named in its trailing comment.
# Annotated tags are peeled to their commit.
#
# Needs network access and an authenticated `gh` (GH_TOKEN in Actions).
# Run locally with: bash .github/scripts/check-action-pins.sh
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

pins=$(grep -hoE 'uses:[[:space:]]*[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+(/[^@[:space:]]+)?@[0-9a-f]{40}[[:space:]]+#[[:space:]]*v[^[:space:]]+' \
  .github/workflows/*.yml | sed -E 's/^uses:[[:space:]]*//; s/[[:space:]]+#[[:space:]]*/ # /' | sort -u)

if [[ -z "$pins" ]]; then
  echo "No SHA-pinned actions found."
  exit 0
fi

fail=0
while read -r ref _hash tag; do
  action=${ref%@*}
  sha=${ref##*@}
  repo=$(cut -d/ -f1-2 <<<"$action")

  obj=$(gh api "repos/$repo/git/ref/tags/$tag" --jq '.object.type + " " + .object.sha' 2>/dev/null) || {
    echo "::error::$action: tag $tag not found in $repo"
    fail=1
    continue
  }
  read -r type resolved <<<"$obj"
  # Peel annotated tags (possibly nested) down to the commit.
  while [[ "$type" == "tag" ]]; do
    read -r type resolved < <(gh api "repos/$repo/git/tags/$resolved" --jq '.object.type + " " + .object.sha')
  done

  if [[ "$resolved" == "$sha" ]]; then
    echo "ok    $action@$sha # $tag"
  else
    echo "::error::$action is pinned to $sha but $tag resolves to $resolved"
    fail=1
  fi
done <<<"$pins"

exit "$fail"
