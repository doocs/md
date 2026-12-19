const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["static/js/md-dist-RYbKnHBQ.js","static/js/md-codemirror-u2iugXx1.js","static/js/md-rolldown-runtime-9C0vUP4u.js","static/js/md-dist-BU-9l7s-.js","static/js/md-dist-Ct4KulLc.js","static/js/md-dist-Ced-VxS6.js","static/js/md-dist-DNjqqVWh.js","static/js/md-dist-aX0Ppn7u.js","static/js/md-dist-DTy5AJeI.js","static/js/md-dist-CA-40EoK.js","static/js/md-dist-CcEmjD8e.js","static/js/md-dist-DbHpBHYo.js","static/js/md-formatDoc-Cg5y-UGX.js","static/js/md-preload-helper-BwiZsM0S.js","static/js/md-browser-KBTZAFNc.js","static/js/md-marketplace-cz15n5vn.js","static/js/md-extensions-DHYYixdb.js","static/js/md-highlight-Cys2CtAC.js","static/js/md-purify.es-CYDWsfyk.js","static/js/md-translate-BqdhFMnn.js","static/js/md-vue-i18n-Bf3QsDK8.js","static/js/md-vendor_vue-nC-mVTg3.js","static/js/md-auth-CxUjKmqt.js","static/js/md-config-DtsID4NR.js","static/js/md-oauth-BhbfkUWx.js","static/js/md-storage-5Yj4vuM9.js","static/js/md-configs-Dp-qSeXn.js","static/js/md-lib-CLvJAqNj.js","static/js/md-editor-Gf_uGkUb.js","static/js/md-renderer-jM29_OYa.js","static/js/md-decode-DFwBS4A3.js","static/js/md-client-C8ze1kmo.js","static/js/md-postcss-B1wH9j6d.js","static/js/md-__vite-browser-external-BxAzacnl.js"])))=>i.map(i=>d[i]);
import{a as e,m as t,o as n}from"./md-configs-Dp-qSeXn.js";import{H as r,I as i,R as a,_t as o,ht as s,n as c,nt as l,pt as u,v as d,z as f}from"./md-vendor_vue-nC-mVTg3.js";import{t as p}from"./md-config-DtsID4NR.js";import{f as m,h,m as g}from"./md-storage-5Yj4vuM9.js";import{n as _,r as v}from"./md-translate-BqdhFMnn.js";import{t as y}from"./md-preload-helper-BwiZsM0S.js";import{n as b}from"./md-lib-CLvJAqNj.js";import{B as x,C as S,D as C,E as w,F as T,G as E,J as D,L as ee,O as te,S as O,T as ne,U as re,Y as ie,_ as ae,a as oe,at as se,b as ce,ct as le,dt as ue,ft as de,g as et,gt as tt,ht as nt,i as rt,it,j as at,k as ot,lt as st,mt as ct,n as lt,ot as ut,pt as dt,rt as k,st as en,t as tn,u as nn,ut as A,v as rn,w as an,x as on,y as sn}from"./md-codemirror-u2iugXx1.js";import{n as cn,p as j}from"./md-vendor_vueuse-Ck1cMSf-.js";import{C as ln,L as un,O as dn,_ as er,a as tr,g as nr,k as rr,l as M,v as N,z as P}from"./md-extensions-DHYYixdb.js";import{n as ir}from"./md-editor-Gf_uGkUb.js";function ar(e){let t=new Map;for(let n of e.matchAll(/--([\w-]+)\s*:\s*([^;}\n]+)/g))t.set(`--${n[1]}`,n[2].trim());return t}function F(e){let t=ar(e),n=/var\(\s*(--[\w-]+)\s*(?:,([^()]*(?:\([^()]*\)[^()]*)*))?\)/g,r=e,i=``,a=0;for(;r!==i&&a<10;)i=r,r=r.replace(n,(e,n,r)=>{let i=t.get(n);return i===void 0?r?r.trim():`var(${n})`:i}),a++;let o=/calc\(([^()]+)\)/g;for(i=``,a=0;r!==i&&a<10;)i=r,r=r.replace(o,(e,t)=>sr(t.trim())),a++;return r}var or=`(-?[\\d.]+)`,I=`(-?[\\d.]+)(px|em|rem|vw|vh|vmin|vmax|%|pt|pc|cm|mm|in|ex|ch)?`;function sr(e){let t=e.match(RegExp(`^${I}\\s*\\*\\s*${I}$`));if(t){let[,e,n,r,i]=t;if(!n!=!i){let t=n||i;return`${L(Number.parseFloat(e)*Number.parseFloat(r))}${t}`}}let n=e.match(RegExp(`^${I}\\s*/\\s*${or}$`));if(n){let[,e,t,,r]=n;return`${L(Number.parseFloat(e)/Number.parseFloat(r))}${t??``}`}let r=e.match(RegExp(`^${I}\\s*([+-])\\s*${I}$`));if(r){let[,e,t,n,i,a]=r;if(t===a)return`${L(n===`+`?Number.parseFloat(e)+Number.parseFloat(i):Number.parseFloat(e)-Number.parseFloat(i))}${t??``}`}return`calc(${e})`}function L(e){return Math.round(e*1e4)/1e4}var cr={blockquote_note:`markdown-alert-note`,blockquote_tip:`markdown-alert-tip`,blockquote_info:`markdown-alert-info`,blockquote_important:`markdown-alert-important`,blockquote_warning:`markdown-alert-warning`,blockquote_caution:`markdown-alert-caution`,blockquote_abstract:`markdown-alert-abstract`,blockquote_summary:`markdown-alert-summary`,blockquote_tldr:`markdown-alert-tldr`,blockquote_todo:`markdown-alert-todo`,blockquote_success:`markdown-alert-success`,blockquote_done:`markdown-alert-done`,blockquote_question:`markdown-alert-question`,blockquote_help:`markdown-alert-help`,blockquote_faq:`markdown-alert-faq`,blockquote_failure:`markdown-alert-failure`,blockquote_fail:`markdown-alert-fail`,blockquote_missing:`markdown-alert-missing`,blockquote_danger:`markdown-alert-danger`,blockquote_error:`markdown-alert-error`,blockquote_bug:`markdown-alert-bug`,blockquote_example:`markdown-alert-example`,blockquote_quote:`markdown-alert-quote`,blockquote_cite:`markdown-alert-cite`,blockquote_title:`alert-title`,blockquote_title_note:`alert-title-note`,blockquote_title_tip:`alert-title-tip`,blockquote_title_info:`alert-title-info`,blockquote_title_important:`alert-title-important`,blockquote_title_warning:`alert-title-warning`,blockquote_title_caution:`alert-title-caution`,blockquote_title_abstract:`alert-title-abstract`,blockquote_title_summary:`alert-title-summary`,blockquote_title_tldr:`alert-title-tldr`,blockquote_title_todo:`alert-title-todo`,blockquote_title_success:`alert-title-success`,blockquote_title_done:`alert-title-done`,blockquote_title_question:`alert-title-question`,blockquote_title_help:`alert-title-help`,blockquote_title_faq:`alert-title-faq`,blockquote_title_failure:`alert-title-failure`,blockquote_title_fail:`alert-title-fail`,blockquote_title_missing:`alert-title-missing`,blockquote_title_danger:`alert-title-danger`,blockquote_title_error:`alert-title-error`,blockquote_title_bug:`alert-title-bug`,blockquote_title_example:`alert-title-example`,blockquote_title_quote:`alert-title-quote`,blockquote_title_cite:`alert-title-cite`,blockquote_p:`alert-content`,blockquote_p_note:`alert-content-note`,blockquote_p_tip:`alert-content-tip`,blockquote_p_info:`alert-content-info`,blockquote_p_important:`alert-content-important`,blockquote_p_warning:`alert-content-warning`,blockquote_p_caution:`alert-content-caution`,blockquote_p_abstract:`alert-content-abstract`,blockquote_p_summary:`alert-content-summary`,blockquote_p_tldr:`alert-content-tldr`,blockquote_p_todo:`alert-content-todo`,blockquote_p_success:`alert-content-success`,blockquote_p_done:`alert-content-done`,blockquote_p_question:`alert-content-question`,blockquote_p_help:`alert-content-help`,blockquote_p_faq:`alert-content-faq`,blockquote_p_failure:`alert-content-failure`,blockquote_p_fail:`alert-content-fail`,blockquote_p_missing:`alert-content-missing`,blockquote_p_danger:`alert-content-danger`,blockquote_p_error:`alert-content-error`,blockquote_p_bug:`alert-content-bug`,blockquote_p_example:`alert-content-example`,blockquote_p_quote:`alert-content-quote`,blockquote_p_cite:`alert-content-cite`,code_pre:`code-block`,codespan:`code-inline`,inline_katex:`katex-inline`,block_katex:`katex-block`,markup_highlight:`markup-highlight`,markup_underline:`markup-underline`,markup_wavyline:`markup-wavyline`,markup_superscript:`markup-superscript`,listitem:`listitem`};function lr(e,t=`#output`){return e.replace(/([^{}]+)\{([^}]*)\}/g,(e,n,r)=>{let i=n.trim();return i.startsWith(`@`)||i.startsWith(`:root`)?e:`${n.split(`,`).map(e=>{let n=e.trim();if(n.startsWith(t)||!n)return n;n=n.replace(/\.md-container\b/g,`.container`);let r=n.split(/[\s>+~:[]/,1)[0].trim();return r&&cr[r]&&(n=n.replace(r,`.${cr[r]}`)),n.match(/^(h[1-6])(\s|$|::|[:[])/)?`${t} section ${n}`:`${t} ${n}`}).filter(Boolean).join(`,
`)} {${r}}`})}var ur=`1.75`,dr=`1`,ei=`#576b95`,ti=`default`;function ni(e){let t=e.blockquoteBackground&&e.blockquoteBackground!==ti?`
  --md-blockquote-background: ${e.blockquoteBackground};`:``;return`
:root {
  /* Theme config */
  --md-primary-color: ${e.primaryColor};
  --md-font-family: ${e.fontFamily};
  --md-font-size: ${e.fontSize};
  --md-line-height: ${e.lineHeight||ur};
  --md-block-spacing: ${e.blockSpacing||dr};
  --md-link-color: ${e.linkColor||ei};${t}
}

/* Paragraph indent & justify */
#output p {
  ${e.isUseIndent?`text-indent: 2em;`:``}
  ${e.isUseJustify?`text-align: justify;`:``}
}
  `.trim()}function ri(e){if(!e)return``;let t=[`h1`,`h2`,`h3`,`h4`,`h5`,`h6`],n=[];for(let r of t){let t=e[r];t&&t!=="default"&&t!==`custom`&&n.push(ii(r,t))}return n.join(`

`)}function ii(e,t){let n=`
  display: block;
  text-align: left;
  background: transparent;`;switch(t){case`color-only`:return`#output ${e} {
  color: var(--md-primary-color);
  background: transparent;
}`;case`border-bottom`:return`#output ${e} {${n}
  padding-bottom: 0.3em;
  border-bottom: 2px solid var(--md-primary-color);
  color: var(--md-primary-color);
}`;case`border-left`:return`#output ${e} {${n}
  margin-left: 0;
  padding-left: 10px;
  border-left: 4px solid var(--md-primary-color);
  color: var(--md-primary-color);
}`;default:return``}}var ai=`/**
 * MD base theme styles
 * Base element styles and CSS variable definitions
 */

/* ==================== Container ==================== */
section,
#output .container {
  font-family: var(--md-font-family);
  font-size: var(--md-font-size);
  line-height: var(--md-line-height);
  text-align: left;
}

#output {
  font-family: var(--md-font-family);
  font-size: var(--md-font-size);
  line-height: var(--md-line-height);
  text-align: left;
}

#output section > :first-child {
  margin-top: 0 !important;
}

/*
 * Reset for exported HTML / share pages / VSCode preview (no Tailwind preflight).
 * Browser defaults leak in (e.g. blockquote 40px side margins, table border-collapse: separate).
 * Reset horizontal (and top) margins so export matches in-app preview.
 * Vertical spacing comes from theme blockquote { margin-bottom }; do not zero all margins here.
 * section selector covers VSCode preview (no #output; content in section.container).
 */
#output blockquote,
section blockquote {
  margin-left: 0;
  margin-right: 0;
  margin-top: 0;
}

#output table,
section table {
  border-collapse: collapse;
  min-width: 100%;
}

.mermaid-diagram .nodeLabel p {
  color: unset !important;
  letter-spacing: unset !important;
}

/* ==================== Inline emoji ====================
 * \`<img class="md-emoji">\` comes from \`<Emoji id="…">\` (and legacy
 * \`{{emoji:id}}\`). Native pixel sizing makes the image dwarf the surrounding
 * text; constrain to the line box so it reads as an inline character.
 */
#output img.md-emoji,
section img.md-emoji {
  max-height: 1.4em;
  width: auto;
  vertical-align: text-bottom;
  margin: 0 0.1em;
  display: inline;
}

/*
 * Original-size stickers (\`width="N%"\`) use a separate class so the line-box
 * cap above does not shrink them. Keep aspect ratio and stay inside the article.
 */
#output img.md-asset-img,
section img.md-asset-img {
  height: auto;
  max-width: 100%;
  vertical-align: text-bottom;
  display: inline;
}
`,R={default:`/**
 * MD default theme (classic).
 * Format with Alt/Option + Shift + F.
 * Use var(--md-primary-color) for theme color instead of hard-coded values.
 * Vertical block margins are scaled by var(--md-block-spacing) so the theme's
 * own rhythm is preserved while the user tightens or loosens the whole page.
 */

/* ==================== H1 ==================== */
h1 {
  display: table;
  padding: 0 1em;
  border-bottom: 2px solid var(--md-primary-color);
  margin: calc(2em * var(--md-block-spacing)) auto calc(1em * var(--md-block-spacing));
  color: hsl(var(--foreground));
  font-size: calc(var(--md-font-size) * 1.2);
  font-weight: bold;
  text-align: center;
}

/* ==================== H2 ==================== */
h2 {
  display: table;
  padding: 0 0.2em;
  margin: calc(4em * var(--md-block-spacing)) auto calc(2em * var(--md-block-spacing));
  color: #fff;
  background: var(--md-primary-color);
  font-size: calc(var(--md-font-size) * 1.2);
  font-weight: bold;
  text-align: center;
}

/* ==================== H3 ==================== */
h3 {
  padding-left: 8px;
  border-left: 3px solid var(--md-primary-color);
  margin: calc(2em * var(--md-block-spacing)) 8px calc(0.75em * var(--md-block-spacing)) 0;
  color: hsl(var(--foreground));
  font-size: calc(var(--md-font-size) * 1.1);
  font-weight: bold;
  line-height: 1.2;
}

/* ==================== H4 ==================== */
h4 {
  margin: calc(2em * var(--md-block-spacing)) 8px calc(0.5em * var(--md-block-spacing));
  color: var(--md-primary-color);
  font-size: calc(var(--md-font-size) * 1);
  font-weight: bold;
}

/* ==================== H5 ==================== */
h5 {
  margin: calc(1.5em * var(--md-block-spacing)) 8px calc(0.5em * var(--md-block-spacing));
  color: var(--md-primary-color);
  font-size: calc(var(--md-font-size) * 1);
  font-weight: bold;
}

/* ==================== H6 ==================== */
h6 {
  margin: calc(1.5em * var(--md-block-spacing)) 8px calc(0.5em * var(--md-block-spacing));
  font-size: calc(var(--md-font-size) * 1);
  color: var(--md-primary-color);
}

/* ==================== Paragraph ==================== */
p {
  margin: calc(1.5em * var(--md-block-spacing)) 8px;
  letter-spacing: 0.1em;
  color: hsl(var(--foreground));
}

/* ==================== Blockquote ==================== */
blockquote {
  font-style: normal;
  padding: 1em;
  border-left: 4px solid var(--md-primary-color);
  border-radius: 6px;
  color: hsl(var(--foreground));
  background: var(--md-blockquote-background, var(--blockquote-background));
  margin-bottom: calc(1em * var(--md-block-spacing));
}

blockquote > p {
  display: block;
  font-size: 1em;
  letter-spacing: 0.1em;
  color: hsl(var(--foreground));
  margin: 0;
}

/* ==================== GFM alerts ==================== */
.alert-title-note,
.alert-title-tip,
.alert-title-info,
.alert-title-important,
.alert-title-warning,
.alert-title-caution,
.alert-title-abstract,
.alert-title-summary,
.alert-title-tldr,
.alert-title-todo,
.alert-title-success,
.alert-title-done,
.alert-title-question,
.alert-title-help,
.alert-title-faq,
.alert-title-failure,
.alert-title-fail,
.alert-title-missing,
.alert-title-danger,
.alert-title-error,
.alert-title-bug,
.alert-title-example,
.alert-title-quote,
.alert-title-cite,
.alert-title-theorem,
.alert-title-lemma,
.alert-title-corollary,
.alert-title-proposition,
.alert-title-definition,
.alert-title-axiom,
.alert-title-postulate,
.alert-title-assumption,
.alert-title-proof,
.alert-title-remark,
.alert-title-custom {
  display: flex;
  align-items: center;
  gap: 0.5em;
  margin-bottom: 0.5em;
}

.alert-title-note {
  color: #478be6;
}

.alert-title-tip {
  color: #57ab5a;
}

.alert-title-info {
  color: #93c5fd;
}

.alert-title-important {
  color: #986ee2;
}

.alert-title-warning {
  color: #c69026;
}

.alert-title-caution {
  color: #e5534b;
}

/* Obsidian-style callout colors */
.alert-title-abstract,
.alert-title-summary,
.alert-title-tldr {
  color: #00bfff;
}

.alert-title-todo {
  color: #478be6;
}

.alert-title-success,
.alert-title-done {
  color: #57ab5a;
}

.alert-title-question,
.alert-title-help,
.alert-title-faq {
  color: #c69026;
}

.alert-title-failure,
.alert-title-fail,
.alert-title-missing {
  color: #e5534b;
}

.alert-title-danger,
.alert-title-error {
  color: #e5534b;
}

.alert-title-bug {
  color: #e5534b;
}

.alert-title-example {
  color: #986ee2;
}

.alert-title-quote,
.alert-title-cite {
  color: #9ca3af;
}

/* GFM alert SVG icon colors */
.alert-icon-note {
  fill: #478be6;
}

.alert-icon-tip {
  fill: #57ab5a;
}

.alert-icon-info {
  fill: #93c5fd;
}

.alert-icon-important {
  fill: #986ee2;
}

.alert-icon-warning {
  fill: #c69026;
}

.alert-icon-caution {
  fill: #e5534b;
}

/* Obsidian-style callout icon colors */
.alert-icon-abstract,
.alert-icon-summary,
.alert-icon-tldr {
  fill: #00bfff;
}

.alert-icon-todo {
  fill: #478be6;
}

.alert-icon-success,
.alert-icon-done {
  fill: #57ab5a;
}

.alert-icon-question,
.alert-icon-help,
.alert-icon-faq {
  fill: #c69026;
}

.alert-icon-failure,
.alert-icon-fail,
.alert-icon-missing {
  fill: #e5534b;
}

.alert-icon-danger,
.alert-icon-error {
  fill: #e5534b;
}

.alert-icon-bug {
  fill: #e5534b;
}

.alert-icon-example {
  fill: #986ee2;
}

.alert-icon-quote,
.alert-icon-cite {
  fill: #9ca3af;
}

/* ==================== Academic environments (theorem, lemma, definition, …) ==================== */
/* Title colors */
.alert-title-theorem,
.alert-title-lemma,
.alert-title-corollary,
.alert-title-proposition {
  color: #986ee2;
}

.alert-title-definition {
  color: #57ab5a;
}

.alert-title-axiom,
.alert-title-postulate,
.alert-title-assumption {
  color: #478be6;
}

.alert-title-proof {
  color: #9ca3af;
}

.alert-title-remark {
  color: #c69026;
}

/* Icon colors */
.alert-icon-theorem,
.alert-icon-lemma,
.alert-icon-corollary,
.alert-icon-proposition {
  fill: #986ee2;
}

.alert-icon-definition {
  fill: #57ab5a;
}

.alert-icon-axiom,
.alert-icon-postulate,
.alert-icon-assumption {
  fill: #478be6;
}

.alert-icon-proof {
  fill: #9ca3af;
}

.alert-icon-remark {
  fill: #c69026;
}

/* Full border on academic boxes (theorem-style appearance) */
.markdown-alert-theorem,
.markdown-alert-lemma,
.markdown-alert-corollary,
.markdown-alert-proposition {
  border: 1px solid rgba(152, 110, 226, 0.35);
  border-left: 4px solid #986ee2;
}

.markdown-alert-definition {
  border: 1px solid rgba(87, 171, 90, 0.35);
  border-left: 4px solid #57ab5a;
}

.markdown-alert-axiom,
.markdown-alert-postulate,
.markdown-alert-assumption {
  border: 1px solid rgba(71, 139, 230, 0.35);
  border-left: 4px solid #478be6;
}

.markdown-alert-proof {
  border: 1px solid rgba(156, 163, 175, 0.35);
  border-left: 4px solid #9ca3af;
}

.markdown-alert-remark {
  border: 1px solid rgba(198, 144, 38, 0.35);
  border-left: 4px solid #c69026;
}

/* Fallback for custom/unknown names: no icon, theme primary color */
.alert-title-custom {
  color: var(--md-primary-color);
}

.markdown-alert-custom {
  border-left: 4px solid var(--md-primary-color);
}

/* Italic body text in academic environments (math convention) */
.markdown-alert-theorem > :not(.markdown-alert-title),
.markdown-alert-lemma > :not(.markdown-alert-title),
.markdown-alert-corollary > :not(.markdown-alert-title),
.markdown-alert-proposition > :not(.markdown-alert-title),
.markdown-alert-definition > :not(.markdown-alert-title),
.markdown-alert-axiom > :not(.markdown-alert-title),
.markdown-alert-postulate > :not(.markdown-alert-title),
.markdown-alert-assumption > :not(.markdown-alert-title) {
  font-style: italic;
}

/* ==================== Code blocks ==================== */
pre.code__pre,
.hljs.code__pre {
  font-size: 90%;
  overflow-x: auto;
  border-radius: 8px;
  padding: 0 !important;
  line-height: 1.5;
  margin: calc(10px * var(--md-block-spacing)) 8px;
}

/* ==================== Images ==================== */
img {
  display: block;
  max-width: 100%;
  margin: calc(0.1em * var(--md-block-spacing)) auto calc(0.5em * var(--md-block-spacing));
  border-radius: 4px;
}

/* ==================== Lists ==================== */
ol {
  padding-left: 1em;
  margin-left: 0;
  color: hsl(var(--foreground));
}

ul {
  list-style: circle;
  padding-left: 1em;
  margin-left: 0;
  color: hsl(var(--foreground));
}

li {
  display: block;
  margin: calc(0.2em * var(--md-block-spacing)) 8px;
  color: hsl(var(--foreground));
}

/* Footnotes */
/* footnotes rendered as <p> in buildFootnotes() */
p.footnotes {
  margin: calc(0.5em * var(--md-block-spacing)) 8px;
  font-size: 80%;
  color: hsl(var(--foreground));
}

/* Diagrams */
figure {
  margin: calc(1.5em * var(--md-block-spacing)) 8px;
  color: hsl(var(--foreground));
}

figcaption,
.md-figcaption {
  text-align: center;
  color: color-mix(in srgb, hsl(var(--foreground)) 50%, transparent);
  font-size: 0.8em;
}

/* ==================== Horizontal rules ==================== */
hr {
  border-style: solid;
  border-width: 2px 0 0;
  border-color: rgba(0, 0, 0, 0.1);
  -webkit-transform-origin: 0 0;
  -webkit-transform: scale(1, 0.5);
  transform-origin: 0 0;
  transform: scale(1, 0.5);
  height: 0.4em;
  margin: calc(1.5em * var(--md-block-spacing)) 0;
}

/* Inline code */
.codespan {
  font-size: 90%;
  color: var(--md-primary-color);
  background: color-mix(in srgb, var(--md-primary-color) 8%, transparent);
  padding: 3px 5px;
  border-radius: 4px;
  border: 1px solid color-mix(in srgb, var(--md-primary-color) 20%, transparent);
}

/* code inside pre (override inline code) */
pre.code__pre > code,
.hljs.code__pre > code {
  display: -webkit-box;
  padding: 0.5em 1em 1em;
  overflow-x: auto;
  text-indent: 0;
  color: inherit;
  background: none;
  white-space: nowrap;
  margin: 0;
}

/* Emphasis */
em {
  font-style: italic;
  font-size: inherit;
}

/* ==================== Links ==================== */
a {
  color: var(--md-link-color);
  text-decoration: none;
}

/* ==================== Bold ==================== */
strong {
  color: var(--md-primary-color);
  font-weight: bold;
  font-size: inherit;
}

/* ==================== Strikethrough ==================== */
.del {
  color: color-mix(in srgb, hsl(var(--foreground)) 55%, transparent);
  text-decoration: line-through;
}

/* ==================== Tables ==================== */
table {
  color: hsl(var(--foreground));
}

thead {
  font-weight: bold;
  color: hsl(var(--foreground));
}

th {
  border: 1px solid color-mix(in srgb, hsl(var(--foreground)) 15%, transparent);
  padding: 0.25em 0.5em;
  color: hsl(var(--foreground));
  word-break: keep-all;
  background: color-mix(in srgb, hsl(var(--foreground)) 5%, transparent);
}

td {
  border: 1px solid color-mix(in srgb, hsl(var(--foreground)) 15%, transparent);
  padding: 0.25em 0.5em;
  color: hsl(var(--foreground));
  word-break: keep-all;
}

/* ==================== KaTeX ==================== */
.katex-inline {
  max-width: 100%;
  overflow-x: auto;
  cursor: pointer;
}

.katex-block {
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  cursor: pointer;
  padding: 0.5em 0;
  text-align: center;
}

.katex-pending {
  color: hsl(var(--muted-foreground, 0 0% 45%));
  font-size: 0.875em;
}

.katex-block.katex-pending {
  padding: 0.75em 0;
}

.katex-inline.katex-pending {
  opacity: 0.75;
}

/* ==================== Markup highlight ==================== */
.markup-highlight {
  background-color: var(--md-primary-color);
  padding: 2px 4px;
  border-radius: 2px;
  color: #fff;
}

.markup-underline {
  text-decoration: underline;
  text-decoration-color: var(--md-primary-color);
}

.markup-wavyline {
  text-decoration: underline wavy;
  text-decoration-color: var(--md-primary-color);
  text-decoration-thickness: 2px;
}

/* line-height: 1 stays above WeChat's overlap threshold; 0 is flagged as stacked text */
.markup-superscript {
  font-size: 0.75em;
  line-height: 1;
  vertical-align: super;
}
`,grace:`/**
 * MD grace theme (@brzhang) — refinements on default
 */

/* Headings */
h1 {
  padding: 0.5em 1em;
  border-bottom: 2px solid var(--md-primary-color);
  font-size: calc(var(--md-font-size) * 1.4);
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

h2 {
  padding: 0.3em 1em;
  border-radius: 8px;
  font-size: calc(var(--md-font-size) * 1.3);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

h3 {
  padding-left: 12px;
  font-size: calc(var(--md-font-size) * 1.2);
  border-left: 4px solid var(--md-primary-color);
  border-bottom: 1px dashed var(--md-primary-color);
}

h4 {
  font-size: calc(var(--md-font-size) * 1.1);
}

h5 {
  font-size: var(--md-font-size);
}

h6 {
  font-size: var(--md-font-size);
}

/* Blockquote */
blockquote {
  font-style: italic;
  padding: 1em 1em 1em 2em;
  border-left: 4px solid var(--md-primary-color);
  border-radius: 6px;
  color: rgba(0, 0, 0, 0.6);
  background: var(--md-blockquote-background, transparent);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  margin-bottom: calc(1em * var(--md-block-spacing));
}

.markdown-alert {
  font-style: italic;
}

/* Inline code */
.codespan {
  font-family: 'Fira Code', Menlo, Operator Mono, Consolas, Monaco, monospace;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

/* Code blocks */
pre.code__pre,
.hljs.code__pre {
  box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.05);
}

pre.code__pre > code,
.hljs.code__pre > code {
  font-family: 'Fira Code', Menlo, Operator Mono, Consolas, Monaco, monospace;
}

/* Images */
img {
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

figcaption,
.md-figcaption {
  text-align: center;
  color: #888;
  font-size: 0.8em;
}

/* Lists */
ol {
  list-style: none;
  padding-left: 1.5em;
}

ul {
  list-style: none;
  padding-left: 1.5em;
}

li {
  margin: calc(0.5em * var(--md-block-spacing)) 8px;
}

/* Horizontal rules */
hr {
  height: 1px;
  border: none;
  margin: calc(2em * var(--md-block-spacing)) 0;
  background: linear-gradient(to right, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0));
}

/* Tables */
table {
  border-collapse: separate;
  border-spacing: 0;
  border-radius: 8px;
  margin: calc(1em * var(--md-block-spacing)) 8px;
  color: hsl(var(--foreground));
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

thead {
  color: #fff;
}

td {
  padding: 0.5em 1em;
}

/* Emphasis */
em {
  font-style: italic;
  font-size: inherit;
}

/* Links */
a {
  color: var(--md-link-color);
  text-decoration: none;
}
`,simple:`/**
 * MD simple theme (@okooo5km) — minimal modern layout
 */

/* Headings */
h1 {
  padding: 0.5em 1em;
  font-size: calc(var(--md-font-size) * 1.4);
  text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.05);
}

h2 {
  padding: 0.3em 1.2em;
  font-size: calc(var(--md-font-size) * 1.3);
  border-radius: 8px 24px 8px 24px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

h3 {
  padding-left: 12px;
  font-size: calc(var(--md-font-size) * 1.2);
  border-radius: 6px;
  line-height: 2.4em;
  border-left: 4px solid var(--md-primary-color);
  border-right: 1px solid color-mix(in srgb, var(--md-primary-color) 10%, transparent);
  border-bottom: 1px solid color-mix(in srgb, var(--md-primary-color) 10%, transparent);
  border-top: 1px solid color-mix(in srgb, var(--md-primary-color) 10%, transparent);
  background: color-mix(in srgb, var(--md-primary-color) 8%, transparent);
}

h4 {
  font-size: calc(var(--md-font-size) * 1.1);
  border-radius: 6px;
}

h5 {
  font-size: var(--md-font-size);
  border-radius: 6px;
}

h6 {
  font-size: var(--md-font-size);
  border-radius: 6px;
}

/* Blockquote */
blockquote {
  font-style: italic;
  padding: 1em 1em 1em 2em;
  color: rgba(0, 0, 0, 0.6);
  background: var(--md-blockquote-background, transparent);
  border-bottom: 0.2px solid rgba(0, 0, 0, 0.04);
  border-top: 0.2px solid rgba(0, 0, 0, 0.04);
  border-right: 0.2px solid rgba(0, 0, 0, 0.04);
}

/* GFM alert overrides */
.markdown-alert-note,
.markdown-alert-tip,
.markdown-alert-info,
.markdown-alert-important,
.markdown-alert-warning,
.markdown-alert-caution {
  font-style: italic;
}

/* Inline code */
.codespan {
  font-family: 'Fira Code', Menlo, Operator Mono, Consolas, Monaco, monospace;
  border-radius: 6px;
  border: 1px solid color-mix(in srgb, var(--md-primary-color) 15%, transparent);
}

/* Code blocks */
pre.code__pre,
.hljs.code__pre {
  border: 1px solid rgba(0, 0, 0, 0.04);
}

pre.code__pre > code,
.hljs.code__pre > code {
  font-family: 'Fira Code', Menlo, Operator Mono, Consolas, Monaco, monospace;
}

/* Images */
img {
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.04);
}

figcaption,
.md-figcaption {
  text-align: center;
  color: #888;
  font-size: 0.8em;
}

/* Lists */
ol {
  list-style: none;
  padding-left: 1.5em;
}

ul {
  list-style: none;
  padding-left: 1.5em;
}

li {
  margin: calc(0.5em * var(--md-block-spacing)) 8px;
}

/* Horizontal rules */
hr {
  height: 1px;
  border: none;
  margin: calc(2em * var(--md-block-spacing)) 0;
  background: linear-gradient(to right, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0));
}

/* Emphasis */
em {
  font-style: italic;
  font-size: inherit;
}

/* Links */
a {
  color: var(--md-link-color);
  text-decoration: none;
}
`};function oi(e){return Object.keys(R).includes(e)}var si=class{styleElement=null;styleId=`md-theme`;inject(e){this.styleElement||(this.styleElement=document.createElement(`style`),this.styleElement.id=this.styleId,document.head.appendChild(this.styleElement)),this.styleElement.textContent=e}remove(){this.styleElement&&=(this.styleElement.remove(),null)}isInjected(){return this.styleElement!==null}},ci=null;function li(e,t){if(t!=null&&t.trim())return`${R.default}

${t}`;let n=R.default;if(e!=="default"&&oi(e)){let t=R[e];t&&(n=`${n}

${t}`)}return n}async function ui(e){let t=[ni(e.variables),ai,lr(li(e.themeName,e.themeCSS),`#output`),function(e){return ri(e.headingStyles)}(e.variables),e.customCSS?lr(e.customCSS,`#output`):``].filter(Boolean).join(`

`);t=F(t),(ci||=new si).inject(t)}function z(e){let t=/[\\/:*?"<>|]/g;if(!t.test(e)&&e.length<=100)return e.trim()||`untitled`;let n=e.replace(t,`_`).trim();return(n.length>100?n.slice(0,100):n)||`untitled`}function di(e){let t=e.split(`
`),n=t.filter(e=>e.trim()).map(e=>e.match(/(^\s+)?/)[0].length).sort((e,t)=>e-t)[0];return t.map(e=>e.slice(n)).join(`
`)}function B(e,t,n=`text/plain`){if(typeof document>`u`)throw TypeError(`downloadFile can only be used in browser environment`);let r=document.createElement(`a`);r.download=t,r.style.display=`none`;let i=null;if(e.startsWith(`data:`)||e.startsWith(`blob:`))r.href=e;else if(n===`text/html`)r.href=`data:text/html;charset=utf-8,${encodeURIComponent(e)}`;else{let t=new Blob([e],{type:n});i=URL.createObjectURL(t),r.href=i}document.body.appendChild(r),r.click(),document.body.removeChild(r),i&&URL.revokeObjectURL(i)}function ea(e){return new Promise((t,n)=>{let r=new FileReader;r.readAsDataURL(e),r.onload=()=>t(r.result.split(`,`).pop()),r.onerror=e=>n(e)})}function ta(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(r.result),r.onerror=()=>n(r.error),r.readAsDataURL(e)})}var na=new Map;function ra(e){return na.get(e)??(p?`${p}/emojis/assets/${encodeURIComponent(e)}`:`about:blank`)}async function ia(e){let t=ra(e);return t===`about:blank`?null:t}function aa(e){for(let t of e)t.url&&na.set(t.id,t.url)}function oa(e){for(let t of e)na.delete(t)}async function sa(e,t){let n=e.getAttribute(`src`),r=[n&&!n.startsWith(`asset:`)&&n!==`about:blank`?n:null,ra(t)].filter(e=>!!(e&&e!==`about:blank`));for(let e of[...new Set(r)])try{let t=await fetch(e);if(!t.ok)continue;let n=await t.blob();if(n.size>0)return n}catch{}return null}async function ca(e){let t=Array.from(e.querySelectorAll(`img[src^="asset:"]`)),n=Array.from(e.querySelectorAll(`img.md-emoji[data-emoji-id]`)),r=Array.from(e.querySelectorAll(`img.md-asset-img[data-asset-id]`));await Promise.all([...t.map(async e=>{var t=e.getAttribute(`src`);let n=t&&/^asset:\/*([^\s/]+)\/*$/.exec(t)?.[1]||null;if(!n)return;let r=await sa(e,n);r&&(e.src=await ta(r))}),...n.map(async e=>{let t=e.getAttribute(`data-emoji-id`);if(!t)return;let n=await sa(e,t);n&&(e.src=await ta(n))}),...r.map(async e=>{let t=e.getAttribute(`data-asset-id`);if(!t)return;let n=await sa(e,t);n&&(e.src=await ta(n))})])}function la(e){return new Promise(t=>window.setTimeout(t,e))}var ua=2e4,da=250,eo=`.mermaid-diagram, .plantuml-diagram, .infographic-diagram`;function to(e){for(let t of e.querySelectorAll(eo))if(P(t))return!0;return!1}function no(e){if(e.querySelector(`.katex-fallback`))return!0;for(let t of e.querySelectorAll(`.katex-block, .katex-inline`))if(!t.querySelector(`svg, mjx-container`))return!0;return!1}async function V(e=ua,t){await i(),await i();let n=document.getElementById(`output`);if(!n)return!1;let r=t?.themeMode?{themeMode:t.themeMode}:void 0,a=Date.now()+e;for(;Date.now()<a;){if(M(n,r),tr(n),!to(n)&&!no(n))return!0;await la(da)}return M(n,r),tr(n),!to(n)&&!no(n)}function ro(e){e.querySelectorAll(eo).forEach(e=>{e.querySelector(`svg, img`)||e.getAttribute(`data-md-diagram-state`)===un.loading&&e.remove()}),e.querySelectorAll(`.katex-pending`).forEach(e=>{e.querySelector(`svg, mjx-container`)||e.remove()})}function io(e){let t={};for(let n of e.matchAll(/(\w[\w-]*)=(?:"([^"]*)"|'([^']*)')/g))t[n[1]]=n[2]===void 0?n[3]??``:n[2];return t}function ao(e){let t=new Set;for(let n of e.matchAll(/(\w[\w-]*)=(?:"[^"]*"|'[^']*')/g))t.add(n[1]);let n=e.match(/(?:^|\s)([A-Z_][\w-]*)\s*=\s*(?:"[^"]*|'[^']*)?$/i);return n&&t.add(n[1]),t}function oo(e){return e.default!==void 0&&e.default!==``?e.default:e.type===`array`?`[]`:e.type===`boolean`?`true`:e.type===`number`?`0`:e.name}function so(e,t){return t.includes(`"`)&&!t.includes(`'`)?`${e}='${t}'`:t.includes(`"`)&&t.includes(`'`)?`${e}="${t.replace(/"/g,`'`)}"`:`${e}="${t}"`}function co(e){let t={};for(let n of e.props)n.required&&(n.default===void 0||n.default===``)?t[n.name]=``:t[n.name]=oo(n);if(e.example){let n=io(e.example);Object.assign(t,n)}return t}function lo(e,t){return e.props.filter(e=>e.required&&!(t[e.name]??``).trim()).map(e=>e.name)}function uo(e,t){if(t){let n=[];for(let r of e.props){let e=t[r.name],i=e===void 0?``:e;(i!==``||r.required)&&n.push(so(r.name,i===``?oo(r):i))}return`<${e.name}${n.length?` ${n.join(` `)}`:``} />`}if(e.example)return e.example;let n=e.props.map(e=>so(e.name,oo(e))).join(` `);return`<${e.name}${n?` ${n}`:``} />`}var es=c(`customComponent`,()=>{let e=m.reactive(g(`custom_components`),[]);return{userComponents:e,builtInComponents:d(()=>nr),allComponents:d(()=>{let t=new Map(nr.map(e=>[e.name,e]));for(let n of e.value)N(n.name)||t.set(n.name,n);return[...t.values()]}),registry:d(()=>{let t=er();for(let n of e.value)N(n.name)||(t[n.name]=n);return t}),createComponent:function(t){if(N(t.name)){b.error(v(`component.nameReserved`,{name:t.name}));return}let n=Date.now(),r={id:h(),name:t.name,description:t.description,template:t.template,props:t.props,createdAt:n,updatedAt:n};return e.value.push(r),b.success(v(`store.component.created`,{name:t.name})),r},updateComponent:function(t,n){let r=e.value.findIndex(e=>e.id===t);return r===-1?(b.error(v(`store.component.notFound`)),!1):n.name&&N(n.name)?(b.error(v(`component.nameReserved`,{name:n.name})),!1):(e.value[r]={...e.value[r],...n,updatedAt:Date.now()},b.success(v(`store.component.updated`)),!0)},deleteComponent:function(t){let n=e.value.findIndex(e=>e.id===t);if(n===-1)return b.error(v(`store.component.notFound`)),!1;let r=e.value[n].name;return e.value.splice(n,1),b.success(v(`store.component.deleted`,{name:r})),!0},getComponentById:function(t){return e.value.find(e=>e.id===t)},buildSnippet:function(e,t){return uo(e,t)}}});function ts(e){return`mp:${e}`}function ns(e){return e.startsWith(`mp:`)&&e.length>3}var H=`/* Global variables */
:root {
}

/* Root container */
.container {
}

/* Headings */
h1 {
}

h2 {
}

h3 {
}

h4 {
}

h5 {
}

h6 {
}

/* Paragraphs and text */
p {
}

strong {
}

em {
}

/* Blockquote */
blockquote {
}

blockquote > p {
}

/* Code */
/* Inline code */
.codespan {
}

/* Code block container */
pre.code__pre,
.hljs.code__pre {
}

/* Code inside code block */
pre.code__pre > code,
.hljs.code__pre > code {
}

/* Lists */
ol {
}

ul {
}

li {
}

/* Tables */
table {
}

thead {
}

th {
}

td {
}

/* Other elements */
img {
}

hr {
}

/* Horizontal rule variant: --- */
hr.hr-dash {
}

/* Horizontal rule variant: *** */
hr.hr-star {
}

/* Horizontal rule variant: ___ */
hr.hr-underscore {
}

figure {
}

figcaption {
}

/* KaTeX */
.katex-inline {
}

.katex-block {
}

/* Markup */
/* Highlight ==text== */
.markup-highlight {
}

/* Underline ++text++ */
.markup-underline {
}

/* Wavy underline ~text~ */
.markup-wavyline {
}

/* GFM Alert */
/* Alert titles */
.alert-title-note {
}

.alert-title-tip {
}

.alert-title-info {
}

.alert-title-important {
}

.alert-title-warning {
}

.alert-title-caution {
}

.alert-title-abstract {
}

.alert-title-summary {
}

.alert-title-tldr {
}

.alert-title-todo {
}

.alert-title-success {
}

.alert-title-done {
}

.alert-title-question {
}

.alert-title-help {
}

.alert-title-faq {
}

.alert-title-failure {
}

.alert-title-fail {
}

.alert-title-missing {
}

.alert-title-danger {
}

.alert-title-error {
}

.alert-title-bug {
}

.alert-title-example {
}

.alert-title-quote {
}

.alert-title-cite {
}

/* Alert SVG icons */
.alert-icon-note {
}

.alert-icon-tip {
}

.alert-icon-info {
}

.alert-icon-important {
}

.alert-icon-warning {
}

.alert-icon-caution {
}

/* Obsidian-style Callout SVG icons */
.alert-icon-abstract {
}

.alert-icon-summary {
}

.alert-icon-tldr {
}

.alert-icon-todo {
}

.alert-icon-success {
}

.alert-icon-done {
}

.alert-icon-question {
}

.alert-icon-help {
}

.alert-icon-faq {
}

.alert-icon-failure {
}

.alert-icon-fail {
}

.alert-icon-missing {
}

.alert-icon-danger {
}

.alert-icon-error {
}

.alert-icon-bug {
}

.alert-icon-example {
}

.alert-icon-quote {
}

.alert-icon-cite {
}
`,rs={"zh-CN":`/* 全局变量 */
:root {
}

/* 根容器 */
.container {
}

/* 标题 */
h1 {
}

h2 {
}

h3 {
}

h4 {
}

h5 {
}

h6 {
}

/* 段落和文本 */
p {
}

strong {
}

em {
}

/* 引用块 */
blockquote {
}

blockquote > p {
}

/* 代码 */
/* 行内代码 */
.codespan {
}

/* 代码块容器 */
pre.code__pre,
.hljs.code__pre {
}

/* 代码块内的 code */
pre.code__pre > code,
.hljs.code__pre > code {
}

/* 列表 */
ol {
}

ul {
}

li {
}

/* 表格 */
table {
}

thead {
}

th {
}

td {
}

/* 其他元素 */
img {
}

hr {
}

/* 分隔线变体：--- */
hr.hr-dash {
}

/* 分隔线变体：*** */
hr.hr-star {
}

/* 分隔线变体：___ */
hr.hr-underscore {
}

figure {
}

figcaption {
}

/* KaTeX 公式 */
.katex-inline {
}

.katex-block {
}

/* Markup 标记 */
/* 高亮 ==文本== */
.markup-highlight {
}

/* 下划线 ++文本++ */
.markup-underline {
}

/* 波浪线 ~文本~ */
.markup-wavyline {
}

/* GFM Alert 警告块 */
/* Alert 标题 */
.alert-title-note {
}

.alert-title-tip {
}

.alert-title-info {
}

.alert-title-important {
}

.alert-title-warning {
}

.alert-title-caution {
}

.alert-title-abstract {
}

.alert-title-summary {
}

.alert-title-tldr {
}

.alert-title-todo {
}

.alert-title-success {
}

.alert-title-done {
}

.alert-title-question {
}

.alert-title-help {
}

.alert-title-faq {
}

.alert-title-failure {
}

.alert-title-fail {
}

.alert-title-missing {
}

.alert-title-danger {
}

.alert-title-error {
}

.alert-title-bug {
}

.alert-title-example {
}

.alert-title-quote {
}

.alert-title-cite {
}

/* Alert SVG 图标 */
.alert-icon-note {
}

.alert-icon-tip {
}

.alert-icon-info {
}

.alert-icon-important {
}

.alert-icon-warning {
}

.alert-icon-caution {
}

/* Obsidian-style Callout SVG 图标 */
.alert-icon-abstract {
}

.alert-icon-summary {
}

.alert-icon-tldr {
}

.alert-icon-todo {
}

.alert-icon-success {
}

.alert-icon-done {
}

.alert-icon-question {
}

.alert-icon-help {
}

.alert-icon-faq {
}

.alert-icon-failure {
}

.alert-icon-fail {
}

.alert-icon-missing {
}

.alert-icon-danger {
}

.alert-icon-error {
}

.alert-icon-bug {
}

.alert-icon-example {
}

.alert-icon-quote {
}

.alert-icon-cite {
}
`,"zh-TW":`/* 全域變數 */
:root {
}

/* 根容器 */
.container {
}

/* 標題 */
h1 {
}

h2 {
}

h3 {
}

h4 {
}

h5 {
}

h6 {
}

/* 段落和文字 */
p {
}

strong {
}

em {
}

/* 引用塊 */
blockquote {
}

blockquote > p {
}

/* 程式碼 */
/* 行內程式碼 */
.codespan {
}

/* 程式碼塊容器 */
pre.code__pre,
.hljs.code__pre {
}

/* 程式碼塊內的 code */
pre.code__pre > code,
.hljs.code__pre > code {
}

/* 清單 */
ol {
}

ul {
}

li {
}

/* 表格 */
table {
}

thead {
}

th {
}

td {
}

/* 其他元素 */
img {
}

hr {
}

/* 分隔線變體：--- */
hr.hr-dash {
}

/* 分隔線變體：*** */
hr.hr-star {
}

/* 分隔線變體：___ */
hr.hr-underscore {
}

figure {
}

figcaption {
}

/* KaTeX 公式 */
.katex-inline {
}

.katex-block {
}

/* Markup 標記 */
/* 高亮 ==文字== */
.markup-highlight {
}

/* 底線 ++文字++ */
.markup-underline {
}

/* 波浪線 ~文字~ */
.markup-wavyline {
}

/* GFM Alert 警告塊 */
/* Alert 標題 */
.alert-title-note {
}

.alert-title-tip {
}

.alert-title-info {
}

.alert-title-important {
}

.alert-title-warning {
}

.alert-title-caution {
}

.alert-title-abstract {
}

.alert-title-summary {
}

.alert-title-tldr {
}

.alert-title-todo {
}

.alert-title-success {
}

.alert-title-done {
}

.alert-title-question {
}

.alert-title-help {
}

.alert-title-faq {
}

.alert-title-failure {
}

.alert-title-fail {
}

.alert-title-missing {
}

.alert-title-danger {
}

.alert-title-error {
}

.alert-title-bug {
}

.alert-title-example {
}

.alert-title-quote {
}

.alert-title-cite {
}

/* Alert SVG 圖示 */
.alert-icon-note {
}

.alert-icon-tip {
}

.alert-icon-info {
}

.alert-icon-important {
}

.alert-icon-warning {
}

.alert-icon-caution {
}

/* Obsidian-style Callout SVG 圖示 */
.alert-icon-abstract {
}

.alert-icon-summary {
}

.alert-icon-tldr {
}

.alert-icon-todo {
}

.alert-icon-success {
}

.alert-icon-done {
}

.alert-icon-question {
}

.alert-icon-help {
}

.alert-icon-faq {
}

.alert-icon-failure {
}

.alert-icon-fail {
}

.alert-icon-missing {
}

.alert-icon-danger {
}

.alert-icon-error {
}

.alert-icon-bug {
}

.alert-icon-example {
}

.alert-icon-quote {
}

.alert-icon-cite {
}
`,"en-US":H,"ja-JP":`/* グローバル変数 */
:root {
}

/* ルートコンテナ */
.container {
}

/* 見出し */
h1 {
}

h2 {
}

h3 {
}

h4 {
}

h5 {
}

h6 {
}

/* 段落とテキスト */
p {
}

strong {
}

em {
}

/* 引用 */
blockquote {
}

blockquote > p {
}

/* コード */
/* インラインコード */
.codespan {
}

/* コードブロックコンテナ */
pre.code__pre,
.hljs.code__pre {
}

/* コードブロック内の code */
pre.code__pre > code,
.hljs.code__pre > code {
}

/* リスト */
ol {
}

ul {
}

li {
}

/* テーブル */
table {
}

thead {
}

th {
}

td {
}

/* その他の要素 */
img {
}

hr {
}

/* 区切り線バリアント：--- */
hr.hr-dash {
}

/* 区切り線バリアント：*** */
hr.hr-star {
}

/* 区切り線バリアント：___ */
hr.hr-underscore {
}

figure {
}

figcaption {
}

/* KaTeX 数式 */
.katex-inline {
}

.katex-block {
}

/* Markup */
/* ハイライト ==text== */
.markup-highlight {
}

/* 下線 ++text++ */
.markup-underline {
}

/* 波線 ~text~ */
.markup-wavyline {
}

/* GFM Alert */
/* Alert タイトル */
.alert-title-note {
}

.alert-title-tip {
}

.alert-title-info {
}

.alert-title-important {
}

.alert-title-warning {
}

.alert-title-caution {
}

.alert-title-abstract {
}

.alert-title-summary {
}

.alert-title-tldr {
}

.alert-title-todo {
}

.alert-title-success {
}

.alert-title-done {
}

.alert-title-question {
}

.alert-title-help {
}

.alert-title-faq {
}

.alert-title-failure {
}

.alert-title-fail {
}

.alert-title-missing {
}

.alert-title-danger {
}

.alert-title-error {
}

.alert-title-bug {
}

.alert-title-example {
}

.alert-title-quote {
}

.alert-title-cite {
}

/* Alert SVG アイコン */
.alert-icon-note {
}

.alert-icon-tip {
}

.alert-icon-info {
}

.alert-icon-important {
}

.alert-icon-warning {
}

.alert-icon-caution {
}

/* Obsidian-style Callout SVG アイコン */
.alert-icon-abstract {
}

.alert-icon-summary {
}

.alert-icon-tldr {
}

.alert-icon-todo {
}

.alert-icon-success {
}

.alert-icon-done {
}

.alert-icon-question {
}

.alert-icon-help {
}

.alert-icon-faq {
}

.alert-icon-failure {
}

.alert-icon-fail {
}

.alert-icon-missing {
}

.alert-icon-danger {
}

.alert-icon-error {
}

.alert-icon-bug {
}

.alert-icon-example {
}

.alert-icon-quote {
}

.alert-icon-cite {
}
`,"es-ES":H,"fr-FR":H,"de-DE":H,"ru-RU":H,"pt-BR":H};function is(e=`zh-CN`){return rs[e]??rs[`zh-CN`]}var as=[le(),st(),on(),re(),se(),ut(),nt.allowMultipleSelections.of(!0),D(),ie(x,{fallback:!0}),ee(),te(),C(),de(),it(),en(),ae(),et(),A.of([...ot,...ce,...rn,...O,...E,...at,...sn,{key:`Tab`,run:w},S])];function U(e,{prefix:t,suffix:n,check:r,afterInsertCursorOffset:i=0}){let a=e.state.selection.main,o=e.state.doc.sliceString(a.from,a.to),s=r?.(o)??!1,c;if(s)c=o.slice(t.length,o.length-n.length),e.dispatch(e.state.replaceSelection(c));else if(c=`${t}${o}${n}`,e.dispatch(e.state.replaceSelection(c)),i!==0){let t=e.state.selection.main.head+i;e.dispatch({selection:{anchor:t}})}}function W(e,t){let n=e.state.selection.ranges,r=[],i=`${`#`.repeat(t)} `;if(n.forEach(t=>{let n=e.state.doc.lineAt(t.from),a=e.state.doc.lineAt(t.to);for(let t=n.number;t<=a.number;t++){let n=e.state.doc.line(t),a=e.state.doc.sliceString(n.from,n.to).replace(/^#{1,6}\s+/,``).trimStart(),o=i+a;r.push({from:n.from,to:n.to,insert:o})}}),r.length>0){let t=e.state.doc.lineAt(n[0].from).from+i.length;e.dispatch({changes:r,selection:{anchor:t}})}}function os(e){U(e,{prefix:`**`,suffix:`**`,check:e=>e.startsWith(`**`)&&e.endsWith(`**`),afterInsertCursorOffset:-2})}function ss(e){U(e,{prefix:`*`,suffix:`*`,check:e=>e.startsWith(`*`)&&e.endsWith(`*`),afterInsertCursorOffset:-1})}function cs(e){U(e,{prefix:`~~`,suffix:`~~`,check:e=>e.startsWith(`~~`)&&e.endsWith(`~~`),afterInsertCursorOffset:-2})}function ls(e){U(e,{prefix:`[`,suffix:`]()`,check:e=>e.startsWith(`[`)&&e.endsWith(`]()`),afterInsertCursorOffset:-1})}function us(e){U(e,{prefix:"`",suffix:"`",check:e=>e.startsWith("`")&&e.endsWith("`"),afterInsertCursorOffset:-1})}function ds(e,t){let n=e.state.selection.main,r=e.state.doc.sliceString(n.from,n.to),i=r.match(/^\s*<span\s+style="color:\s*([^"\s][^"]*)"\s*>([\s\S]*)<\/span>\s*$/i);if(i){let r=`<span style="color: ${t}">${i[2]}</span>`;e.dispatch({changes:{from:n.from,to:n.to,insert:r},selection:{anchor:n.from,head:n.from+r.length}})}else{let i=`<span style="color: ${t}">${r}</span>`;e.dispatch({changes:{from:n.from,to:n.to,insert:i},selection:{anchor:n.from,head:n.from+i.length}})}}function ec(e){let t=e.state.selection.main,n=e.state.doc.sliceString(t.from,t.to).split(`
`),r=n.every(e=>e.trim().startsWith(`- `))?n.map(e=>e.replace(/^- +/,``)).join(`
`):n.map(e=>`- ${e}`).join(`
`);e.dispatch(e.state.replaceSelection(r))}function tc(e){let t=e.state.selection.main,n=e.state.doc.sliceString(t.from,t.to).split(`
`),r=n.every(e=>/^\d+\.\s/.test(e.trim()))?n.map(e=>e.replace(/^\d+\.\s+/,``)).join(`
`):n.map((e,t)=>`${t+1}. ${e}`).join(`
`);e.dispatch(e.state.replaceSelection(r))}function nc(e){return ne(e)}function rc(e){return an(e)}var ic=[T.of({name:`C`,extensions:[`c`,`h`],load:()=>y(()=>import(`./md-dist-RYbKnHBQ.js`).then(e=>e.cpp()),__vite__mapDeps([0,1,2]))}),T.of({name:`C++`,alias:[`cpp`],extensions:[`cpp`,`cc`,`cxx`,`hpp`,`hh`],load:()=>y(()=>import(`./md-dist-RYbKnHBQ.js`).then(e=>e.cpp()),__vite__mapDeps([0,1,2]))}),T.of({name:`CSS`,extensions:[`css`],load:()=>y(()=>import(`./md-codemirror-u2iugXx1.js`).then(e=>e.d).then(e=>e.css()),__vite__mapDeps([1,2]))}),T.of({name:`Go`,extensions:[`go`],load:()=>y(()=>import(`./md-dist-BU-9l7s-.js`).then(e=>e.go()),__vite__mapDeps([3,1,2]))}),T.of({name:`HTML`,alias:[`xhtml`],extensions:[`html`,`htm`],load:()=>y(()=>import(`./md-codemirror-u2iugXx1.js`).then(e=>e.o).then(e=>e.html()),__vite__mapDeps([1,2]))}),T.of({name:`Java`,extensions:[`java`],load:()=>y(()=>import(`./md-dist-Ct4KulLc.js`).then(e=>e.java()),__vite__mapDeps([4,1,2]))}),T.of({name:`JavaScript`,alias:[`js`,`javascript`,`nodejs`],extensions:[`js`,`mjs`,`cjs`],load:()=>y(()=>import(`./md-codemirror-u2iugXx1.js`).then(e=>e.c).then(e=>e.javascript()),__vite__mapDeps([1,2]))}),T.of({name:`JSON`,alias:[`json5`],extensions:[`json`],load:()=>y(()=>import(`./md-dist-Ced-VxS6.js`).then(e=>e.json()),__vite__mapDeps([5,1,2]))}),T.of({name:`JSX`,extensions:[`jsx`],load:()=>y(()=>import(`./md-codemirror-u2iugXx1.js`).then(e=>e.c).then(e=>e.javascript({jsx:!0})),__vite__mapDeps([1,2]))}),T.of({name:`Markdown`,alias:[`md`],extensions:[`md`,`markdown`],load:()=>y(()=>import(`./md-codemirror-u2iugXx1.js`).then(e=>e.r).then(e=>e.markdown()),__vite__mapDeps([1,2]))}),T.of({name:`PHP`,extensions:[`php`,`php3`,`php4`,`php5`,`php7`,`phtml`],load:()=>y(()=>import(`./md-dist-DNjqqVWh.js`).then(e=>e.php()),__vite__mapDeps([6,1,2]))}),T.of({name:`Python`,alias:[`py`],extensions:[`py`,`pyw`],load:()=>y(()=>import(`./md-dist-aX0Ppn7u.js`).then(e=>e.python()),__vite__mapDeps([7,1,2]))}),T.of({name:`Rust`,alias:[`rs`],extensions:[`rs`],load:()=>y(()=>import(`./md-dist-DTy5AJeI.js`).then(e=>e.rust()),__vite__mapDeps([8,1,2]))}),T.of({name:`SQL`,extensions:[`sql`],load:()=>y(()=>import(`./md-dist-CA-40EoK.js`).then(e=>e.sql()),__vite__mapDeps([9,1,2]))}),T.of({name:`TSX`,extensions:[`tsx`],load:()=>y(()=>import(`./md-codemirror-u2iugXx1.js`).then(e=>e.c).then(e=>e.javascript({jsx:!0,typescript:!0})),__vite__mapDeps([1,2]))}),T.of({name:`TypeScript`,alias:[`ts`],extensions:[`ts`,`mts`,`cts`],load:()=>y(()=>import(`./md-codemirror-u2iugXx1.js`).then(e=>e.c).then(e=>e.javascript({typescript:!0})),__vite__mapDeps([1,2]))}),T.of({name:`XML`,alias:[`rss`,`wsdl`,`xsd`],extensions:[`xml`,`xsl`,`xsd`],load:()=>y(()=>import(`./md-dist-CcEmjD8e.js`).then(e=>e.xml()),__vite__mapDeps([10,1,2]))}),T.of({name:`YAML`,alias:[`yml`],extensions:[`yaml`,`yml`],load:()=>y(()=>import(`./md-dist-DbHpBHYo.js`).then(e=>e.yaml()),__vite__mapDeps([11,1,2]))})];async function ac(e){let t=e.state.doc.toString(),{formatDoc:n}=await y(async()=>{let{formatDoc:e}=await import(`./md-formatDoc-Cg5y-UGX.js`);return{formatDoc:e}},__vite__mapDeps([12,2,13])),r=await n(t,`markdown`);e.dispatch({changes:{from:0,to:e.state.doc.length,insert:r}})}function oc(e){let t=e.state.changeByRange(e=>({changes:{from:e.from,to:e.to,insert:`  `},range:ct.range(e.from+2,e.from+2)}));return e.dispatch(t),!0}function sc(e){let{onSearch:t,onReplace:n,onGoToLine:r}=e||{};return A.of([{key:`Tab`,run:oc},{key:`Mod-z`,run:nc},{key:`Mod-y`,run:rc},{key:`Mod-b`,run:e=>(os(e),!0)},{key:`Mod-i`,run:e=>(ss(e),!0)},{key:`Mod-d`,run:e=>(cs(e),!0)},{key:`Mod-k`,run:e=>(ls(e),!0)},{key:`Mod-e`,run:e=>(us(e),!0)},{key:`Mod-1`,run:e=>(W(e,1),!0)},{key:`Mod-2`,run:e=>(W(e,2),!0)},{key:`Mod-3`,run:e=>(W(e,3),!0)},{key:`Mod-4`,run:e=>(W(e,4),!0)},{key:`Mod-5`,run:e=>(W(e,5),!0)},{key:`Mod-6`,run:e=>(W(e,6),!0)},{key:`Mod-u`,run:e=>(ec(e),!0)},{key:`Mod-o`,run:e=>(tc(e),!0)},...t?[{key:`Mod-f`,run:e=>(t(e),!0)}]:[],...n?[{key:`Mod-h`,run:e=>(n(e),!0)}]:[],{key:`Shift-Alt-f`,run:e=>(ac(e),!0)},...r?[{key:`Mod-g`,run:e=>(r(e),!0)}]:[{key:`Mod-g`,run:()=>!0}]])}function cc(e){let{placeholder:t,withoutHistory:n}=e||{};return[...n?[]:[on()],ae(),te(),et(),rt({base:oe,codeLanguages:ic,addKeymap:!0}),tt.high(sc(e)),re(),A.of([...ce,...O,...ot,...E]),k.lineWrapping,nt.allowMultipleSelections.of(!0),...t?[ue(t)]:[]]}var lc=k.theme({".cm-gutterElement":{display:`flex`,justifyContent:`right`,alignItems:`center`},"&.cm-editor .cm-gutters":{backgroundColor:`transparent !important`,borderRight:`none !important`,padding:`0 !important`},".cm-foldGutter":{width:`10px !important`,overflow:`hidden`},".cm-foldGutter .cm-gutterElement":{padding:`0 !important`,width:`10px !important`,minWidth:`unset !important`},".cm-foldGutter .cm-gutterElement span":{opacity:`0`,transition:`opacity 0.15s ease`},"&.cm-editor .cm-gutters:hover .cm-foldGutter .cm-gutterElement span":{opacity:`1`}});function uc(e){return e?[lt,lc]:[tn,lc]}async function dc(e){let t=e.state.doc.toString(),{formatDoc:n}=await y(async()=>{let{formatDoc:e}=await import(`./md-formatDoc-Cg5y-UGX.js`);return{formatDoc:e}},__vite__mapDeps([12,2,13])),r=await n(t,`css`);e.dispatch({changes:{from:0,to:e.state.doc.length,insert:r}})}function el(){return is(_())}var tl=c(`cssEditor`,()=>{let e=cn(),t=o(null),n=o(null),r=m.reactive(g(`css_content_config`),{active:``,tabs:[]});a(()=>{let e=new Date;if(r.value.tabs.length===0){let t=h();r.value.tabs=[{id:t,title:v(`store.cssEditor.schemeDefault`),name:v(`store.cssEditor.schemeDefault`),content:el(),createDatetime:e,updateDatetime:e}],r.value.active=t}else if(r.value.tabs=r.value.tabs.map((t,n)=>({...t,id:t.id??h(),createDatetime:t.createDatetime??new Date(e.getTime()+n),updateDatetime:t.updateDatetime??new Date(e.getTime()+n)})),!r.value.tabs.find(e=>e.id===r.value.active)){let e=r.value.tabs.find(e=>e.name===r.value.active);r.value.active=e?.id??r.value.tabs[0].id}});let i=()=>{let e=r.value.tabs.find(e=>e.id===r.value.active);if(!e){if(r.value.tabs.length===0){let e=h(),t=new Date;return r.value.tabs=[{id:e,title:v(`store.cssEditor.schemeDefault`),name:v(`store.cssEditor.schemeDefault`),content:el(),createDatetime:t,updateDatetime:t}],r.value.active=e,r.value.tabs[0]}return r.value.active=r.value.tabs[0].id,r.value.tabs[0]}return e},s=()=>i().content,c=e=>{t.value&&t.value.dispatch({changes:{from:0,to:t.value.state.doc.length,insert:e}})},f=null;return l(e,()=>{t.value&&n.value&&t.value.dispatch({effects:n.value.reconfigure(uc(e.value))})}),{cssEditor:t,cssContentConfig:r,isSelectMode:d(()=>r.value.isSelectMode??!1),selectedIds:d(()=>r.value.selectedIds??[]),getCurrentTab:i,getCurrentTabContent:s,setCssEditorValue:c,setOnTabChangedCallback:e=>{f=e},tabChanged:e=>{r.value.active=e;let t=r.value.tabs.find(t=>t.id===e);t&&(c(t.content),f&&f(t.content))},renameTab:e=>{let t=i();t.title=e,t.name=e},addCssContentTab:(e,t)=>{let n=t??el(),i=new Date;r.value.tabs.push({id:h(),name:e,title:e,content:n,createDatetime:i,updateDatetime:i});let a=r.value.tabs[r.value.tabs.length-1];r.value.active=a.id,c(n),f&&f(n)},resetCssConfig:()=>{let e=el(),n=h();r.value={active:n,tabs:[{id:n,title:v(`store.cssEditor.schemeDefaultSpaced`),name:v(`store.cssEditor.schemeDefaultSpaced`),content:e,createDatetime:new Date,updateDatetime:new Date}]},t.value&&t.value.dispatch({changes:{from:0,to:t.value.state.doc.length,insert:e}})},initCssEditor:r=>{let a=document.querySelector(`#cssEditor`);if(!a)return;a.value=i().content;let o=document.createElement(`div`);o.className=`w-full h-full`,a.parentNode?.replaceChild(o,a),n.value=new dt;let s=nt.create({doc:i().content,extensions:[[as,nn(),k.lineWrapping,A.of([{key:`Shift-Alt-f`,run:e=>(dc(e),!0)}])],n.value.of(uc(e.value)),k.updateListener.of(e=>{if(e.docChanged){let t=e.state.doc.toString(),n=i();n.content=t,n.updateDatetime=new Date,r(t)}})]});t.value=u(new k({state:s,parent:o}))},scrollToHeading:e=>{if(!t.value)return;let n=t.value.state.doc.toString(),r=RegExp(`^${e}\\s*\\{`,`m`),i=n.match(r);if(i&&i.index!==void 0){let e=i.index,r=0,a=e,o=!1;for(let t=e;t<n.length;t++)if(n[t]===`{`)r++,o=!0;else if(n[t]===`}`&&(r--,o&&r===0)){a=t+1;break}t.value.dispatch({selection:{anchor:e,head:a},scrollIntoView:!0}),t.value.focus()}},toggleSelectMode:()=>{r.value.isSelectMode=!(r.value.isSelectMode??!1),r.value.isSelectMode||(r.value.selectedIds=[])},toggleSelectTab:e=>{let t=r.value.selectedIds??[];t.indexOf(e)===-1?r.value.selectedIds=[...t,e]:r.value.selectedIds=t.filter(t=>t!==e)},selectAllTabs:()=>{r.value.selectedIds=r.value.tabs.map(e=>e.id)},clearSelection:()=>{r.value.selectedIds=[]},batchDeleteTabs:()=>{let e=r.value.selectedIds??[];if(e.length===0)return;if(e.length>=r.value.tabs.length){b.warning(v(`store.cssEditor.keepAtLeastOne`));return}let t=r.value.tabs.filter(t=>!e.includes(t.id));e.includes(r.value.active)&&(r.value.active=t[0].id,c(t[0].content),f&&f(t[0].content)),r.value.tabs=t,r.value.selectedIds=[],r.value.isSelectMode=!1,b.success(v(`store.cssEditor.batchDeleted`,{count:e.length}))},batchExportTabs:async()=>{let e=r.value.selectedIds??[];if(e.length!==0){if(e.length===1){let t=r.value.tabs.find(t=>t.id===e[0]);t&&B(`data:text/css;charset=utf-8,${encodeURIComponent(t.content)}`,`${z(t.title)}.css`)}else{let{strToU8:t,zip:n}=await y(async()=>{let{strToU8:e,zip:t}=await import(`./md-browser-KBTZAFNc.js`).then(e=>e.t);return{strToU8:e,zip:t}},__vite__mapDeps([14,2])),i={};e.forEach(e=>{let n=r.value.tabs.find(t=>t.id===e);n&&(i[`${z(n.title)}.css`]=t(n.content))});let a=await new Promise((e,t)=>n(i,(n,r)=>n?t(n):e(r))),o=URL.createObjectURL(new Blob([a],{type:`application/zip`}));B(o,`css-schemes.zip`),URL.revokeObjectURL(o)}r.value.selectedIds=[],r.value.isSelectMode=!1,b.success(v(`store.cssEditor.batchExported`,{count:e.length}))}},exportSingleTab:e=>{let t=r.value.tabs.find(t=>t.id===e);t&&(B(`data:text/css;charset=utf-8,${encodeURIComponent(t.content)}`,`${z(t.title)}.css`),b.success(v(`store.cssEditor.singleExported`,{name:t.title})))}}}),nl=c(`theme`,()=>{let r=m.reactive(g(`theme`),n.theme),i=m.reactive(g(`themeSettings`),{}),a=d(()=>i.value[r.value]??e()),o=d({get:()=>a.value.primaryColor,set:e=>{x(`primaryColor`,e)}}),s=d({get:()=>a.value.fontFamily,set:e=>{x(`fontFamily`,e)}}),c=d({get:()=>a.value.fontSize,set:e=>{x(`fontSize`,e)}}),l=d({get:()=>a.value.lineHeight??n.lineHeight,set:e=>{x(`lineHeight`,e)}}),u=d({get:()=>a.value.blockSpacing??n.blockSpacing,set:e=>{x(`blockSpacing`,e)}}),f=d({get:()=>a.value.linkColor??n.linkColor,set:e=>{x(`linkColor`,e)}}),p=d({get:()=>a.value.blockquoteBackground??n.blockquoteBackground,set:e=>{x(`blockquoteBackground`,e)}}),h=d({get:()=>a.value.codeBlockTheme,set:e=>{x(`codeBlockTheme`,e)}}),_=d({get:()=>a.value.headingStyles,set:e=>{x(`headingStyles`,e)}}),v=d({get:()=>a.value.isShowLineNumber,set:e=>{x(`isShowLineNumber`,e)}}),b=d({get:()=>a.value.isMacCodeBlock,set:e=>{x(`isMacCodeBlock`,e)}});function x(t,n){let a=r.value,o=i.value[a]??e();i.value={...i.value,[a]:{...o,[t]:n}}}let S=m.reactive(`isCiteStatus`,n.isCiteStatus),C=m.reactive(`isCountStatus`,n.isCountStatus),w=m.reactive(g(`use_indent`),!1),T=m.reactive(g(`use_justify`),!1),E=m.reactive(`legend`,n.legend),D=m.reactive(`previewWidth`,t[0].value);return{theme:r,themeSettings:i,fontFamily:s,fontSize:c,fontSizeNumber:d(()=>Number(c.value.replace(`px`,``))),lineHeight:l,blockSpacing:u,linkColor:f,blockquoteBackground:p,primaryColor:o,codeBlockTheme:h,legend:E,isMacCodeBlock:b,isShowLineNumber:v,isCiteStatus:S,isCountStatus:C,isUseIndent:w,isUseJustify:T,previewWidth:D,headingStyles:_,toggleMacCodeBlock:j(b),toggleShowLineNumber:j(v),toggleCiteStatus:j(S),toggleCountStatus:j(C),toggleUseIndent:j(w),toggleUseJustify:j(T),resetStyle:()=>{i.value={...i.value,[r.value]:e()},S.value=n.isCiteStatus,C.value=n.isCountStatus,E.value=n.legend,w.value=!1,T.value=!1},updateCodeTheme:()=>{let e=h.value,t=document.querySelector(`#hljs`);if(t){if(t.getAttribute(`href`)===e)return;t.setAttribute(`href`,e)}else{let t=document.createElement(`link`);t.setAttribute(`type`,`text/css`),t.setAttribute(`rel`,`stylesheet`),t.setAttribute(`href`,e),t.setAttribute(`id`,`hljs`),document.head.appendChild(t)}},applyCurrentTheme:async()=>{try{let e=tl().getCurrentTabContent(),t;if(ns(r.value)){let{useMarketplaceStore:e}=await y(async()=>{let{useMarketplaceStore:e}=await import(`./md-marketplace-cz15n5vn.js`).then(e=>e.t);return{useMarketplaceStore:e}},__vite__mapDeps([15,2,16,13,17,18,14,19,20,21,22,23,24,25,26,27,28]));t=e().getInstalledThemeCss(r.value)}await ui({themeName:r.value,themeCSS:t,customCSS:e,variables:{primaryColor:o.value,fontFamily:s.value,fontSize:c.value,lineHeight:l.value,blockSpacing:u.value,linkColor:f.value,blockquoteBackground:p.value,isUseIndent:w.value,isUseJustify:T.value,headingStyles:_.value}})}catch(e){console.error(`[applyCurrentTheme] 主题应用失败:`,e)}},setHeadingStyle:(e,t)=>{let n=_.value;_.value={...n,[e]:t==="default"?void 0:t}},getHeadingStyle:e=>_.value[e]||`default`}}),rl=c(`render`,()=>{let e=o(``),t=s({chars:0,words:0,minutes:0}),n=o([]),r=null,i=``,a=``,c=null,l=null,u=()=>r,d=()=>({mermaidLoading:v(`store.diagram.mermaidLoading`),mermaidError:v(`store.diagram.mermaidError`),plantumlLoading:v(`store.diagram.plantumlLoading`),plantumlError:v(`store.diagram.plantumlError`),infographicLoading:v(`store.diagram.infographicLoading`),infographicError:v(`store.diagram.infographicError`)}),f=()=>({summary:v(`store.count.summary`,{words:`{words}`,minutes:`{minutes}`})}),p=()=>({footnoteTitle:v(`store.render.footnoteTitle`),sliderHint:v(`store.render.sliderHint`),unknownComponent:v(`store.render.unknownComponent`),katexLoading:v(`store.render.katexLoading`)});function m(e,t,n){return[e,t.isCiteStatus?`1`:`0`,t.legend,t.isCountStatus?`1`:`0`,t.isMacCodeBlock?`1`:`0`,t.isShowLineNumber?`1`:`0`,function(e){return Object.keys(e.registry).sort().map(t=>{let n=e.registry[t];return[t,n.updatedAt??0,n.template,JSON.stringify(n.props??[])].join(``)}).join(``)}(n),v(`store.count.summary`,{words:`{words}`,minutes:`{minutes}`}),v(`store.render.footnoteTitle`),v(`store.render.sliderHint`),v(`store.render.unknownComponent`),v(`store.render.katexLoading`),v(`store.diagram.mermaidLoading`)].join(``)}let h=e=>{let t=r.getHeadings();n.value=t.map((e,t)=>({url:`#${t}`,title:e.text,level:e.level}));let i=0;return e.replace(/data-heading="true"/g,()=>`data-heading="true" id="${i++}"`)},g=(n,o)=>{if(!r)return l={content:n,options:o},e.value;let s=nl(),c=lv(),u=es(),g=o?.themeMode??(c.isDark?`dark`:`light`),_=m(g,s,u);if(!o?.force&&n===a&&_===i)return e.value;r.reset({citeStatus:s.isCiteStatus,legend:s.legend,countStatus:s.isCountStatus,isMacCodeBlock:s.isMacCodeBlock,isShowLineNumber:s.isShowLineNumber,themeMode:g,reusePlantUmlSvg:o?.reusePlantUmlSvg===!0,components:u.registry,diagramMessages:d(),countMessages:f(),renderMessages:p(),assetResolver:ra});let{html:v,readingTime:y}=rr(n,r);return t.chars=n.length,t.words=y.words,t.minutes=Math.ceil(y.minutes),e.value=h(dn(v,y,r)),a=n,i=_,e.value};function _(){if(!l||!r)return;let e=l;l=null,g(e.content,e.options)}return{output:e,readingTime:t,titleList:n,initRendererInstance:async e=>(await(c??=y(async()=>{let{initRenderer:e}=await import(`./md-renderer-jM29_OYa.js`).then(e=>e.t);return{initRenderer:e}},__vite__mapDeps([29,2,30,17,16,13,18,14])).then(({initRenderer:t})=>(r=t(e||{}),i=``,a=``,r)).catch(e=>{throw c=null,e})),_(),r),getRenderer:u,render:g}}),il=/^(?:serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-sans-serif|ui-serif|ui-monospace|ui-rounded|inherit|initial|unset|revert|revert-layer)$/i;function al(e){let t=e.replace(/["']/g,``).trim();return!t||/^var\(/i.test(e)?e:il.test(t)?t:/\s/.test(t)||t.split(``).some(e=>e.charCodeAt(0)>127)?`'${t}'`:t}function ol(e){return e.split(/,(?=(?:[^'"]|'[^']*'|"[^"]*")*$)/).map(e=>al(e.trim())).filter(Boolean).join(`, `)}function sl(e){return e.replace(/font-family\s*:\s*([^;}{]+)/gi,(e,t)=>`font-family: ${ol(t)}`).replace(/(?<!['"])\bOpen Sans\b(?!['"])/gi,`sans-serif`)}function cl(e){return e.replace(/&quot;/g,`"`).replace(/&#34;/g,`"`).replace(/&apos;|&#39;/g,`'`).replace(/&amp;/g,`&`)}function ll(e,t){let n=e.replace(/&/g,`&amp;`);return n=t===`"`?n.replace(/"/g,`&quot;`):n.replace(/'/g,`&#39;`)}function ul(e){return sl(e.split(`;`).map(e=>e.trim()).filter(e=>{if(!e||/^undefined$/i.test(e))return!1;let t=e.indexOf(`:`);return t!==-1&&!function(e){let t=e.replace(/\s*!important$/i,``).trim();return!t||/^undefined$/i.test(t)||/\bundefined\b/i.test(t)}(e.slice(t+1))}).join(`; `))}function dl(e){return sl(e.replace(/([a-z_-]+)\s*:\s*undefined\b\s*;?/gi,``))}function eu(e){e.querySelectorAll(`[style]`).forEach(e=>{let t=e.getAttribute(`style`);if(t==null)return;let n=ul(t);n?e.setAttribute(`style`,n):e.removeAttribute(`style`)}),e.querySelectorAll(`style`).forEach(e=>{let t=e.textContent;t&&(/\bundefined\b/i.test(t)||/font-family\s*:/i.test(t)||/\bOpen Sans\b/i.test(t))&&(e.textContent=dl(t))})}function tu(e){return e.replace(/\sstyle\s*=\s*(["'])([\s\S]*?)\1/gi,(e,t,n)=>` style=${t}${ll(ul(cl(n)),t)}${t}`).replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi,(e,t,n,r)=>`${t}${dl(n)}${r}`).replace(/\sfont-family\s*=\s*(["'])([\s\S]*?)\1/gi,(e,t,n)=>` font-family=${t}${ll(ol(cl(n)),t)}${t}`).replace(/(?<!['"])\bOpen Sans\b(?!['"])/gi,`sans-serif`)}function nu(e){let t=e??document.getElementById(`output`);if(!t)return;let n=t.getElementsByTagName(`img`);Array.from(n).forEach(e=>{let t=e.getAttribute(`width`),n=e.getAttribute(`height`);t&&(e.removeAttribute(`width`),e.style.width=/^\d+$/.test(t)?`${t}px`:t),n&&(e.removeAttribute(`height`),e.style.height=/^\d+$/.test(n)?`${n}px`:n)})}function ru(e){let t=document.createElement(`div`);return t.innerHTML=e,t.querySelectorAll(`li > ul, li > ol`).forEach(e=>{e.parentElement?.insertAdjacentElement(`afterend`,e)}),t.innerHTML}var iu=/^0(?:px)?$/i;function au(e){e.querySelectorAll(`blockquote`).forEach(e=>{let t=document.createElement(`section`);for(let n of[...e.attributes])t.setAttribute(n.name,n.value);t.append(...e.childNodes),e.replaceWith(t)})}function ou(e){e.querySelectorAll(`h1, h2`).forEach(e=>{let t=e.style.display;(t===`table`||t===`inline-table`)&&(e.style.display=`block`,e.style.width=`fit-content`,e.style.maxWidth=`100%`,e.style.boxSizing=`border-box`,e.style.marginLeft=`auto`,e.style.marginRight=`auto`,e.style.whiteSpace=`normal`,e.style.wordBreak=`break-word`)}),e.querySelectorAll(`table`).forEach(e=>{e.setAttribute(`data-ignore-width`,``);let t=e.parentElement;t?.tagName===`SECTION`&&t.setAttribute(`data-ignore-width`,``)}),e.querySelectorAll(`pre, .code-scroll`).forEach(e=>{e.setAttribute(`data-ignore-width`,``),e.tagName===`PRE`&&e.style.width.trim()===`100%`&&(e.style.width=`auto`),function(e){let t=e.style.overflowX||e.style.overflow;return t===`auto`||t===`scroll`}(e)||(e.style.overflowX=`auto`)}),au(e),e.querySelectorAll(`[style*="line-height"]`).forEach(e=>{iu.test(e.style.lineHeight.trim())&&(e.textContent??``).replace(/[\s\u200B]/g,``).length>0&&(e.closest(`.katex, .katex-block, .katex-inline, mjx-container`)||(e.style.lineHeight=`normal`,iu.test(e.style.fontSize.trim())&&(e.style.fontSize=``)))})}function su(e){e.querySelectorAll(`a[href^="#"]`).forEach(e=>{let t=e.ownerDocument.createElement(`span`),n=e.getAttribute(`style`);for(n&&t.setAttribute(`style`,n);e.firstChild;)t.appendChild(e.firstChild);e.replaceWith(t)})}function cu(){let e=document.createElement(`p`);return e.style.fontSize=`0`,e.style.lineHeight=`0`,e.style.margin=`0`,e.innerHTML=`&nbsp;`,e}function lu(e){e.querySelector(`.mermaid-diagram foreignObject`)&&e.querySelectorAll(`foreignObject`).forEach(e=>{if(!e.closest(`.mermaid-diagram`))return;let t=e.querySelector(`:scope > div, :scope > span, :scope > section`);if(!t||t.localName===`section`)return;let n=document.createElement(`section`);n.setAttribute(`xmlns`,t.getAttribute(`xmlns`)||`http://www.w3.org/1999/xhtml`);let r=t.getAttribute(`style`)||``;r&&n.setAttribute(`style`,r),n.innerHTML=t.innerHTML,e.replaceChildren(n)})}var uu=`:root {
  --foreground: 0 0% 3.9%;
  --blockquote-background: #f7f7f7;
}`,du=new Map;async function ed(){let e=document.querySelector(`#hljs`)?.href;if(!e)return``;let t=du.get(e);return t||(t=fetch(e).then(async e=>`<style>${await e.text()}</style>`).catch(t=>(du.delete(e),console.warn(`Failed to fetch highlight.js styles:`,t),``)),du.set(e,t)),t}function td(e,t){let n=e;return n=n.replace(/#output\s*\{/g,`${t} {`),n=n.replace(/#output\s+/g,`${t} `),n=n.replace(/^#output\s*/gm,`${t} `)}function nd(){let e=document.querySelector(`#md-theme`);return!e||!e.textContent?(console.warn(`[getThemeStyles] theme styles not found`),``):`<style>${function(e){let t=e;return t=t.replace(/#output\s*\{/g,`body {`),t=t.replace(/#output\s+/g,``),t=t.replace(/^#output\s*/gm,``)}(e.textContent)}</style>`}async function rd(){let e=document.querySelector(`#md-theme`);if(!e?.textContent)return console.warn(`[getShareExportStyles] theme styles not found`),``;let t=[`<style>${uu}</style>`,`<style>${td(e.textContent,`.share-content`)}</style>`],n=await ed();return n&&t.push(n),t.join(``)}async function id(){return[nd(),await ed()].filter(Boolean).join(``)}var G=`http://www.w3.org/2000/svg`;function ad(e){return e?e.match(/#([^)'"]+)/)?.[1]??null:null}function od(e){let t=new Map;return Array.from(e.querySelectorAll(`*`)).forEach(e=>{if(e.localName!==`marker`)return;let n=e.getAttribute(`id`);if(!n)return;let r=Array.from(e.querySelectorAll(`*`)).filter(e=>[`path`,`polygon`,`polyline`,`line`].includes(e.localName));r.length!==0&&t.set(n,{paths:r,refX:Number.parseFloat(e.getAttribute(`refX`)??`0`),refY:Number.parseFloat(e.getAttribute(`refY`)??`0`),orient:e.getAttribute(`orient`)??`auto`,markerUnits:e.getAttribute(`markerUnits`)??`strokeWidth`,markerWidth:Number.parseFloat(e.getAttribute(`markerWidth`)??`3`),markerHeight:Number.parseFloat(e.getAttribute(`markerHeight`)??`3`)})}),t}function sd(e,t){if(e===`auto`||e===`auto-start-reverse`)return e===`auto-start-reverse`?t+Math.PI:t;let n=Number.parseFloat(e);return Number.isFinite(n)?n*Math.PI/180:t}function cd(e){let t=e.getAttribute(`stroke-width`);if(t)return Number.parseFloat(t)||1.5;let n=(e.getAttribute(`style`)??``).match(/stroke-width:\s*([\d.]+)/);return n?Number.parseFloat(n[1]):1.5}function ld(e,t,n,r,i){let a=Math.max(6,i*4),o=t.x,s=t.y,c=o-a*Math.cos(n-Math.PI/6),l=s-a*Math.sin(n-Math.PI/6),u=o-a*Math.cos(n+Math.PI/6),d=s-a*Math.sin(n+Math.PI/6),f=document.createElementNS(G,`polygon`);f.setAttribute(`points`,`${o},${s} ${c},${l} ${u},${d}`),f.setAttribute(`fill`,r),f.setAttribute(`stroke`,`none`),e.parentElement?.insertBefore(f,e.nextSibling)}function ud(e,t,n,r,i,a){let o=sd(t.orient,r),s=t.markerUnits===`userSpaceOnUse`?1:Math.max(i,1),c=document.createElementNS(G,`g`);c.setAttribute(`transform`,`translate(${n.x}, ${n.y}) rotate(${o*180/Math.PI}) scale(${s}) translate(${-t.refX}, ${-t.refY})`);let l=t.paths.map(e=>e.cloneNode(!0));l.length===0?ld(e,n,r,a,i):(l.forEach(e=>{e.getAttribute(`fill`)&&e.getAttribute(`fill`)!==`context-fill`||e.setAttribute(`fill`,a),e.getAttribute(`stroke`)&&e.getAttribute(`stroke`)!==`context-stroke`||e.setAttribute(`stroke`,a),c.appendChild(e)}),e.appendChild(c))}function dd(e,t){let n=e.getAttribute(`x1`),r=e.getAttribute(`y1`),i=e.getAttribute(`x2`),a=e.getAttribute(`y2`);if(n==null||r==null||i==null||a==null)return null;let o=Number.parseFloat(n),s=Number.parseFloat(r),c=Number.parseFloat(i),l=Number.parseFloat(a),u={x:t?o:c,y:t?s:l},d=Math.atan2(l-s,c-o);return{point:u,angle:t?d+Math.PI:d}}function ef(e,t){let n=e;if(typeof n.getTotalLength!=`function`)return null;let r=n.getTotalLength();if(r<=0)return null;let i=Math.min(5,r/2),a=t?n.getPointAtLength(0):n.getPointAtLength(r),o=t?n.getPointAtLength(Math.min(r,i)):n.getPointAtLength(Math.max(0,r-i)),s={x:a.x,y:a.y},c=Math.atan2(s.y-o.y,s.x-o.x);return{point:s,angle:t?c+Math.PI:c}}function tf(e,t,n){let r=ad(t.getAttribute(`marker-end`)??t.getAttribute(`markerEnd`)),i=ad(t.getAttribute(`marker-start`)??t.getAttribute(`markerStart`));if(!r&&!i)return;let a=cd(t),o=t.getAttribute(`stroke`)??t.getAttribute(`fill`)??`currentColor`,s=(r,i)=>{if(!r)return;let s=function(e,t){return e.localName===`path`?ef(e,t):e.localName===`line`?dd(e,t):null}(t,i);if(!s)return;let c=n.get(r);c?ud(e,c,s.point,s.angle,a,o):ld(t,s.point,s.angle,o,a)};s(i,!0),s(r,!1),t.removeAttribute(`marker-end`),t.removeAttribute(`marker-start`),t.removeAttribute(`markerEnd`),t.removeAttribute(`markerStart`),t.removeAttribute(`marker-mid`),t.removeAttribute(`markerMid`)}function nf(e,t){let n=typeof e.getElementById==`function`?e.getElementById(t):null;if(n)return n;try{return e.querySelector(`#${CSS.escape(t)}`)}catch{return null}}function rf(e){return e.getAttribute(`stop-color`)||e.getAttribute(`style`)?.match(/stop-color:\s*([^;]+)/i)?.[1]?.trim()||null}function af(e,t){let n=op(e),r=op(t);return n?r?`rgb(${Math.round((n[0]+r[0])/2)}, ${Math.round((n[1]+r[1])/2)}, ${Math.round((n[2]+r[2])/2)})`:e:r?t:null}function of(e,t){let n=ad(t);if(!n)return null;let r=nf(e,n);if(!r||r.localName!==`linearGradient`&&r.localName!==`radialGradient`)return null;let i=Array.from(r.querySelectorAll(`stop`)).map(rf).filter(e=>!!e);return i.length===0?null:i.length===1?i[0]:af(i[0],i[i.length-1])??i[0]}function sf(e){let t=(t,n)=>{let r=t.getAttribute(n);if(!r?.includes(`url(`))return;let i=of(e,r);i&&t.setAttribute(n,i)};e.querySelectorAll(`*`).forEach(n=>{t(n,`fill`),t(n,`stroke`);let r=n.getAttribute(`style`);if(!r?.includes(`url(`))return;let i=r.replace(/(fill|stroke)\s*:\s*([^;]+)/gi,(t,n,r)=>{if(!r.includes(`url(`))return t;let i=of(e,r.trim());return i?`${n}: ${i}`:t});i!==r&&n.setAttribute(`style`,i)})}function cf(e){Array.from(e.querySelectorAll(`use`)).forEach(t=>{let n=ad(t.getAttribute(`href`)||t.getAttribute(`xlink:href`));if(!n){t.remove();return}let r=nf(e,n);if(!r){t.remove();return}let i=document.createElementNS(G,`g`),a=Number.parseFloat(t.getAttribute(`x`)??`0`)||0,o=Number.parseFloat(t.getAttribute(`y`)??`0`)||0,s=[];(a||o)&&s.push(`translate(${a}, ${o})`);let c=t.getAttribute(`transform`);if(c&&s.push(c),s.length&&i.setAttribute(`transform`,s.join(` `)),r.localName===`symbol`||r.localName===`svg`||r.localName===`g`)Array.from(r.childNodes).forEach(e=>{(e.nodeType!==Node.ELEMENT_NODE||e.localName!==`defs`)&&i.appendChild(e.cloneNode(!0))});else{let e=r.cloneNode(!0);e.removeAttribute(`id`),i.appendChild(e)}for(let e of[`fill`,`stroke`,`stroke-width`,`opacity`]){let n=t.getAttribute(e);n&&i.setAttribute(e,n)}t.parentNode?.replaceChild(i,t)})}var lf=`path, line, polyline, polygon, rect, circle, ellipse, text, tspan`;function K(e){return!!e&&e.trim().toLowerCase()===`none`}function q(e){if(!e)return!1;let t=e.trim().toLowerCase();return t!==``&&t!==`none`&&!t.includes(`url(`)}function J(e,t){let n=e.getAttribute(`style`);if(!n)return;let r=new Set(t.map(e=>e.toLowerCase())),i=n.split(`;`).map(e=>e.trim()).filter(Boolean).filter(e=>{let t=e.split(`:`)[0]?.trim().toLowerCase();return!!t&&!r.has(t)}).join(`; `);i?e.setAttribute(`style`,i):e.removeAttribute(`style`)}function Y(e,t){let n=e.getAttribute(`style`);return n&&n.match(RegExp(`(?:^|;)\\s*${t}\\s*:\\s*([^;]+)`,`i`))?.[1]?.trim()||null}function uf(e,t,n){let r=e.getAttribute(t),i=Y(e,t);K(r)||K(i)?(e.setAttribute(t,`none`),J(e,[t])):q(r)?J(e,[t]):q(i)?(e.setAttribute(t,i),J(e,[t])):K(n)?e.setAttribute(t,`none`):q(n)&&e.setAttribute(t,n)}function df(e){let t=e.getAttribute(`style`);return t&&t.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i)?.[1]?.trim()||null}function ep(e){let t=e.getAttribute(`fill`),n=Y(e,`fill`),r=df(e);if(K(t)||K(n)){e.setAttribute(`fill`,`none`),J(e,[`fill`]);return}if(q(t)){J(e,[`fill`]);return}if(q(n)){e.setAttribute(`fill`,n),J(e,[`fill`]);return}if(q(r)){e.setAttribute(`fill`,r);return}let i=window.getComputedStyle(e).color;q(i)&&e.setAttribute(`fill`,i)}function tp(e){e.querySelectorAll(`foreignObject section, foreignObject span, foreignObject div, foreignObject p`).forEach(e=>{let t=e.getAttribute(`style`)??``;if(/(?:^|;)\s*color\s*:/i.test(t))return;let n=window.getComputedStyle(e).color;q(n)&&e.setAttribute(`style`,`${t}${t?`; `:``}color: ${n}`)})}function np(e){e.querySelectorAll(lf).forEach(e=>{if(!(e instanceof SVGElement))return;let t=window.getComputedStyle(e),n=e.localName===`text`||e.localName===`tspan`;n?ep(e):uf(e,`fill`,t.fill),n?!e.getAttribute(`stroke`)&&!Y(e,`stroke`)&&e.setAttribute(`stroke`,`none`):uf(e,`stroke`,t.stroke),t.strokeWidth&&!e.hasAttribute(`stroke-width`)&&e.setAttribute(`stroke-width`,t.strokeWidth),t.fontSize&&n&&!e.hasAttribute(`font-size`)&&e.setAttribute(`font-size`,t.fontSize),t.opacity&&t.opacity!==`1`&&!e.hasAttribute(`opacity`)&&e.setAttribute(`opacity`,t.opacity);let r=t.getPropertyValue(`stroke-opacity`)||t.strokeOpacity,i=e.getAttribute(`stroke`);r&&r!==`1`&&!e.hasAttribute(`stroke-opacity`)&&i&&i!==`none`&&e.setAttribute(`stroke-opacity`,r)}),e.querySelectorAll(`g`).forEach(e=>{J(e,[`fill`,`stroke`]),e.removeAttribute(`fill`),e.removeAttribute(`stroke`)})}function rp(e){if(!e)return null;let t=e.trim().split(/[\s,]+/).map(Number);return t.length!==4||t.some(e=>!Number.isFinite(e))?null:{x:t[0],y:t[1],width:t[2],height:t[3]}}function X(e){if(!e||e.endsWith(`%`))return null;let t=Number.parseFloat(e);return Number.isFinite(t)&&t>0?t:null}function ip(e){return e.closest(`.plantuml-diagram`)!=null||e.hasAttribute(`data-diagram-type`)}function ap(e){return e.closest(`.katex-inline, .katex-block, mjx-container`)!=null}function op(e){let t=e.trim().toLowerCase();if(!t||t===`none`||t===`currentcolor`||t===`transparent`||t.startsWith(`url(`))return null;if(t===`black`)return[0,0,0];if(t===`white`)return[255,255,255];let n=t.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(n){let e=n[1];return e.length===3?[Number.parseInt(e[0]+e[0],16),Number.parseInt(e[1]+e[1],16),Number.parseInt(e[2]+e[2],16)]:[Number.parseInt(e.slice(0,2),16),Number.parseInt(e.slice(2,4),16),Number.parseInt(e.slice(4,6),16)]}let r=t.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);return r?[Math.min(255,Number.parseFloat(r[1])),Math.min(255,Number.parseFloat(r[2])),Math.min(255,Number.parseFloat(r[3]))]:null}function sp([e,t,n]){let r=e=>{let t=e/255;return t<=.03928?t/12.92:((t+.055)/1.055)**2.4};return .2126*r(e)+.7152*r(t)+.0722*r(n)}function cp([e,t,n]){return Math.max(e,t,n)-Math.min(e,t,n)<=24}function lp(e){let t=op(e);return!t||!cp(t)?!1:sp(t)<.35}function up(e){return e&&(e.trim().toLowerCase()===`currentcolor`||lp(e))?`currentColor`:null}function dp(e){for(let t of[`fill`,`stroke`]){let n=up(e.getAttribute(t));n&&e.setAttribute(t,n)}let t=e.getAttribute(`style`);if(!t)return;let n=!1,r=t.split(`;`).map(e=>e.trim()).filter(Boolean).map(e=>{let t=e.indexOf(`:`);if(t===-1)return e;let r=e.slice(0,t).trim().toLowerCase();if(r!==`fill`&&r!==`stroke`)return e;let i=up(e.slice(t+1).trim());return i?(n=!0,`${r}: ${i}`):e}).join(`; `);n&&e.setAttribute(`style`,`${r};`)}function em(e){e.querySelectorAll(`.katex-inline, .katex-block`).forEach(e=>{e.style.removeProperty(`color`)}),e.querySelectorAll(`.katex-inline svg, .katex-block svg, mjx-container svg`).forEach(e=>{e.style.removeProperty(`color`);let t=e.getAttribute(`fill`);(!t||t===`currentColor`||lp(t))&&e.setAttribute(`fill`,`currentColor`),e.querySelectorAll(`path, rect, use, g`).forEach(dp)})}function tm(e){return e.localName===`text`||e.localName===`tspan`||e.closest(`foreignObject`)!=null}function nm(e){let t=e.getAttribute(`fill-opacity`);if(t!==null&&Number.parseFloat(t)===0)return!0;let n=e.getAttribute(`opacity`);return n!==null&&Number.parseFloat(n)===0}function rm(e){if(typeof SVGGraphicsElement>`u`)return!1;let t=1/0,n=1/0,r=-1/0,i=-1/0,a=!1;if(e.querySelectorAll(`path, line, rect, circle, ellipse, polygon, polyline, text, image, use`).forEach(e=>{if(e instanceof SVGGraphicsElement&&!nm(e))try{let o=e.getBBox();if(o.width<=0&&o.height<=0)return;a=!0,t=Math.min(t,o.x),n=Math.min(n,o.y),r=Math.max(r,o.x+o.width),i=Math.max(i,o.y+o.height)}catch{}}),!a)try{let o=e.getBBox();o.width>0&&o.height>0&&(t=o.x,n=o.y,r=o.x+o.width,i=o.y+o.height,a=!0)}catch{}if(!a)return!1;t-=2,n-=2;let o=Math.max(1,r+2-t),s=Math.max(1,i+2-n);return e.setAttribute(`viewBox`,`${t} ${n} ${o} ${s}`),!0}function im(e,t){let n=new Set(t.map(e=>e.split(`:`)[0]?.trim()).filter(Boolean)),r=(e.getAttribute(`style`)??``).split(`;`).map(e=>e.trim()).filter(Boolean).filter(e=>{let t=e.split(`:`)[0]?.trim();return t&&!n.has(t)});e.setAttribute(`style`,`${[...r,...t].join(`; `)};`)}function am(e,t,n,r=`inline`){r===`scroll`?im(e,[`display: block`,`vertical-align: top`,`width: 100%`,`height: ${n}px`,`max-width: none`]):im(e,[`display: block`,`vertical-align: top`,`width: 100%`,`max-width: ${t}px`,`height: auto`])}function om(e){let t=rp(e.getAttribute(`viewBox`));if(t&&t.width>0&&t.height>0)return{width:Math.max(1,Math.round(t.width)),height:Math.max(1,Math.round(t.height))};let n=X(e.getAttribute(`width`)),r=X(e.getAttribute(`height`));if(n&&r)return{width:n,height:r};let i=e.getBoundingClientRect(),a=n??t?.width??(i.width>0?i.width:677),o=r??t?.height??(i.height>0?i.height:a*.75);if(t&&t.width>0&&t.height>0){let e=t.height/t.width;Math.abs(o/a-e)>.01&&(o=a*e)}return{width:Math.max(1,Math.round(a)),height:Math.max(1,Math.round(o))}}function sm(e){let{width:t,height:n}=om(e);return e.hasAttribute(`xmlns`)||e.setAttribute(`xmlns`,G),e.setAttribute(`width`,String(t)),e.setAttribute(`height`,String(n)),e.setAttribute(`preserveAspectRatio`,`xMidYMid meet`),{width:t,height:n}}function cm(e){e.setAttribute(`style`,`box-sizing: border-box; width: 100%; margin: 0; padding: 0;`)}var lm=`<<< 左右滑动看更多 >>>`;function um(e,t=lm){let n=Number.parseFloat(e.getAttribute(`width`)??`0`),r=Number.parseFloat(e.getAttribute(`height`)??`0`);if(n<=677)return;let i=e.parentNode;if(!i)return;let a=document.createElement(`section`);a.setAttribute(`data-ignore-width`,``),a.setAttribute(`style`,`box-sizing: border-box; width: 100%; margin: 0; padding: 0;`);let o=document.createElement(`section`);o.setAttribute(`data-ignore-width`,``),o.setAttribute(`style`,`overflow-x: scroll; overflow-y: hidden; -webkit-overflow-scrolling: touch; white-space: nowrap; width: 100%;${r>0?` height: ${r}px;`:``}`);let s=document.createElement(`section`);s.setAttribute(`data-ignore-width`,``),s.setAttribute(`style`,`display: inline-block; width: ${n}px;${r>0?` height: ${r}px;`:``} vertical-align: top;`);let c=document.createElement(`p`);c.setAttribute(`style`,`font-size: 14px; color: #999; text-align: center; margin-top: 5px; margin-bottom: 0; white-space: normal;`),c.textContent=t.trim()||lm,am(e,n,r,`scroll`),i.insertBefore(a,e),s.appendChild(e),o.appendChild(s),a.appendChild(o),a.appendChild(c)}function dm(e){let t=(e.getAttribute(`style`)??``).match(/max-width:\s*([\d.]+)px/i);if(!t)return null;let n=Number.parseFloat(t[1]);return Number.isFinite(n)&&n>0?n:null}function eh(e){let t=rp(e.getAttribute(`viewBox`)),n=dm(e),r=X(e.getAttribute(`width`)),i=n??t?.width??r??677,a=t&&t.width>0?i*(t.height/t.width):X(e.getAttribute(`height`))??i*.75;return i>677&&(a=677/i*a,i=677),{width:Math.max(1,Math.round(i)),height:Math.max(1,Math.round(a))}}function th(e){let t=eh(e);return e.hasAttribute(`xmlns`)||e.setAttribute(`xmlns`,G),e.setAttribute(`width`,String(t.width)),e.setAttribute(`height`,String(t.height)),e.setAttribute(`preserveAspectRatio`,`xMidYMid meet`),t}function nh(e){let t=e.getBoundingClientRect(),n=rp(e.getAttribute(`viewBox`)),r=X(e.getAttribute(`width`)),i=X(e.getAttribute(`height`)),a=t.width>0?t.width:r??n?.width??677,o=t.height>0?t.height:i??n?.height??a*.75;if(n&&n.width>0&&n.height>0){let e=n.height/n.width;t.width<=0&&!r?(a=n.width,o=n.height):Math.abs(o/a-e)>.01&&(o=a*e)}return a>677&&(o=677/a*o,a=677),{width:Math.max(1,Math.round(a)),height:Math.max(1,Math.round(o))}}var rh=9,ih={alphabetic:``,central:`0.35em`,middle:`0.35em`,hanging:`-0.55em`,ideographic:`0.18em`,"text-before-edge":`-0.85em`,"text-after-edge":`0.15em`};function ah(e){e.querySelectorAll(`text, tspan`).forEach(e=>{let t=e.getAttribute(`dominant-baseline`);if(!t)return;e.removeAttribute(`dominant-baseline`);let n=ih[t];if(!n||e.getAttribute(`dy`))return;let r=sh(e.getAttribute(`font-size`)||window.getComputedStyle(e).fontSize||`16`)?.n??16,i=Number.parseFloat(n);Number.isFinite(i)&&e.setAttribute(`dy`,String(Math.round(r*i*10)/10))})}function oh(e,t=!1){return t||e.closest(`.mermaid-diagram`)!=null}function sh(e){let t=e.trim().match(/^(-?[\d.]+)(px|pt|em|rem|%)?$/i);if(!t)return null;let n=Number.parseFloat(t[1]);return!Number.isFinite(n)||n<=0?null:{n,unit:(t[2]||``).toLowerCase()}}function ch(e){let t=sh(e);if(!t||t.unit===`%`||t.unit===`em`||t.unit===`rem`)return null;let n=Math.max(rh,Math.round(t.n*10)/10);return t.unit?`${n}${t.unit}`:String(n)}function lh(e){let t=document.createRange();if(typeof t.getClientRects!=`function`)return null;let n=[],r=!1,i=!1,a=(e,t)=>{let r=n[n.length-1];i||!r||Math.abs(r.top-t)>4?(n.push({top:t,text:e}),i=!1):r.text+=e},o=e=>{if(e.nodeType===Node.TEXT_NODE){let i=e.textContent??``;for(let o=0;o<i.length;o++){t.setStart(e,o),t.setEnd(e,o+1);let s=t.getClientRects()[0];s&&s.height>0?(r=!0,a(i[o],s.top)):a(i[o],n[n.length-1]?.top??0)}}else if(e.nodeType===Node.ELEMENT_NODE){if(e.localName===`br`)i=!0;else for(let t of e.childNodes)o(t)}};try{o(e)}catch{return null}if(!r)return null;let s=n.map(e=>e.text.replace(/\u00A0/g,` `).trim()).filter(Boolean);return s.length>0?s:null}function uh(e){let t=lh(e);if(t)return t;let n=e.innerHTML;if(/<br\s*\/?>/i.test(n))return n.split(/<br\s*\/?>/i).map(e=>e.replace(/<[^>]+>/g,``).replace(/&nbsp;/gi,` `).trim()).filter(Boolean);let r=(e.textContent||``).replace(/\u00A0/g,` `),i=r.split(/\n/).map(e=>e.trim()).filter(Boolean);if(i.length)return i;let a=r.replace(/\s+/g,` `).trim();return a?[a]:[]}function dh(e){if(!e)return{x:0,y:0};let t=e.match(/translate\(\s*([-\d.eE]+)(?:[\s,]+([-\d.eE]+))?\s*\)/);return t?{x:Number.parseFloat(t[1])||0,y:Number.parseFloat(t[2]||`0`)||0}:null}function eg(e,t){let n=0;for(let r of e)n+=/[\u1100-\uD7FF\uF900-\uFAFF]/.test(r)?t:t*.55;return n}function tg(e){if(!e)return!0;let t=e.trim().toLowerCase();return t===``||t===`transparent`||t===`none`||/^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/.test(t)}function ng(e){let t=(e.getAttribute(`style`)??``).match(/(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/i)?.[1]?.trim();if(t&&!tg(t)&&q(t))return t;try{let t=window.getComputedStyle(e).backgroundColor;if(t&&!tg(t)&&q(t))return t}catch{}return`#e8e8e8`}function rg(e){let t=Array.from(e.querySelectorAll(`g.edgeLabel`));if(t.length<2)return;let n=t.map(e=>{let t=dh(e.getAttribute(`transform`))??{x:0,y:0},n=e.querySelector(`text`),r=sh(n?.getAttribute(`font-size`)||`16`)?.n??16,i=e.querySelector(`rect`),a=Number.parseFloat(i?.getAttribute(`width`)??`0`)||0,o=(n?.textContent??``).replace(/\s+/g,` `).trim(),s=a>0?a:Math.max(16,eg(o,r));return{el:e,x:t.x,y:t.y,halfW:s/2}});for(let e=0;e<n.length;e++)for(let t=e+1;t<n.length;t++){let r=n[e],i=n[t],a=i.x-r.x,o=i.y-r.y,s=Math.hypot(a,o),c=r.halfW+i.halfW+8;if(s>=c)continue;let l=1,u=0;s>=1&&(Math.abs(a)>=Math.abs(o)?(l=a/s,u=0):(l=0,u=o/s));let d=(c-s)/2;ig(r,-l*d,-u*d),ig(i,l*d,u*d)}}function ig(e,t,n){e.x+=t,e.y+=n;let r=e.el.getAttribute(`transform`)??``;/translate\(/.test(r)?e.el.setAttribute(`transform`,r.replace(/translate\(\s*([-\d.eE]+)(?:[\s,]+([-\d.eE]+))?\s*\)/,`translate(${ag(e.x)}, ${ag(e.y)})`)):e.el.setAttribute(`transform`,`translate(${ag(e.x)}, ${ag(e.y)})${r?` ${r}`:``}`)}function ag(e){return Math.round(e*10)/10}function og(e,t=!1){oh(e,t)&&(e.querySelectorAll(`foreignObject`).forEach(e=>{let t=uh(e);if(t.length===0){e.remove();return}let n=Number.parseFloat(e.getAttribute(`x`)??`0`)||0,r=Number.parseFloat(e.getAttribute(`y`)??`0`)||0,i=Number.parseFloat(e.getAttribute(`width`)??`0`)||0,a=Number.parseFloat(e.getAttribute(`height`)??`0`)||0,o=e.querySelector(`[style], section, div, span, p`)??e,s=df(o)||Y(o,`fill`)||window.getComputedStyle(o).color||`#333333`,c=sh(Y(o,`font-size`)||window.getComputedStyle(o).fontSize||`16`)?.n??16,l=`${o.getAttribute(`style`)??``} ${window.getComputedStyle(o).textAlign}`,u=/center/i.test(l)&&i>0,d=e.closest(`.edgeLabel`)!=null,f=e.getAttribute(`transform`),p=document.createElementNS(G,`text`),m=u?n+i/2:n,h=r+(a>0?Math.min(c,a*.8):c*.8);if(p.setAttribute(`x`,String(m)),p.setAttribute(`y`,String(h)),p.setAttribute(`fill`,q(s)?s:`#333333`),p.setAttribute(`stroke`,`none`),p.setAttribute(`font-size`,String(c)),p.setAttribute(`text-anchor`,u?`middle`:`start`),t.length===1)p.textContent=t[0];else{let e=ag(function(e,t){let n=sh(window.getComputedStyle(e).lineHeight);return n?.unit===`px`?n.n:t*1.2}(o,c));t.forEach((t,n)=>{let r=document.createElementNS(G,`tspan`);r.setAttribute(`x`,String(m)),r.setAttribute(`dy`,n===0?`0`:String(e)),r.setAttribute(`fill`,q(s)?s:`#333333`),r.textContent=t,p.appendChild(r)})}let g=e.parentNode;if(!g){e.remove();return}let _=d&&i>0&&a>0;if(!f&&!_){g.replaceChild(p,e);return}let v=document.createElementNS(G,`g`);if(f&&v.setAttribute(`transform`,f),_){let e=document.createElementNS(G,`rect`);e.setAttribute(`x`,String(n)),e.setAttribute(`y`,String(r)),e.setAttribute(`width`,String(i)),e.setAttribute(`height`,String(a)),e.setAttribute(`fill`,ng(o)),e.setAttribute(`stroke`,`none`),v.appendChild(e)}v.appendChild(p),g.replaceChild(v,e)}),rg(e))}function sg(e,t=!1){oh(e,t)&&e.querySelectorAll(`text, tspan`).forEach(e=>{let t=e.getAttribute(`font-size`);if(t){let n=ch(t);n&&e.setAttribute(`font-size`,n);return}let n=e.getAttribute(`style`);n&&/font-size/i.test(n)&&e.setAttribute(`style`,n.replace(/(^|;)\s*font-size\s*:\s*([^;]*)/gi,(e,t,n)=>{let r=ch(n);return r?`${t} font-size: ${r}`:e}))})}function cg(e){e.querySelectorAll(`[clip-path], [clipPath]`).forEach(e=>{e.removeAttribute(`clip-path`),e.removeAttribute(`clipPath`)}),e.querySelectorAll(`style`).forEach(e=>e.remove()),e.querySelectorAll(`defs`).forEach(e=>e.remove()),e.querySelectorAll(`linearGradient, radialGradient, filter, clipPath, mask, pattern, symbol`).forEach(e=>e.remove()),e.querySelectorAll(`*`).forEach(e=>{e.removeAttribute(`id`),e.removeAttribute(`class`)}),e.removeAttribute(`id`),e.removeAttribute(`class`)}function lg(e,t){let n=Array.from(e.querySelectorAll(`svg`));if(n.length===0)return;let r=document.createElement(`div`);r.style.cssText=`position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;width:677px;`,document.body.appendChild(r);try{for(let e of n){if(ap(e))continue;let n=e.parentElement,i=e.nextSibling,a=oh(e),o=ip(e);r.appendChild(e),t(e,{mermaid:a,plantuml:o}),n&&n.insertBefore(e,i)}}finally{r.remove()}}function ug(e){lg(e,(e,{mermaid:t})=>{cf(e),sf(e),tp(e),og(e,t),ah(e)})}function dg(e,t){let n=t?.plantuml??ip(e),r=t?.mermaid??oh(e);if(function(e){let t=e.querySelector(`defs`),n=t?od(t):new Map;e.querySelectorAll(`path, line, polyline`).forEach(t=>{tf(e,t,n)})}(e),cf(e),sf(e),tp(e),og(e,r),np(e),function(e){tm(e)||dp(e),e.querySelectorAll(`*`).forEach(e=>{tm(e)||dp(e)})}(e),ah(e),e.setAttribute(`overflow`,`visible`),e.querySelectorAll(`[style]`).forEach(e=>{let t=e.getAttribute(`style`);t&&/overflow\s*:\s*hidden/i.test(t)&&e.setAttribute(`style`,t.replace(/overflow\s*:\s*hidden/gi,`overflow: visible`))}),n){rm(e);let t=sm(e);t.width<=677&&am(e,t.width,t.height)}else r?(th(e),sg(e,!0)):function(e){let{width:t,height:n}=nh(e);e.hasAttribute(`xmlns`)||e.setAttribute(`xmlns`,G),e.setAttribute(`width`,String(t)),e.setAttribute(`height`,String(n))}(e);cg(e)}function e_(e,t){let n=[];lg(e,(e,{mermaid:t,plantuml:r})=>{dg(e,{plantuml:r,mermaid:t}),r&&n.push(e)});for(let e of n){let n=e.closest(`.plantuml-diagram`);n&&cm(n),um(e,t?.scrollHint)}}var t_={inlinePseudoElements:!0,preserveImportant:!0,resolveCSSVariables:!1};async function n_(e){let{default:t}=await y(async()=>{let{default:e}=await import(`./md-client-C8ze1kmo.js`);return{default:e}},__vite__mapDeps([31,2,32,33,30])),n=tu(e),r=[()=>t(n,t_),()=>t(n,{...t_,inlinePseudoElements:!1}),()=>t(n.replace(/font-family\s*:[^;}{]+;?/gi,``).replace(/\sfont-family\s*=\s*(["'])[\s\S]*?\1/gi,``).replace(/(?<!['"])\bOpen Sans\b(?!['"])/gi,`sans-serif`),{...t_,inlinePseudoElements:!1})];for(let e of r)try{return e()}catch(e){console.warn(`WeChat copy: juice failed, trying fallback`,e)}return n}async function r_(e){let t=document.getElementById(`output`);if(!t)return{html:``,plainText:``,hasPendingAsyncContent:!1};let n=rl(),r=ir(),i=nl(),a=lv(),o=r.getContent(),s=`light`,c=a.isDark;c&&n.render(o,{themeMode:s,force:!0,reusePlantUmlSvg:!0});let l=await V(void 0,{themeMode:s});try{let n=t.cloneNode(!0);ro(n),ug(n),await ca(n);let r=await id();r&&(n.innerHTML=r+n.innerHTML),eu(n),n.innerHTML=ru(await n_(n.innerHTML)),su(n),n.innerHTML=n.innerHTML.replace(/([^-])top:(.*?)em/g,`$1transform: translateY($2em)`).replace(/hsl\(var\(--foreground\)\)/g,`#3f3f3f`).replace(/var\(--blockquote-background\)/g,`#f7f7f7`).replace(/var\(--md-primary-color\)/g,e).replace(/var\(--md-font-family\)/g,i.fontFamily).replace(/var\(--md-font-size\)/g,i.fontSize).replace(/var\(--md-line-height\)/g,i.lineHeight).replace(/var\(--md-block-spacing\)/g,i.blockSpacing).replace(/--md-primary-color:.+?;/g,``).replace(/--md-font-family:.+?;/g,``).replace(/--md-font-size:.+?;/g,``).replace(/--md-line-height:.+?;/g,``).replace(/--md-block-spacing:.+?;/g,``).replace(/--md-link-color:.+?;/g,``).replace(/--md-blockquote-background:.+?;/g,``).replace(/<span class="nodeLabel"([^>]*)><p[^>]*>(.*?)<\/p><\/span>/g,`<span class="nodeLabel"$1>$2</span>`).replace(/<span class="edgeLabel"([^>]*)><p[^>]*>(.*?)<\/p><\/span>/g,`<span class="edgeLabel"$1>$2</span>`),nu(n);let a=cu(),o=cu();return n.insertBefore(a,n.firstChild),n.appendChild(o),lu(n),e_(n,{scrollHint:v(`store.render.sliderHint`)}),em(n),ou(n),{html:n.innerHTML,plainText:n.textContent||``,hasPendingAsyncContent:!l}}finally{c&&n.render(o,{themeMode:`dark`,force:!0})}}var Z=`[data-png-export-host]`,i_=`png-export-root`;function Q(e,t){for(let[n,r]of Object.entries(t))e.style.setProperty(n,r,`important`)}function a_(e){Q(e,{width:`100%`,maxWidth:`100%`,tableLayout:`fixed`}),e.querySelectorAll(`th, td`).forEach(e=>{Q(e,{wordBreak:`break-word`,whiteSpace:`normal`,overflowWrap:`anywhere`})})}function o_(e){e.querySelectorAll(`.code-scroll`).forEach(e=>{Q(e,{overflow:`visible`}),e.querySelectorAll(`div`).forEach(e=>{Q(e,{whiteSpace:`pre-wrap`,wordBreak:`break-all`,minWidth:`auto`,maxWidth:`100%`})})}),e.querySelectorAll(`pre.code__pre, .hljs.code__pre`).forEach(e=>{Q(e,{overflow:`visible`})}),e.querySelectorAll(`pre.code__pre > code, .hljs.code__pre > code`).forEach(e=>{Q(e,{overflow:`visible`,whiteSpace:`pre-wrap`,wordBreak:`break-all`,minWidth:`auto`,maxWidth:`100%`})}),e.querySelectorAll(`pre section, code section`).forEach(e=>{Q(e,{overflow:`visible`})})}function s_(e){e.querySelectorAll(`table.preview-table`).forEach(e=>{let t=e.parentElement;t?.tagName===`SECTION`&&Q(t,{overflow:`visible`,maxWidth:`100%`}),a_(e)}),e.querySelectorAll(`section`).forEach(e=>{(function(e){let t=e.getAttribute(`style`)??``;return/overflow(?:-x)?:\s*(?:auto|scroll)/.test(t)})(e)&&e.querySelector(`table`)&&(Q(e,{overflow:`visible`}),e.querySelectorAll(`table`).forEach(a_))}),o_(e)}function c_(e,t){return e.split(`
`).map(e=>{let n=e.trimStart();if(!n||n.startsWith(`/*`))return e;let r=n.match(/^([^{]+)\{/);if(!r)return e;let i=r[1].trim(),a=i.split(`,`).map(e=>`${t} ${e.trim()}`).join(`, `);return e.replace(i,a)}).join(`
`)}var l_=`
  section:has(> table.preview-table) { overflow: visible !important; }
  table.preview-table { width: 100% !important; max-width: 100% !important; table-layout: fixed !important; }
  table.preview-table th, table.preview-table td { word-break: break-word !important; white-space: normal !important; overflow-wrap: anywhere !important; }
  section[style*="overflow-x: auto"], section[style*="overflow: auto"] { overflow: visible !important; }
  section[style*="overflow-x: auto"] table, section[style*="overflow: auto"] table { width: 100% !important; max-width: 100% !important; table-layout: fixed !important; }
  section[style*="overflow-x: auto"] th, section[style*="overflow-x: auto"] td, section[style*="overflow: auto"] th, section[style*="overflow: auto"] td { word-break: break-word !important; white-space: normal !important; overflow-wrap: anywhere !important; }
  pre.code__pre, .hljs.code__pre, pre.code__pre > code, .hljs.code__pre > code, .code-scroll, pre section, code section { overflow: visible !important; }
  pre.code__pre > code, .code-scroll, .code-scroll > div { white-space: pre-wrap !important; word-break: break-all !important; min-width: auto !important; max-width: 100% !important; }
`,u_=l_.trim(),d_=`
  ${Z} .preview {
    position: relative;
    margin: 0 auto;
    padding: 20px;
    font-size: 14px;
    box-sizing: border-box;
    word-wrap: break-word;
  }

  ${Z} .preview table {
    margin-bottom: 10px;
    border-collapse: collapse;
    display: table;
    min-width: 100%;
  }
`;async function e1(){let e=document.querySelector(`#md-theme`);if(!e?.textContent)return``;let t=document.documentElement.classList.contains(`dark`),n=[`<style>${t?`${Z} { --foreground: 0 0% 98%; --blockquote-background: #212121; }`:`${Z} { --foreground: 0 0% 3.9%; --blockquote-background: #f7f7f7; }`}</style>`,`<style>${d_}</style>`,`<style>${function(e){let t=`${Z} .${i_}`,n=e;return n=n.replace(/#output\s*\{/g,`${t} {`),n=n.replace(/#output\s+/g,`${t} `),n=n.replace(/^#output\s*/gm,`${t} `)}(e.textContent)}</style>`,`<style>${function(e){return c_(l_,e).trim()}(Z)}</style>`],r=document.querySelector(`#hljs`);if(r)try{let e=await(await fetch(r.href)).text();n.push(`<style>@scope (${Z}) { ${e} }</style>`)}catch{}return t&&document.getElementById(`output-wrapper`)?.classList.contains(`output_night`)&&n.push(`<style>${Z} .output_night .preview { background-color: #191919; }</style>`),n.join(``)}function t1(e){let t=document.querySelector(`#output`);if(!t)return``;let n=t.cloneNode(!0);return n.querySelectorAll(`.diagram-download-bar`).forEach(e=>e.remove()),M(n,e?.themeMode?{themeMode:e.themeMode}:void 0),tr(n),e?.staticLayout&&s_(n),n.innerHTML}async function n1(e=`untitled`){await V();let t=t1({staticLayout:!0}),n=await id();B(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${z(e)}</title>
  <style>${uu}</style>
  ${n}
  <style>${u_}</style>
