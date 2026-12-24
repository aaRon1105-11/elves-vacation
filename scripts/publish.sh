#!/bin/sh
# Builds the site for GitHub Pages and sends it to the gh-pages branch. Run: sh scripts/publish.sh
set -e
cd "$(dirname "$0")/.."
MSYS_NO_PATHCONV=1 SITE_BASE=/elves-vacation ASTRO_TELEMETRY_DISABLED=1 npx astro build --outDir dist-pages
touch dist-pages/.nojekyll
where=$(git remote get-url origin)
name=$(git config user.name)
mail=$(git config user.email)
cd dist-pages
rm -rf .git
git init -q -b gh-pages
git config user.name "$name"
git config user.email "$mail"
git config core.autocrlf false
git add -A
git commit -q -m "Site"
git push -q -f "$where" gh-pages
rm -rf .git
