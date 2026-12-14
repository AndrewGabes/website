// Produce a portable HTML copy without changing the GitHub Pages entry points.
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const uri = (file,mime) => `data:${mime};base64,${readFileSync(new URL(file, root)).toString('base64')}`;
const json = value => JSON.stringify(value).replaceAll('<','\\u003c');
const pages = [
  ['home','index','script'],
  ['quiz','quiz','quiz'],
  ['strand-details','strand-details','strand-details']
];
const bodies = {};
const scripts = [];
for (const [name,html,script] of pages) {
  const doc = read(html+'.html');
  bodies[name] = {
    title:doc.match(/<title>(.*?)<\/title>/)[1],
    html:doc.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1]
  };
  scripts.push(`if (page === '${name}') {\n${read('js/'+script+'.js')}\n}`);
}
const logo = uri('images/compass.svg','image/svg+xml');
const rewrite = str => str
  .replaceAll('index.html?', '?page=home&')
  .replaceAll('index.html', '?page=home')
  .replaceAll('quiz.html', '?page=quiz')
  .replaceAll('strand-details.html?', '?page=strand-details&')
  .replaceAll('images/compass.svg', logo);
const catalog = JSON.parse(read('data/strands.json'));
for (const strand of catalog.strands) {
  strand.backgroundImage = uri(strand.backgroundImage,'image/webp');
  strand.sceneImage = uri(strand.sceneImage,'image/webp');
}
let style = ['styles','quiz','strand-details'].map(name=>read('css/'+name+'.css')).join('\n');
for (const font of ['outfit','dm-sans']) {
  style = style.replace('../fonts/'+font+'.woff2',uri('fonts/'+font+'.woff2','font/woff2'));
  style += `\n/*\n${read('fonts/'+font+'-LICENSE.txt')}\n*/\n`;
}
const file = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#090b20">
<title>RhoadMap</title>
<link rel="icon" href="${logo}">
<style>@view-transition { navigation: auto }
${style}</style>
<script id="data-strands" type="application/json">${json(catalog)}</script>
<script id="data-quiz" type="application/json">${json(JSON.parse(read('data/quiz.json')))}</script>
</head>
<body${process.argv.includes('--animate-cards') ? ' data-animate-cards' : ''}>
<noscript>Turn on JavaScript to use RhoadMap.</noscript>
<script>
'use strict';
const pages = ${rewrite(json(bodies))};
const param = new URLSearchParams(location.search).get('page');
const page = Object.hasOwn(pages,param) ? param : 'home';
document.body.dataset.page = page;
document.title = pages[page].title;
document.body.insertAdjacentHTML('afterbegin',pages[page].html);
${rewrite(read('js/shared.js'))}
${read('js/scoring.js')}
${read('js/artwork.js')}
${rewrite(scripts.join('\n'))}
</script>
</body>
</html>`;
const destination = resolve(process.argv[2] || 'RhoadMap.html');
writeFileSync(destination,file);
console.log('Wrote',destination);