</head>
<body>
  <div style="width: 750px; margin: auto; padding: 20px;">
    ${t}
  </div>
</body>
</html>`,`${z(e)}.html`,`text/html`)}async function r1(e,t=`untitled`){let n=z(t);B(await ln(e),`${n}.html`,`text/html`)}var $={showPageNumbers:!0,pageNumberFormat:`nOfM`,pageNumberPosition:`bottomRight`,showTitleHeader:!0,showSiteFooter:!0,margins:`default`},i1=new Set([`nOfM`,`n`]),a1=new Set([`bottomLeft`,`bottomCenter`,`bottomRight`]),o1=new Set([`compact`,`default`,`comfortable`]),s1={compact:`1cm`,default:`1.5cm 1cm 2cm 1cm`,comfortable:`2cm 1.5cm 2.5cm 1.5cm`},c1=`0.5cm`,l1=`https://md.doocs.org`;function u1(e=window.location){return e.protocol===`http:`||e.protocol===`https:`?e.origin:l1}var d1={bottomLeft:`@bottom-left`,bottomCenter:`@bottom-center`,bottomRight:`@bottom-right`},e0=[`@bottom-left`,`@bottom-center`,`@bottom-right`],t0=[`@top-left-corner`,`@top-left`,`@top-center`,`@top-right`,`@top-right-corner`,`@bottom-left-corner`,`@bottom-left`,`@bottom-center`,`@bottom-right`,`@bottom-right-corner`,`@left-top`,`@left-middle`,`@left-bottom`,`@right-top`,`@right-middle`,`@right-bottom`];function n0(e){let t=s1[e].trim().split(/\s+/);return t.length===1?{top:t[0],right:t[0],bottom:t[0],left:t[0]}:t.length===2?{top:t[0],right:t[1],bottom:t[0],left:t[1]}:t.length===3?{top:t[0],right:t[1],bottom:t[2],left:t[1]}:{top:t[0],right:t[1],bottom:t[2],left:t[3]}}function r0({top:e,right:t,bottom:n,left:r}){return e===t&&t===n&&n===r?e:e===n&&t===r?`${e} ${t}`:`${e} ${t} ${n} ${r}`}function i0(e,t,n=``){return`
      ${e} {
        content: ${t};${n}
      }`}function a0(e){for(let t of e0)if(t!==e)return t;return null}function o0(e){let t=e??{};return{showPageNumbers:typeof t.showPageNumbers==`boolean`?t.showPageNumbers:$.showPageNumbers,pageNumberFormat:i1.has(t.pageNumberFormat)?t.pageNumberFormat:$.pageNumberFormat,pageNumberPosition:a1.has(t.pageNumberPosition)?t.pageNumberPosition:$.pageNumberPosition,showTitleHeader:typeof t.showTitleHeader==`boolean`?t.showTitleHeader:$.showTitleHeader,showSiteFooter:typeof t.showSiteFooter==`boolean`?t.showSiteFooter:$.showSiteFooter,margins:o1.has(t.margins)?t.margins:$.margins}}function s0(e,t,n=u1()){let r=o0(e),i=z(t),a=n.replace(/\\/g,`\\\\`).replace(/"/g,`\\"`),o=n0(r.margins),s=r.showPageNumbers?d1[r.pageNumberPosition]:null,c=r.showSiteFooter?a0(s):null,l=r.showTitleHeader,u=!!(s||c),d=o.left,f={top:l?o.top:d,right:o.right,bottom:u?o.bottom:d,left:o.left},p=new Map;if(r.showTitleHeader&&p.set(`@top-center`,i0(`@top-center`,`"${i}"`,`
        font-size: 12px;
        color: #666;
        vertical-align: bottom;
        padding-bottom: ${c1};`)),c&&p.set(c,i0(c,`"${a}"`,`
        font-size: 10px;
        color: #999;
        vertical-align: top;
        padding-top: ${c1};
        white-space: nowrap;`)),r.showPageNumbers&&s){let e=r.pageNumberFormat===`n`?v(`store.pdf.pageFooterN`):v(`store.pdf.pageFooter`);p.set(s,i0(s,`"${e}"`,`
        font-size: 10px;
        color: #999;
        vertical-align: top;
        padding-top: ${c1};
        white-space: nowrap;`))}let m=t0.map(e=>p.get(e)||function(e,t){return i0(e,`""`,t?`
        width: 0;
        max-width: 0;
        padding: 0;
        margin: 0;
        overflow: hidden;`:``)}(e,e0.includes(e)&&!!(c||s)));return`
    @page {
      margin: ${r0(f)};${m.join(``)}
    }

    html, body {
      margin: 0;
    }`}async function c0(e=`untitled`,t){await V();let n=t1({staticLayout:!0}),r=await id(),i=`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${z(e)}</title>
  <style>${uu}</style>
  ${r}
  <style>${u_}</style>
  <style>
    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    ${s0(o0(t),e,u1())}
  </style>
