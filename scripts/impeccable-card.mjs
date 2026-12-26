import {readFileSync,writeFileSync} from 'node:fs';
for(const lang of ['en','ru','ro']){
 const prefix=lang==='en'?'':lang+'/';
 const route='collections/design-development/design-to-code/impeccable/';
 const file='docs/'+prefix+route+'index.html';
 const href='https://moldset-mmc.github.io/EVECTUM-Hub/'+prefix+'topics/design/design-to-code/';
 const label={en:'Back to Design',ru:'К разделу дизайна',ro:'Înapoi la design'}[lang];
 const relative='../'.repeat((prefix+route).split('/').filter(Boolean).length);
 let html=readFileSync(file,'utf8');
 if(html.includes('data-impeccable-card'))continue;
 html=html.replace(/<body([^>]*)>/,'<body$1 data-impeccable-card>');
 html=html.replace(/(<link rel="stylesheet" href=")([^"]+)(")/g,(_s,a,url,z)=>a+(url.startsWith('https://moldset-mmc.github.io/EVECTUM-Hub/')?relative+url.slice('https://moldset-mmc.github.io/EVECTUM-Hub/'.length):url)+z);
 html=html.replace('</head>','<link rel="stylesheet" href="'+relative+'assets/platinum/impeccable-card.css?v=1"></head>');
 const back=/<a class="qc-back" href="[^"]+" data-quick-back>(<svg[\s\S]*?<\/svg>)[\s\S]*?<\/a>/;
 const related=/<section class="hub-guide-related"><a class="hub-secondary" href="[^"]+">[\s\S]*?(<svg[\s\S]*?<\/svg>)<\/a><\/section>/;
 if(!back.test(html)||!related.test(html))throw Error('Missing back link '+lang);
 html=html.replace(back,(_s,icon)=>'<a class="qc-back" href="'+href+'" data-impeccable-back>'+icon+label+'</a>');
 html=html.replace(related,(_s,icon)=>'<section class="hub-guide-related"><a class="hub-secondary" href="'+href+'" data-impeccable-back>'+label+icon+'</a></section>');
 writeFileSync(file,html);
}
