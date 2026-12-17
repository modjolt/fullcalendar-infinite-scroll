#!/bin/sh
# Installs the packed files into an empty project, the way a reader does, and builds a React and a Vue page with them.
#   try.sh <folder with the .tgz files and calendar.html> <output folder>
set -e
here=$(cd "$(dirname "$0")" && pwd); files=$(cd "$1" && pwd); mkdir -p "$2"; out=$(cd "$2" && pwd)
cd "$out"; echo '{"private":true}' > package.json
npm install --ignore-scripts --no-audit --no-fund "$files/fullcalendar.tgz" "$files/fullcalendar-react.tgz" "$files/fullcalendar-vue3.tgz" react@19.3.1 react-dom@19.3.1 vue@3.5.47 temporal-polyfill@1.0.9 esbuild@0.28.2 playwright@1.58.1
node node_modules/esbuild/install.js
cp "$here/react.jsx" "$here/vue.js" "$here/browsers.mjs" .
for n in react vue; do
  node_modules/.bin/esbuild $n.js* --bundle --jsx=automatic --outfile=$n/app.js --define:process.env.NODE_ENV='"development"' --log-level=warning
  echo "<!doctype html><meta charset=utf-8><title>$n</title><link rel=stylesheet href=/$n/app.css><body style='margin:20px;font:14px sans-serif'><div id=c></div><script src=/$n/app.js></script>" > $n.html
done
cp "$files/calendar.html" .
