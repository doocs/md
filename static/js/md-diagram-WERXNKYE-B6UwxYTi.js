import{t as e}from"./md-chunk-JWPE2WC7-qo9X49S-.js";import{a as t}from"./md-mermaid.core--GwYLwLE.js";import{i}from"./md-chunk-OWCVCYLK-CBVNhyiD.js";import{C,G as m,W as l,Y as o,_,a,c,f,v,y}from"./md-chunk-QDWOWVBQ-DR3ogyyF.js";import{t as p}from"./md-chunk-X3CZISLH-BwogowMg.js";import{n}from"./md-chunk-Y2CYZVJY-DsF7k-Jl.js";import{n as h}from"./md-mermaid-parser.core-r19Bwb7-.js";var g=f.packet,s=class{constructor(){this.packet=[],this.setAccTitle=m,this.getAccTitle=v,this.setDiagramTitle=o,this.getDiagramTitle=C,this.getAccDescription=_,this.setAccDescription=l}static{n(this,`PacketDB`)}getConfig(){let e=i({...g,...y().packet});return e.showBits&&(e.paddingY+=10),e}getPacket(){return this.packet}pushWord(e){e.length>0&&this.packet.push(e)}clear(){a(),this.packet=[]}},d=1e4,u=n((t,i)=>{e(t,i);let C=-1,m=[],l=1,{bitsPerRow:o}=i.getConfig();for(let{start:e,end:_,bits:a,label:c}of t.blocks){if(e!==void 0&&_!==void 0&&_<e)throw Error(`Packet block ${e} - ${_} is invalid. End must be greater than start.`);if((e??=C+1)!==C+1)throw Error(`Packet block ${e} - ${_??e} is not contiguous. It should start from ${C+1}.`);if(a===0)throw Error(`Packet block ${e} is invalid. Cannot have a zero bit field.`);for(_??=e+(a??1)-1,a??=_-e+1,C=_,p.debug(`Packet block ${e} - ${C} with label ${c}`);m.length<=o+1&&i.getPacket().length<d;){let[t,C]=b({start:e,end:_,bits:a,label:c},l,o);if(m.push(t),t.end+1===l*o&&(i.pushWord(m),m=[],l++),!C)break;({start:e,end:_,bits:a,label:c}=C)}}i.pushWord(m)},`populate`),b=n((e,t,i)=>{if(e.start===void 0)throw Error(`start should have been set during first phase`);if(e.end===void 0)throw Error(`end should have been set during first phase`);if(e.start>e.end)throw Error(`Block start ${e.start} is greater than block end ${e.end}.`);if(e.end+1<=t*i)return[e,void 0];let C=t*i-1,m=t*i;return[{start:e.start,end:C,label:e.label,bits:C-e.start},{start:m,end:e.end,label:e.label,bits:e.end-m}]},`getNextFittingBlock`),x={parser:{yy:void 0},parse:n(async e=>{let t=await h(`packet`,e),i=x.parser?.yy;if(!(i instanceof s))throw Error(`parser.parser?.yy was not a PacketDB. This is due to a bug within Mermaid, please report this issue at https://github.com/mermaid-js/mermaid/issues.`);p.debug(t),u(t,i)},`parse`)},S=n((e,i,C,m)=>{let l=m.db,o=l.getConfig(),{rowHeight:_,paddingY:a,bitWidth:f,bitsPerRow:v}=o,y=l.getPacket(),p=l.getDiagramTitle(),n=_+a,h=n*(y.length+1)-(p?0:_),g=f*v+2,s=t(i);s.attr(`viewBox`,`0 0 ${g} ${h}`),c(s,h,g,o.useMaxWidth);for(let[e,t]of y.entries())r(s,t,e,o);s.append(`text`).text(p).attr(`x`,g/2).attr(`y`,h-n/2).attr(`dominant-baseline`,`middle`).attr(`text-anchor`,`middle`).attr(`class`,`packetTitle`)},`draw`),r=n((e,t,i,{rowHeight:C,paddingX:m,paddingY:l,bitWidth:o,bitsPerRow:_,showBits:a,bitOrder:c})=>{let f=e.append(`g`),v=i*(C+l)+l,y=c===`descending`;for(let e of t){let t=e.end-e.start+1,i=e.start%_,l=(y?_-i-t:i)*o+1,c=t*o-m;if(f.append(`rect`).attr(`x`,l).attr(`y`,v).attr(`width`,c).attr(`height`,C).attr(`class`,`packetBlock`),f.append(`text`).attr(`x`,l+c/2).attr(`y`,v+C/2).attr(`class`,`packetLabel`).attr(`dominant-baseline`,`middle`).attr(`text-anchor`,`middle`).text(e.label),!a)continue;let[p,n]=y?[e.end,e.start]:[e.start,e.end],h=t===1,g=v-2;f.append(`text`).attr(`x`,l+(h?c/2:0)).attr(`y`,g).attr(`class`,`packetByte start`).attr(`dominant-baseline`,`auto`).attr(`text-anchor`,h?`middle`:`start`).text(p),h||f.append(`text`).attr(`x`,l+c).attr(`y`,g).attr(`class`,`packetByte end`).attr(`dominant-baseline`,`auto`).attr(`text-anchor`,`end`).text(n)}},`drawWord`),w={draw:S},T={byteFontSize:`10px`,startByteColor:`black`,endByteColor:`black`,labelColor:`black`,labelFontSize:`12px`,titleColor:`black`,titleFontSize:`14px`,blockStrokeColor:`black`,blockStrokeWidth:`1`,blockFillColor:`#efefef`},E={parser:x,get db(){return new s},renderer:w,styles:n(({packet:e}={})=>{let t=i(T,e);return`
	.packetByte {
		font-size: ${t.byteFontSize};
	}
	.packetByte.start {
		fill: ${t.startByteColor};
	}
	.packetByte.end {
		fill: ${t.endByteColor};
	}
	.packetLabel {
		fill: ${t.labelColor};
		font-size: ${t.labelFontSize};
	}
	.packetTitle {
		fill: ${t.titleColor};
		font-size: ${t.titleFontSize};
	}
	.packetBlock {
		stroke: ${t.blockStrokeColor};
		stroke-width: ${t.blockStrokeWidth};
		fill: ${t.blockFillColor};
	}
	`},`styles`)};export{E as diagram};