</head>
<body>
  <div style="width: 100%; max-width: 750px; margin: auto;">
    ${n}
  </div>
</body>
</html>`,a=new Blob([i],{type:`text/html`}),o=URL.createObjectURL(a),s=document.createElement(`iframe`);s.style.cssText=`position:fixed;width:0;height:0;top:-9999px;left:-9999px;border:none;`,s.src=o,document.body.appendChild(s);let c=()=>{URL.revokeObjectURL(o),s.parentNode&&document.body.removeChild(s)};s.onload=()=>{s.contentWindow?.focus(),s.contentWindow?.print(),setTimeout(c,500)},s.onerror=()=>{c()},setTimeout(c,5e3)}async function l0(e){let t=document.getElementById(`output`);if(!t)return null;let n=document.documentElement.classList.contains(`dark`)&&document.getElementById(`output-wrapper`)?.classList.contains(`output_night`),r=e===`mobile`?`375px`:`750px`,i=document.createElement(`div`);i.setAttribute(`data-png-export-host`,``),i.style.cssText=`position:fixed;left:-99999px;top:0;z-index:-1;visibility:visible;pointer-events:none;`,i.innerHTML=await e1();let a=document.createElement(`div`);a.className=n?`output_night`:``,a.style.width=r;let o=document.createElement(`div`);o.className=`preview border-x shadow-xl mx-auto`,o.style.width=r,o.style.margin=`0`;let s=t.cloneNode(!0);return s.removeAttribute(`id`),s.classList.add(i_),s.style.width=`100%`,s.querySelectorAll(`.diagram-download-bar`).forEach(e=>e.remove()),ro(s),s_(s),o.appendChild(s),a.appendChild(o),i.appendChild(a),document.body.appendChild(i),{el:o,content:s,cleanup:()=>i.remove()}}function u0(){return{backgroundColor:document.documentElement.classList.contains(`dark`)&&document.getElementById(`output-wrapper`)?.classList.contains(`output_night`)?`#191919`:`#fff`,skipFonts:!0,pixelRatio:Math.max(window.devicePixelRatio||1,2),style:{margin:`0`}}}async function d0(e=`untitled`,t){await V();let n=await l0(t.previewDevice);if(n)try{await la(100);let{toPng:t}=await y(async()=>{let{toPng:e}=await import(`./md-es-WodVhSbW.js`);return{toPng:e}},[]);B(await t(n.el,u0()),`${z(e)}.png`,`image/png`)}finally{n.cleanup()}}var ev=[2e3,4e3,6e3,8e3],tv=4e3;function nv(e,t){if(e.length===0)return[];let n=[],r=[],i=e[0].top;for(let a=0;a<e.length;a++)e[a].bottom-i>t&&r.length>0&&(n.push(r),r=[],i=e[a].top),r.push(a);return r.length>0&&n.push(r),n}function rv(e){return e.map(e=>{let t=e.getBoundingClientRect();return{top:t.top,bottom:t.bottom}})}function iv(e){let t=e;for(;t.children.length===1;){let e=t.firstElementChild;if(e.tagName!==`SECTION`&&e.tagName!==`DIV`)break;t=e}return t}function av(e){return Array.from(e.children).filter(e=>{let t=e.getBoundingClientRect();return t.width>0||t.height>0})}async function ov(e,t){let{zip:n}=await y(async()=>{let{zip:e}=await import(`./md-browser-KBTZAFNc.js`).then(e=>e.t);return{zip:e}},__vite__mapDeps([14,2])),r={},i=String(e.length).length;for(let n=0;n<e.length;n++){let a=String(n+1).padStart(i,`0`);r[`${t}-${a}.png`]=new Uint8Array(await e[n].arrayBuffer())}let a=await new Promise((e,t)=>n(r,(n,r)=>n?t(n):e(r))),o=URL.createObjectURL(new Blob([a],{type:`application/zip`}));try{B(o,`${t}.zip`,`application/zip`)}finally{URL.revokeObjectURL(o)}}function sv(e,t){let n=URL.createObjectURL(e);try{B(n,`${t}.png`,`image/png`)}finally{URL.revokeObjectURL(n)}}async function cv(e=`untitled`,t){await V();let n=await l0(t.previewDevice);if(!n)return 0;try{await la(100);let r=av(iv(n.content));if(r.length===0)return 0;let i=nv(rv(r),t.maxSegmentHeight),a=u0(),{toBlob:o}=await y(async()=>{let{toBlob:e}=await import(`./md-es-WodVhSbW.js`);return{toBlob:e}},[]),s=r.map(e=>e.style.display),c=[];try{for(let e=0;e<i.length;e++){let l=new Set(i[e]);r.forEach((e,t)=>{e.style.display=l.has(t)?s[t]:`none`});let u=await o(n.el,a);u&&c.push(u),t.onProgress?.(e+1,i.length)}}finally{r.forEach((e,t)=>{e.style.display=s[t]})}if(c.length===0)return 0;let l=z(e);return c.length===1?sv(c[0],l):await ov(c,l),c.length}finally{n.cleanup()}}var lv=c(`ui`,()=>{let e=cn(),t=j(e),n=m.reactive(`showAIToolbox`,!0),i=j(n),a=m.reactive(`hasShownAIToolboxHint`,!1),s=m.reactive(g(`is_open_right_slider`),!1),c=m.reactive(g(`is_open_post_slider`),!1),l=m.reactive(g(`is_open_folder_panel`),!1),u=m.reactive(g(`is_open_emoji_manager`),!1),d=j(u),p=m.reactive(`isMobile`,!1),h=m.reactive(`viewMode`,`split`),_=m.reactive(`previewDevice`,`mobile`),v=m.reactive(g(`enableImageReupload`),!1),y=j(v),b=m.reactive(g(`enableScrollSync`),!0),x=j(b),S=m.reactive(g(`copyMode`),`txt`),C=o(0),w=o(`txt`),T=m.reactive(`isShowCssEditor`,!1),E=j(T),D=o(!1),ee=o(!1),te=j(ee),O=o(!1),ne=o(``),re=o(!0),ie=o(null),ae=o(!1),oe=j(ae),se=o(null),ce=o(!1),le=j(ce),ue=o(null),de=o(!1),et=j(de),tt=o(!1),nt=j(tt),rt=o(!1),it=o(`theme`),at=o(`discover`),ot=o(!1),st=j(ot),ct=o(!1),lt=j(ct),ut=o(!1),dt=o(`create`),k=o(!1),en=m.reactive(`pdfExportOptions`,{...$}),tn=o(!1),nn=j(tn),A=o(!1),rn=j(A),an=o(!1),on=j(an),sn=o(!1),ln=j(sn),un=o(!1),dn=j(un),er=o(!1),tr=j(er),nr=o(!1),rr=j(nr),M=o(null),N=o(!1),P=o(!1),ir=o(!1),ar=o();function F(){N.value=!1,P.value=!1,ir.value=!1,ar.value=void 0}let or=o(null),I=o(0),sr=!1;function L(){let e=p.value;p.value=window.innerWidth<=768,!e&&p.value&&h.value===`split`?(h.value=`edit`,sr=!0):e&&!p.value&&sr&&(h.value=`split`,sr=!1)}return r(()=>{L(),window.addEventListener(`resize`,L)}),f(()=>{window.removeEventListener(`resize`,L)}),{isDark:e,showAIToolbox:n,hasShownAIToolboxHint:a,isOpenRightSlider:s,isOpenPostSlider:c,isMobile:p,viewMode:h,previewDevice:_,isOpenFolderPanel:l,isOpenEmojiManager:u,enableImageReupload:v,enableScrollSync:b,copyMode:S,copyRequest:C,copyRequestMode:w,requestCopy:function(e){w.value=e,C.value+=1},isShowCssEditor:T,toggleShowCssEditor:E,isShowTableEditDialog:D,openTableEditDialog:function(){D.value=!0},closeTableEditDialog:function(){D.value=!1},isShowUploadImgDialog:ee,toggleShowUploadImgDialog:te,isShowFormulaEditorDialog:O,formulaEditorValue:ne,formulaEditorDisplayMode:re,formulaEditorSourceRaw:ie,openFormulaEditor:function(e={}){ne.value=e.value??``,re.value=e.displayMode??!0,ie.value=e.sourceRaw??null,O.value=!0},closeFormulaEditor:function(){O.value=!1,ne.value=``,re.value=!0,ie.value=null},isShowImportMdDialog:ae,toggleShowImportMdDialog:oe,importMdOpenUrl:se,isShowLocalImageUpload:ce,toggleShowLocalImageUpload:le,localImageUploadData:ue,isShowTemplateDialog:de,toggleShowTemplateDialog:et,isShowComponentDialog:tt,toggleShowComponentDialog:nt,isShowMarketplaceDialog:rt,marketplaceDialogTab:it,marketplaceDialogView:at,openMarketplaceDialog:function(e){e?.tab,it.value=`theme`,at.value=e?.view??`discover`,rt.value=!0},isShowSyncDialog:ot,toggleShowSyncDialog:st,isShowAccountDialog:ct,toggleShowAccountDialog:lt,isShowShareDialog:ut,shareDialogInitialTab:dt,openShareDialog:function(e){dt.value=e?.tab??`create`,ut.value=!0},isShowPdfExportDialog:k,openPdfExportDialog:function(){en.value=o0(en.value),k.value=!0},pdfExportOptions:en,isShowAboutDialog:tn,toggleShowAboutDialog:nn,isShowFundDialog:A,toggleShowFundDialog:rn,isShowMarkdownHelpDialog:an,toggleShowMarkdownHelpDialog:on,isShowEditorStateDialog:sn,toggleShowEditorStateDialog:ln,isShowPreferencesDialog:un,toggleShowPreferencesDialog:dn,isShowKeyboardShortcutsDialog:er,toggleShowKeyboardShortcutsDialog:tr,isShowCommandPalette:nr,toggleShowCommandPalette:rr,componentDialogTarget:M,openComponentDialogWithTarget:function(e){M.value=e,tt.value=!0},aiDialogVisible:N,toggleAIDialog:function(e){let t=e??!N.value;t&&F(),N.value=t},aiImageDialogVisible:P,toggleAIImageDialog:function(e){let t=e??!P.value;t&&F(),P.value=t},aiVideoDialogVisible:ir,videoReference:ar,openVideo:function(e=``,t=``){F(),e&&(ar.value={image:e,prompt:t}),ir.value=!0},closeAIPanel:F,searchTabRequest:or,openSearchTab:function(e=``,t=!1,n=!1){or.value={word:e,showReplace:t,findInSelection:n}},clearSearchTabRequest:function(){or.value=null},goToLineRequest:I,requestGoToLine:function(){I.value++},toggleDark:t,toggleAIToolbox:i,toggleImageReupload:y,toggleScrollSync:x,toggleShowEmojiManager:d,setViewMode:function(e){h.value=e},setPreviewDevice:function(e){_.value=e},togglePreviewDevice:function(){_.value=_.value===`desktop`?`mobile`:`desktop`}}});export{ni as $,nc as A,ro as B,ds as C,cs as D,tc as E,es as F,ra as G,la as H,ao as I,ea as J,oa as K,uo as L,is as M,ns as N,ec as O,ts as P,R as Q,co as R,us as S,ls as T,ia as U,V,aa as W,z as X,di as Y,oi as Z,tl as _,d0 as a,W as b,u1 as c,t1 as d,lr as et,r_ as f,nl as g,rl as h,cv as i,as as j,rc as k,n1 as l,td as m,tv as n,c0 as o,rd as p,B as q,ev as r,o0 as s,lv as t,r1 as u,uc as v,ss as w,os as x,cc as y,lo as z};