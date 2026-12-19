import {readFileSync,writeFileSync} from 'node:fs';
// Keep new guide assets local to its deployment and apply scoped readability fixes.
for (const language of ['', 'ru/', 'ro/']) {
  const path=`docs/${language}collections/applications/desktop/airglide/index.html`;
  const relative='../'.repeat(path.slice(5).split('/').length-1);
  let source=readFileSync(path,'utf8');
  source=source.replaceAll('https://moldset-mmc.github.io/EVECTUM-Hub/assets/',relative+'assets/');
  // Social preview metadata needs an absolute URL.
  source=source.replace(/(<meta property="og:image" content=")[^"]+/, '$1https://moldset-mmc.github.io/EVECTUM-Hub/assets/platinum/airglide.webp');
  source=source.replace('</head>',`<link rel="stylesheet" href="${relative}assets/platinum/airglide.css"></head>`);
  source=source.replace('width="640" height="320" alt=""','width="768" height="512" alt=""');
  writeFileSync(path,source);
}
