import {readFileSync,writeFileSync} from 'node:fs';
// Load refinements only on the new guide; preserve the shared Platinum catalog.
for (const language of ['', 'ru/', 'ro/']) {
  const path=`docs/${language}collections/knowledge/research-assistants/autorag/index.html`;
  let source=readFileSync(path,'utf8');
  source=source.replace('</head>','<link rel="stylesheet" href="https://moldset-mmc.github.io/EVECTUM-Hub/assets/platinum/autorag.css"></head>');
  writeFileSync(path,source);
}
