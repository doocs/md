import{t as e}from"./md-chunk-JWPE2WC7-qo9X49S-.js";import{a as t}from"./md-mermaid.core--GwYLwLE.js";import{i,m}from"./md-chunk-OWCVCYLK-CBVNhyiD.js";import{C,G as l,W as o,Y as s,_,a,b,c,f,v}from"./md-chunk-QDWOWVBQ-DR3ogyyF.js";import{t as y}from"./md-chunk-X3CZISLH-BwogowMg.js";import{n as h}from"./md-chunk-Y2CYZVJY-DsF7k-Jl.js";import{n}from"./md-mermaid-parser.core-r19Bwb7-.js";import{b as d,t as p}from"./md-d3-shape-CezdIOsQ.js";import{r}from"./md-d3-scale-B9ZyN1ro.js";var u=f.pie,x={sections:new Map,showData:!1,config:u},S=x.sections,g=x.showData,w=structuredClone(u),T={getConfig:h(()=>structuredClone(w),`getConfig`),clear:h(()=>{S=new Map,g=x.showData,a()},`clear`),setDiagramTitle:s,getDiagramTitle:C,setAccTitle:l,getAccTitle:v,setAccDescription:o,getAccDescription:_,addSection:h(({label:e,value:t})=>{if(t<0)throw Error(`"${e}" has invalid value: ${t}. Negative values are not allowed in pie charts. All slice values must be >= 0.`);S.has(e)||(S.set(e,t),y.debug(`added new section: ${e}, with value: ${t}`))},`addSection`),getSections:h(()=>S,`getSections`),setShowData:h(e=>{g=e},`setShowData`),getShowData:h(()=>g,`getShowData`)},E=h((t,i)=>{e(t,i),i.setShowData(t.showData),t.sections.map(i.addSection)},`populateDb`),D={parse:h(async e=>{let t=await n(`pie`,e);y.debug(t),E(t,T)},`parse`)},O=h(e=>`
  .pieCircle{
    stroke: ${e.pieStrokeColor};
    stroke-width : ${e.pieStrokeWidth};
    opacity : ${e.pieOpacity};
  }
  .pieCircle.highlighted{
    scale: 1.05;
    opacity: 1;
  }
  .pieCircle.highlightedOnHover:hover{
    transition-duration: 250ms;
    scale: 1.05;
    opacity: 1;
  }
  .pieOuterCircle{
    stroke: ${e.pieOuterStrokeColor};
    stroke-width: ${e.pieOuterStrokeWidth};
    fill: none;
  }
  .pieTitleText {
    text-anchor: middle;
    font-size: ${e.pieTitleTextSize};
    fill: ${e.pieTitleTextColor};
    font-family: ${e.fontFamily};
  }
  .slice {
    font-family: ${e.fontFamily};
    fill: ${e.pieSectionTextColor};
    font-size:${e.pieSectionTextSize};
    // fill: white;
  }
  .legend text {
    fill: ${e.pieLegendTextColor};
    font-family: ${e.fontFamily};
    font-size: ${e.pieLegendTextSize};
  }
`,`getStyles`),k=h(e=>{let t=[...e.values()].reduce((e,t)=>e+t,0),i=[...e.entries()].map(([e,t])=>({label:e,value:t})).filter(e=>e.value/t*100>=1);return d().value(e=>e.value).sort(null)(i)},`createPieArcs`),A={parser:D,db:T,renderer:{draw:h((e,C,l,o)=>{y.debug(`rendering pie chart
`+e);let s=o.db,_=b(),a=i(s.getConfig(),_.pie),f=t(C),v=f.append(`g`);v.attr(`transform`,`translate(225,225)`);let{themeVariables:h}=_,[n]=m(h.pieOuterStrokeWidth);n??=2;let d=a.legendPosition,u=a.textPosition,x=a.donutHole>0&&a.donutHole<=.9?a.donutHole:0,S=p().innerRadius(x*185).outerRadius(185),g=p().innerRadius(185*u).outerRadius(185*u),w=v.append(`g`);w.append(`circle`).attr(`cx`,0).attr(`cy`,0).attr(`r`,185+n/2).attr(`class`,`pieOuterCircle`);let T=s.getSections(),E=k(T),D=[h.pie1,h.pie2,h.pie3,h.pie4,h.pie5,h.pie6,h.pie7,h.pie8,h.pie9,h.pie10,h.pie11,h.pie12],O=0;T.forEach(e=>{O+=e});let A=E.filter(e=>(e.data.value/O*100).toFixed(0)!==`0`),j=r(D).domain([...T.keys()]);w.selectAll(`mySlices`).data(A).enter().append(`path`).attr(`d`,S).attr(`fill`,e=>j(e.data.label)).attr(`class`,e=>{let t=`pieCircle`;return a.highlightSlice===`hover`?t+=` highlightedOnHover`:a.highlightSlice===e.data.label&&(t+=` highlighted`),t}),w.selectAll(`mySlices`).data(A).enter().append(`text`).text(e=>(e.data.value/O*100).toFixed(0)+`%`).attr(`transform`,e=>`translate(`+g.centroid(e)+`)`).style(`text-anchor`,`middle`).attr(`class`,`slice`);let M=v.append(`text`).text(s.getDiagramTitle()).attr(`x`,0).attr(`y`,-200).attr(`class`,`pieTitleText`),N=[...T.entries()].map(([e,t])=>({label:e,value:t})),P=v.selectAll(`.legend`).data(N).enter().append(`g`).attr(`class`,`legend`);P.append(`rect`).attr(`width`,18).attr(`height`,18).style(`fill`,e=>j(e.label)).style(`stroke`,e=>j(e.label)),P.append(`text`).attr(`x`,22).attr(`y`,14).text(e=>s.getShowData()?`${e.label} [${e.value}]`:e.label);let F=Math.max(...P.selectAll(`text`).nodes().map(e=>e?.getBoundingClientRect().width??0)),I=450,L=490,R=N.length*22;switch(d){case`center`:P.attr(`transform`,(e,t)=>{let i=22*N.length/2,m=-F/2-22,C=t*22-i;return`translate(`+m+`,`+C+`)`});break;case`top`:I+=R,P.attr(`transform`,(e,t)=>`translate(${-F/2-22}, ${t*22-185})`),w.attr(`transform`,()=>`translate(0, ${R+22})`);break;case`bottom`:I+=R,P.attr(`transform`,(e,t)=>{let i=-F/2-22,m=t*22- -207;return`translate(`+i+`,`+m+`)`});break;case`left`:L+=22+F,P.attr(`transform`,(e,t)=>{let i=22*N.length/2;return`translate(-207,`+(t*22-i)+`)`}),w.attr(`transform`,()=>`translate(${F+18+4}, 0)`);break;default:L+=22+F,P.attr(`transform`,(e,t)=>{let i=22*N.length/2;return`translate(216,`+(t*22-i)+`)`})}let z=M.node()?.getBoundingClientRect().width??0,B=225-z/2,V=225+z/2,H=Math.min(0,B),U=Math.max(L,V)-H;f.attr(`viewBox`,`${H} 0 ${U} ${I}`),c(f,I,U,a.useMaxWidth)},`draw`)},styles:O};export{A as diagram};