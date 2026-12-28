#!/bin/bash
# every code file in the last commit must carry the version of the page in the same commit
V=$(git show HEAD:index.html | grep -o "VER='[^']*'" | head -1 | cut -d"'" -f2); bad=0
for f in $(git show HEAD:index.html | grep -o "const CODE=\[[^]]*\]" | grep -o "[a-z0-9_]*\.js"); do git show HEAD:$f | tail -c 30 | grep -q "//@$V\$" || { echo "wrong mark: $f"; bad=1; }; done; exit $bad
