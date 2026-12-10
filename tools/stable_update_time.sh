#!/usr/bin/env bash
# Sets the mtime of every tracked file under source/, posts and pages alike, to
# the author time of the last commit that touched it, and leaves a file with an
# uncommitted change at the time it was edited. Hexo reads a post's and a page's
# `updated` from its file's mtime, so a build dates each by its source's history
# instead of by when the files were checked out. A shallow clone is refused:
# there, every file's last commit is the clone's head.
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

if [[ $(git rev-parse --is-shallow-repository) == true ]]; then
    echo "stable_update_time.sh: the clone is shallow, so the last commit of a file is not known; fetch the whole history (git fetch --unshallow)." >&2
    exit 1
fi

while IFS= read -r -d '' f; do
    if [[ -z $(git status --porcelain=v2 -- "$f") ]]; then
        touch -d "@$(git log --pretty=%at -n1 -- "$f")" "$f"
    fi
done < <(git ls-files -z -- source)
