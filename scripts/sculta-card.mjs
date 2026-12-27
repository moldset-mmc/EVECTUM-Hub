import {readFileSync,writeFileSync} from 'node:fs';
// Sculta-only accessibility refinements. The shared catalogue remains unchanged.
const styles=`<style id="sculta-card-qa">
.hub-guide .hub-product-art figcaption{font-size:12px;color:#334650;background:#fff}
.hub-guide .hub-guide-demo .hub-walkthrough{padding:24px;background:#f0f5f7;color:#142e40}
.hub-guide .hub-walkthrough .demo-control:hover,.hub-guide .hub-walkthrough .demo-tab:hover{color:#173c54;background:#e2ebf2;border-color:#8aa8bd}
.hub-guide h1{font-size:clamp(2rem,4.8vw,3.5rem);line-height:1.12}
.hub-guide h2{font-size:clamp(1.4rem,2.5vw,2rem);line-height:1.22}
.hub-guide h3{font-size:1.2rem;line-height:1.35}
.hub-guide .hub-guide-scene{margin:0 0 16px}
.hub-guide .ev-plain,#quick-catalog .ev-plain{padding:12px 16px}
.hub-guide .hub-guide-steps>li{padding:16px 12px}
.hub-guide .hub-guide-steps>li:last-child{padding-bottom:12px}
.hub-guide .hub-guide-checks{padding:12px 12px 0}
.hub-guide .hub-guide-sources>li{padding:12px}
#quick-catalog .qc-product-cover{padding:10px}
@media(max-width:700px){.hub-guide .hub-guide-demo .hub-walkthrough{padding:16px}}
</style>`;
for(const lang of ['en','ru','ro']){
 const prefix=lang==='en'?'':lang+'/';
 const route='docs/'+prefix+'collections/design-development/prototyping/sculta/index.html';
 let html=readFileSync(route,'utf8');
 const rel='../'.repeat(4+(lang==='en'?0:1));
 html=html.replace(/(<link rel="stylesheet" href=")https:\/\/moldset-mmc\.github\.io\/EVECTUM-Hub\/assets\//g,'$1'+rel+'assets/');
 html=html.replace('</head>',styles+'</head>');
 writeFileSync(route,html);
}
