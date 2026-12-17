#!/bin/sh
# Installs and builds FullCalendar's packages in the current folder (its source, with the patch applied).
# One package of its workspace, theme-fork, needs packages that are not public. It is left out, and so is the small
# tool for copying themes that is made from it. pnpm-lock.yaml here is FullCalendar's, resolved without that package.
set -e
here=$(cd "$(dirname "$0")" && pwd)
cp "$here/pnpm-lock.yaml" "$here/pnpm-workspace.yaml" .
sed '/^    writeForkBin(/d' scripts/src/pkg/build.ts > build.tmp && mv build.tmp scripts/src/pkg/build.ts
npx --yes pnpm@11.29.1 install --frozen-lockfile --ignore-scripts
(cd packages/react && ./scripts/src-generate.sh)
for p in headless-calendar core-types preact vanilla bootstrap5 format-luxon3 format-moment google-calendar icalendar rrule web-component react vanilla-w-react vue3; do
  echo "== $p"
  (cd packages/$p && node ../../scripts/bin/standard-scripts.ts pkg:build)
done
