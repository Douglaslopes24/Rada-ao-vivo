/* Smart Screensaver – https://github.com/douglaslopes24/smart-screensaver (MIT) */
var p7=Object.defineProperty;var m7=(V,C,H)=>C in V?p7(V,C,{enumerable:!0,configurable:!0,writable:!0,value:H}):V[C]=H;var p=(V,C,H)=>m7(V,typeof C!="symbol"?C+"":C,H);var q1=globalThis,Q1=q1.ShadowRoot&&(q1.ShadyCSS===void 0||q1.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,f2=Symbol(),A5=new WeakMap,s1=class{constructor(C,H,L){if(this._$cssResult$=!0,L!==f2)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=C,this.t=H}get styleSheet(){let C=this.o,H=this.t;if(Q1&&C===void 0){let L=H!==void 0&&H.length===1;L&&(C=A5.get(H)),C===void 0&&((this.o=C=new CSSStyleSheet).replaceSync(this.cssText),L&&A5.set(H,C))}return C}toString(){return this.cssText}},n5=V=>new s1(typeof V=="string"?V:V+"",void 0,f2),c=(V,...C)=>{let H=V.length===1?V[0]:C.reduce((L,e,r)=>L+(t=>{if(t._$cssResult$===!0)return t.cssText;if(typeof t=="number")return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(e)+V[r+1],V[0]);return new s1(H,V,f2)},d5=(V,C)=>{if(Q1)V.adoptedStyleSheets=C.map(H=>H instanceof CSSStyleSheet?H:H.styleSheet);else for(let H of C){let L=document.createElement("style"),e=q1.litNonce;e!==void 0&&L.setAttribute("nonce",e),L.textContent=H.cssText,V.appendChild(L)}},g2=Q1?V=>V:V=>V instanceof CSSStyleSheet?(C=>{let H="";for(let L of C.cssRules)H+=L.cssText;return n5(H)})(V):V;var{is:v7,defineProperty:x7,getOwnPropertyDescriptor:c7,getOwnPropertyNames:u7,getOwnPropertySymbols:Z7,getPrototypeOf:h7}=Object,j1=globalThis,s5=j1.trustedTypes,S7=s5?s5.emptyScript:"",f7=j1.reactiveElementPolyfillSupport,l1=(V,C)=>V,b2={toAttribute(V,C){switch(C){case Boolean:V=V?S7:null;break;case Object:case Array:V=V==null?V:JSON.stringify(V)}return V},fromAttribute(V,C){let H=V;switch(C){case Boolean:H=V!==null;break;case Number:H=V===null?null:Number(V);break;case Object:case Array:try{H=JSON.parse(V)}catch{H=null}}return H}},p5=(V,C)=>!v7(V,C),l5={attribute:!0,type:String,converter:b2,reflect:!1,useDefault:!1,hasChanged:p5};Symbol.metadata??=Symbol("metadata"),j1.litPropertyMetadata??=new WeakMap;var z=class extends HTMLElement{static addInitializer(C){this._$Ei(),(this.l??=[]).push(C)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(C,H=l5){if(H.state&&(H.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(C)&&((H=Object.create(H)).wrapped=!0),this.elementProperties.set(C,H),!H.noAccessor){let L=Symbol(),e=this.getPropertyDescriptor(C,L,H);e!==void 0&&x7(this.prototype,C,e)}}static getPropertyDescriptor(C,H,L){let{get:e,set:r}=c7(this.prototype,C)??{get(){return this[H]},set(t){this[H]=t}};return{get:e,set(t){let M=e?.call(this);r?.call(this,t),this.requestUpdate(C,M,L)},configurable:!0,enumerable:!0}}static getPropertyOptions(C){return this.elementProperties.get(C)??l5}static _$Ei(){if(this.hasOwnProperty(l1("elementProperties")))return;let C=h7(this);C.finalize(),C.l!==void 0&&(this.l=[...C.l]),this.elementProperties=new Map(C.elementProperties)}static finalize(){if(this.hasOwnProperty(l1("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(l1("properties"))){let H=this.properties,L=[...u7(H),...Z7(H)];for(let e of L)this.createProperty(e,H[e])}let C=this[Symbol.metadata];if(C!==null){let H=litPropertyMetadata.get(C);if(H!==void 0)for(let[L,e]of H)this.elementProperties.set(L,e)}this._$Eh=new Map;for(let[H,L]of this.elementProperties){let e=this._$Eu(H,L);e!==void 0&&this._$Eh.set(e,H)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(C){let H=[];if(Array.isArray(C)){let L=new Set(C.flat(1/0).reverse());for(let e of L)H.unshift(g2(e))}else C!==void 0&&H.push(g2(C));return H}static _$Eu(C,H){let L=H.attribute;return L===!1?void 0:typeof L=="string"?L:typeof C=="string"?C.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(C=>this.enableUpdating=C),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(C=>C(this))}addController(C){(this._$EO??=new Set).add(C),this.renderRoot!==void 0&&this.isConnected&&C.hostConnected?.()}removeController(C){this._$EO?.delete(C)}_$E_(){let C=new Map,H=this.constructor.elementProperties;for(let L of H.keys())this.hasOwnProperty(L)&&(C.set(L,this[L]),delete this[L]);C.size>0&&(this._$Ep=C)}createRenderRoot(){let C=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return d5(C,this.constructor.elementStyles),C}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(C=>C.hostConnected?.())}enableUpdating(C){}disconnectedCallback(){this._$EO?.forEach(C=>C.hostDisconnected?.())}attributeChangedCallback(C,H,L){this._$AK(C,L)}_$ET(C,H){let L=this.constructor.elementProperties.get(C),e=this.constructor._$Eu(C,L);if(e!==void 0&&L.reflect===!0){let r=(L.converter?.toAttribute!==void 0?L.converter:b2).toAttribute(H,L.type);this._$Em=C,r==null?this.removeAttribute(e):this.setAttribute(e,r),this._$Em=null}}_$AK(C,H){let L=this.constructor,e=L._$Eh.get(C);if(e!==void 0&&this._$Em!==e){let r=L.getPropertyOptions(e),t=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:b2;this._$Em=e;let M=t.fromAttribute(H,r.type);this[e]=M??this._$Ej?.get(e)??M,this._$Em=null}}requestUpdate(C,H,L,e=!1,r){if(C!==void 0){let t=this.constructor;if(e===!1&&(r=this[C]),L??=t.getPropertyOptions(C),!((L.hasChanged??p5)(r,H)||L.useDefault&&L.reflect&&r===this._$Ej?.get(C)&&!this.hasAttribute(t._$Eu(C,L))))return;this.C(C,H,L)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(C,H,{useDefault:L,reflect:e,wrapped:r},t){L&&!(this._$Ej??=new Map).has(C)&&(this._$Ej.set(C,t??H??this[C]),r!==!0||t!==void 0)||(this._$AL.has(C)||(this.hasUpdated||L||(H=void 0),this._$AL.set(C,H)),e===!0&&this._$Em!==C&&(this._$Eq??=new Set).add(C))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(H){Promise.reject(H)}let C=this.scheduleUpdate();return C!=null&&await C,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,r]of this._$Ep)this[e]=r;this._$Ep=void 0}let L=this.constructor.elementProperties;if(L.size>0)for(let[e,r]of L){let{wrapped:t}=r,M=this[e];t!==!0||this._$AL.has(e)||M===void 0||this.C(e,void 0,r,M)}}let C=!1,H=this._$AL;try{C=this.shouldUpdate(H),C?(this.willUpdate(H),this._$EO?.forEach(L=>L.hostUpdate?.()),this.update(H)):this._$EM()}catch(L){throw C=!1,this._$EM(),L}C&&this._$AE(H)}willUpdate(C){}_$AE(C){this._$EO?.forEach(H=>H.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(C)),this.updated(C)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(C){return!0}update(C){this._$Eq&&=this._$Eq.forEach(H=>this._$ET(H,this[H])),this._$EM()}updated(C){}firstUpdated(C){}};z.elementStyles=[],z.shadowRootOptions={mode:"open"},z[l1("elementProperties")]=new Map,z[l1("finalized")]=new Map,f7?.({ReactiveElement:z}),(j1.reactiveElementVersions??=[]).push("2.1.2");var y2=globalThis,m5=V=>V,K1=y2.trustedTypes,v5=K1?K1.createPolicy("lit-html",{createHTML:V=>V}):void 0,w2="$lit$",U=`lit$${Math.random().toFixed(9).slice(2)}$`,k2="?"+U,g7=`<${k2}>`,V1=document,m1=()=>V1.createComment(""),v1=V=>V===null||typeof V!="object"&&typeof V!="function",_2=Array.isArray,S5=V=>_2(V)||typeof V?.[Symbol.iterator]=="function",O2=`[ 	
\f\r]`,p1=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,x5=/-->/g,c5=/>/g,C1=RegExp(`>|${O2}(?:([^\\s"'>=/]+)(${O2}*=${O2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),u5=/'/g,Z5=/"/g,f5=/^(?:script|style|textarea|title)$/i,$2=V=>(C,...H)=>({_$litType$:V,strings:C,values:H}),a=$2(1),h=$2(2),g5=$2(3),B=Symbol.for("lit-noChange"),n=Symbol.for("lit-nothing"),h5=new WeakMap,H1=V1.createTreeWalker(V1,129);function b5(V,C){if(!_2(V)||!V.hasOwnProperty("raw"))throw Error("invalid template strings array");return v5!==void 0?v5.createHTML(C):C}var O5=(V,C)=>{let H=V.length-1,L=[],e,r=C===2?"<svg>":C===3?"<math>":"",t=p1;for(let M=0;M<H;M++){let o=V[M],A,l,s=-1,v=0;for(;v<o.length&&(t.lastIndex=v,l=t.exec(o),l!==null);)v=t.lastIndex,t===p1?l[1]==="!--"?t=x5:l[1]!==void 0?t=c5:l[2]!==void 0?(f5.test(l[2])&&(e=RegExp("</"+l[2],"g")),t=C1):l[3]!==void 0&&(t=C1):t===C1?l[0]===">"?(t=e??p1,s=-1):l[1]===void 0?s=-2:(s=t.lastIndex-l[2].length,A=l[1],t=l[3]===void 0?C1:l[3]==='"'?Z5:u5):t===Z5||t===u5?t=C1:t===x5||t===c5?t=p1:(t=C1,e=void 0);let x=t===C1&&V[M+1].startsWith("/>")?" ":"";r+=t===p1?o+g7:s>=0?(L.push(A),o.slice(0,s)+w2+o.slice(s)+U+x):o+U+(s===-2?M:x)}return[b5(V,r+(V[H]||"<?>")+(C===2?"</svg>":C===3?"</math>":"")),L]},x1=class V{constructor({strings:C,_$litType$:H},L){let e;this.parts=[];let r=0,t=0,M=C.length-1,o=this.parts,[A,l]=O5(C,H);if(this.el=V.createElement(A,L),H1.currentNode=this.el.content,H===2||H===3){let s=this.el.content.firstChild;s.replaceWith(...s.childNodes)}for(;(e=H1.nextNode())!==null&&o.length<M;){if(e.nodeType===1){if(e.hasAttributes())for(let s of e.getAttributeNames())if(s.endsWith(w2)){let v=l[t++],x=e.getAttribute(s).split(U),u=/([.?@])?(.*)/.exec(v);o.push({type:1,index:r,name:u[2],strings:x,ctor:u[1]==="."?Y1:u[1]==="?"?J1:u[1]==="@"?C2:e1}),e.removeAttribute(s)}else s.startsWith(U)&&(o.push({type:6,index:r}),e.removeAttribute(s));if(f5.test(e.tagName)){let s=e.textContent.split(U),v=s.length-1;if(v>0){e.textContent=K1?K1.emptyScript:"";for(let x=0;x<v;x++)e.append(s[x],m1()),H1.nextNode(),o.push({type:2,index:++r});e.append(s[v],m1())}}}else if(e.nodeType===8)if(e.data===k2)o.push({type:2,index:r});else{let s=-1;for(;(s=e.data.indexOf(U,s+1))!==-1;)o.push({type:7,index:r}),s+=U.length-1}r++}}static createElement(C,H){let L=V1.createElement("template");return L.innerHTML=C,L}};function L1(V,C,H=V,L){if(C===B)return C;let e=L!==void 0?H._$Co?.[L]:H._$Cl,r=v1(C)?void 0:C._$litDirective$;return e?.constructor!==r&&(e?._$AO?.(!1),r===void 0?e=void 0:(e=new r(V),e._$AT(V,H,L)),L!==void 0?(H._$Co??=[])[L]=e:H._$Cl=e),e!==void 0&&(C=L1(V,e._$AS(V,C.values),e,L)),C}var X1=class{constructor(C,H){this._$AV=[],this._$AN=void 0,this._$AD=C,this._$AM=H}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(C){let{el:{content:H},parts:L}=this._$AD,e=(C?.creationScope??V1).importNode(H,!0);H1.currentNode=e;let r=H1.nextNode(),t=0,M=0,o=L[0];for(;o!==void 0;){if(t===o.index){let A;o.type===2?A=new M1(r,r.nextSibling,this,C):o.type===1?A=new o.ctor(r,o.name,o.strings,this,C):o.type===6&&(A=new H2(r,this,C)),this._$AV.push(A),o=L[++M]}t!==o?.index&&(r=H1.nextNode(),t++)}return H1.currentNode=V1,e}p(C){let H=0;for(let L of this._$AV)L!==void 0&&(L.strings!==void 0?(L._$AI(C,L,H),H+=L.strings.length-2):L._$AI(C[H])),H++}},M1=class V{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(C,H,L,e){this.type=2,this._$AH=n,this._$AN=void 0,this._$AA=C,this._$AB=H,this._$AM=L,this.options=e,this._$Cv=e?.isConnected??!0}get parentNode(){let C=this._$AA.parentNode,H=this._$AM;return H!==void 0&&C?.nodeType===11&&(C=H.parentNode),C}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(C,H=this){C=L1(this,C,H),v1(C)?C===n||C==null||C===""?(this._$AH!==n&&this._$AR(),this._$AH=n):C!==this._$AH&&C!==B&&this._(C):C._$litType$!==void 0?this.$(C):C.nodeType!==void 0?this.T(C):S5(C)?this.k(C):this._(C)}O(C){return this._$AA.parentNode.insertBefore(C,this._$AB)}T(C){this._$AH!==C&&(this._$AR(),this._$AH=this.O(C))}_(C){this._$AH!==n&&v1(this._$AH)?this._$AA.nextSibling.data=C:this.T(V1.createTextNode(C)),this._$AH=C}$(C){let{values:H,_$litType$:L}=C,e=typeof L=="number"?this._$AC(C):(L.el===void 0&&(L.el=x1.createElement(b5(L.h,L.h[0]),this.options)),L);if(this._$AH?._$AD===e)this._$AH.p(H);else{let r=new X1(e,this),t=r.u(this.options);r.p(H),this.T(t),this._$AH=r}}_$AC(C){let H=h5.get(C.strings);return H===void 0&&h5.set(C.strings,H=new x1(C)),H}k(C){_2(this._$AH)||(this._$AH=[],this._$AR());let H=this._$AH,L,e=0;for(let r of C)e===H.length?H.push(L=new V(this.O(m1()),this.O(m1()),this,this.options)):L=H[e],L._$AI(r),e++;e<H.length&&(this._$AR(L&&L._$AB.nextSibling,e),H.length=e)}_$AR(C=this._$AA.nextSibling,H){for(this._$AP?.(!1,!0,H);C!==this._$AB;){let L=m5(C).nextSibling;m5(C).remove(),C=L}}setConnected(C){this._$AM===void 0&&(this._$Cv=C,this._$AP?.(C))}},e1=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(C,H,L,e,r){this.type=1,this._$AH=n,this._$AN=void 0,this.element=C,this.name=H,this._$AM=e,this.options=r,L.length>2||L[0]!==""||L[1]!==""?(this._$AH=Array(L.length-1).fill(new String),this.strings=L):this._$AH=n}_$AI(C,H=this,L,e){let r=this.strings,t=!1;if(r===void 0)C=L1(this,C,H,0),t=!v1(C)||C!==this._$AH&&C!==B,t&&(this._$AH=C);else{let M=C,o,A;for(C=r[0],o=0;o<r.length-1;o++)A=L1(this,M[L+o],H,o),A===B&&(A=this._$AH[o]),t||=!v1(A)||A!==this._$AH[o],A===n?C=n:C!==n&&(C+=(A??"")+r[o+1]),this._$AH[o]=A}t&&!e&&this.j(C)}j(C){C===n?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,C??"")}},Y1=class extends e1{constructor(){super(...arguments),this.type=3}j(C){this.element[this.name]=C===n?void 0:C}},J1=class extends e1{constructor(){super(...arguments),this.type=4}j(C){this.element.toggleAttribute(this.name,!!C&&C!==n)}},C2=class extends e1{constructor(C,H,L,e,r){super(C,H,L,e,r),this.type=5}_$AI(C,H=this){if((C=L1(this,C,H,0)??n)===B)return;let L=this._$AH,e=C===n&&L!==n||C.capture!==L.capture||C.once!==L.once||C.passive!==L.passive,r=C!==n&&(L===n||e);e&&this.element.removeEventListener(this.name,this,L),r&&this.element.addEventListener(this.name,this,C),this._$AH=C}handleEvent(C){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,C):this._$AH.handleEvent(C)}},H2=class{constructor(C,H,L){this.element=C,this.type=6,this._$AN=void 0,this._$AM=H,this.options=L}get _$AU(){return this._$AM._$AU}_$AI(C){L1(this,C)}},y5={M:w2,P:U,A:k2,C:1,L:O5,R:X1,D:S5,V:L1,I:M1,H:e1,N:J1,U:C2,B:Y1,F:H2},b7=y2.litHtmlPolyfillSupport;b7?.(x1,M1),(y2.litHtmlVersions??=[]).push("3.3.3");var w5=(V,C,H)=>{let L=H?.renderBefore??C,e=L._$litPart$;if(e===void 0){let r=H?.renderBefore??null;L._$litPart$=e=new M1(C.insertBefore(m1(),r),r,void 0,H??{})}return e._$AI(V),e};var T2=globalThis,f=class extends z{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let C=super.createRenderRoot();return this.renderOptions.renderBefore??=C.firstChild,C}update(C){let H=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(C),this._$Do=w5(H,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return B}};f._$litElement$=!0,f.finalized=!0,T2.litElementHydrateSupport?.({LitElement:f});var O7=T2.litElementPolyfillSupport;O7?.({LitElement:f});(T2.litElementVersions??=[]).push("4.2.2");var k5={"Origem das fotos":"Photo source","Fotos da biblioteca":"Library photos",Pasta:"Folder","Coloque as fotos em /media/fotos e use media-source://media_source/local/fotos":"Put photos in /media/fotos and use media-source://media_source/local/fotos","Endere\xE7os (um por linha)":"URLs (one per line)","Trocar a cada (s)":"Change every (s)",Transi\u00E7\u00E3o:"Transition","Ordem aleat\xF3ria":"Random order",Rel\u00F3gio:"Clock",Tipo:"Type",Formato:"Format","Mostrar segundos":"Show seconds","Data abaixo da hora":"Date below time","Formato da data":"Date format","Fuso hor\xE1rio":"Time zone","Cor do mostrador":"Dial color","Cor do ponteiro de segundos":"Second hand color",N\u00FAmeros:"Numbers","Marcas de minuto":"Minute marks",Texto:"Text","Bem-vindo!":"Welcome!","Aceita templates do Home Assistant, ex.: {{ states('sensor.temperatura') }} \xB0C":"Supports Home Assistant templates, e.g. {{ states('sensor.temperature') }} \xB0C","Rolar como letreiro":"Scroll as marquee","Dura\xE7\xE3o de uma volta (s)":"Duration of one loop (s)",Clima:"Weather","Entidade de clima":"Weather entity",\u00CDcone:"Icon","\xCDcones coloridos":"Colored icons","Condi\xE7\xE3o (ensolarado, chuva...)":"Condition (sunny, rain...)","Umidade e vento":"Humidity and wind",Previs\u00E3o:"Forecast","Tipo de previs\xE3o":"Forecast type","Itens da previs\xE3o":"Forecast items",C\u00E2mera:"Camera",Exibi\u00E7\u00E3o:"Display","Atualizar a cada (s)":"Refresh every (s)",Enquadramento:"Fit","Mostrar nome":"Show name","Nome personalizado":"Custom name",Fotos:"Photos",Imagem:"Image",Entidade:"Entity","\xCDcone (mdi:...)":"Icon (mdi:...)","Cor do \xEDcone":"Icon color","Mostrar atributo (opcional)":"Show attribute (optional)","Sufixo do atributo":"Attribute suffix",Nome:"Name",Estado:"State",Disposi\u00E7\u00E3o:"Layout","Tocando agora":"Now playing",Reprodutor:"Player",Capa:"Cover art","Nome do reprodutor":"Player name","Esconder quando nada estiver tocando":"Hide when nothing is playing",Agenda:"Calendar","Pr\xF3ximos eventos":"Upcoming events",Calend\u00E1rios:"Calendars",T\u00EDtulo:"Title","Dias \xE0 frente":"Days ahead","M\xE1ximo de eventos":"Maximum events",Forma:"Shape",Cor:"Color","Gradiente at\xE9 (opcional)":"Gradient to (optional)","\xC2ngulo do gradiente":"Gradient angle","P\xE1gina web":"Web page",Endere\u00E7o:"Address","Recarregar a cada (min, 0 = nunca)":"Reload every (min, 0 = never)","Permitir toque dentro da p\xE1gina":"Allow touch inside the page",Fonte:"Font",Tamanho:"Size",Peso:"Weight",Alinhamento:"Alignment","Sombra no texto":"Text shadow",Mai\u00FAsculas:"Uppercase",It\u00E1lico:"Italic","Espa\xE7amento entre letras (px)":"Letter spacing (px)","Altura da linha":"Line height","Fundo do elemento":"Element background","Cantos arredondados":"Rounded corners","Margem interna":"Padding","Borda (px)":"Border (px)","Cor da borda":"Border color","Desfoque do que est\xE1 atr\xE1s (vidro)":"Blur what is behind (glass)","Sombra da caixa":"Box shadow","Anima\xE7\xE3o de entrada":"Entrance animation","Atraso (ms)":"Delay (ms)","Dura\xE7\xE3o (ms)":"Duration (ms)","Ao tocar neste elemento":"When this element is tapped",P\u00E1gina:"Page","Servi\xE7o (dom\xEDnio.servi\xE7o)":"Service (domain.service)","Dados (JSON)":"Data (JSON)","Do tablet":"From the tablet","Do Home Assistant":"From Home Assistant",Lisboa:"Lisbon","Nova York":"New York",Londres:"London",T\u00F3quio:"Tokyo","Biblioteca do Smart Screensaver":"Smart Screensaver library","Pasta do Media Source (M\xEDdia do HA)":"Media Source folder (HA Media)","Lista de endere\xE7os (URLs)":"List of URLs",Esmaecer:"Fade",Deslizar:"Slide","Ken Burns (zoom lento)":"Ken Burns (slow zoom)",Nenhuma:"None",Anal\u00F3gico:"Analog","Somente data":"Date only","24 horas":"24 hours","12 horas (AM/PM)":"12 hours (AM/PM)","Segunda-feira, 14 de dezembro":"Monday, December 14","Segunda-feira, 14 de dezembro de 2026":"Monday, December 14, 2026","14 de dezembro de 2026":"December 14, 2026","14 de dez.":"Dec 14","Segunda-feira":"Monday",Di\u00E1ria:"Daily","Por hora":"Hourly","Dia e noite":"Day and night","Imagem atualizada (leve)":"Refreshed image (light)","V\xEDdeo MJPEG":"MJPEG video","Ao vivo (HLS/WebRTC, se dispon\xEDvel)":"Live (HLS/WebRTC, if available)",Preencher:"Fill","Mostrar inteira":"Show whole","Em linha":"Row","Em coluna":"Column",Ret\u00E2ngulo:"Rectangle",C\u00EDrculo:"Circle","Fino (100)":"Thin (100)","Extraleve (200)":"Extra light (200)","Leve (300)":"Light (300)","M\xE9dio (500)":"Medium (500)","Seminegrito (600)":"Semibold (600)","Negrito (700)":"Bold (700)",Esquerda:"Left",Centro:"Center",Direita:"Right",Topo:"Top",Meio:"Middle",Base:"Bottom",Subir:"Rise","Entrar pela direita":"Enter from the right","Flutuar (cont\xEDnuo)":"Float (continuous)","Padr\xE3o (sair do descanso)":"Default (leave screensaver)","Nada (n\xE3o sai do descanso)":"Nothing (stay in screensaver)","Sair do descanso com um toque":"Leave screensaver with one tap","Sair e abrir uma p\xE1gina":"Leave and open a page","Alternar uma entidade":"Toggle an entity","Chamar um servi\xE7o":"Call a service","H\xE1 altera\xE7\xF5es n\xE3o salvas. Descartar?":"There are unsaved changes. Discard?","Tablet salvo":"Tablet saved","N\xE3o foi poss\xEDvel salvar":"Could not save",'Esquecer "{name}"? Se o navegador abrir o Home Assistant de novo, ele reaparece como n\xE3o registrado.':'Forget "{name}"? If the browser opens Home Assistant again, it shows up again as unregistered.',"O tablet n\xE3o est\xE1 conectado":"The tablet is not connected",conectado:"connected",desconectado:"disconnected",este:"this","em descanso":"in screensaver",pausado:"paused","Tablets registrados":"Registered tablets","Nenhum ainda. Abra o Home Assistant no tablet e registre-o abaixo.":"None yet. Open Home Assistant on the tablet and register it below.","Este navegador n\xE3o est\xE1 registrado":"This browser is not registered","Registre se este aparelho for um tablet de parede.":"Register it if this device is a wall tablet.","Registrar este navegador":"Register this browser","Navegadores detectados":"Detected browsers",ocultar:"hide","mostrar ({n})":"show ({n})",Registrar:"Register","Todo navegador que abre o Home Assistant aparece aqui. S\xF3 os registrados entram em descanso.":"Every browser that opens Home Assistant shows up here. Only registered ones go into screensaver.",Hor\u00E1rios:"Schedules",'Sem nenhuma janela "Permitir", o descanso por inatividade vale o dia todo. Janelas que passam da meia-noite (22:00\u201306:00) s\xE3o aceitas.':'Without any "Allow" window, idle screensaver works all day. Windows that cross midnight (22:00\u201306:00) are accepted.',"Nome (opcional)":"Name (optional)",Remover:"Remove","Tela neste hor\xE1rio":"Screen during this time","A mesma de sempre":"The usual one","Inatividade (s)":"Idle (s)",padr\u00E3o:"default","Adicionar hor\xE1rio":"Add schedule",Condi\u00E7\u00E3o:"Condition","Por (s)":"For (s)","Estado atual":"Current state","Adicionar condi\xE7\xE3o":"Add condition","Sensor do Browser Mod":"Browser Mod sensor","Escolha um tablet \xE0 esquerda.":"Pick a tablet on the left.","Cancelar registro":"Unregister","Registrar como tablet":"Register as tablet",Esquecer:"Forget","bloqueado agora":"blocked now","modo for\xE7ado agora":"forced mode now",usu\u00E1rio:"user",Geral:"General","Descanso de tela autom\xE1tico":"Automatic screensaver",Tela:"Screen",Padr\u00E3o:"Default","Testar no tablet":"Test on the tablet","Ativar agora":"Activate now",Sair:"Exit",Identificar:"Identify","Mensagem de teste do Smart Screensaver":"Smart Screensaver test message",Mensagem:"Message",Recarregar:"Reload",Ativa\u00E7\u00E3o:"Activation","Tamb\xE9m \xE9 poss\xEDvel ativar por automa\xE7\xF5es: servi\xE7o smart_screensaver.activate, bot\xF5es e interruptores do dispositivo.":"You can also activate it from automations: smart_screensaver.activate service, device buttons and switches.","Movimento e entidades":"Motion and entities",Comportamento:"Behavior","N\xE3o ativar nestas p\xE1ginas (uma por linha)":"Do not activate on these pages (one per line)","Tela f\xEDsica (opcional)":"Physical screen (optional)",Usar:"Use","Nenhuma entidade de tela do Browser Mod para este navegador.":"No Browser Mod screen entity for this browser.","Browser Mod instalado, mas este navegador n\xE3o est\xE1 registrado nele. O Smart Screensaver funciona do mesmo jeito.":"Browser Mod is installed, but this browser is not registered in it. Smart Screensaver works the same way.","Browser Mod n\xE3o detectado. Ele \xE9 opcional: sem ele, tudo funciona; s\xF3 n\xE3o h\xE1 controle da tela f\xEDsica por ele.":"Browser Mod not detected. It is optional: everything works without it; you just don't get physical screen control through it.","Altera\xE7\xF5es n\xE3o salvas":"Unsaved changes",Descartar:"Discard",Salvar:"Save","Este navegador abriu o Home Assistant, mas ainda n\xE3o \xE9 um tablet do Smart Screensaver. Registre-o para configurar o descanso de tela e criar as entidades no Home Assistant.":"This browser opened Home Assistant but is not a Smart Screensaver tablet yet. Register it to configure the screensaver and create its entities in Home Assistant.","Ativar por inatividade":"Activate on inactivity","Tempo sem toque (segundos)":"Time without touch (seconds)","Ativar por toque (gesto no painel)":"Activate by touch (gesture on the dashboard)",Canto:"Corner","Como sair do descanso":"How to leave the screensaver","O toque que encerra o descanso nunca \xE9 repassado ao painel.":"The touch that ends the screensaver is never passed to the dashboard.","Transi\xE7\xE3o de entrada":"Entrance transition","Dura\xE7\xE3o da entrada (ms)":"Entrance duration (ms)","Transi\xE7\xE3o de sa\xEDda":"Exit transition","Dura\xE7\xE3o da sa\xEDda (ms)":"Exit duration (ms)","Ao entrar em descanso, deixar pronto o painel":"When entering screensaver, get this dashboard ready","Vazio: volta para a p\xE1gina em que estava. Ex.: /lovelace/0":"Empty: returns to the page it was on. E.g. /lovelace/0","Escurecer a tela":"Dim the screen","Prote\xE7\xE3o contra marcas na tela (move o conte\xFAdo aos poucos)":"Burn-in protection (slowly moves the content)","Impedir que a tela do tablet apague (Wake Lock)":"Keep the tablet screen from turning off (Wake Lock)","Requer HTTPS.":"Requires HTTPS.","Recarregar a p\xE1gina a cada (horas, 0 = nunca)":"Reload the page every (hours, 0 = never)","Entidade da tela (Browser Mod, Fully Kiosk...)":"Screen entity (Browser Mod, Fully Kiosk...)","Opcional. Liga/desliga a tela f\xEDsica do tablet.":"Optional. Turns the tablet's physical screen on/off.","Desligar a tela ap\xF3s (minutos em descanso, 0 = nunca)":"Turn the screen off after (minutes in screensaver, 0 = never)","Religar a tela ao sair do descanso":"Turn the screen back on when leaving the screensaver",Modo:"Mode",Dias:"Days",In\u00EDcio:"Start",Fim:"End","Escurecer neste hor\xE1rio":"Dim during this time","30 segundos":"30 seconds","1 minuto":"1 minute","2 minutos":"2 minutes","5 minutos":"5 minutes","10 minutos":"10 minutes","15 minutos":"15 minutes","30 minutos":"30 minutes","1 hora":"1 hour",Descer:"Slide down",Desfocar:"Blur",Desligado:"Off","Segurar 1,5 s num canto":"Hold 1.5 s in a corner","Toque duplo num canto":"Double tap in a corner","Superior direito":"Top right","Superior esquerdo":"Top left","Inferior direito":"Bottom right","Inferior esquerdo":"Bottom left","Um toque (mais r\xE1pido)":"One tap (fastest)","Toque duplo":"Double tap","Tocar e segurar":"Tap and hold","Deslizar o dedo":"Swipe","Permitir descanso s\xF3 neste hor\xE1rio":"Allow screensaver only during this time","Manter em descanso (modo noturno)":"Keep in screensaver (night mode)","Manter o painel vis\xEDvel (bloquear)":"Keep the dashboard visible (block)","\xE9 igual a":"equals","\xE9 diferente de":"is not","\xE9 menor que":"is less than","\xE9 maior que":"is greater than",vazio:"empty",Limpar:"Clear",Opacidade:"Opacity","\u2601 = fonte do Google, precisa de internet no tablet":"\u2601 = Google font, the tablet needs internet","Entidade n\xE3o encontrada":"Entity not found","Adicionar\u2026":"Add\u2026","Duplicar (Ctrl+D)":"Duplicate (Ctrl+D)","Excluir (Del)":"Delete (Del)","Trazer para frente":"Bring forward","Enviar para tr\xE1s":"Send backward",Destravar:"Unlock","Travar posi\xE7\xE3o":"Lock position",Mostrar:"Show",Ocultar:"Hide",Modelo:"Preset",Personalizada:"Custom",Largura:"Width",Altura:"Height","Ao mudar a resolu\xE7\xE3o, os elementos s\xE3o reposicionados proporcionalmente.":"When the resolution changes, elements are repositioned proportionally.","Clique num elemento para edit\xE1-lo, ou arraste um item da paleta para a tela.":"Click an element to edit it, or drag an item from the palette onto the screen.","Rota\xE7\xE3o (\xB0)":"Rotation (\xB0)","Tipo de fundo":"Background type","Cor de fundo":"Background color","Gradiente: cor inicial":"Gradient: start color","Gradiente: cor do meio (opcional)":"Gradient: middle color (optional)","Gradiente: cor final":"Gradient: end color","Forma do gradiente":"Gradient shape",\u00C2ngulo:"Angle","Imagem de fundo":"Background image","Movimento lento (Ken Burns)":"Slow motion (Ken Burns)","V\xEDdeo de fundo":"Background video","Enquadramento do fundo":"Background fit",Escurecer:"Dim","Desfoque (px)":"Blur (px)","Nome na lista de camadas":"Name in the layers list","Nome da tela":"Screen name","Em telas com outra propor\xE7\xE3o":"On screens with another aspect ratio","Cor s\xF3lida":"Solid color",Gradiente:"Gradient","Apresenta\xE7\xE3o de fotos":"Photo slideshow",V\u00EDdeo:"Video","Preencher a tela":"Fill the screen","Mostrar inteiro":"Show whole","Encaixar sem cortar (recomendado)":"Fit without cropping (recommended)","Preencher, podendo cortar as bordas":"Fill, may crop the edges",Esticar:"Stretch","Tela salva":"Screen saved",c\u00F3pia:"copy",'Excluir a tela "{name}"?':'Delete the screen "{name}"?',"Pr\xE9via enviada ao tablet":"Preview sent to the tablet",Telas:"Screens","Nova tela":"New screen","Duplicar tela":"Duplicate screen","Excluir tela":"Delete screen",Elementos:"Elements","Arraste para a tela ou clique para adicionar":"Drag onto the screen or click to add",Camadas:"Layers","Nenhum elemento ainda.":"No elements yet.","Desfazer (Ctrl+Z)":"Undo (Ctrl+Z)","Refazer (Ctrl+Y)":"Redo (Ctrl+Y)","Diminuir zoom":"Zoom out",Ajustar:"Fit","Aumentar zoom":"Zoom in","Mostrar grade":"Show grid","Guias inteligentes (segure Alt para ignorar)":"Smart guides (hold Alt to ignore)",Grade:"Grid","sem grade":"no grid","Ver como no tablet (toque para sair)":"View as on the tablet (tap to exit)",Pr\u00E9via:"Preview","Mostrar esta tela num tablet sem salvar":"Show this screen on a tablet without saving","Enviar ao tablet":"Send to tablet","Ex.: Sala de estar":"E.g. Living room",Cancelar:"Cancel",Criar:"Create","Enviar pr\xE9via ao tablet":"Send preview to tablet","A tela aparece no tablet como descanso, sem ser salva. Toque no tablet para sair.":"The screen shows on the tablet as a screensaver, without being saved. Tap the tablet to exit.","Nenhum tablet registrado ainda. Veja a aba Tablets.":"No tablet registered yet. See the Tablets tab.","Dura\xE7\xE3o (segundos)":"Duration (seconds)",Enviar:"Send","Carregando\u2026":"Loading\u2026","Telas e elementos":"Screens and elements",Propriedades:"Properties",'"{name}" \xE9 usado em: {layouts}. Essas telas ficar\xE3o sem a imagem. Apagar mesmo assim?':'"{name}" is used in: {layouts}. Those screens will lose the image. Delete anyway?','Apagar "{name}"?':'Delete "{name}"?',"Biblioteca de m\xEDdia":"Media library","{n} arquivos \xB7 {size}":"{n} files \xB7 {size}","Enviar arquivos":"Upload files","Arraste fotos e v\xEDdeos para c\xE1":"Drag photos and videos here","JPG, PNG, WebP, GIF, AVIF (at\xE9 25 MB) \xB7 MP4, WebM (at\xE9 200 MB). Os arquivos ficam em /config/smart_screensaver/media.":"JPG, PNG, WebP, GIF, AVIF (up to 25 MB) \xB7 MP4, WebM (up to 200 MB). Files are kept in /config/smart_screensaver/media.",Renomear:"Rename",v\u00EDdeo:"video",imagem:"image","em uso ({n})":"in use ({n})",Apagar:"Delete","Nenhum arquivo ainda.":"No files yet.","Voc\xEA tamb\xE9m pode usar fotos da M\xEDdia do Home Assistant (media-source) ou endere\xE7os da internet nos elementos.":"You can also use photos from Home Assistant Media (media-source) or internet addresses in the elements.",Tudo:"All",Imagens:"Images",V\u00EDdeos:"Videos",Enviando:"Uploading","ou arraste para c\xE1":"or drag here","Escolher fotos":"Choose photos","Escolher m\xEDdia":"Choose media",Fechar:"Close",Biblioteca:"Library","Endere\xE7o (URL)":"Address (URL)","Media Source do HA":"HA Media Source","Endere\xE7o da imagem ou v\xEDdeo":"Image or video address","Identificador do Media Source":"Media Source identifier","{n} selecionadas":"{n} selected","Arquivo removido":"File removed","{n} fotos":"{n} photos",Escolher:"Choose","N\xE3o foi poss\xEDvel carregar o Smart Screensaver":"Could not load Smart Screensaver","Tentar de novo":"Try again","Configura\xE7\xF5es salvas":"Settings saved","Registrar automaticamente novos navegadores":"Automatically register new browsers","Desligado (recomendado): s\xF3 os tablets que voc\xEA registrar entram em descanso. Ligado: qualquer navegador que abrir o Home Assistant vira um tablet.":"Off (recommended): only the tablets you register go into screensaver. On: any browser that opens Home Assistant becomes a tablet.","Tela padr\xE3o (para tablets sem tela escolhida)":"Default screen (for tablets without a chosen screen)","Nunca ativar nestas p\xE1ginas (todos os tablets, uma por linha)":"Never activate on these pages (all tablets, one per line)","Prefixos de endere\xE7o. O pr\xF3prio editor nunca ativa o descanso.":"Address prefixes. The editor itself never activates the screensaver.",Vers\u00E3o:"Version","Conectados agora":"Connected now","detectado (opcional)":"detected (optional)","n\xE3o instalado \u2014 n\xE3o \xE9 necess\xE1rio":"not installed \u2014 not required","Este navegador":"This browser","O m\xF3dulo do tablet n\xE3o carregou nesta p\xE1gina. Recarregue com Ctrl+F5 (cache).":"The tablet module did not load on this page. Reload with Ctrl+F5 (cache).","Como funciona":"How it works","Abra o Home Assistant no tablet uma vez e registre-o na aba Tablets.":"Open Home Assistant on the tablet once and register it in the Tablets tab.","Crie telas na aba Telas e escolha qual cada tablet mostra, inclusive por hor\xE1rio.":"Create screens in the Screens tab and choose which one each tablet shows, including by schedule.","O descanso cobre o painel sem fech\xE1-lo: o toque devolve o painel na hora, sem recarregar.":"The screensaver covers the dashboard without closing it: a touch brings the dashboard back instantly, without reloading.","O toque que encerra o descanso n\xE3o \xE9 repassado ao painel (n\xE3o liga nada por engano).":"The touch that ends the screensaver is not passed to the dashboard (nothing gets switched by accident).","Cada tablet ganha um dispositivo no Home Assistant com sensor, interruptor, sele\xE7\xE3o de tela e bot\xF5es.":"Each tablet gets a device in Home Assistant with a sensor, switch, screen select and buttons.","Endere\xE7os \xFAteis":"Useful addresses","desliga o descanso nesta aba do navegador (ex.: no computador)":"turns the screensaver off in this browser tab (e.g. on the computer)","liga de novo":"turns it back on","fixa o ID deste navegador (\xFAtil em kiosks que apagam os dados)":"pins this browser's ID (useful on kiosks that wipe their data)","Com o Browser Mod instalado, o ID dele \xE9 adotado automaticamente quando o navegador ainda n\xE3o tem um.":"With Browser Mod installed, its ID is adopted automatically when the browser does not have one yet.",Automa\u00E7\u00F5es:"Automations","Servi\xE7os: smart_screensaver.activate, deactivate, toggle, show_message, set_layout e reload_browser. Eventos: smart_screensaver_activated e smart_screensaver_deactivated.":"Services: smart_screensaver.activate, deactivate, toggle, show_message, set_layout and reload_browser. Events: smart_screensaver_activated and smart_screensaver_deactivated.",Lembrete:"Reminder","Em branco":"Blank","Rel\xF3gio e clima":"Clock and weather","Porta-retratos":"Photo frame",C\u00E2meras:"Cameras",Noturno:"Night",Hoje:"Today",Amanh\u00E3:"Tomorrow","Escolha um calend\xE1rio":"Choose a calendar","Nenhum evento":"No events","C\xE2mera n\xE3o encontrada":"Camera not found","Escolha uma c\xE2mera":"Choose a camera","C\xE2mera indispon\xEDvel":"Camera unavailable","Escolha uma entidade":"Choose an entity","Informe o endere\xE7o da p\xE1gina":"Enter the page address","Escolha uma imagem":"Choose an image","Escolha um reprodutor de m\xEDdia":"Choose a media player","Nada tocando agora":"Nothing playing now",Parado:"Stopped","Erro no template":"Template error","Escolha uma entidade de clima":"Choose a weather entity","Nenhuma imagem na origem escolhida":"No images in the chosen source",Erro:"Error",Sistema:"System","Erro desconhecido":"Unknown error","C\xE9u limpo":"Clear night",Nublado:"Cloudy",Excepcional:"Exceptional",Neblina:"Fog",Granizo:"Hail",Raios:"Lightning",Tempestade:"Thunderstorm","Parcialmente nublado":"Partly cloudy","Chuva forte":"Pouring",Chuva:"Rainy",Neve:"Snowy","Neve e chuva":"Snow and rain",Ensolarado:"Sunny",Ventania:"Windy","Vento e nuvens":"Wind and clouds",Seg:"Mon",Ter:"Tue",Qua:"Wed",Qui:"Thu",Sex:"Fri",S\u00E1b:"Sat",Dom:"Sun",inatividade:"inactivity",toque:"touch",hor\u00E1rio:"schedule",entidade:"entity",comando:"command",pr\u00E9via:"preview","Fundo preto, sem elementos":"Black background, no elements","Hora grande, data e previs\xE3o sobre um gradiente":"Large time, date and forecast over a gradient","Fotos em tela cheia com rel\xF3gio discreto":"Full-screen photos with a discreet clock","At\xE9 quatro c\xE2meras com a hora no topo":"Up to four cameras with the time on top","Rel\xF3gio anal\xF3gico suave, ideal para a madrugada":"Soft analog clock, ideal for late night",'Tablet 10" paisagem (1280\xD7800)':'Tablet 10" landscape (1280\xD7800)','Tablet 10" retrato (800\xD71280)':'Tablet 10" portrait (800\xD71280)',"iPad cl\xE1ssico 4:3 (1024\xD7768)":"Classic iPad 4:3 (1024\xD7768)","Ativar o descanso quando":"Activate the screensaver when","Acordar (voltar ao painel) quando":"Wake up (back to the dashboard) when","Impedir o descanso enquanto":"Prevent the screensaver while","Ex.: sensor de presen\xE7a desligado por 5 minutos.":"E.g. presence sensor off for 5 minutes.","Ex.: movimento detectado ou campainha tocando. Tamb\xE9m religa a tela.":"E.g. motion detected or doorbell ringing. Also turns the screen back on.","Ex.: TV ligada ou alarme disparado.":"E.g. TV on or alarm triggered.","Posi\xE7\xE3o e tamanho":"Position and size","Caixa e efeitos":"Box and effects",Anima\u00E7\u00E3o:"Animation","Ao tocar":"On tap",Resolu\u00E7\u00E3o:"Resolution","Papel de parede":"Wallpaper","Alinhar \xE0 esquerda":"Align left","Centralizar na horizontal":"Center horizontally","Alinhar \xE0 direita":"Align right","Alinhar ao topo":"Align top","Centralizar na vertical":"Center vertically","Alinhar \xE0 base":"Align bottom",M\u00EDdia:"Media",Configura\u00E7\u00F5es:"Settings","12 horas (sem AM/PM)":"12 hours (no AM/PM)","14 de dezembro":"December 14","Dezembro de 2026":"December 2026","Seg., 14 de dez.":"Mon, Dec 14","Seg., 14/12":"Mon, 12/14",Abaixo:"Below",Acima:"Above","Ajustar ao tamanho da caixa":"Fit to box size","O conte\xFAdo cresce e diminui junto com a caixa, por qualquer al\xE7a.":"The content grows and shrinks with the box, from any handle.","Ligue para que o conte\xFAdo, \xEDcones inclu\xEDdos, cres\xE7a e diminua junto com a caixa.":"Turn on so the content, icons included, grows and shrinks with the box.","Algarismos romanos":"Roman numerals",An\u00E9is:"Rings",Barra:"Bar","Brilho (efeito neon)":"Glow (neon effect)","Buscar (ex.: porta, temperatura, door)":"Search (e.g. door, temperature)","Casas decimais":"Decimal places","Chance de chuva":"Chance of rain","Chance de chuva na previs\xE3o":"Chance of rain in forecast","Cl\xE1ssico (marcas)":"Classic (marks)","Cor abaixo do limite":"Color below the limit","Cor acima do limite":"Color above the limit","Cor do anel das horas":"Hours ring color","Cor do anel dos minutos":"Minutes ring color","Cor do medidor/barra":"Gauge/bar color","Cor dos cart\xF5es":"Card color","Cor dos segundos":"Seconds color","Cor quando ligado / aberto / em casa":"Color when on / open / home",Cores:"Colors",Detalhes:"Details","Dois-pontos piscando":"Blinking colon","Em coluna (\xEDcone em cima)":"Column (icon on top)","Em linha (\xEDcone, nome e valor)":"Row (icon, name and value)","Estilo dos \xEDcones":"Icon style","Flip (cart\xF5es)":"Flip (cards)","LED (7 segmentos)":"LED (7 segments)","Ilustrados (parados)":"Illustrated (still)","Ilustrados e animados":"Illustrated and animated","Linhas coloridas":"Colored outlines","Linhas na cor do texto":"Outlines in text color",Medidor:"Gauge",Minimalista:"Minimal",Mostrador:"Dial","Mostrar a data":"Show date","Mostrar valor":"Show value","Mostrar \xEDcone":"Show icon","M\xE1xima e m\xEDnima de hoje":"Today's high and low",M\u00E1ximo:"Maximum",M\u00EDnimo:"Minimum","Nenhum \xEDcone encontrado":"No icons found","N\xFAmeros (12, 3, 6, 9)":"Numbers (12, 3, 6, 9)","Pelo nome":"By name","Pintar o valor com a mesma cor":"Paint the value with the same color",Pontos:"Dots","Por extenso":"In words","Posi\xE7\xE3o da data":"Date position",Press\u00E3o:"Pressure",Sensa\u00E7\u00E3o:"Feels like","Sensa\xE7\xE3o t\xE9rmica":"Feels like","Sensor / entidade":"Sensor / entity","S\xF3 o \xEDcone":"Icon only",Umidade:"Humidity","Unidade (substitui a do sensor)":"Unit (replaces the sensor's)","Valor abaixo de":"Value below","Valor acima de":"Value above","Vazio = \xEDcone do Home Assistant, que muda com o estado (porta aberta/fechada...)":"Empty = Home Assistant icon, which changes with the state (door open/closed...)",Vento:"Wind",Visibilidade:"Visibility","Zero \xE0 esquerda (08:05)":"Leading zero (08:05)",autom\u00E1tico:"automatic","\xCDcone ao lado":"Icon beside","\xCDcone em cima":"Icon on top","\xCDndice UV":"UV index","Clima e ambiente":"Weather and environment",Energia:"Energy","Portas, janelas e seguran\xE7a":"Doors, windows and security","Luzes e aparelhos":"Lights and appliances","Rede e sistema":"Network and system","Casa e outros":"Home and more"};var B2=globalThis.__smartScreensaverI18n||={lang:"pt"};function _5(V){let C=String(V||"").toLowerCase();B2.lang=C.startsWith("pt")||!C?"pt":"en"}var $5=()=>B2.lang;function i(V,C){let H=B2.lang==="pt"?V:k5[V]??V;if(C)for(let[L,e]of Object.entries(C))H=H.replaceAll(`{${L}}`,String(e));return H}function T5(V){return V?.locale?.language||V?.language||navigator.language||"pt-BR"}function P2(V,C){if(!C)return"\u2014";try{if(V?.formatEntityState)return V.formatEntityState(C)}catch{}let H=C.attributes?.unit_of_measurement;return H?`${C.state} ${H}`:C.state}function G(V,C,H=""){return C&&(C.attributes?.friendly_name||C.entity_id)||H}function F2(V,C,H,L={},e){return V?V.callService(C,H,L,e):Promise.reject(new Error("hass indispon\xEDvel"))}function E(V,C){return V?.states?Object.keys(V.states).filter(L=>!C||C.length===0||C.includes(L.split(".")[0])).sort():[]}function q(V){return V?.locale?.language||V?.language||navigator.language||"pt-BR"}function B5(V,C){if(C)return C==="server"?V?.config?.time_zone||void 0:C}var y7={"clear-night":"C\xE9u limpo",cloudy:"Nublado",exceptional:"Excepcional",fog:"Neblina",hail:"Granizo",lightning:"Raios","lightning-rainy":"Tempestade",partlycloudy:"Parcialmente nublado",pouring:"Chuva forte",rainy:"Chuva",snowy:"Neve","snowy-rainy":"Neve e chuva",sunny:"Ensolarado",windy:"Ventania","windy-variant":"Vento e nuvens"},P5=V=>i(y7[V]||V||"\u2014");function w(V){return V?typeof V=="string"?V:V.message||V.error?.message||V.code||i("Erro desconhecido"):i("Erro desconhecido")}var F5="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var R5="M11 2H13V7H21V10H13V14H18V17H13V22H11V17H6V14H11V10H3V7H11V2Z";var E5="M4 22H2V2H4V22M22 7H6V10H22V7M16 14H6V17H16V14Z",D5="M20 2H22V22H20V2M2 10H18V7H2V10M8 17H18V14H8V17Z",N5="M22 22H2V20H22V22M10 2H7V18H10V2M17 8H14V18H17V8Z",I5="M22 11H17V6H14V11H10V3H7V11H1.8V13H7V21H10V13H14V18H17V13H22V11Z";var W5="M22 2V4H2V2H22M7 22H10V6H7V22M14 16H17V6H14V16Z";var z5="M2,2H16V16H2V2M22,8V22H8V18H10V20H20V10H18V8H22Z";var U5="M2,2H16V16H2V2M22,8V22H8V18H18V8H22M4,4V14H14V4H4Z";var G5="M9,10V12H7V10H9M13,10V12H11V10H13M17,10V12H15V10H17M19,3A2,2 0 0,1 21,5V19A2,2 0 0,1 19,21H5C3.89,21 3,20.1 3,19V5A2,2 0 0,1 5,3H6V1H8V3H16V1H18V3H19M19,19V8H5V19H19M9,14V16H7V14H9M13,14V16H11V14H13M17,14V16H15V14H17Z";var q5="M1,10V12A9,9 0 0,1 10,21H12C12,14.92 7.07,10 1,10M1,14V16A5,5 0 0,1 6,21H8A7,7 0 0,0 1,14M1,18V21H4A3,3 0 0,0 1,18M21,3H3C1.89,3 1,3.89 1,5V8H3V5H21V19H14V21H21A2,2 0 0,0 23,19V5C23,3.89 22.1,3 21,3Z";var Q5="M6.03 12.03L8.03 15.5L5.5 18.68L2 12.62L6.03 12.03M17 18V15.29C17.88 14.9 18.5 14.03 18.5 13C18.5 12.43 18.3 11.9 17.97 11.5L19.94 10.35C20.95 9.76 21.3 8.47 20.71 7.46L19.33 5.06C18.74 4.05 17.45 3.7 16.44 4.28L8.31 9C7.36 9.53 7.03 10.75 7.58 11.71L9.08 14.31C9.63 15.26 10.86 15.59 11.81 15.04L13.69 13.96C13.94 14.55 14.41 15.03 15 15.29V18C15 19.1 15.9 20 17 20H22V18H17Z";var j5="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z";var K5="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z";var X5="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z";var Y5="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z";var J5="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z";var C3="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z";var H3="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z";var V3="M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z";var L3="M13,6V11H18V7.75L22.25,12L18,16.25V13H13V18H16.25L12,22.25L7.75,18H11V13H6V16.25L1.75,12L6,7.75V11H11V6H7.75L12,1.75L16.25,6H13Z";var e3="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z";var r3="M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z";var t3="M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z";var M3="M11.83,9L15,12.16C15,12.11 15,12.05 15,12A3,3 0 0,0 12,9C11.94,9 11.89,9 11.83,9M7.53,9.8L9.08,11.35C9.03,11.56 9,11.77 9,12A3,3 0 0,0 12,15C12.22,15 12.44,14.97 12.65,14.92L14.2,16.47C13.53,16.8 12.79,17 12,17A5,5 0 0,1 7,12C7,11.21 7.2,10.47 7.53,9.8M2,4.27L4.28,6.55L4.73,7C3.08,8.3 1.78,10 1,12C2.73,16.39 7,19.5 12,19.5C13.55,19.5 15.03,19.2 16.38,18.66L16.81,19.08L19.73,22L21,20.73L3.27,3M12,7A5,5 0 0,1 17,12C17,12.64 16.87,13.26 16.64,13.82L19.57,16.75C21.07,15.5 22.27,13.86 23,12C21.27,7.61 17,4.5 12,4.5C10.6,4.5 9.26,4.75 8,5.2L10.17,7.35C10.74,7.13 11.35,7 12,7Z";var i3="M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9M12,4.5C17,4.5 21.27,7.61 23,12C21.27,16.39 17,19.5 12,19.5C7,19.5 2.73,16.39 1,12C2.73,7.61 7,4.5 12,4.5M3.18,12C4.83,15.36 8.24,17.5 12,17.5C15.76,17.5 19.17,15.36 20.82,12C19.17,8.64 15.76,6.5 12,6.5C8.24,6.5 4.83,8.64 3.18,12Z";var a3="M14,2L20,8V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V4A2,2 0 0,1 6,2H14M18,20V9H13V4H6V20H18M17,13V19H7L12,14L14,16M10,10.5A1.5,1.5 0 0,1 8.5,12A1.5,1.5 0 0,1 7,10.5A1.5,1.5 0 0,1 8.5,9A1.5,1.5 0 0,1 10,10.5Z";var o3="M5,5H10V7H7V10H5V5M14,5H19V10H17V7H14V5M17,14H19V19H14V17H17V14M10,17V19H5V14H7V17H10Z",A3="M14,14H19V16H16V19H14V14M5,14H10V19H8V16H5V14M8,5H10V10H5V8H8V5M19,8V10H14V5H16V8H19Z";var n3="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12C20,14.4 19,16.5 17.3,18C15.9,16.7 14,16 12,16C10,16 8.2,16.7 6.7,18C5,16.5 4,14.4 4,12A8,8 0 0,1 12,4M14,5.89C13.62,5.9 13.26,6.15 13.1,6.54L11.81,9.77L11.71,10C11,10.13 10.41,10.6 10.14,11.26C9.73,12.29 10.23,13.45 11.26,13.86C12.29,14.27 13.45,13.77 13.86,12.74C14.12,12.08 14,11.32 13.57,10.76L13.67,10.5L14.96,7.29L14.97,7.26C15.17,6.75 14.92,6.17 14.41,5.96C14.28,5.91 14.15,5.89 14,5.89M10,6A1,1 0 0,0 9,7A1,1 0 0,0 10,8A1,1 0 0,0 11,7A1,1 0 0,0 10,6M7,9A1,1 0 0,0 6,10A1,1 0 0,0 7,11A1,1 0 0,0 8,10A1,1 0 0,0 7,9M17,9A1,1 0 0,0 16,10A1,1 0 0,0 17,11A1,1 0 0,0 18,10A1,1 0 0,0 17,9Z";var d3="M10,4V8H14V4H10M16,4V8H20V4H16M16,10V14H20V10H16M16,16V20H20V16H16M14,20V16H10V20H14M8,20V16H4V20H8M8,14V10H4V14H8M8,8V4H4V8H8M10,14H14V10H10V14M4,2H20A2,2 0 0,1 22,4V20A2,2 0 0,1 20,22H4C2.92,22 2,21.1 2,20V4A2,2 0 0,1 4,2Z";var s3="M11,18H13V16H11V18M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,6A4,4 0 0,0 8,10H10A2,2 0 0,1 12,8A2,2 0 0,1 14,10C14,12 11,11.75 11,15H13C13,12.75 16,12.5 16,10A4,4 0 0,0 12,6Z";var l3="M8.5,13.5L11,16.5L14.5,12L19,18H5M21,19V5C21,3.89 20.1,3 19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19Z";var p3="M22,16V4A2,2 0 0,0 20,2H8A2,2 0 0,0 6,4V16A2,2 0 0,0 8,18H20A2,2 0 0,0 22,16M11,12L13.03,14.71L16,11L20,16H8M2,6V20A2,2 0 0,0 4,22H18V20H4V6";var m3="M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21M12,4A5,5 0 0,0 7,9C7,11.05 8.23,12.81 10,13.58V16H14V13.58C15.77,12.81 17,11.05 17,9A5,5 0 0,0 12,4Z";var v3="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z";var x3="M18 1C15.24 1 13 3.24 13 6V8H4C2.9 8 2 8.89 2 10V20C2 21.11 2.9 22 4 22H16C17.11 22 18 21.11 18 20V10C18 8.9 17.11 8 16 8H15V6C15 4.34 16.34 3 18 3C19.66 3 21 4.34 21 6V8H23V6C23 3.24 20.76 1 18 1M10 13C11.1 13 12 13.89 12 15C12 16.11 11.11 17 10 17C8.9 17 8 16.11 8 15C8 13.9 8.9 13 10 13Z";var c3="M3,7V13A9,9 0 0,0 12,22A9,9 0 0,0 21,13V7H17V13A5,5 0 0,1 12,18A5,5 0 0,1 7,13V7M17,5H21V2H17M3,5H7V2H3";var u3="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";var Z3="M15.5,14H14.71L14.43,13.73C15.41,12.59 16,11.11 16,9.5A6.5,6.5 0 0,0 9.5,3A6.5,6.5 0 0,0 3,9.5A6.5,6.5 0 0,0 9.5,16C11.11,16 12.59,15.41 13.73,14.43L14,14.71V15.5L19,20.5L20.5,19L15.5,14M9.5,14C7,14 5,12 5,9.5C5,7 7,5 9.5,5C12,5 14,7 14,9.5C14,12 12,14 9.5,14M7,9H12V10H7V9Z";var h3="M15.5,14L20.5,19L19,20.5L14,15.5V14.71L13.73,14.43C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.43,13.73L14.71,14H15.5M9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14M12,10H10V12H9V10H7V9H9V7H10V9H12V10Z";var S3="M21 16H3V4H21M21 2H3C1.89 2 1 2.89 1 4V16C1 17.11 1.9 18 3 18H10V20H8V22H16V20H14V18H21C22.11 18 23 17.11 23 16V4C23 2.89 22.1 2 21 2M15 5.5L14.38 6.87L13 7.5L14.38 8.13L15 9.5L15.63 8.13L17 7.5L15.63 6.87L15 5.5M10.5 7.5L9.41 9.91L7 11L9.41 12.09L10.5 14.5L11.6 12.09L14 11L11.6 9.91L10.5 7.5";var f3="M21,3V15.5A3.5,3.5 0 0,1 17.5,19A3.5,3.5 0 0,1 14,15.5A3.5,3.5 0 0,1 17.5,12C18.04,12 18.55,12.12 19,12.34V6.47L9,8.6V17.5A3.5,3.5 0 0,1 5.5,21A3.5,3.5 0 0,1 2,17.5A3.5,3.5 0 0,1 5.5,14C6.04,14 6.55,14.12 7,14.34V6L21,3Z";var g3="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z";var b3="M8,5.14V19.14L19,12.14L8,5.14Z";var O3="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";var y3="M18.4,10.6C16.55,9 14.15,8 11.5,8C6.85,8 2.92,11.03 1.54,15.22L3.9,16C4.95,12.81 7.95,10.5 11.5,10.5C13.45,10.5 15.23,11.22 16.62,12.38L13,16H22V7L18.4,10.6Z";var w3="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z";var k3="M11,13.5V21.5H3V13.5H11M9,15.5H5V19.5H9V15.5M12,2L17.5,11H6.5L12,2M12,5.86L10.08,9H13.92L12,5.86M17.5,13C20,13 22,15 22,17.5C22,20 20,22 17.5,22C15,22 13,20 13,17.5C13,15 15,13 17.5,13M17.5,15A2.5,2.5 0 0,0 15,17.5A2.5,2.5 0 0,0 17.5,20A2.5,2.5 0 0,0 20,17.5A2.5,2.5 0 0,0 17.5,15Z";var _3="M12,16A3,3 0 0,1 9,13C9,11.88 9.61,10.9 10.5,10.39L20.21,4.77L14.68,14.35C14.18,15.33 13.17,16 12,16M12,3C13.81,3 15.5,3.5 16.97,4.32L14.87,5.53C14,5.19 13,5 12,5A8,8 0 0,0 4,13C4,15.21 4.89,17.21 6.34,18.65H6.35C6.74,19.04 6.74,19.67 6.35,20.06C5.96,20.45 5.32,20.45 4.93,20.07V20.07C3.12,18.26 2,15.76 2,13A10,10 0 0,1 12,3M22,13C22,15.76 20.88,18.26 19.07,20.07V20.07C18.68,20.45 18.05,20.45 17.66,20.06C17.27,19.67 17.27,19.04 17.66,18.65V18.65C19.11,17.2 20,15.21 20,13C20,12 19.81,11 19.46,10.1L20.67,8C21.5,9.5 22,11.18 22,13Z";var $3="M11 6C13.76 6 16 8.24 16 11S13.76 16 11 16 6 13.76 6 11 8.24 6 11 6M11 1L13.39 4.42C12.65 4.15 11.84 4 11 4S9.35 4.15 8.61 4.42L11 1M2.34 6L6.5 5.65C5.9 6.16 5.36 6.78 4.94 7.5C4.5 8.24 4.25 9 4.11 9.79L2.34 6M2.36 16L4.12 12.23C4.26 13 4.53 13.78 4.95 14.5C5.37 15.24 5.91 15.86 6.5 16.37L2.36 16M19.65 6L17.88 9.79C17.74 9 17.47 8.23 17.05 7.5C16.63 6.78 16.1 6.15 15.5 5.64L19.65 6M23 13H21C21 15.05 20.22 17.1 18.66 18.66C17.09 20.23 15.05 21 13 21V23C15.56 23 18.12 22 20.07 20.07S23 15.56 23 13M19 13H17C17 14 16.61 15.05 15.83 15.83C15.05 16.61 14 17 13 17V19C14.54 19 16.08 18.41 17.25 17.24C18.41 16.08 19 14.54 19 13";var T3="M19,18H5V6H19M21,4H3C1.89,4 1,4.89 1,6V18A2,2 0 0,0 3,20H21A2,2 0 0,0 23,18V6C23,4.89 22.1,4 21,4M7,8H13V13H7V8M14,8H17V10H14V8M17,11V16H14V11H17M7,14H13V16H7V14Z";var B3="M14,17H7V15H14M17,13H7V11H17M17,9H7V7H17M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z";var P3="M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z";var F3="M12,4C8.9,4 6.18,6.03 5.3,9H18.7C17.82,6.04 15.09,4 12,4M12,2A9,9 0 0,1 21,11H13V19A3,3 0 0,1 10,22A3,3 0 0,1 7,19V18H9V19A1,1 0 0,0 10,20A1,1 0 0,0 11,19V11H3A9,9 0 0,1 12,2Z";var R3="M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z";var E3="M9,16V10H5L12,3L19,10H15V16H9M5,20V18H19V20H5Z";var D3="M17,10.5V7A1,1 0 0,0 16,6H4A1,1 0 0,0 3,7V17A1,1 0 0,0 4,18H16A1,1 0 0,0 17,17V13.5L21,17.5V6.5L17,10.5Z";var N3="M2,5V19H8V5H2M9,5V10H15V5H9M16,5V14H22V5H16M9,11V19H15V11H9M16,15V19H22V15H16Z";var I3="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M9.75,10A1.25,1.25 0 0,1 11,11.25A1.25,1.25 0 0,1 9.75,12.5A1.25,1.25 0 0,1 8.5,11.25A1.25,1.25 0 0,1 9.75,10M14.25,14.5A1.25,1.25 0 0,1 15.5,15.75A1.25,1.25 0 0,1 14.25,17A1.25,1.25 0 0,1 13,15.75A1.25,1.25 0 0,1 14.25,14.5Z";var W3="M6,19A5,5 0 0,1 1,14A5,5 0 0,1 6,9C7,6.65 9.3,5 12,5C15.43,5 18.24,7.66 18.5,11.03L19,11A4,4 0 0,1 23,15A4,4 0 0,1 19,19H6M19,13H17V12A5,5 0 0,0 12,7C9.5,7 7.45,8.82 7.06,11.19C6.73,11.07 6.37,11 6,11A3,3 0 0,0 3,14A3,3 0 0,0 6,17H19A2,2 0 0,0 21,15A2,2 0 0,0 19,13Z";var z3="M3,15H13A1,1 0 0,1 14,16A1,1 0 0,1 13,17H3A1,1 0 0,1 2,16A1,1 0 0,1 3,15M16,15H21A1,1 0 0,1 22,16A1,1 0 0,1 21,17H16A1,1 0 0,1 15,16A1,1 0 0,1 16,15M1,12A5,5 0 0,1 6,7C7,4.65 9.3,3 12,3C15.43,3 18.24,5.66 18.5,9.03L19,9C21.19,9 22.97,10.76 23,13H21A2,2 0 0,0 19,11H17V10A5,5 0 0,0 12,5C9.5,5 7.45,6.82 7.06,9.19C6.73,9.07 6.37,9 6,9A3,3 0 0,0 3,12C3,12.35 3.06,12.69 3.17,13H1.1L1,12M3,19H5A1,1 0 0,1 6,20A1,1 0 0,1 5,21H3A1,1 0 0,1 2,20A1,1 0 0,1 3,19M8,19H21A1,1 0 0,1 22,20A1,1 0 0,1 21,21H8A1,1 0 0,1 7,20A1,1 0 0,1 8,19Z",U3="M6,14A1,1 0 0,1 7,15A1,1 0 0,1 6,16A5,5 0 0,1 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16H18A1,1 0 0,1 17,15A1,1 0 0,1 18,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11A3,3 0 0,0 6,14M10,18A2,2 0 0,1 12,20A2,2 0 0,1 10,22A2,2 0 0,1 8,20A2,2 0 0,1 10,18M14.5,16A1.5,1.5 0 0,1 16,17.5A1.5,1.5 0 0,1 14.5,19A1.5,1.5 0 0,1 13,17.5A1.5,1.5 0 0,1 14.5,16M10.5,12A1.5,1.5 0 0,1 12,13.5A1.5,1.5 0 0,1 10.5,15A1.5,1.5 0 0,1 9,13.5A1.5,1.5 0 0,1 10.5,12Z";var G3="M6,16A5,5 0 0,1 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16H18A1,1 0 0,1 17,15A1,1 0 0,1 18,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11A3,3 0 0,0 6,14H7A1,1 0 0,1 8,15A1,1 0 0,1 7,16H6M12,11H15L13,15H15L11.25,22L12,17H9.5L12,11Z",q3="M4.5,13.59C5,13.87 5.14,14.5 4.87,14.96C4.59,15.44 4,15.6 3.5,15.33V15.33C2,14.47 1,12.85 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16A1,1 0 0,1 18,15A1,1 0 0,1 19,14A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11C3,12.11 3.6,13.08 4.5,13.6V13.59M9.5,11H12.5L10.5,15H12.5L8.75,22L9.5,17H7L9.5,11M17.5,18.67C17.5,19.96 16.5,21 15.25,21C14,21 13,19.96 13,18.67C13,17.12 15.25,14.5 15.25,14.5C15.25,14.5 17.5,17.12 17.5,18.67Z";var Q3="M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z",j3="M22,10.28C21.74,10.3 21.5,10.31 21.26,10.31C19.32,10.31 17.39,9.57 15.91,8.09C14.25,6.44 13.5,4.19 13.72,2C13.77,1.53 13.22,1 12.71,1C12.57,1 12.44,1.04 12.32,1.12C12,1.36 11.66,1.64 11.36,1.94C9.05,4.24 8.55,7.66 9.84,10.46C8.31,11.11 7.13,12.43 6.69,14.06L6,14A4,4 0 0,0 2,18A4,4 0 0,0 6,22H19A3,3 0 0,0 22,19A3,3 0 0,0 19,16C18.42,16 17.88,16.16 17.42,16.45L17.5,15.5C17.5,15.28 17.5,15.05 17.46,14.83C19.14,14.67 20.77,13.94 22.06,12.64C22.38,12.34 22.64,12 22.88,11.68C23.27,11.13 22.65,10.28 22.04,10.28M19,18A1,1 0 0,1 20,19A1,1 0 0,1 19,20H6A2,2 0 0,1 4,18A2,2 0 0,1 6,16H8.5V15.5C8.5,13.94 9.53,12.64 10.94,12.18C11.1,12.13 11.26,12.09 11.43,12.06C11.61,12.03 11.8,12 12,12C12.23,12 12.45,12.03 12.66,12.07C12.73,12.08 12.8,12.1 12.87,12.13C13,12.16 13.15,12.2 13.28,12.25C13.36,12.28 13.44,12.32 13.5,12.36C13.63,12.41 13.74,12.47 13.84,12.54C13.92,12.59 14,12.64 14.07,12.7C14.17,12.77 14.25,12.84 14.34,12.92C14.41,13 14.5,13.05 14.55,13.12C14.63,13.2 14.69,13.29 14.76,13.37C14.82,13.45 14.89,13.53 14.94,13.62C15,13.71 15.04,13.8 15.09,13.9C15.14,14 15.2,14.08 15.24,14.18C15.41,14.59 15.5,15.03 15.5,15.5V18M16.83,12.86C15.9,11.16 14.08,10 12,10H11.87C11.41,9.19 11.14,8.26 11.14,7.29C11.14,6.31 11.39,5.37 11.86,4.55C12.21,6.41 13.12,8.14 14.5,9.5C15.86,10.88 17.58,11.79 19.45,12.14C18.66,12.6 17.76,12.84 16.83,12.86Z",K3="M12.74,5.47C15.1,6.5 16.35,9.03 15.92,11.46C17.19,12.56 18,14.19 18,16V16.17C18.31,16.06 18.65,16 19,16A3,3 0 0,1 22,19A3,3 0 0,1 19,22H6A4,4 0 0,1 2,18A4,4 0 0,1 6,14H6.27C5,12.45 4.6,10.24 5.5,8.26C6.72,5.5 9.97,4.24 12.74,5.47M11.93,7.3C10.16,6.5 8.09,7.31 7.31,9.07C6.85,10.09 6.93,11.22 7.41,12.13C8.5,10.83 10.16,10 12,10C12.7,10 13.38,10.12 14,10.34C13.94,9.06 13.18,7.86 11.93,7.3M13.55,3.64C13,3.4 12.45,3.23 11.88,3.12L14.37,1.82L15.27,4.71C14.76,4.29 14.19,3.93 13.55,3.64M6.09,4.44C5.6,4.79 5.17,5.19 4.8,5.63L4.91,2.82L7.87,3.5C7.25,3.71 6.65,4.03 6.09,4.44M18,9.71C17.91,9.12 17.78,8.55 17.59,8L19.97,9.5L17.92,11.73C18.03,11.08 18.05,10.4 18,9.71M3.04,11.3C3.11,11.9 3.24,12.47 3.43,13L1.06,11.5L3.1,9.28C3,9.93 2.97,10.61 3.04,11.3M19,18H16V16A4,4 0 0,0 12,12A4,4 0 0,0 8,16H6A2,2 0 0,0 4,18A2,2 0 0,0 6,20H19A1,1 0 0,0 20,19A1,1 0 0,0 19,18Z";var X3="M9,12C9.53,12.14 9.85,12.69 9.71,13.22L8.41,18.05C8.27,18.59 7.72,18.9 7.19,18.76C6.65,18.62 6.34,18.07 6.5,17.54L7.78,12.71C7.92,12.17 8.47,11.86 9,12M13,12C13.53,12.14 13.85,12.69 13.71,13.22L11.64,20.95C11.5,21.5 10.95,21.8 10.41,21.66C9.88,21.5 9.56,20.97 9.7,20.43L11.78,12.71C11.92,12.17 12.47,11.86 13,12M17,12C17.53,12.14 17.85,12.69 17.71,13.22L16.41,18.05C16.27,18.59 15.72,18.9 15.19,18.76C14.65,18.62 14.34,18.07 14.5,17.54L15.78,12.71C15.92,12.17 16.47,11.86 17,12M17,10V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11C3,12.11 3.6,13.08 4.5,13.6V13.59C5,13.87 5.14,14.5 4.87,14.96C4.59,15.43 4,15.6 3.5,15.32V15.33C2,14.47 1,12.85 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12C23,13.5 22.2,14.77 21,15.46V15.46C20.5,15.73 19.91,15.57 19.63,15.09C19.36,14.61 19.5,14 20,13.72V13.73C20.6,13.39 21,12.74 21,12A2,2 0 0,0 19,10H17Z",Y3="M6,14.03A1,1 0 0,1 7,15.03C7,15.58 6.55,16.03 6,16.03C3.24,16.03 1,13.79 1,11.03C1,8.27 3.24,6.03 6,6.03C7,3.68 9.3,2.03 12,2.03C15.43,2.03 18.24,4.69 18.5,8.06L19,8.03A4,4 0 0,1 23,12.03C23,14.23 21.21,16.03 19,16.03H18C17.45,16.03 17,15.58 17,15.03C17,14.47 17.45,14.03 18,14.03H19A2,2 0 0,0 21,12.03A2,2 0 0,0 19,10.03H17V9.03C17,6.27 14.76,4.03 12,4.03C9.5,4.03 7.45,5.84 7.06,8.21C6.73,8.09 6.37,8.03 6,8.03A3,3 0 0,0 3,11.03A3,3 0 0,0 6,14.03M12,14.15C12.18,14.39 12.37,14.66 12.56,14.94C13,15.56 14,17.03 14,18C14,19.11 13.1,20 12,20A2,2 0 0,1 10,18C10,17.03 11,15.56 11.44,14.94C11.63,14.66 11.82,14.4 12,14.15M12,11.03L11.5,11.59C11.5,11.59 10.65,12.55 9.79,13.81C8.93,15.06 8,16.56 8,18A4,4 0 0,0 12,22A4,4 0 0,0 16,18C16,16.56 15.07,15.06 14.21,13.81C13.35,12.55 12.5,11.59 12.5,11.59",J3="M6,14A1,1 0 0,1 7,15A1,1 0 0,1 6,16A5,5 0 0,1 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16H18A1,1 0 0,1 17,15A1,1 0 0,1 18,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11A3,3 0 0,0 6,14M7.88,18.07L10.07,17.5L8.46,15.88C8.07,15.5 8.07,14.86 8.46,14.46C8.85,14.07 9.5,14.07 9.88,14.46L11.5,16.07L12.07,13.88C12.21,13.34 12.76,13.03 13.29,13.17C13.83,13.31 14.14,13.86 14,14.4L13.41,16.59L15.6,16C16.14,15.86 16.69,16.17 16.83,16.71C16.97,17.24 16.66,17.79 16.12,17.93L13.93,18.5L15.54,20.12C15.93,20.5 15.93,21.15 15.54,21.54C15.15,21.93 14.5,21.93 14.12,21.54L12.5,19.93L11.93,22.12C11.79,22.66 11.24,22.97 10.71,22.83C10.17,22.69 9.86,22.14 10,21.6L10.59,19.41L8.4,20C7.86,20.14 7.31,19.83 7.17,19.29C7.03,18.76 7.34,18.21 7.88,18.07Z";var C0="M18.5,18.67C18.5,19.96 17.5,21 16.25,21C15,21 14,19.96 14,18.67C14,17.12 16.25,14.5 16.25,14.5C16.25,14.5 18.5,17.12 18.5,18.67M4,17.36C3.86,16.82 4.18,16.25 4.73,16.11L7,15.5L5.33,13.86C4.93,13.46 4.93,12.81 5.33,12.4C5.73,12 6.4,12 6.79,12.4L8.45,14.05L9.04,11.8C9.18,11.24 9.75,10.92 10.29,11.07C10.85,11.21 11.17,11.78 11,12.33L10.42,14.58L12.67,14C13.22,13.83 13.79,14.15 13.93,14.71C14.08,15.25 13.76,15.82 13.2,15.96L10.95,16.55L12.6,18.21C13,18.6 13,19.27 12.6,19.67C12.2,20.07 11.54,20.07 11.15,19.67L9.5,18L8.89,20.27C8.75,20.83 8.18,21.14 7.64,21C7.08,20.86 6.77,20.29 6.91,19.74L7.5,17.5L5.26,18.09C4.71,18.23 4.14,17.92 4,17.36M1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16A1,1 0 0,1 18,15A1,1 0 0,1 19,14A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11C3,11.85 3.35,12.61 3.91,13.16C4.27,13.55 4.26,14.16 3.88,14.54C3.5,14.93 2.85,14.93 2.47,14.54C1.56,13.63 1,12.38 1,11Z",H0="M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z",V0="M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56M19,13V7H21V13H19M19,17V15H21V17";var R2="M4,10A1,1 0 0,1 3,9A1,1 0 0,1 4,8H12A2,2 0 0,0 14,6A2,2 0 0,0 12,4C11.45,4 10.95,4.22 10.59,4.59C10.2,5 9.56,5 9.17,4.59C8.78,4.2 8.78,3.56 9.17,3.17C9.9,2.45 10.9,2 12,2A4,4 0 0,1 16,6A4,4 0 0,1 12,10H4M19,12A1,1 0 0,0 20,11A1,1 0 0,0 19,10C18.72,10 18.47,10.11 18.29,10.29C17.9,10.68 17.27,10.68 16.88,10.29C16.5,9.9 16.5,9.27 16.88,8.88C17.42,8.34 18.17,8 19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14H5A1,1 0 0,1 4,13A1,1 0 0,1 5,12H19M18,18H4A1,1 0 0,1 3,17A1,1 0 0,1 4,16H18A3,3 0 0,1 21,19A3,3 0 0,1 18,22C17.17,22 16.42,21.66 15.88,21.12C15.5,20.73 15.5,20.1 15.88,19.71C16.27,19.32 16.9,19.32 17.29,19.71C17.47,19.89 17.72,20 18,20A1,1 0 0,0 19,19A1,1 0 0,0 18,18Z",L0="M6,6L6.69,6.06C7.32,3.72 9.46,2 12,2A5.5,5.5 0 0,1 17.5,7.5L17.42,8.45C17.88,8.16 18.42,8 19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14H6A4,4 0 0,1 2,10A4,4 0 0,1 6,6M6,8A2,2 0 0,0 4,10A2,2 0 0,0 6,12H19A1,1 0 0,0 20,11A1,1 0 0,0 19,10H15.5V7.5A3.5,3.5 0 0,0 12,4A3.5,3.5 0 0,0 8.5,7.5V8H6M18,18H4A1,1 0 0,1 3,17A1,1 0 0,1 4,16H18A3,3 0 0,1 21,19A3,3 0 0,1 18,22C17.17,22 16.42,21.66 15.88,21.12C15.5,20.73 15.5,20.1 15.88,19.71C16.27,19.32 16.9,19.32 17.29,19.71C17.47,19.89 17.72,20 18,20A1,1 0 0,0 19,19A1,1 0 0,0 18,18Z",e0="M16.36,14C16.44,13.34 16.5,12.68 16.5,12C16.5,11.32 16.44,10.66 16.36,10H19.74C19.9,10.64 20,11.31 20,12C20,12.69 19.9,13.36 19.74,14M14.59,19.56C15.19,18.45 15.65,17.25 15.97,16H18.92C17.96,17.65 16.43,18.93 14.59,19.56M14.34,14H9.66C9.56,13.34 9.5,12.68 9.5,12C9.5,11.32 9.56,10.65 9.66,10H14.34C14.43,10.65 14.5,11.32 14.5,12C14.5,12.68 14.43,13.34 14.34,14M12,19.96C11.17,18.76 10.5,17.43 10.09,16H13.91C13.5,17.43 12.83,18.76 12,19.96M8,8H5.08C6.03,6.34 7.57,5.06 9.4,4.44C8.8,5.55 8.35,6.75 8,8M5.08,16H8C8.35,17.25 8.8,18.45 9.4,19.56C7.57,18.93 6.03,17.65 5.08,16M4.26,14C4.1,13.36 4,12.69 4,12C4,11.31 4.1,10.64 4.26,10H7.64C7.56,10.66 7.5,11.32 7.5,12C7.5,12.68 7.56,13.34 7.64,14M12,4.03C12.83,5.23 13.5,6.57 13.91,8H10.09C10.5,6.57 11.17,5.23 12,4.03M18.92,8H15.97C15.65,6.75 15.19,5.55 14.59,4.44C16.43,5.07 17.96,6.34 18.92,8M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z";var w7={add:O3,alert:F5,alignLeft:E5,alignCenter:R5,alignRight:D5,alignTop:W5,alignMiddle:I5,alignBottom:N5,forward:z5,backward:U5,calendar:G5,cast:q5,camera:Q5,check:j5,chevronDown:K5,chevronRight:X5,clock:Y5,close:J5,cog:C3,copy:H3,save:V3,move:L3,delete:e3,more:r3,eye:t3,eyeOff:M3,file:a3,fullscreen:o3,fullscreenExit:A3,grid:d3,help:s3,image:l3,photos:p3,entity:m3,lock:v3,unlock:x3,magnet:c3,zoomOut:Z3,zoomIn:h3,logo:S3,music:f3,edit:g3,play:b3,redo:y3,refresh:w3,shape:k3,tablet:T3,text:B3,thermometer:P3,undo:R3,upload:E3,video:D3,layouts:N3,web:e0,humidity:I3,wind:R2,pressure:n3,uv:$3,visibility:i3,precipitation:F3,search:u3,sensor:_3},i1={"clear-night":Q3,cloudy:W3,exceptional:V0,fog:z3,hail:U3,lightning:G3,"lightning-rainy":q3,partlycloudy:K3,"partlycloudy-night":j3,pouring:X3,rainy:Y3,snowy:J3,"snowy-rainy":C0,sunny:H0,windy:R2,"windy-variant":L0},r0={sunny:"#ffca28","clear-night":"#b0bec5",partlycloudy:"#ffd54f",cloudy:"#cfd8dc",rainy:"#64b5f6",pouring:"#42a5f5",lightning:"#fff176","lightning-rainy":"#fff176",snowy:"#e3f2fd","snowy-rainy":"#90caf9",fog:"#b0bec5",hail:"#b3e5fc",windy:"#b2dfdb","windy-variant":"#b2dfdb",exceptional:"#ff8a65"};function m(V,C=24,H="currentColor"){let L=w7[V]||i1[V]||V;return a`<svg
    class="icon"
    viewBox="0 0 24 24"
    width=${C}
    height=${C}
    style="fill:${H};flex:none"
    aria-hidden="true"
  >
    ${h`<path d=${L}></path>`}
  </svg>`}function Q(V=""){let C=new Uint8Array(6);return(globalThis.crypto||window.crypto).getRandomValues(C),V+Array.from(C,H=>H.toString(16).padStart(2,"0")).join("")}var _=V=>V===void 0?void 0:JSON.parse(JSON.stringify(V)),P=(V,C)=>JSON.stringify(V)===JSON.stringify(C);function Z(V,C){customElements.get(V)||customElements.define(V,C)}function c1(V,C=!1){V&&(C?history.replaceState(history.state,"",V):history.pushState(null,"",V),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:C}})))}var E2=V=>typeof V=="string"&&/\{\{|\{%/.test(V);function D2(V){let C=[...V];for(let H=C.length-1;H>0;H--){let L=Math.floor(Math.random()*(H+1));[C[H],C[L]]=[C[L],C[H]]}return C}var N2=V=>{if(!V)return"0 B";let C=["B","KB","MB","GB"],H=Math.min(C.length-1,Math.floor(Math.log(V)/Math.log(1024)));return`${(V/1024**H).toFixed(H?1:0)} ${C[H]}`};function V2(V,C){return C.split(".").reduce((H,L)=>H?.[L],V)}function a1(V,C,H){let L=C.split("."),e=Array.isArray(V)?[...V]:{...V||{}},r=e;for(let M=0;M<L.length-1;M++){let o=L[M],A=r[o];r[o]=Array.isArray(A)?[...A]:{...A||{}},r=r[o]}let t=L[L.length-1];return H===void 0?delete r[t]:r[t]=H,e}var D=(V,C,H={})=>V.callWS({type:`smart_screensaver/${C}`,...H}),k={subscribe:(V,C)=>V.connection.subscribeMessage(C,{type:"smart_screensaver/editor/subscribe"}),saveLayout:(V,C)=>D(V,"layout/save",{layout:C}),createLayout:(V,C,H)=>D(V,"layout/create",H?{name:C,copy_from:H}:{name:C}),deleteLayout:(V,C)=>D(V,"layout/delete",{layout_id:C}),updateDevice:(V,C,H)=>D(V,"device/update",{device_id:C,changes:H}),deleteDevice:(V,C)=>D(V,"device/delete",{device_id:C}),command:(V,C,H,L={})=>D(V,"device/command",{device_id:C,command:H,...L}),preview:(V,C,H,L)=>D(V,"device/preview",{device_id:C,layout:H,duration:L}),updateSettings:(V,C)=>D(V,"settings/update",{settings:C}),renameMedia:(V,C,H)=>D(V,"media/rename",{media_id:C,name:H}),deleteMedia:(V,C)=>D(V,"media/delete",{media_id:C}),browserModEntities:(V,C)=>D(V,"browser_mod/entities",{browser_id:C})};function y(V,C){V.dispatchEvent(new CustomEvent("hass-notification",{detail:{message:C},bubbles:!0,composed:!0}))}var N={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},j=V=>(...C)=>({_$litDirective$:V,values:C}),W=class{constructor(C){}get _$AU(){return this._$AM._$AU}_$AT(C,H,L){this._$Ct=C,this._$AM=H,this._$Ci=L}_$AS(C,H){return this.update(C,H)}update(C,H){return this.render(...H)}};var{I:k7}=y5,t0=V=>V;var i0=V=>V.strings===void 0,M0=()=>document.createComment(""),o1=(V,C,H)=>{let L=V._$AA.parentNode,e=C===void 0?V._$AB:C._$AA;if(H===void 0){let r=L.insertBefore(M0(),e),t=L.insertBefore(M0(),e);H=new k7(r,t,V,V.options)}else{let r=H._$AB.nextSibling,t=H._$AM,M=t!==V;if(M){let o;H._$AQ?.(V),H._$AM=V,H._$AP!==void 0&&(o=V._$AU)!==t._$AU&&H._$AP(o)}if(r!==e||M){let o=H._$AA;for(;o!==r;){let A=t0(o).nextSibling;t0(L).insertBefore(o,e),o=A}}}return H},K=(V,C,H=V)=>(V._$AI(C,H),V),_7={},A1=(V,C=_7)=>V._$AH=C,a0=V=>V._$AH,L2=V=>{V._$AR(),V._$AA.remove()};var F=j(class extends W{constructor(V){if(super(V),V.type!==N.PROPERTY&&V.type!==N.ATTRIBUTE&&V.type!==N.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!i0(V))throw Error("`live` bindings can only contain a single expression")}render(V){return V}update(V,[C]){if(C===B||C===n)return C;let H=V.element,L=V.name;if(V.type===N.PROPERTY){if(C===H[L])return B}else if(V.type===N.BOOLEAN_ATTRIBUTE){if(!!C===H.hasAttribute(L))return B}else if(V.type===N.ATTRIBUTE&&H.getAttribute(L)===C+"")return B;return A1(V),C}});var I2=[{value:"system-ui",label:"Sistema"},{value:"Roboto",label:"Roboto"},{value:"Inter",label:"Inter",google:"100..900"},{value:"Montserrat",label:"Montserrat",google:"100..900"},{value:"Poppins",label:"Poppins",google:"100;200;300;400;500;600;700;800;900"},{value:"Lato",label:"Lato",google:"100;300;400;700;900"},{value:"Oswald",label:"Oswald",google:"200..700"},{value:"Bebas Neue",label:"Bebas Neue",google:!0},{value:"Playfair Display",label:"Playfair Display",google:"400..900"},{value:"Merriweather",label:"Merriweather",google:"300;400;700;900"},{value:"Orbitron",label:"Orbitron",google:"400..900"},{value:"Space Grotesk",label:"Space Grotesk",google:"300..700"},{value:"JetBrains Mono",label:"JetBrains Mono",google:"100..800"},{value:"Georgia",label:"Georgia"},{value:"Courier New",label:"Courier New"}],o0=new Set;function A0(V){if(!V||V==="system-ui")return"system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";let C=["Playfair Display","Merriweather","Georgia"].includes(V),L=["JetBrains Mono","Courier New"].includes(V)?"monospace":C?"serif":"sans-serif";return`'${V}', ${L}`}function n0(V){let C=I2.find(e=>e.value===V);if(!C?.google||o0.has(V))return;o0.add(V);let H=document.createElement("link");H.rel="stylesheet";let L=typeof C.google=="string"?`:wght@${C.google}`:"";H.href=`https://fonts.googleapis.com/css2?family=${encodeURIComponent(V)}${L}&display=swap`,document.head.appendChild(H)}var $=c`
  :host {
    --ssv-bg: var(--primary-background-color, #111318);
    --ssv-card: var(--card-background-color, #1c1f26);
    --ssv-text: var(--primary-text-color, #e8eaed);
    --ssv-muted: var(--secondary-text-color, #9aa0a6);
    --ssv-border: var(--divider-color, rgba(255, 255, 255, 0.12));
    --ssv-accent: var(--primary-color, #03a9f4);
    --ssv-danger: var(--error-color, #ef5350);
    --ssv-ok: var(--success-color, #43a047);
    --ssv-radius: 10px;
    color: var(--ssv-text);
    font-family: var(--paper-font-body1_-_font-family, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
    font-size: 14px;
  }
  * {
    box-sizing: border-box;
  }
  button {
    font: inherit;
    color: inherit;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 34px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--ssv-border);
    background: transparent;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s, border-color 0.15s;
  }
  .btn:hover:not(:disabled) {
    background: rgba(127, 127, 127, 0.14);
  }
  .btn:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .btn.primary {
    background: var(--ssv-accent);
    border-color: var(--ssv-accent);
    color: var(--text-primary-color, #fff);
  }
  .btn.primary:hover:not(:disabled) {
    filter: brightness(1.1);
    background: var(--ssv-accent);
  }
  .btn.danger {
    color: var(--ssv-danger);
    border-color: color-mix(in srgb, var(--ssv-danger) 50%, transparent);
  }
  .btn.icon-only {
    width: 34px;
    padding: 0;
  }
  .btn.small {
    height: 28px;
    padding: 0 8px;
    font-size: 13px;
  }
  .btn.small.icon-only {
    width: 28px;
  }
  .btn.active {
    background: color-mix(in srgb, var(--ssv-accent) 22%, transparent);
    border-color: var(--ssv-accent);
  }
  input,
  select,
  textarea {
    font: inherit;
    color: var(--ssv-text);
    background: var(--input-fill-color, rgba(127, 127, 127, 0.1));
    border: 1px solid var(--ssv-border);
    border-radius: 8px;
    padding: 7px 9px;
    width: 100%;
    min-width: 0;
    outline: none;
  }
  input:focus,
  select:focus,
  textarea:focus {
    border-color: var(--ssv-accent);
  }
  select option {
    background: var(--ssv-card);
    color: var(--ssv-text);
  }
  textarea {
    resize: vertical;
    min-height: 72px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 13px;
  }
  label.field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 10px;
  }
  .field > span.label,
  .label {
    font-size: 12px;
    color: var(--ssv-muted);
  }
  .help {
    font-size: 12px;
    color: var(--ssv-muted);
    line-height: 1.4;
  }
  .row {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .grid2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .card {
    background: var(--ssv-card);
    border: 1px solid var(--ssv-border);
    border-radius: var(--ssv-radius);
    padding: 16px;
  }
  .switch {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
    cursor: pointer;
  }
  .switch input {
    appearance: none;
    width: 38px;
    height: 22px;
    padding: 0;
    border-radius: 999px;
    background: rgba(127, 127, 127, 0.35);
    border: none;
    position: relative;
    flex: none;
    cursor: pointer;
    transition: background 0.2s;
  }
  .switch input::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s;
  }
  .switch input:checked {
    background: var(--ssv-accent);
  }
  .switch input:checked::after {
    transform: translateX(16px);
  }
  .segmented {
    display: flex;
    border: 1px solid var(--ssv-border);
    border-radius: 8px;
    overflow: hidden;
  }
  .segmented button {
    flex: 1;
    border: none;
    background: transparent;
    padding: 6px 4px;
    cursor: pointer;
    font-size: 12px;
  }
  .segmented button + button {
    border-left: 1px solid var(--ssv-border);
  }
  .segmented button.on {
    background: color-mix(in srgb, var(--ssv-accent) 25%, transparent);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chips button {
    border: 1px solid var(--ssv-border);
    border-radius: 999px;
    background: transparent;
    padding: 4px 10px;
    cursor: pointer;
    font-size: 12px;
  }
  .chips button.on {
    border-color: var(--ssv-accent);
    background: color-mix(in srgb, var(--ssv-accent) 25%, transparent);
  }
  details.section {
    border-top: 1px solid var(--ssv-border);
    padding: 10px 0 4px;
  }
  details.section > summary {
    cursor: pointer;
    font-weight: 600;
    list-style: none;
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 10px;
    user-select: none;
  }
  details.section > summary::-webkit-details-marker {
    display: none;
  }
  details.section > summary::before {
    content: "▸";
    color: var(--ssv-muted);
    transition: transform 0.15s;
  }
  details.section[open] > summary::before {
    transform: rotate(90deg);
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(127, 127, 127, 0.18);
    color: var(--ssv-muted);
    white-space: nowrap;
  }
  .badge.ok {
    background: color-mix(in srgb, var(--ssv-ok) 20%, transparent);
    color: var(--ssv-ok);
  }
  .badge.accent {
    background: color-mix(in srgb, var(--ssv-accent) 20%, transparent);
    color: var(--ssv-accent);
  }
  .badge.warn {
    background: rgba(255, 167, 38, 0.18);
    color: #ffa726;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--ssv-muted);
    flex: none;
  }
  .dot.on {
    background: var(--ssv-ok);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ssv-ok) 25%, transparent);
  }
  .muted {
    color: var(--ssv-muted);
  }
  .empty-state {
    padding: 40px 20px;
    text-align: center;
    color: var(--ssv-muted);
  }
  h2 {
    font-size: 18px;
    margin: 0 0 12px;
    font-weight: 600;
  }
  h3 {
    font-size: 15px;
    margin: 0 0 10px;
    font-weight: 600;
  }
  .scroll {
    overflow: auto;
  }
`;var d0=[["Clima e ambiente","thermometer thermometer-high thermometer-low sun-thermometer home-thermometer water-thermometer water-percent water weather-sunny weather-night weather-partly-cloudy weather-cloudy weather-rainy weather-pouring weather-snowy weather-windy weather-lightning weather-sunset umbrella snowflake gauge air-filter air-purifier air-humidifier molecule-co2 smoke-detector fire leaf sprout flower flower-tulip tree"],["Energia","flash lightning-bolt power power-plug power-socket-eu solar-power solar-panel battery battery-charging battery-50 battery-10 home-battery transmission-tower meter-electric current-ac gas-cylinder fuel ev-station car-electric"],["Portas, janelas e seguran\xE7a","door door-open door-closed door-closed-lock window-closed window-open window-shutter window-shutter-open blinds garage garage-open gate gate-open lock lock-open-variant key shield-home shield-check alarm-light bell doorbell cctv motion-sensor run walk account account-group home-account fingerprint"],["Luzes e aparelhos","lightbulb lightbulb-outline lightbulb-group ceiling-light floor-lamp lamp led-strip-variant fan air-conditioner radiator heat-wave television speaker music cast washing-machine tumble-dryer dishwasher fridge stove microwave coffee-maker robot-vacuum kettle water-boiler water-pump pool shower toilet sprinkler-variant printer-3d"],["Rede e sistema","wifi router-wireless access-point ethernet server desktop-tower laptop cellphone tablet cpu-64-bit harddisk memory chip cloud web"],["Casa e outros","home home-outline sofa bed silverware-fork-knife car bike bus train airplane trash-can recycle package-variant mailbox calendar clock-outline timer-outline alarm heart star check-circle alert alert-circle information cat dog baby-face-outline teddy-bear glass-cocktail phone email map-marker gamepad-variant"]].map(([V,C])=>[V,C.split(" ")]),$7={thermometer:"temperatura termometro",water:"agua",percent:"umidade",weather:"clima tempo",sunny:"sol dia",night:"noite lua",cloudy:"nuvem nublado",rainy:"chuva",pouring:"chuva forte",snowy:"neve",windy:"vento",lightning:"raio trovao tempestade",sunset:"por do sol",umbrella:"guarda-chuva chuva",snowflake:"neve frio",sun:"sol",gauge:"medidor pressao",air:"ar",filter:"filtro",purifier:"purificador",humidifier:"umidificador",co2:"gas carbonico",smoke:"fumaca",fire:"fogo incendio",leaf:"folha planta",sprout:"planta broto horta",flower:"flor jardim",tulip:"flor",tree:"arvore jardim",flash:"energia",bolt:"energia raio",power:"energia liga desliga",plug:"tomada plugue",socket:"tomada",solar:"solar",panel:"painel placa",battery:"bateria",charging:"carregando",tower:"torre rede eletrica",meter:"medidor relogio de luz",electric:"eletrico",current:"corrente",gas:"gas",cylinder:"botijao",fuel:"combustivel",station:"carregador",car:"carro",door:"porta",open:"aberta aberto",closed:"fechada fechado",window:"janela",shutter:"persiana",blinds:"persiana cortina",garage:"garagem",gate:"portao",lock:"fechadura trava",key:"chave",shield:"seguranca alarme protecao",alarm:"alarme despertador",light:"luz",bell:"campainha sino",doorbell:"campainha",cctv:"camera seguranca",motion:"movimento presenca",run:"movimento presenca",walk:"andar presenca",account:"pessoa usuario",group:"grupo familia",home:"casa",fingerprint:"digital biometria",lightbulb:"lampada luz",ceiling:"teto",floor:"chao",lamp:"abajur luminaria",strip:"fita led",fan:"ventilador",conditioner:"ar-condicionado",radiator:"aquecedor",heat:"calor",television:"tv televisao",speaker:"caixa de som alto-falante",music:"musica",cast:"transmitir chromecast",washing:"lavar lavadora",machine:"maquina",tumble:"secadora",dryer:"secadora",dishwasher:"lava-loucas",fridge:"geladeira",stove:"fogao",microwave:"micro-ondas",coffee:"cafe cafeteira",robot:"robo",vacuum:"aspirador",kettle:"chaleira",boiler:"aquecedor boiler",pump:"bomba",pool:"piscina",shower:"chuveiro banho",toilet:"banheiro",sprinkler:"irrigacao",printer:"impressora",wifi:"wi-fi rede internet",router:"roteador",access:"ponto de acesso",ethernet:"rede cabo",server:"servidor",desktop:"computador",laptop:"notebook",cellphone:"celular telefone",cpu:"processador",harddisk:"disco hd",memory:"memoria",cloud:"nuvem",web:"internet site",sofa:"sofa sala",bed:"cama quarto",silverware:"cozinha talher comida",bike:"bicicleta",bus:"onibus",train:"trem",airplane:"aviao viagem",trash:"lixo",can:"lixeira",recycle:"reciclagem",package:"pacote encomenda",mailbox:"correio caixa de correio",calendar:"calendario agenda",clock:"relogio hora",timer:"temporizador",heart:"coracao",star:"estrela favorito",check:"ok certo",alert:"alerta aviso",information:"informacao",cat:"gato",dog:"cachorro",baby:"bebe",teddy:"brinquedo",bear:"urso",glass:"copo",cocktail:"bebida",phone:"telefone",email:"e-mail",map:"mapa",marker:"local endereco",gamepad:"videogame jogo"},s0=V=>String(V).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");function T7(V){let C=s0(V).replace(/^mdi:/,"").split(/\s+/).filter(Boolean),H=d0.flatMap(([,L])=>L);return C.length?H.filter(L=>{let e=`${L} ${L.split("-").map(r=>$7[r]||"").join(" ")}`;return C.every(r=>e.includes(r))}):H}function B7(V){let C=String(V||"").trim();return C?C.includes(":")?C:`mdi:${C}`:""}var u1=class extends f{_set(C){this.value=C,this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:C}}))}_icon(C){return customElements.get("ha-icon")?a`<ha-icon .icon=${C}></ha-icon>`:a`<span style="font-size:9px">${C.replace("mdi:","")}</span>`}_grid(){let C=this._query||"",H=new Set(T7(C)),L=d0.map(([t,M])=>[t,M.filter(o=>H.has(o))]).filter(([,t])=>t.length),e=s0(C).replace(/^mdi:/,"").trim(),r=e&&/^[a-z0-9-]+$/.test(e)&&!L.length?`mdi:${e}`:"";return a`<div class="grid">
      ${r?a`<div class="group">${i("Pelo nome")}</div>
            <button title=${r} @click=${()=>this._choose(r)}>${this._icon(r)}</button>`:n}
      ${L.map(([t,M])=>a`<div class="group">${i(t)}</div>
          ${M.map(o=>a`<button
              class=${this.value===`mdi:${o}`?"on":""}
              title=${o}
              @click=${()=>this._choose(`mdi:${o}`)}
            >
              ${this._icon(`mdi:${o}`)}
            </button>`)}`)}
      ${!L.length&&!r?a`<div class="none">${i("Nenhum \xEDcone encontrado")}</div>`:n}
    </div>`}_choose(C){this._set(C),this._open=!1}render(){return a`<div class="row">
        <span class="preview">${this.value?this._icon(this.value):m("sensor",20)}</span>
        <input
          class="grow"
          .value=${this.value||""}
          placeholder=${i("autom\xE1tico")}
          @change=${C=>this._set(B7(C.target.value))}
        />
        <button class="btn small" @click=${()=>this._open=!this._open}>${i("Escolher")}</button>
        ${this.value?a`<button class="btn small icon-only" title=${i("Limpar")} @click=${()=>this._set("")}>×</button>`:n}
      </div>
      ${this._open?a`<div class="panel">
            <input
              style="width:100%"
              placeholder=${i("Buscar (ex.: porta, temperatura, door)")}
              .value=${this._query||""}
              @input=${C=>this._query=C.target.value}
            />
            ${this._grid()}
          </div>`:n}`}};p(u1,"properties",{value:{type:String},_open:{state:!0},_query:{state:!0}}),p(u1,"styles",[$,c`
      :host {
        display: block;
      }
      .row {
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .preview {
        width: 34px;
        height: 34px;
        flex: none;
        display: grid;
        place-items: center;
        border: 1px solid var(--ssv-border);
        border-radius: 8px;
        --mdc-icon-size: 22px;
      }
      input.grow {
        flex: 1;
        min-width: 0;
      }
      .panel {
        margin-top: 6px;
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        padding: 8px;
        background: var(--ssv-card);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
        gap: 4px;
        max-height: 260px;
        overflow: auto;
        margin-top: 6px;
      }
      .group {
        grid-column: 1 / -1;
        font-size: 11px;
        color: var(--ssv-muted);
        margin: 6px 0 0;
      }
      .grid button {
        height: 36px;
        border: 1px solid transparent;
        border-radius: 8px;
        background: transparent;
        cursor: pointer;
        display: grid;
        place-items: center;
        --mdc-icon-size: 22px;
      }
      .grid button:hover,
      .grid button.on {
        border-color: var(--ssv-accent);
        background: color-mix(in srgb, var(--ssv-accent) 15%, transparent);
      }
      .none {
        grid-column: 1 / -1;
        color: var(--ssv-muted);
        font-size: 12px;
        padding: 6px 2px;
      }
    `]);Z("ssv-icon-field",u1);var l0=new Map,W2=168*3600,P7=6*3600*1e3,Z1=V=>`media:${V}`,r1=V=>typeof V=="string"&&V.startsWith("media:"),e2=V=>r1(V)?V.slice(6):null;async function X(V,C){if(!C||typeof C!="string")return"";if(!r1(C)&&!C.startsWith("media-source://"))return C;let H=l0.get(C);if(H&&H.expires-Date.now()>P7)return H.url;if(!V?.callWS)return"";let L="";return r1(C)?L=(await V.callWS({type:"auth/sign_path",path:`/api/smart_screensaver/media/${encodeURIComponent(e2(C))}`,expires:W2})).path:L=(await V.callWS({type:"media_source/resolve_media",media_content_id:C,expires:W2})).url,l0.set(C,{url:L,expires:Date.now()+W2*1e3}),L}var p0=new Map;async function m0(V,C,H=1){let L=p0.get(C);if(L&&Date.now()-L.at<1800*1e3)return L.items;let e=await V.callWS({type:"media_source/browse_media",media_content_id:C}),r=[];for(let t of e.children||[]){let M=t.media_content_type||"";if(t.media_class==="image"||M.startsWith("image/"))r.push(t.media_content_id);else if(t.can_expand&&H>0)try{r=r.concat(await m0(V,t.media_content_id,H-1))}catch{}}return p0.set(C,{items:r,at:Date.now()}),r}async function v0(V,C={}){let H=C.source||"media";if(H==="media")return(C.media_ids||[]).map(Z1);if(H==="urls")return(C.urls||[]).filter(Boolean);if(H==="folder"&&C.folder)try{return await m0(V,C.folder)}catch(L){return console.warn("[Smart Screensaver] pasta de m\xEDdia indispon\xEDvel",C.folder,L),[]}return[]}function x0(V){return new Promise(C=>{if(!V)return C(!1);let H=new Image;H.decoding="async",H.onload=()=>{(H.decode?H.decode():Promise.resolve()).then(()=>C(!0),()=>C(!0))},H.onerror=()=>C(!1),H.src=V})}var r2="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm";async function t2(V,C,H=()=>{}){let L=V.auth;L?.expired&&L.refreshAccessToken&&await L.refreshAccessToken();let e=L?.accessToken||L?.data?.access_token;return new Promise((r,t)=>{let M=new XMLHttpRequest;M.open("POST","/api/smart_screensaver/media"),e&&M.setRequestHeader("Authorization",`Bearer ${e}`),M.upload.onprogress=A=>{A.lengthComputable&&H(A.loaded/A.total)},M.onload=()=>{let A={};try{A=JSON.parse(M.responseText||"{}")}catch{A={}}M.status>=200&&M.status<300?r(A):t(new Error(A.message||`HTTP ${M.status}`))},M.onerror=()=>t(new Error("Falha de rede ao enviar"));let o=new FormData;o.append("file",C,C.name),M.send(o)})}var h1=class extends f{willUpdate(C){if(C.has("src")&&this.hass){let H=this.src;X(this.hass,H).then(L=>{H===this.src&&(this._url=L)}).catch(()=>{})}}render(){return this._url?this.kind==="video"?a`<video src=${this._url} muted preload="metadata" playsinline></video>`:a`<img src=${this._url} alt="" loading="lazy" />`:n}};p(h1,"properties",{hass:{attribute:!1},src:{type:String},kind:{type:String},_url:{state:!0}}),p(h1,"styles",c`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      background: rgba(127, 127, 127, 0.15);
      border-radius: 8px;
    }
    img,
    video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  `);Z("ssv-thumb",h1);var S1=class extends f{constructor(){super(),this._selected=[],this._tab="library",this._url="",this._uploads=[]}open(C){let H=this.multiple?C||[]:C?[C]:[];this._selected=H.filter(r1).map(e2);let L=!this.multiple&&C&&!r1(C)?C:"";this._url=L,this._tab=L?L.startsWith("media-source://")?"source":"url":"library",this._error="",this.hidden=!1,this.requestUpdate()}close(){this.hidden=!0}get _items(){return Object.values(this.media||{}).filter(C=>!this.kind||C.kind===this.kind).sort((C,H)=>H.created_at-C.created_at)}_toggle(C){this.multiple?this._selected=this._selected.includes(C)?this._selected.filter(H=>H!==C):[...this._selected,C]:this._selected=[C]}async _upload(C){this._error="";for(let H of C){let L={name:H.name,progress:0};this._uploads=[...this._uploads,L];try{let e=await t2(this.hass,H,r=>{L.progress=r,this._uploads=[...this._uploads]});this.multiple?this._selected=[...this._selected,e.id]:this._selected=[e.id]}catch(e){this._error=`${H.name}: ${e.message}`}this._uploads=this._uploads.filter(e=>e!==L)}}_confirm(){let C;this._tab==="library"?C=this.multiple?this._selected.map(Z1):this._selected[0]?Z1(this._selected[0]):"":C=this._url.trim(),this.dispatchEvent(new CustomEvent("picked",{detail:{value:C}})),this.close()}_libraryTab(){return a`${this._error?a`<div class="error">${this._error}</div>`:n}
      ${this._uploads.map(C=>a`<div class="progress">${i("Enviando")} ${C.name}… ${Math.round(C.progress*100)}%</div>`)}
      <div class="grid">
        <label
          class="upload"
          @dragover=${C=>{C.preventDefault(),C.currentTarget.classList.add("drag")}}
          @dragleave=${C=>C.currentTarget.classList.remove("drag")}
          @drop=${C=>{C.preventDefault(),C.currentTarget.classList.remove("drag"),this._upload([...C.dataTransfer.files])}}
        >
          ${m("upload",28)}
          <span>${i("Enviar arquivos")}<br />${i("ou arraste para c\xE1")}</span>
          <input
            type="file"
            accept=${r2}
            multiple
            hidden
            @change=${C=>{this._upload([...C.target.files]),C.target.value=""}}
          />
        </label>
        ${this._items.map(C=>a`<div
            class="item ${this._selected.includes(C.id)?"on":""}"
            @click=${()=>this._toggle(C.id)}
            @dblclick=${()=>{this.multiple||(this._selected=[C.id],this._confirm())}}
          >
            <ssv-thumb .hass=${this.hass} src=${Z1(C.id)} kind=${C.kind}></ssv-thumb>
            ${C.kind==="video"?a`<span class="tag">${i("V\xEDdeo")}</span>`:n}
            ${this._selected.includes(C.id)?a`<span class="check">${m("check",16)}</span>`:n}
            <div class="name">${C.name}</div>
          </div>`)}
      </div>`}render(){if(this.hidden)return n;let C=!this.multiple;return a`<div class="backdrop" @click=${H=>H.target===H.currentTarget&&this.close()}>
      <div class="dialog" role="dialog" aria-modal="true">
        <header>
          <h3>${this.multiple?i("Escolher fotos"):i("Escolher m\xEDdia")}</h3>
          <button class="btn icon-only" @click=${this.close} title=${i("Fechar")}>${m("close",20)}</button>
        </header>
        <div class="body">
          ${C?a`<div class="tabs">
                ${[["library",i("Biblioteca")],["url",i("Endere\xE7o (URL)")],["source",i("Media Source do HA")]].map(([H,L])=>a`<button class="btn small ${this._tab===H?"active":""}" @click=${()=>this._tab=H}>
                      ${L}
                    </button>`)}
              </div>`:n}
          ${this._tab==="library"?this._libraryTab():a`<label class="field">
                <span class="label"
                  >${this._tab==="url"?i("Endere\xE7o da imagem ou v\xEDdeo"):i("Identificador do Media Source")}</span
                >
                <input
                  .value=${this._url}
                  placeholder=${this._tab==="url"?"https://\u2026 ou /local/imagem.jpg":"media-source://media_source/local/foto.jpg"}
                  @input=${H=>this._url=H.target.value}
                />
              </label>
              ${this._url?a`<ssv-thumb style="max-width:360px;aspect-ratio:16/9" .hass=${this.hass} src=${this._url}></ssv-thumb>`:n}`}
        </div>
        <footer>
          ${this.multiple?a`<span class="muted grow">${i("{n} selecionadas",{n:this._selected.length})}</span>`:n}
          <button class="btn" @click=${this.close}>${i("Cancelar")}</button>
          <button class="btn primary" @click=${this._confirm}>${i("Usar")}</button>
        </footer>
      </div>
    </div>`}};p(S1,"properties",{hass:{attribute:!1},media:{attribute:!1},multiple:{type:Boolean},kind:{type:String},_selected:{state:!0},_tab:{state:!0},_url:{state:!0},_uploads:{state:!0},_error:{state:!0}}),p(S1,"styles",[$,c`
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.55);
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .dialog {
        width: min(900px, 100%);
        max-height: min(86vh, 900px);
        display: flex;
        flex-direction: column;
        background: var(--ssv-card);
        border-radius: 14px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        overflow: hidden;
      }
      header,
      footer {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        border-bottom: 1px solid var(--ssv-border);
      }
      footer {
        border-top: 1px solid var(--ssv-border);
        border-bottom: none;
        justify-content: flex-end;
      }
      header h3 {
        margin: 0;
        flex: 1;
      }
      .body {
        padding: 16px;
        overflow: auto;
        flex: 1;
      }
      .tabs {
        display: flex;
        gap: 6px;
        margin-bottom: 14px;
        flex-wrap: wrap;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
        gap: 10px;
      }
      .item {
        position: relative;
        cursor: pointer;
        border-radius: 10px;
        border: 2px solid transparent;
        padding: 2px;
      }
      .item.on {
        border-color: var(--ssv-accent);
      }
      .item ssv-thumb {
        aspect-ratio: 4 / 3;
      }
      .item .name {
        font-size: 11px;
        color: var(--ssv-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 4px;
      }
      .check {
        position: absolute;
        top: 8px;
        right: 8px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: var(--ssv-accent);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tag {
        position: absolute;
        left: 8px;
        top: 8px;
        background: rgba(0, 0, 0, 0.6);
        color: #fff;
        border-radius: 6px;
        padding: 1px 6px;
        font-size: 11px;
      }
      .upload {
        border: 2px dashed var(--ssv-border);
        border-radius: 10px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        color: var(--ssv-muted);
        cursor: pointer;
        aspect-ratio: 4 / 3;
        font-size: 12px;
        text-align: center;
        padding: 8px;
      }
      .upload.drag {
        border-color: var(--ssv-accent);
        color: var(--ssv-accent);
      }
      .progress {
        font-size: 12px;
        color: var(--ssv-muted);
        margin-bottom: 10px;
      }
      .error {
        color: var(--ssv-danger);
        margin-bottom: 10px;
      }
    `]);Z("ssv-media-dialog",S1);var f1=class extends f{_open(){this.renderRoot.querySelector("ssv-media-dialog").open(this.value)}_emit(C){this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:C}}))}_label(C){return r1(C)?this.media?.[e2(C)]?.name||i("Arquivo removido"):C}render(){let C=this.value;return a`${this.multiple?a`${(C||[]).length?a`<div class="preview">
                  ${C.slice(0,18).map(H=>a`<ssv-thumb .hass=${this.hass} src=${H}></ssv-thumb>`)}
                </div>`:n}
            <div class="row">
              <button class="btn small" @click=${this._open}>${m("photos",16)} ${i("Escolher fotos")}</button>
              <span class="muted">${i("{n} fotos",{n:(C||[]).length})}</span>
            </div>`:a`<div class="single">
            ${C?a`<ssv-thumb .hass=${this.hass} src=${C} kind=${this.kind||"image"}></ssv-thumb>`:n}
            <div class="grow">
              <div class="value">${C?this._label(C):i("Nenhuma")}</div>
              <div class="row" style="margin-top:4px">
                <button class="btn small" @click=${this._open}>${i("Escolher")}</button>
                ${C?a`<button class="btn small" @click=${()=>this._emit("")}>${i("Remover")}</button>`:n}
              </div>
            </div>
          </div>`}
      <ssv-media-dialog
        hidden
        .hass=${this.hass}
        .media=${this.media}
        ?multiple=${this.multiple}
        kind=${this.kind||""}
        @picked=${H=>this._emit(H.detail.value)}
      ></ssv-media-dialog>`}};p(f1,"properties",{hass:{attribute:!1},media:{attribute:!1},value:{attribute:!1},multiple:{type:Boolean},kind:{type:String}}),p(f1,"styles",[$,c`
      .preview {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
        gap: 6px;
        margin-bottom: 8px;
      }
      ssv-thumb {
        aspect-ratio: 1;
      }
      .single {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .single ssv-thumb {
        width: 64px;
        height: 48px;
        flex: none;
      }
      .value {
        font-size: 12px;
        color: var(--ssv-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `]);Z("ssv-media-field",f1);var z2=["mon","tue","wed","thu","fri","sat","sun"],F7={mon:"Seg",tue:"Ter",wed:"Qua",thu:"Qui",fri:"Sex",sat:"S\xE1b",sun:"Dom"},R7=/^#([0-9a-f]{6})([0-9a-f]{2})?$/i;function E7(V){let C=R7.exec(V||"");if(!C)return{hex:"#000000",alpha:100,valid:!1};let H=C[2]?Math.round(parseInt(C[2],16)/255*100):100;return{hex:`#${C[1]}`,alpha:H,valid:!0}}function M2(V,C){if(C>=100)return V;let H=Math.round(Math.max(0,C)/100*255).toString(16).padStart(2,"0");return`${V}${H}`}var g1=V=>`dl-${V.replace(/[^a-z0-9]/gi,"_")}`;function i2(V,C,H){return a`<datalist id=${g1(C)}>
    ${E(V,H).map(L=>a`<option value=${L}>${G(V,V.states[L])}</option>`)}
  </datalist>`}function D7(V){return Object.values(V?.panels||{}).filter(H=>H.component_name==="lovelace"||H.url_path==="lovelace").map(H=>`/${H.url_path}`).sort()}function T(V,C,H,L){let e=r=>V2(C,r);return V.filter(r=>!r.when||r.when(e)).map(r=>{let t=r.get?r.get(e):e(r.key);return t===void 0&&r.default!==void 0&&(t=typeof r.default=="function"?r.default(e):r.default),N7(r,t,H,L)})}function N7(V,C,H,L){let e=(M,o=!0)=>H(V.key,M,{commit:o}),r=a`<span class="label">${i(V.label)}</span>`,t=V.help?a`<span class="help">${i(V.help)}</span>`:n;switch(V.type){case"boolean":return a`<label class="switch">
        <span>${i(V.label)}</span>
        <input type="checkbox" .checked=${F(!!C)} @change=${M=>e(M.target.checked)} />
      </label>${V.help?a`<span class="help" style="display:block;margin:-4px 0 10px">${i(V.help)}</span>`:n}`;case"number":return a`<label class="field">
        ${r}
        <input
          type="number"
          .value=${F(C??"")}
          min=${V.min??""}
          max=${V.max??""}
          step=${V.step??1}
          placeholder=${V.placeholder||""}
          @input=${M=>{if(M.target.value==="")return;let o=Number(M.target.value);Number.isNaN(o)||V.min!==void 0&&o<V.min||e(o,!1)}}
          @change=${M=>{if(M.target.value===""){if(V.required){M.target.value=C??"";return}return e(void 0)}let o=Number(M.target.value);Number.isNaN(o)||(V.min!==void 0&&(o=Math.max(V.min,o)),V.max!==void 0&&(o=Math.min(V.max,o)),e(o))}}
        />
        ${t}
      </label>`;case"range":return a`<label class="field">
        <span class="label">${i(V.label)}: ${Math.round((C??V.min??0)*(V.factor||1))}${V.unit||""}</span>
        <input
          type="range"
          .value=${F(String(C??V.min??0))}
          min=${V.min??0}
          max=${V.max??1}
          step=${V.step??.01}
          @input=${M=>e(Number(M.target.value),!1)}
          @change=${M=>e(Number(M.target.value))}
        />
        ${t}
      </label>`;case"select":return a`<label class="field">
        ${r}
        <select
          @change=${M=>{let o=V.options[M.target.selectedIndex];e(o?o[0]:M.target.value)}}
        >
          ${V.options.map(([M,o])=>a`<option value=${String(M)} ?selected=${String(M)===String(C??V.options[0][0])}>
                ${i(o)}
              </option>`)}
        </select>
        ${t}
      </label>`;case"segmented":return a`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${r}
        <div class="segmented">
          ${V.options.map(([M,o])=>a`<button class=${(C??V.options[0][0])===M?"on":""} @click=${()=>e(M)}>
                ${i(o)}
              </button>`)}
        </div>
      </div>`;case"textarea":return a`<label class="field">
        ${r}
        <textarea
          rows="3"
          .value=${F(C??"")}
          @input=${M=>e(M.target.value,!1)}
          @change=${M=>e(M.target.value)}
        ></textarea>
        ${t}
      </label>`;case"lines":return a`<label class="field">
        ${r}
        <textarea
          rows="4"
          .value=${F((C||[]).join(`
`))}
          @change=${M=>e(M.target.value.split(`
`).map(o=>o.trim()).filter(Boolean))}
        ></textarea>
        ${t}
      </label>`;case"json":return a`<label class="field">
        ${r}
        <textarea
          rows="3"
          .value=${F(C&&Object.keys(C).length?JSON.stringify(C,null,2):"")}
          placeholder='{"entity_id": "light.sala"}'
          @change=${M=>{let o=M.target.value.trim();try{e(o?JSON.parse(o):{}),M.target.style.borderColor=""}catch{M.target.style.borderColor="var(--ssv-danger)"}}}
        ></textarea>
      </label>`;case"color":{let M=E7(C);return a`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${r}
        <div class="row">
          <input
            type="color"
            style="width:42px;height:34px;padding:2px;flex:none"
            .value=${F(M.hex)}
            @input=${o=>e(M2(o.target.value,M.valid?M.alpha:100),!1)}
            @change=${o=>e(M2(o.target.value,M.valid?M.alpha:100))}
          />
          <input
            class="grow"
            .value=${F(C??"")}
            placeholder=${i("vazio")}
            @change=${o=>e(o.target.value.trim()||void 0)}
          />
          ${C?a`<button class="btn small icon-only" title=${i("Limpar")} @click=${()=>e(void 0)}>×</button>`:n}
        </div>
        ${M.valid?a`<div class="row">
              <span class="label" style="width:70px">${i("Opacidade")}</span>
              <input
                type="range"
                min="0"
                max="100"
                .value=${F(String(M.alpha))}
                @input=${o=>e(M2(M.hex,Number(o.target.value)),!1)}
                @change=${o=>e(M2(M.hex,Number(o.target.value)))}
              />
              <span class="label" style="width:36px;text-align:right">${M.alpha}%</span>
            </div>`:n}
      </div>`}case"font":return a`<label class="field">
        ${r}
        <select @change=${M=>e(M.target.value)}>
          ${I2.map(M=>a`<option value=${M.value} ?selected=${(C||"system-ui")===M.value}>
                ${i(M.label)}${M.google?" \u2601":""}
              </option>`)}
        </select>
        <span class="help">${i("\u2601 = fonte do Google, precisa de internet no tablet")}</span>
      </label>`;case"entity":return a`<label class="field">
        ${r}
        <input
          list=${g1(V.key)}
          .value=${F(C??"")}
          placeholder=${V.domains?`${V.domains[0]}.\u2026`:"dom\xEDnio.entidade"}
          @change=${M=>e(M.target.value.trim())}
        />
        ${i2(L.hass,V.key,V.domains)}
        ${C&&L.hass?.states&&!L.hass.states[C]?a`<span class="help" style="color:var(--ssv-danger)">${i("Entidade n\xE3o encontrada")}</span>`:t}
      </label>`;case"entities":{let M=Array.isArray(C)?C:C?[C]:[];return a`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:6px">
        ${r}
        ${M.map((o,A)=>a`<div class="row">
            <span class="grow" style="overflow:hidden;text-overflow:ellipsis">${o}</span>
            <button class="btn small icon-only" @click=${()=>e(M.filter((l,s)=>s!==A))}>×</button>
          </div>`)}
        <input
          list=${g1(V.key)}
          placeholder=${i("Adicionar\u2026")}
          @change=${o=>{let A=o.target.value.trim();o.target.value="",A&&!M.includes(A)&&e([...M,A])}}
        />
        ${i2(L.hass,V.key,V.domains)}
      </div>`}case"path":return a`<label class="field">
        ${r}
        <input
          list=${g1(V.key)}
          .value=${F(C??"")}
          placeholder="/lovelace/0"
          @change=${M=>e(M.target.value.trim())}
        />
        <datalist id=${g1(V.key)}>
          ${D7(L.hass).map(M=>a`<option value=${M}></option>`)}
        </datalist>
        ${t}
      </label>`;case"media":case"media-list":return a`<div class="field" style="margin-bottom:12px;display:flex;flex-direction:column;gap:6px">
        ${r}
        <ssv-media-field
          .hass=${L.hass}
          .media=${L.media}
          .value=${V.type==="media-list"?(C||[]).map(M=>`media:${M}`):C}
          ?multiple=${V.type==="media-list"}
          kind=${V.kind||""}
          @value-changed=${M=>e(V.type==="media-list"?M.detail.value.map(o=>o.replace(/^media:/,"")):M.detail.value)}
        ></ssv-media-field>
        ${t}
      </div>`;case"chips":{let M=Array.isArray(C)?C:[];return a`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${r}
        <div class="chips">
          ${V.options.map(([o,A])=>a`<button
                class=${M.includes(o)?"on":""}
                @click=${()=>{let l=M.includes(o)?M.filter(s=>s!==o):[...M,o];e(V.options.map(([s])=>s).filter(s=>l.includes(s)))}}
              >
                ${i(A)}
              </button>`)}
        </div>
        ${t}
      </div>`}case"icon":return a`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${r}
        <ssv-icon-field .value=${C||""} @value-changed=${M=>e(M.detail.value||void 0)}></ssv-icon-field>
        ${t}
      </div>`;case"days":{let M=C&&C.length?C:z2;return a`<div class="field" style="margin-bottom:10px;display:flex;flex-direction:column;gap:4px">
        ${r}
        <div class="segmented">
          ${z2.map(o=>a`<button
                class=${M.includes(o)?"on":""}
                @click=${()=>{let A=M.includes(o)?M.filter(l=>l!==o):[...M,o];e(z2.filter(l=>A.includes(l)))}}
              >
                ${i(F7[o])}
              </button>`)}
        </div>
      </div>`}default:return a`<label class="field">
        ${r}
        <input
          type=${V.input||"text"}
          .value=${F(C??"")}
          placeholder=${V.placeholder||""}
          @input=${M=>e(M.target.value,!1)}
          @change=${M=>e(M.target.value)}
        />
        ${t}
      </label>`}}var I7=[[30,"30 segundos"],[60,"1 minuto"],[120,"2 minutos"],[300,"5 minutos"],[600,"10 minutos"],[900,"15 minutos"],[1800,"30 minutos"],[3600,"1 hora"]],c0=[["fade","Esmaecer"],["slide_up","Subir"],["slide_down","Descer"],["zoom","Zoom"],["blur","Desfocar"],["none","Nenhuma"]],W7=[{key:"activation.idle_enabled",label:"Ativar por inatividade",type:"boolean"},{key:"activation.idle_timeout",label:"Tempo sem toque (segundos)",type:"number",min:5,max:86400,when:V=>V("activation.idle_enabled")},{key:"activation.touch_gesture",label:"Ativar por toque (gesto no painel)",type:"select",options:[["none","Desligado"],["corner_hold","Segurar 1,5 s num canto"],["corner_double_tap","Toque duplo num canto"]]},{key:"activation.touch_corner",label:"Canto",type:"select",options:[["top_right","Superior direito"],["top_left","Superior esquerdo"],["bottom_right","Inferior direito"],["bottom_left","Inferior esquerdo"]],when:V=>V("activation.touch_gesture")!=="none"}],z7=[{key:"behavior.dismiss",label:"Como sair do descanso",type:"select",options:[["tap","Um toque (mais r\xE1pido)"],["double_tap","Toque duplo"],["hold","Tocar e segurar"],["swipe","Deslizar o dedo"]],help:"O toque que encerra o descanso nunca \xE9 repassado ao painel."},{key:"behavior.transition_in",label:"Transi\xE7\xE3o de entrada",type:"select",options:c0},{key:"behavior.duration_in",label:"Dura\xE7\xE3o da entrada (ms)",type:"number",min:0,max:1e4,step:50},{key:"behavior.transition_out",label:"Transi\xE7\xE3o de sa\xEDda",type:"select",options:c0},{key:"behavior.duration_out",label:"Dura\xE7\xE3o da sa\xEDda (ms)",type:"number",min:0,max:5e3,step:50},{key:"behavior.return_path",label:"Ao entrar em descanso, deixar pronto o painel",type:"path",help:"Vazio: volta para a p\xE1gina em que estava. Ex.: /lovelace/0"},{key:"behavior.dim",label:"Escurecer a tela",type:"range",min:0,max:.9,step:.05,factor:100,unit:"%"},{key:"behavior.burn_in_shift",label:"Prote\xE7\xE3o contra marcas na tela (move o conte\xFAdo aos poucos)",type:"boolean"},{key:"behavior.wake_lock",label:"Impedir que a tela do tablet apague (Wake Lock)",type:"boolean",help:"Requer HTTPS."},{key:"behavior.reload_hours",label:"Recarregar a p\xE1gina a cada (horas, 0 = nunca)",type:"number",min:0,max:168}],U7=[{key:"behavior.screen_entity",label:"Entidade da tela (Browser Mod, Fully Kiosk...)",type:"entity",domains:["light","switch","input_boolean"],help:"Opcional. Liga/desliga a tela f\xEDsica do tablet."},{key:"behavior.screen_off_after",label:"Desligar a tela ap\xF3s (minutos em descanso, 0 = nunca)",type:"number",min:0,max:1440,when:V=>V("behavior.screen_entity")},{key:"behavior.screen_on_wake",label:"Religar a tela ao sair do descanso",type:"boolean",when:V=>V("behavior.screen_entity")}],G7=[["allow","Permitir descanso s\xF3 neste hor\xE1rio"],["force","Manter em descanso (modo noturno)"],["block","Manter o painel vis\xEDvel (bloquear)"]],u0=[["activate_when","Ativar o descanso quando","Ex.: sensor de presen\xE7a desligado por 5 minutos."],["wake_when","Acordar (voltar ao painel) quando","Ex.: movimento detectado ou campainha tocando. Tamb\xE9m religa a tela."],["block_when","Impedir o descanso enquanto","Ex.: TV ligada ou alarme disparado."]],q7={idle:"inatividade",touch:"toque",schedule:"hor\xE1rio",entity:"entidade",command:"comando",preview:"pr\xE9via"},Q7=[["eq","\xE9 igual a"],["ne","\xE9 diferente de"],["lt","\xE9 menor que"],["gt","\xE9 maior que"]];function Z0(V){if(!V)return"\u2014";let C=Math.max(0,Date.now()/1e3-V),H=new Intl.RelativeTimeFormat($5()==="pt"?"pt-BR":"en",{numeric:"auto"});return C<60?H.format(-Math.round(C),"second"):C<3600?H.format(-Math.round(C/60),"minute"):C<86400?H.format(-Math.round(C/3600),"hour"):H.format(-Math.round(C/86400),"day")}var b1=class extends f{willUpdate(C){if(C.has("narrow")&&this.toggleAttribute("narrow",this.narrow),C.has("data")&&this._selected){let H=this.data?.devices?.[this._selected];if(!H){this._selected=null,this._draft=null;return}let L=C.get("data")?.devices?.[this._selected];!this.dirty&&L&&!P(L,H)&&(this._draft=_(H))}}get thisDeviceId(){try{return window.__smartScreensaver?.deviceId||localStorage.getItem("smart_screensaver_device_id")}catch{return null}}get device(){return this.data?.devices?.[this._selected]}get dirty(){if(!this._draft||!this.device)return!1;let C=H=>({name:H.name,layout_id:H.layout_id,activation:H.activation,behavior:H.behavior,enabled:H.enabled});return!P(C(this._draft),C(this.device))}_select(C){if(this.dirty&&!confirm(i("H\xE1 altera\xE7\xF5es n\xE3o salvas. Descartar?")))return;this._selected=C,this._draft=_(this.data.devices[C]),this._bmEntities=null;let H=this._draft.info?.browser_mod_id;H&&this.data.browser_mod&&k.browserModEntities(this.hass,H).then(L=>this._bmEntities=L,()=>this._bmEntities=[])}_set(C,H){this._draft=a1(this._draft,C,H)}async _save(){if(!this._draft)return;this._saving=!0;let{name:C,layout_id:H,behavior:L,enabled:e}=this._draft,r={...this._draft.activation};for(let[t]of u0)r[t]=(r[t]||[]).filter(M=>M.entity_id&&M.entity_id.includes("."));try{let t=await k.updateDevice(this.hass,this._selected,{name:C,layout_id:H,activation:r,behavior:L,enabled:e});this._draft=_(t),y(this,i("Tablet salvo"))}catch(t){y(this,`${i("N\xE3o foi poss\xEDvel salvar")}: ${w(t)}`)}finally{this._saving=!1}}async _register(C,H){try{await k.updateDevice(this.hass,C,{registered:H}),H&&this._select(C)}catch(L){y(this,w(L))}}async _remove(){if(confirm(i('Esquecer "{name}"? Se o navegador abrir o Home Assistant de novo, ele reaparece como n\xE3o registrado.',{name:this.device.name})))try{await k.deleteDevice(this.hass,this._selected),this._selected=null,this._draft=null}catch(C){y(this,w(C))}}async _command(C,H){try{(await k.command(this.hass,this._selected,C,H)).delivered||y(this,i("O tablet n\xE3o est\xE1 conectado"))}catch(L){y(this,w(L))}}_deviceRow(C){let H=this.data.runtime?.[C.id]||{},L=C.id===this.thisDeviceId,e=C.info?.screen_width?`${C.info.screen_width}\xD7${C.info.screen_height}`:"";return a`<div class="device ${C.id===this._selected?"on":""}" @click=${()=>this._select(C.id)}>
      <span class="dot ${H.connected?"on":""}" title=${H.connected?i("conectado"):i("desconectado")}></span>
      <div class="info">
        <div class="name">${C.name}</div>
        <div class="sub">${[e,H.connected?i("conectado"):Z0(C.last_seen)].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${L?a`<span class="badge accent">${i("este")}</span>`:n}
      ${H.active?a`<span class="badge ok">${i("em descanso")}</span>`:n}
      ${C.registered&&!C.enabled?a`<span class="badge warn">${i("pausado")}</span>`:n}
    </div>`}_list(){let C=Object.values(this.data?.devices||{}).sort((t,M)=>M.last_seen-t.last_seen),H=C.filter(t=>t.registered),L=C.filter(t=>!t.registered),e=this.thisDeviceId,r=L.find(t=>t.id===e);return a`<div class="list ${this._selected?"hidden":""}">
      <div class="group-title">${i("Tablets registrados")} <span>${H.length}</span></div>
      ${H.length?H.map(t=>this._deviceRow(t)):a`<p class="help" style="margin:4px">${i("Nenhum ainda. Abra o Home Assistant no tablet e registre-o abaixo.")}</p>`}
      ${r?a`<div class="card" style="margin:12px 0">
            <div style="font-weight:600;margin-bottom:6px">${i("Este navegador n\xE3o est\xE1 registrado")}</div>
            <div class="help" style="margin-bottom:10px">${i("Registre se este aparelho for um tablet de parede.")}</div>
            <button class="btn primary small" @click=${()=>this._register(r.id,!0)}>${m("add",16)} ${i("Registrar este navegador")}</button>
          </div>`:n}
      <div class="group-title">
        ${i("Navegadores detectados")}
        <button class="btn small" @click=${()=>this._showPending=!this._showPending}>
          ${this._showPending?i("ocultar"):i("mostrar ({n})",{n:L.length})}
        </button>
      </div>
      ${this._showPending?L.map(t=>a`<div class="device">
              <span class="dot ${this.data.runtime?.[t.id]?.connected?"on":""}"></span>
              <div class="info">
                <div class="name">${t.name}${t.id===e?a` <span class="badge accent">${i("este")}</span>`:n}</div>
                <div class="sub">${t.info?.screen_width}×${t.info?.screen_height} · ${Z0(t.last_seen)}</div>
              </div>
              <button class="btn small" @click=${()=>this._register(t.id,!0)}>${i("Registrar")}</button>
            </div>`):a`<p class="help" style="margin:4px">${i("Todo navegador que abre o Home Assistant aparece aqui. S\xF3 os registrados entram em descanso.")}</p>`}
    </div>`}_ctx(){return{hass:this.hass,media:this.data.media}}_fields(C){return T(C,this._draft,(H,L)=>this._set(H,L),this._ctx())}_scheduleCard(){let C=this._draft.activation.schedule||[],H=Object.values(this.data.layouts||{}),L=(e,r,t)=>{let M=C.map((o,A)=>A===e?a1(o,r,t):o);this._set("activation.schedule",M)};return a`<div class="card">
      <h3>${i("Hor\xE1rios")}</h3>
      <p class="help">${i('Sem nenhuma janela "Permitir", o descanso por inatividade vale o dia todo. Janelas que passam da meia-noite (22:00\u201306:00) s\xE3o aceitas.')}</p>
      ${C.map((e,r)=>a`<div class="window">
          <div class="row" style="margin-bottom:8px">
            <input class="grow" .value=${e.name||""} placeholder=${i("Nome (opcional)")} @change=${t=>L(r,"name",t.target.value)} />
            <button class="btn small icon-only danger" title=${i("Remover")} @click=${()=>this._set("activation.schedule",C.filter((t,M)=>M!==r))}>
              ${m("delete",16)}
            </button>
          </div>
          ${T([{key:"mode",label:"Modo",type:"select",options:G7},{key:"days",label:"Dias",type:"days"}],e,(t,M)=>L(r,t,M),this._ctx())}
          <div class="times">
            ${T([{key:"start",label:"In\xEDcio",type:"text",input:"time"},{key:"end",label:"Fim",type:"text",input:"time"}],e,(t,M,{commit:o})=>o&&M&&L(r,t,M),this._ctx())}
          </div>
          ${e.mode!=="block"?a`<div class="times">
                <label class="field">
                  <span class="label">${i("Tela neste hor\xE1rio")}</span>
                  <select @change=${t=>L(r,"layout_id",t.target.value||null)}>
                    <option value="" ?selected=${!e.layout_id}>${i("A mesma de sempre")}</option>
                    ${H.map(t=>a`<option value=${t.id} ?selected=${e.layout_id===t.id}>${t.name}</option>`)}
                  </select>
                </label>
                <label class="field">
                  <span class="label">${i("Inatividade (s)")}</span>
                  <input
                    type="number"
                    min="5"
                    placeholder=${i("padr\xE3o")}
                    .value=${e.idle_timeout??""}
                    @change=${t=>L(r,"idle_timeout",t.target.value?Math.max(5,Number(t.target.value)||5):null)}
                  />
                </label>
              </div>
              ${T([{key:"dim",label:"Escurecer neste hor\xE1rio",type:"range",min:0,max:.9,step:.05,factor:100,unit:"%"}],{dim:e.dim??0},(t,M,{commit:o})=>o&&L(r,"dim",M||null),this._ctx())}`:n}
        </div>`)}
      <button
        class="btn small"
        @click=${()=>this._set("activation.schedule",[...C,{id:Q("win_"),name:"",mode:"force",days:[],start:"22:00",end:"06:30",layout_id:null,idle_timeout:30,dim:.3}])}
      >
        ${m("add",16)} ${i("Adicionar hor\xE1rio")}
      </button>
    </div>`}_conditionList(C,H,L){let e=this._draft.activation[C]||[],r=(M,o,A)=>{let l=e.map((s,v)=>v===M?{...s,[o]:A}:s);this._set(`activation.${C}`,l)},t=(this._bmEntities||[]).filter(M=>M.domain==="binary_sensor");return a`<div style="margin-bottom:14px">
      <div style="font-weight:600;margin-bottom:4px">${i(H)}</div>
      <div class="help" style="margin-bottom:8px">${i(L)}</div>
      ${e.map((M,o)=>a`<div class="condition">
          <label class="field entity">
            <span class="label">${i("Entidade")}</span>
            <input list=${`dl-cond_${C}_${o}`} .value=${M.entity_id} @change=${A=>r(o,"entity_id",A.target.value.trim())} />
            ${i2(this.hass,`cond_${C}_${o}`)}
          </label>
          <label class="field">
            <span class="label">${i("Condi\xE7\xE3o")}</span>
            <select @change=${A=>r(o,"operator",A.target.value)}>
              ${Q7.map(([A,l])=>a`<option value=${A} ?selected=${M.operator===A}>${i(l)}</option>`)}
            </select>
          </label>
          <label class="field">
            <span class="label">${i("Estado")}</span>
            <input .value=${M.state} placeholder="on" list="states-${C}-${o}" @change=${A=>r(o,"state",A.target.value.trim())} />
            <datalist id="states-${C}-${o}">
              ${["on","off","home","not_home","playing","idle","armed_away","triggered"].map(A=>a`<option value=${A}></option>`)}
            </datalist>
          </label>
          <label class="field">
            <span class="label">${i("Por (s)")}</span>
            <input type="number" min="0" .value=${String(M.for||0)} @change=${A=>r(o,"for",Number(A.target.value)||0)} />
          </label>
          <button class="btn small icon-only danger" title=${i("Remover")} @click=${()=>this._set(`activation.${C}`,e.filter((A,l)=>l!==o))}>
            ${m("delete",16)}
          </button>
        </div>
        ${M.entity_id&&this.hass.states[M.entity_id]?a`<div class="help" style="margin:-6px 0 8px 8px">${i("Estado atual")}: <b>${this.hass.states[M.entity_id].state}</b></div>`:n}`)}
      <div class="row" style="flex-wrap:wrap">
        <button
          class="btn small"
          @click=${()=>this._set(`activation.${C}`,[...e,{entity_id:"",operator:"eq",state:C==="activate_when"?"off":"on",for:C==="activate_when"?300:0}])}
        >
          ${m("add",16)} ${i("Adicionar condi\xE7\xE3o")}
        </button>
        ${t.map(M=>a`<button
            class="btn small"
            title=${i("Sensor do Browser Mod")}
            @click=${()=>this._set(`activation.${C}`,[...e,{entity_id:M.entity_id,operator:"eq",state:C==="activate_when"?"off":"on",for:C==="activate_when"?300:0}])}
          >
            + ${M.name}
          </button>`)}
      </div>
    </div>`}_detail(){let C=this.device,H=this._draft;if(!C||!H)return a`<div class="detail hidden"><div class="empty-state">${m("tablet",48)}<p>${i("Escolha um tablet \xE0 esquerda.")}</p></div></div>`;let L=this.data.runtime?.[C.id]||{},e=L.context||{},r=Object.values(this.data.layouts||{}),t=C.info||{},M=(this._bmEntities||[]).filter(o=>o.domain==="light");return a`<div class="detail">
      <div class="detail-head">
        ${this.narrow?a`<button class="btn icon-only" @click=${()=>this._selected=null}>←</button>`:n}
        <h2>${C.name}</h2>
        ${C.registered?a`<button class="btn small" @click=${()=>this._register(C.id,!1)}>${i("Cancelar registro")}</button>`:a`<button class="btn small primary" @click=${()=>this._register(C.id,!0)}>${i("Registrar como tablet")}</button>`}
        <button class="btn small danger" @click=${this._remove}>${m("delete",16)} ${i("Esquecer")}</button>
      </div>
      <div class="status">
        <span class="badge ${L.connected?"ok":""}"><span class="dot ${L.connected?"on":""}"></span>${L.connected?i("conectado"):i("desconectado")}</span>
        ${L.active?a`<span class="badge ok">${i("em descanso")}${L.reason?` (${i(q7[L.reason]||L.reason)})`:""}</span>`:n}
        ${e.blocked?a`<span class="badge warn">${i("bloqueado agora")}</span>`:n}
        ${e.forced?a`<span class="badge accent">${i("modo for\xE7ado agora")}</span>`:n}
        ${t.screen_width?a`<span class="badge">${t.screen_width}×${t.screen_height} @${t.pixel_ratio}x</span>`:n}
        ${L.user?a`<span class="badge">${i("usu\xE1rio")}: ${L.user}</span>`:n}
        ${t.browser_mod_id?a`<span class="badge accent">Browser Mod: ${t.browser_mod_id}</span>`:n}
        <span class="badge" title=${t.user_agent||""}>ID: ${C.id}</span>
      </div>
      ${C.registered?a`<div class="cards">
              <div class="card">
                <h3>${i("Geral")}</h3>
                <label class="field">
                  <span class="label">${i("Nome")}</span>
                  <input .value=${H.name} @input=${o=>this._set("name",o.target.value)} />
                </label>
                <label class="switch">
                  <span>${i("Descanso de tela autom\xE1tico")}</span>
                  <input type="checkbox" .checked=${H.enabled} @change=${o=>this._set("enabled",o.target.checked)} />
                </label>
                <label class="field">
                  <span class="label">${i("Tela")}</span>
                  <select @change=${o=>this._set("layout_id",o.target.value||null)}>
                    <option value="" ?selected=${!H.layout_id}>${i("Padr\xE3o")} (${this.data.layouts[this.data.settings.default_layout_id]?.name||"\u2014"})</option>
                    ${r.map(o=>a`<option value=${o.id} ?selected=${H.layout_id===o.id}>${o.name}</option>`)}
                  </select>
                </label>
                <div class="label" style="margin:12px 0 6px">${i("Testar no tablet")}</div>
                <div class="test">
                  <button class="btn small" @click=${()=>this._command("activate")}>${m("play",16)} ${i("Ativar agora")}</button>
                  <button class="btn small" @click=${()=>this._command("deactivate")}>${i("Sair")}</button>
                  <button class="btn small" @click=${()=>this._command("identify")}>${i("Identificar")}</button>
                  <button class="btn small" @click=${()=>this._command("message",{message:i("Mensagem de teste do Smart Screensaver"),duration:8})}>
                    ${i("Mensagem")}
                  </button>
                  <button class="btn small" @click=${()=>this._command("reload")}>${m("refresh",16)} ${i("Recarregar")}</button>
                </div>
              </div>
              <div class="card">
                <h3>${i("Ativa\xE7\xE3o")}</h3>
                ${this._fields(W7)}
                ${H.activation.idle_enabled?a`<div class="row" style="flex-wrap:wrap;margin:-4px 0 10px">
                      ${I7.map(([o,A])=>a`<button
                          class="btn small ${H.activation.idle_timeout===o?"active":""}"
                          @click=${()=>this._set("activation.idle_timeout",o)}
                        >
                          ${i(A)}
                        </button>`)}
                    </div>`:n}
                <p class="help">${i("Tamb\xE9m \xE9 poss\xEDvel ativar por automa\xE7\xF5es: servi\xE7o smart_screensaver.activate, bot\xF5es e interruptores do dispositivo.")}</p>
              </div>
              ${this._scheduleCard()}
              <div class="card">
                <h3>${i("Movimento e entidades")}</h3>
                ${u0.map(([o,A,l])=>this._conditionList(o,A,l))}
              </div>
              <div class="card">
                <h3>${i("Comportamento")}</h3>
                ${this._fields(z7)}
                <label class="field">
                  <span class="label">${i("N\xE3o ativar nestas p\xE1ginas (uma por linha)")}</span>
                  <textarea
                    rows="2"
                    .value=${(H.behavior.excluded_paths||[]).join(`
`)}
                    placeholder="/lovelace/cameras"
                    @change=${o=>this._set("behavior.excluded_paths",o.target.value.split(`
`).map(A=>A.trim()).filter(A=>A.startsWith("/")))}
                  ></textarea>
                </label>
              </div>
              <div class="card">
                <h3>${i("Tela f\xEDsica (opcional)")}</h3>
                ${this._fields(U7)}
                ${this.data.browser_mod?a`<div class="bm">
                      ${t.browser_mod_id?M.length?M.map(o=>a`<button class="btn small" @click=${()=>this._set("behavior.screen_entity",o.entity_id)}>
                                ${i("Usar")} ${o.entity_id}
                              </button>`):a`<span class="help">${i("Nenhuma entidade de tela do Browser Mod para este navegador.")}</span>`:a`<span class="help">${i("Browser Mod instalado, mas este navegador n\xE3o est\xE1 registrado nele. O Smart Screensaver funciona do mesmo jeito.")}</span>`}
                    </div>`:a`<p class="help">${i("Browser Mod n\xE3o detectado. Ele \xE9 opcional: sem ele, tudo funciona; s\xF3 n\xE3o h\xE1 controle da tela f\xEDsica por ele.")}</p>`}
              </div>
            </div>
            ${this.dirty?a`<div class="savebar">
                  <span class="dirty grow" style="color:#ffa726">${i("Altera\xE7\xF5es n\xE3o salvas")}</span>
                  <button class="btn" @click=${()=>this._draft=_(C)}>${i("Descartar")}</button>
                  <button class="btn primary" ?disabled=${this._saving} @click=${this._save}>${m("save",18)} ${i("Salvar")}</button>
                </div>`:n}`:a`<div class="card">
            <p>${i("Este navegador abriu o Home Assistant, mas ainda n\xE3o \xE9 um tablet do Smart Screensaver. Registre-o para configurar o descanso de tela e criar as entidades no Home Assistant.")}</p>
            <p class="help">${t.user_agent}</p>
          </div>`}
    </div>`}render(){return a`${this._list()}${this._detail()}`}};p(b1,"properties",{hass:{attribute:!1},data:{attribute:!1},narrow:{type:Boolean},_selected:{state:!0},_draft:{state:!0},_saving:{state:!0},_bmEntities:{state:!0},_showPending:{state:!0}}),p(b1,"styles",[$,c`
      :host {
        display: grid;
        grid-template-columns: 340px minmax(0, 1fr);
        height: 100%;
        min-height: 0;
      }
      :host([narrow]) {
        grid-template-columns: 1fr;
      }
      .list {
        border-right: 1px solid var(--ssv-border);
        overflow: auto;
        background: var(--ssv-card);
        padding: 12px;
      }
      :host([narrow]) .list.hidden,
      :host([narrow]) .detail.hidden {
        display: none;
      }
      .device {
        display: flex;
        gap: 10px;
        align-items: center;
        padding: 10px;
        border-radius: 10px;
        cursor: pointer;
        margin-bottom: 4px;
      }
      .device:hover {
        background: rgba(127, 127, 127, 0.12);
      }
      .device.on {
        background: color-mix(in srgb, var(--ssv-accent) 18%, transparent);
      }
      .device .info {
        flex: 1;
        min-width: 0;
      }
      .device .name {
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .device .sub {
        font-size: 12px;
        color: var(--ssv-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .group-title {
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--ssv-muted);
        margin: 14px 4px 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .detail {
        overflow: auto;
        padding: 20px;
        padding-bottom: 90px;
      }
      .detail-head {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 16px;
      }
      .detail-head h2 {
        margin: 0;
        flex: 1;
        min-width: 200px;
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
        gap: 16px;
      }
      .window,
      .condition {
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        padding: 12px;
        margin-bottom: 10px;
      }
      .condition {
        display: grid;
        grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) 84px 34px;
        gap: 6px;
        align-items: end;
        padding: 8px;
      }
      .condition label.field {
        margin: 0;
      }
      .condition .entity {
        grid-column: 1 / -1;
      }
      .times {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .savebar {
        position: sticky;
        bottom: 0;
        margin: 20px -20px -90px;
        padding: 12px 20px;
        background: var(--ssv-card);
        border-top: 1px solid var(--ssv-border);
        display: flex;
        gap: 8px;
        align-items: center;
        justify-content: flex-end;
      }
      .status {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 16px;
      }
      .test {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .bm {
        font-size: 12px;
        margin-top: 8px;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
    `]);Z("ssv-devices",b1);var h0=(V,C,H)=>{let L=new Map;for(let e=C;e<=H;e++)L.set(V[e],e);return L},a2=j(class extends W{constructor(V){if(super(V),V.type!==N.CHILD)throw Error("repeat() can only be used in text expressions")}dt(V,C,H){let L;H===void 0?H=C:C!==void 0&&(L=C);let e=[],r=[],t=0;for(let M of V)e[t]=L?L(M,t):t,r[t]=H(M,t),t++;return{values:r,keys:e}}render(V,C,H){return this.dt(V,C,H).values}update(V,[C,H,L]){let e=a0(V),{values:r,keys:t}=this.dt(C,H,L);if(!Array.isArray(e))return this.ut=t,r;let M=this.ut??=[],o=[],A,l,s=0,v=e.length-1,x=0,u=r.length-1;for(;s<=v&&x<=u;)if(e[s]===null)s++;else if(e[v]===null)v--;else if(M[s]===t[x])o[x]=K(e[s],r[x]),s++,x++;else if(M[v]===t[u])o[u]=K(e[v],r[u]),v--,u--;else if(M[s]===t[u])o[u]=K(e[s],r[u]),o1(V,o[u+1],e[s]),s++,u--;else if(M[v]===t[x])o[x]=K(e[v],r[x]),o1(V,e[s],e[v]),v--,x++;else if(A===void 0&&(A=h0(t,x,u),l=h0(M,s,v)),A.has(M[s]))if(A.has(M[v])){let g=l.get(t[x]),O=g!==void 0?e[g]:null;if(O===null){let b=o1(V,e[s]);K(b,r[x]),o[x]=b}else o[x]=K(O,r[x]),o1(V,e[s],O),e[g]=null;x++}else L2(e[v]),v--;else L2(e[s]),s++;for(;x<=u;){let g=o1(V,o[u+1]);K(g,r[x]),o[x++]=g}for(;s<=v;){let g=e[s++];g!==null&&L2(g)}return this.ut=t,A1(V,o),B}});var S0="important",j7=" !"+S0,U2=j(class extends W{constructor(V){if(super(V),V.type!==N.ATTRIBUTE||V.name!=="style"||V.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(V){return Object.keys(V).reduce((C,H)=>{let L=V[H];return L==null?C:C+`${H=H.includes("-")?H:H.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${L};`},"")}update(V,[C]){let{style:H}=V.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(C)),this.render(C);for(let L of this.ft)C[L]==null&&(this.ft.delete(L),L.includes("-")?H.removeProperty(L):H[L]=null);for(let L in C){let e=C[L];if(e!=null){this.ft.add(L);let r=typeof e=="string"&&e.endsWith(j7);L.includes("-")||r?H.setProperty(L,r?e.slice(0,-11):e,r?S0:""):H[L]=e}}return B}});var g0=Symbol.for(""),K7=V=>{if(V?.r===g0)return V?._$litStatic$},b0=V=>({_$litStatic$:V,r:g0});var f0=new Map,G2=V=>(C,...H)=>{let L=H.length,e,r,t=[],M=[],o,A=0,l=!1;for(;A<L;){for(o=C[A];A<L&&(r=H[A],(e=K7(r))!==void 0);)o+=e+C[++A],l=!0;A!==L&&M.push(r),t.push(o),A++}if(A===L&&t.push(C[L]),l){let s=t.join("$$lit$$");(C=f0.get(s))===void 0&&(t.raw=t,f0.set(s,C=t)),H=M}return V(C,...H)},O0=G2(a),T6=G2(h),B6=G2(g5);var n1=j(class extends W{constructor(){super(...arguments),this.key=n}render(V,C){return this.key=V,C}update(V,[C,H]){return C!==this.key&&(A1(V),this.key=C),H}});var y0=["0% 0%","100% 0%","0% 100%","100% 100%","50% 50%","30% 70%","70% 30%"],O1=class extends f{constructor(){super(),this._layers=[null,null],this._active=0,this._refs=[],this._index=-1}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._timer),this._timer=void 0}connectedCallback(){super.connectedCallback(),this._refs.length&&this._schedule(0)}willUpdate(C){C.has("spec")&&!P(C.get("spec"),this.spec)?this._load():C.has("hass")&&!C.get("hass")&&this.spec&&this._load()}async _load(){if(!this.hass)return;let C=this._loadToken=Symbol("load"),H=await v0(this.hass,this.spec||{});C===this._loadToken&&(this.spec?.shuffle&&(H=D2(H)),this._refs=H,this._index=-1,this._empty=H.length===0,clearTimeout(this._timer),H.length&&this._next())}_schedule(C){clearTimeout(this._timer),!(!this.isConnected||this._refs.length<2)&&(this._timer=setTimeout(()=>this._next(),C))}get _interval(){return Math.max(3,Number(this.spec?.interval)||20)*1e3}async _next(){if(!this._refs.length)return;let C=0;for(;C<Math.min(this._refs.length,5);){C++,this._index=(this._index+1)%this._refs.length,this._index===0&&this.spec?.shuffle&&this._refs.length>2&&(this._refs=D2(this._refs));let H;try{H=await X(this.hass,this._refs[this._index])}catch{continue}if(!H||!await x0(H))continue;if(!this.isConnected)return;let L=this._layers[this._active]?1-this._active:this._active,e=[...this._layers];e[L]={url:H,key:`${this._index}-${Date.now()}`,origin:y0[Math.floor(Math.random()*y0.length)]},this._layers=e,this._previous=this._active,this._active=L;break}this._schedule(this._interval)}render(){let C=this.spec||{};if(this._empty)return a`<div class="empty">${this.editor?i("Nenhuma imagem na origem escolhida"):""}</div>`;let H=C.transition||"fade",L=H==="none"?0:Math.max(0,Number(C.transition_ms)||1500),e=C.kenburns||H==="kenburns",r=C.fit||"cover";return a`<div class=${`${H==="slide"?"slide":""} ${e?"kb":""}`}>
      ${this._layers.map((t,M)=>t?n1(t.key,a`<div
                class=${`layer ${M===this._active?"on":"off"}`}
                style="--dur:${L}ms"
              >
                <img
                  src=${t.url}
                  alt=""
                  style="object-fit:${r};transform-origin:${t.origin};--kb-duration:${(this._interval+L)/1e3}s"
                />
              </div>`):"")}
    </div>`}};p(O1,"properties",{hass:{attribute:!1},spec:{attribute:!1},editor:{type:Boolean},_layers:{state:!0},_active:{state:!0},_empty:{state:!0}}),p(O1,"styles",c`
    :host {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      overflow: hidden;
      border-radius: inherit;
    }
    .layer {
      position: absolute;
      inset: 0;
      z-index: 0;
    }
    .layer.on {
      z-index: 1;
      animation: fadeIn var(--dur, 1500ms) ease-in-out both;
    }
    .slide .layer.on {
      animation-name: slideIn;
    }
    .slide .layer.off {
      animation: slideOut var(--dur, 1500ms) ease-in-out both;
    }
    .layer img {
      width: 100%;
      height: 100%;
      display: block;
    }
    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    @keyframes slideIn {
      from {
        transform: translateX(100%);
      }
      to {
        transform: none;
      }
    }
    @keyframes slideOut {
      from {
        transform: none;
      }
      to {
        transform: translateX(-100%);
      }
    }
    .kb img {
      animation: kenburns var(--kb-duration, 20s) ease-in-out forwards;
    }
    @keyframes kenburns {
      from {
        transform: scale(1);
      }
      to {
        transform: scale(1.18);
      }
    }
    .empty {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(255, 255, 255, 0.75);
      font: 500 16px system-ui, sans-serif;
      background: repeating-linear-gradient(
        45deg,
        rgba(255, 255, 255, 0.06) 0 10px,
        rgba(255, 255, 255, 0.12) 10px 20px
      );
      text-align: center;
    }
  `);Z("ssv-slideshow",O1);function X7(V={}){let C=[V.from||"#0f2027",V.via,V.to||"#2c5364"].filter(Boolean);return V.kind==="radial"?`radial-gradient(circle at center, ${C.join(", ")})`:`linear-gradient(${Number(V.angle??135)}deg, ${C.join(", ")})`}var y1=class extends f{willUpdate(C){if(!C.has("background")&&!(C.has("hass")&&!C.get("hass")))return;let H=this.background||{},L=H.type==="image"?H.src:H.type==="video"?H.video:void 0;L!==this._ref&&(this._ref=L,this._url=void 0,L&&this.hass&&X(this.hass,L).then(e=>{this._ref===L&&(this._url=e)}).catch(()=>{}))}shouldUpdate(C){return!(C.size===1&&C.has("hass")&&C.get("hass"))}_content(C){let H=C.fit||"cover",L=Number(C.blur)||0,e=L?`filter:blur(${L}px);transform:scale(1.05)`:"";switch(C.type){case"gradient":return a`<div class="fill" style="background:${X7(C.gradient)}"></div>`;case"image":return this._url?a`<img class=${C.kenburns?"kb":""} src=${this._url} alt="" style="object-fit:${H};${e}" />`:a``;case"slideshow":return a`<ssv-slideshow
          style=${e}
          .hass=${this.hass}
          .spec=${{fit:H,...C.slideshow||{}}}
          ?editor=${this.editor}
        ></ssv-slideshow>`;case"video":return this._url?a`<video
              src=${this._url}
              autoplay
              muted
              loop
              playsinline
              disablepictureinpicture
              style="object-fit:${H};${e}"
            ></video>`:a``;default:return a``}}render(){let C=this.background||{type:"color",color:"#000000"},H=Math.min(.95,Math.max(0,Number(C.dim)||0));return a`<div class="fill" style="background:${C.color||"#000"}"></div>
      ${this._content(C)}
      ${H?a`<div class="dim" style="opacity:${H}"></div>`:""}`}};p(y1,"properties",{hass:{attribute:!1},background:{attribute:!1},editor:{type:Boolean},_url:{state:!0}}),p(y1,"styles",c`
    :host {
      position: absolute;
      inset: 0;
      overflow: hidden;
      display: block;
    }
    .fill,
    img,
    video,
    ssv-slideshow {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .kb {
      animation: kb 40s ease-in-out infinite alternate;
    }
    @keyframes kb {
      from {
        transform: scale(1) translate(0, 0);
      }
      to {
        transform: scale(1.15) translate(-2%, -1%);
      }
    }
    .dim {
      position: absolute;
      inset: 0;
      background: #000;
      pointer-events: none;
    }
  `);Z("ssv-background",y1);var Y7=new Set(["clock","weather","entity","text"]),J7={clock:V=>["analog","ring"].includes(V?.style),text:V=>!!V?.scroll};function q2(V){return!V||!Y7.has(V.type)?!1:!J7[V.type]?.(V.props)}function d1(V){return q2(V)&&V.style?.auto_fit===!0}var C4=4,H4=2e3;function w0(V,C,H,L,e){if(!V||!H||!L||!e||C===0||C===void 0)return;let r=C===null?e/H:Math.min(L/C,e/H),t=Math.max(C4,Math.min(H4,V*r));return Math.abs(t-V)<.25?void 0:t}var S=class extends f{get props(){return this.config?.props||{}}get styleConfig(){return this.config?.style||{}}constructor(){super(),this._onFonts=()=>this._fit()}connectedCallback(){super.connectedCallback(),this._fitObserver=new ResizeObserver(()=>this._fit()),this._fitObserver.observe(this),document.fonts?.addEventListener?.("loadingdone",this._onFonts)}disconnectedCallback(){super.disconnectedCallback(),this._fitObserver?.disconnect(),this._fitObserver=void 0,document.fonts?.removeEventListener?.("loadingdone",this._onFonts)}fitAxis(){return"both"}update(C){super.update(C),d1(this.config)?this.setAttribute("fit",this.fitAxis()):this.removeAttribute("fit"),this._fit()}_fit(){let C=this.renderRoot?.querySelector?.(".fit");if(!C)return;if(!this.hasAttribute("fit")){C.style.fontSize="";return}let H=this.clientWidth,L=this.clientHeight,e=this.getAttribute("fit")==="height";for(let r=0;r<4;r++){let t=parseFloat(C.style.fontSize)||parseFloat(getComputedStyle(this).fontSize)||32,M=e?null:C.offsetWidth,o=w0(t,M,C.offsetHeight,H,L);if(o===void 0)return;C.style.fontSize=`${o}px`}}watchedEntities(){return[]}shouldUpdate(C){if(C.size===1&&C.has("hass")){let H=C.get("hass");return!H||!this.hass?!0:this.watchedEntities().some(L=>H.states?.[L]!==this.hass.states?.[L])}return!0}};p(S,"properties",{hass:{attribute:!1},config:{attribute:!1},editor:{type:Boolean}}),p(S,"baseStyles",c`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
    }
    .empty {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      font: 500 16px system-ui, sans-serif;
      color: rgba(255, 255, 255, 0.75);
      background: repeating-linear-gradient(
        45deg,
        rgba(255, 255, 255, 0.06) 0 10px,
        rgba(255, 255, 255, 0.12) 10px 20px
      );
      border: 1px dashed rgba(255, 255, 255, 0.4);
      border-radius: 8px;
      text-align: center;
      padding: 8px;
      box-sizing: border-box;
      text-shadow: none;
    }
    /* Ajuste à caixa: o conteúdo (.fit) fica no tamanho natural e a fonte é
       recalculada para ele caber na caixa, alinhado como o texto. */
    :host([fit]) {
      display: flex;
      flex-direction: row;
      justify-content: inherit;
      align-items: inherit;
    }
    :host([fit]) .fit {
      flex: none;
      width: max-content;
      max-width: none;
    }
    :host([fit="height"]) .fit {
      flex: 1 1 auto;
      width: auto;
      min-width: 0;
    }
  `);var V4=600*1e3;function Q2(V){let C=V.start;return new Date(C.length===10?`${C}T00:00:00`:C)}var w1=class extends S{connectedCallback(){super.connectedCallback(),this._timer=setInterval(()=>this._fetch(),V4)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}willUpdate(C){C.has("config")&&!P(C.get("config")?.props,this.props)?this._fetch():C.has("hass")&&!C.get("hass")&&this._fetch()}get _entities(){let C=this.props.entities;return Array.isArray(C)?C.filter(Boolean):C?String(C).split(",").map(H=>H.trim()).filter(Boolean):[]}async _fetch(){let C=this._entities;if(!this.hass||!C.length){this._events=[];return}let H=Math.max(1,Math.min(31,Number(this.props.days)||3));try{let e=(await this.hass.callWS({type:"call_service",domain:"calendar",service:"get_events",target:{entity_id:C},service_data:{duration:{hours:H*24}},return_response:!0}))?.response||{},r=[];C.forEach((t,M)=>{for(let o of e[t]?.events||[])r.push({...o,color:M})}),r.sort((t,M)=>Q2(t)-Q2(M)),this._events=r,this._error=void 0}catch(L){this._error=L?.message||String(L)}}_when(C,H){let L=Q2(C),e=C.start.length===10,r=new Date,t=new Date(r.getTime()+864e5),M=(l,s)=>l.toDateString()===s.toDateString(),o;if(M(L,r)?o=i("Hoje"):M(L,t)?o=i("Amanh\xE3"):o=new Intl.DateTimeFormat(H,{weekday:"short",day:"numeric"}).format(L),e)return o;let A=new Intl.DateTimeFormat(H,{hour:"2-digit",minute:"2-digit"}).format(L);return M(L,r)?A:`${o} ${A}`}render(){if(!this._entities.length)return a`<div class="empty">${i("Escolha um calend\xE1rio")}</div>`;if(this._error&&this.editor)return a`<div class="empty">${this._error}</div>`;let C=q(this.hass),H=Math.max(1,Number(this.props.max_events)||5),L=(this._events||[]).slice(0,H),e=["#4fc3f7","#ffb74d","#81c784","#f06292","#ba68c8"];return a`${this.props.title?a`<div class="title">${this.props.title}</div>`:""}
      ${L.length?L.map(r=>a`<div class="event">
              <span class="bar" style="--c:${e[r.color%e.length]}"></span>
              <span class="when">${this._when(r,C)}</span>
              <span class="what">${r.summary}</span>
            </div>`):a`<div class="what" style="opacity:.7">${i("Nenhum evento")}</div>`}`}};p(w1,"properties",{...S.properties,_events:{state:!0},_error:{state:!0}}),p(w1,"styles",[S.baseStyles,c`
      :host {
        display: flex;
        flex-direction: column;
        gap: 0.35em;
        overflow: hidden;
        font-size: 1em;
      }
      .title {
        font-size: 0.8em;
        opacity: 0.75;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .event {
        display: flex;
        gap: 0.6em;
        align-items: baseline;
        min-width: 0;
      }
      .when {
        flex: none;
        opacity: 0.75;
        font-size: 0.8em;
        min-width: 5.5em;
        font-variant-numeric: tabular-nums;
      }
      .what {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .bar {
        width: 0.25em;
        align-self: stretch;
        border-radius: 0.2em;
        background: var(--c, #4fc3f7);
        flex: none;
      }
    `]);Z("ssv-el-calendar",w1);var L4=12e3;function k0(V,C=0){let H=V.shadowRoot;if(!H||C>6)return!1;for(let L of H.querySelectorAll("*"))if(L.tagName==="VIDEO"&&L.readyState>=2||L.tagName==="IMG"&&L.naturalWidth>0||L.shadowRoot&&k0(L,C+1))return!0;return!1}var k1=class extends S{watchedEntities(){return this.props.entity?[this.props.entity]:[]}connectedCallback(){super.connectedCallback(),this._restart()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer),clearTimeout(this._watchdog),this._timer=void 0}updated(C){C.has("config")?(this._streamFailed=!1,this._restart()):C.has("hass")&&(!this._src||this._failed)&&!this._hls&&this._restart()}get _mode(){return this.props.mode||"snapshot"}_restart(){clearInterval(this._timer),clearTimeout(this._watchdog),this._timer=void 0,this._failed=!1;let C=this.hass?.states?.[this.props.entity];if(!C){this._src=void 0;return}let H=this._mode;if(H==="mjpeg"||H==="live"&&!this._canStream()){if(H==="live"&&this._canHls()){this._startHls();return}let e=C.attributes.access_token;this._src=`/api/camera_proxy_stream/${C.entity_id}?token=${e}`;return}if(H==="live"){this._watchStream();return}this._refreshSnapshot();let L=Math.max(1,Number(this.props.refresh)||5);this._timer=setInterval(()=>this._refreshSnapshot(),L*1e3)}_canStream(){return!this._streamFailed&&!!customElements.get("ha-camera-stream")}_watchStream(){this._watchdog=setTimeout(()=>{let C=this.renderRoot.querySelector("ha-camera-stream");!C||k0(C)||(this._streamFailed=!0,this._restart(),this.requestUpdate())},L4)}_canHls(){return!!document.createElement("video").canPlayType("application/vnd.apple.mpegurl")}async _startHls(){try{let C=await this.hass.callWS({type:"camera/stream",entity_id:this.props.entity});this._hls=C.url}catch{let H=this.hass?.states?.[this.props.entity];this._src=`/api/camera_proxy_stream/${this.props.entity}?token=${H?.attributes?.access_token}`}}_refreshSnapshot(){let H=this.hass?.states?.[this.props.entity]?.attributes?.entity_picture;if(!H)return;let L=`${H}${H.includes("?")?"&":"?"}t=${Date.now()}`,e=new Image;e.onload=()=>{this._src=L,this._failed=!1},e.onerror=()=>{this._failed=!0},e.src=L}render(){let C=this.props,H=this.hass?.states?.[C.entity];if(!H)return a`<div class="empty">${C.entity?i("C\xE2mera n\xE3o encontrada"):i("Escolha uma c\xE2mera")}</div>`;let L=C.fit||"cover",e;return this._mode==="live"&&this._canStream()?e=a`<ha-camera-stream
        .hass=${this.hass}
        .stateObj=${H}
        muted
        style="object-fit:${L}"
      ></ha-camera-stream>`:this._hls?e=a`<video
        src=${this._hls}
        autoplay
        muted
        playsinline
        style="object-fit:${L}"
      ></video>`:this._src?e=a`<img
        src=${this._src}
        alt=""
        style="object-fit:${L}"
        @error=${()=>this._failed=!0}
      />`:e=a`<div class="empty">${this._failed?i("C\xE2mera indispon\xEDvel"):i("Carregando\u2026")}</div>`,a`${e}
      ${C.show_name?a`<div class="label">${C.name||G(this.hass,H)}</div>`:""}`}};p(k1,"properties",{...S.properties,_src:{state:!0},_hls:{state:!0},_failed:{state:!0}}),p(k1,"styles",[S.baseStyles,c`
      :host {
        position: relative;
        overflow: hidden;
        border-radius: inherit;
        background: #000;
      }
      img,
      video,
      ha-camera-stream {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: inherit;
      }
      ha-camera-stream {
        --video-max-height: 100%;
      }
      .label {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 0.4em 0.7em;
        font-size: 0.45em;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.65));
        color: #fff;
        text-align: left;
      }
    `]);Z("ssv-el-camera",k1);var _0=["meia-noite","uma","duas","tr\xEAs","quatro","cinco","seis","sete","oito","nove","dez","onze","meio-dia"],$0=["zero","um","dois","tr\xEAs","quatro","cinco","seis","sete","oito","nove","dez","onze","doze","treze","catorze","quinze","dezesseis","dezessete","dezoito","dezenove"],T0={20:"vinte",30:"trinta",40:"quarenta",50:"cinquenta"},B0=["midnight","one","two","three","four","five","six","seven","eight","nine","ten","eleven","noon"],P0=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"],F0={20:"twenty",30:"thirty",40:"forty",50:"fifty"};function o2(V,C,H,L){if(V<20)return C[V];let e=Math.floor(V/10)*10;return V%10?`${H[e]}${L}${C[V%10]}`:H[e]}var A2=V=>V===0||V===12?V:V%12;function e4(V,C){let H=_0[A2(V)];if(C===0)return V===0||V===12?H:`${H} ${V%12===1?"hora":"horas"}`;if(C===30)return`${H} e meia`;if(C>=40&&C%5===0){let L=(V+1)%24,e=A2(L),r=e===12?"o":e===1||e===0?"a":"as";return`${o2(60-C,$0,T0," e ")} para ${r} ${_0[e]}`}return`${H} e ${o2(C,$0,T0," e ")}`}function r4(V,C){let H=B0[A2(V)],L=V===0||V===12;if(C===0)return L?H:`${H} o'clock`;if(C===30)return`half past ${H}`;if(C>30){let e=B0[A2((V+1)%24)],r=60-C;return`${r===15?"quarter":o2(r,P0,F0,"-")} to ${e}`}return`${C===15?"quarter":o2(C,P0,F0,"-")} past ${H}`}function R0(V,C,H="pt"){let L=String(H).toLowerCase().startsWith("pt")?e4(V,C):r4(V,C);return L.charAt(0).toUpperCase()+L.slice(1)}var E0={weekday_long:{weekday:"long",day:"numeric",month:"long"},long:{day:"numeric",month:"long",year:"numeric"},full:{weekday:"long",day:"numeric",month:"long",year:"numeric"},short:{day:"2-digit",month:"2-digit",year:"numeric"},weekday:{weekday:"long"},day_month:{day:"numeric",month:"short"},day_month_long:{day:"numeric",month:"long"},weekday_short:{weekday:"short",day:"numeric",month:"short"},weekday_numeric:{weekday:"short",day:"2-digit",month:"2-digit"},month_year:{month:"long",year:"numeric"}},t4=V=>V.charAt(0).toUpperCase()+V.slice(1);function d2(V,C){if(!C)return{h:V.getHours(),m:V.getMinutes(),s:V.getSeconds()};let H=new Intl.DateTimeFormat("en-US",{timeZone:C,hour:"numeric",minute:"numeric",second:"numeric",hourCycle:"h23"}).formatToParts(V),L=e=>Number(H.find(r=>r.type===e)?.value||0);return{h:L("hour"),m:L("minute"),s:L("second")}}function M4(V,{lang:C,hour12:H,seconds:L,timeZone:e}){return new Intl.DateTimeFormat(C,{hour:"2-digit",minute:"2-digit",second:L?"2-digit":void 0,hour12:H,timeZone:e}).format(V)}function i4(V,{format:C="24h",leadingZero:H=!0,timeZone:L}={}){let{h:e,m:r,s:t}=d2(V,L),M=C==="12h"||C==="12h_plain",o=M?e%12||12:e,A=l=>String(l).padStart(2,"0");return{hh:H&&!M?A(o):String(o),mm:A(r),ss:A(t),ampm:C==="12h"?e<12?"AM":"PM":""}}function j2(V,{lang:C,preset:H,timeZone:L}){if(H==="iso"){let r=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:L}).formatToParts(V),t=M=>r.find(o=>o.type===M)?.value;return`${t("year")}-${t("month")}-${t("day")}`}let e=E0[H]||E0.weekday_long;return t4(new Intl.DateTimeFormat(C,{...e,timeZone:L}).format(V))}var a4={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg"},K2=(V,C=11,H=49)=>`${C},${V} ${C+5},${V-5} ${H-5},${V-5} ${H},${V} ${H-5},${V+5} ${C+5},${V+5}`,n2=(V,C,H)=>`${V},${C} ${V+5},${C+5} ${V+5},${H-5} ${V},${H} ${V-5},${H-5} ${V-5},${C+5}`,o4={a:K2(7),g:K2(50),d:K2(93),f:n2(8,10,47),b:n2(52,10,47),e:n2(8,53,90),c:n2(52,53,90)};function A4(V){let C=a4[V]||"";return a`<svg class="seg" viewBox="0 0 60 100" aria-hidden="true">
    ${Object.entries(o4).map(([H,L])=>h`<polygon points=${L} class=${C.includes(H)?"on":"off"}></polygon>`)}
  </svg>`}var D0=()=>a`<svg class="seg colon" viewBox="0 0 20 100" aria-hidden="true">
    <circle cx="10" cy="32" r="5.5" class="on"></circle>
    <circle cx="10" cy="70" r="5.5" class="on"></circle>
  </svg>`,n4=["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"],d4={left:"flex-start",center:"center",right:"flex-end"},_1=class extends S{constructor(){super(),this._now=new Date}connectedCallback(){super.connectedCallback(),this._timer=setInterval(()=>{this._now=new Date},1e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}render(){let C=this.props,H=q(this.hass),L=B5(this.hass,C.timezone),e=C.style||"digital";if(e==="analog")return this._analog(L);if(e==="ring")return this._ring(L,H);let r=d4[this.styleConfig.text_align||"left"];if(e==="date")return a`<div class="fit">${j2(this._now,{lang:H,preset:C.date_format,timeZone:L})}</div>`;if(e==="words"){let{h:o,m:A}=d2(this._now,L);return a`<div class="fit words" style="align-items:${r}">
        <div>${R0(o,A,H)}</div>
        ${this._date(H,L)}
      </div>`}let t=C.date_position==="above",M;return e==="flip"?M=this._flip(L):e==="led"?M=this._led(L):M=this._digital(H,L),a`<div class="fit" style="align-items:${r}">
      ${t?this._date(H,L,!0):n} ${M} ${t?n:this._date(H,L)}
    </div>`}_date(C,H,L=!1){return this.props.show_date?a`<div class="date ${L?"above":""}">
      ${j2(this._now,{lang:C,preset:this.props.date_format,timeZone:H})}
    </div>`:n}_digits(C){let H=this.props;return i4(this._now,{format:H.format,leadingZero:H.leading_zero!==!1,timeZone:C})}_digital(C,H){let L=this.props;if(!L.blink&&L.leading_zero!==!1&&(L.format||"24h")!=="12h_plain"){let t=L.format==="12h",M=M4(this._now,{lang:C,hour12:t,seconds:L.show_seconds,timeZone:H}),o="";if(t){let A=M.match(/\s?([AaPp]\.?\s?[Mm]\.?)$/);A&&(o=A[1],M=M.slice(0,-A[0].length))}return a`<div class="time">${M}${o?a`<span class="ampm">${o}</span>`:n}</div>`}let e=this._digits(H),r=a`<span class="sep">:</span>`;return a`<div class="time ${L.blink?"blink":""}">
      ${e.hh}${r}${e.mm}${L.show_seconds?a`${r}${e.ss}`:n}
      ${e.ampm?a`<span class="ampm">${e.ampm}</span>`:n}
    </div>`}_flip(C){let H=this.props,L=this._digits(C),e=(t,M)=>n1(`${M}${t}`,a`<span class="card">${t}</span>`),r=a`<span class="sep">:</span>`;return a`<div class="flip ${H.blink?"blink":""}" style=${H.card_color?`--ssv-flip-card:${H.card_color}`:""}>
      ${e(L.hh,"h")}${r}${e(L.mm,"m")}${H.show_seconds?a`${r}${e(L.ss,"s")}`:n}
      ${L.ampm?a`<span class="ampm">${L.ampm}</span>`:n}
    </div>`}_led(C){let H=this.props,L=this._digits(C),e=r=>[...r].map(t=>A4(t));return a`<div class="led ${H.blink?"blink":""} ${H.glow!==!1?"glow":""}">
      ${e(L.hh)}<span class="sep">${D0()}</span>${e(L.mm)}
      ${H.show_seconds?a`<span class="sep">${D0()}</span>${e(L.ss)}`:n}
      ${L.ampm?a`<span class="ampm">${L.ampm}</span>`:n}
    </div>`}_ring(C,H){let L=this.props,{h:e,m:r,s:t}=d2(this._now,C),M=this._digits(C),o=[{r:46,value:(e%12+r/60)/12,color:L.ring_hours||"#4fc3f7"},{r:39,value:(r+t/60)/60,color:L.ring_minutes||"#81c784"}];L.show_seconds!==!1&&o.push({r:32,value:t/60,color:L.accent||"#ffb74d"});let A=({r:s,value:v,color:x})=>{let u=2*Math.PI*s;return h`<circle cx="50" cy="50" r=${s} fill="none" stroke=${x} stroke-width="5" opacity="0.18"></circle>
        <circle cx="50" cy="50" r=${s} fill="none" stroke=${x} stroke-width="5" stroke-linecap="round"
          stroke-dasharray="${Math.max(.01,v)*u} ${u}" transform="rotate(-90 50 50)"></circle>`},l=L.show_date?j2(this._now,{lang:H,preset:L.date_format||"day_month",timeZone:C}):"";return a`<svg class="face" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      ${o.map(A)}
      ${h`<text x="50" y=${l?52:55.5} text-anchor="middle" font-size="15" fill="currentColor"
        style="font-variant-numeric:tabular-nums">${M.hh}:${M.mm}</text>`}
      ${l?h`<text x="50" y="62" text-anchor="middle" font-size="5" fill="currentColor" opacity="0.8">${l}</text>`:""}
      ${M.ampm?h`<text x="50" y=${l?69:64} text-anchor="middle" font-size="5" fill="currentColor" opacity="0.8">${M.ampm}</text>`:""}
    </svg>`}_analog(C){let H=this.props,L=H.face||"classic",{h:e,m:r,s:t}=d2(this._now,C),M=e%12*30+r*.5,o=r*6+t*.1,A=t*6,l="currentColor",s=H.accent||"#ff5252",v=L==="minimal",x=[];if(L==="classic")for(let O=0;O<60;O++){let b=O%5===0;!b&&!H.minute_ticks||x.push(h`<line x1="50" y1=${b?4:5} x2="50" y2=${b?11:8}
            stroke=${l} stroke-width=${b?2.2:.8} stroke-linecap="round"
            transform="rotate(${O*6} 50 50)" opacity=${b?1:.6}></line>`)}else if(L==="dots")for(let O=0;O<12;O++){let b=O*30*Math.PI/180;x.push(h`<circle cx=${50+Math.sin(b)*42} cy=${50-Math.cos(b)*42} r=${O%3===0?2.6:1.4} fill=${l}></circle>`)}else if(L==="numbers"||L==="roman"){let O=L==="roman";for(let b=0;b<12;b++){let o5=b*30*Math.PI/180;x.push(h`<text x=${50+Math.sin(o5)*38} y=${50-Math.cos(o5)*38+(O?3:3.6)} text-anchor="middle"
            font-size=${O?8:10} fill=${l} style="text-shadow:none"
            font-family=${O?"Georgia, 'Times New Roman', serif":"inherit"}>${O?n4[b]:String(b||12)}</text>`)}}let u=L==="classic"&&H.show_numbers?[12,3,6,9].map(O=>{let b=O%12*30*Math.PI/180;return h`<text x=${50+Math.sin(b)*33} y=${50-Math.cos(b)*33+4}
              text-anchor="middle" font-size="11" fill=${l} style="text-shadow:none">${O}</text>`}):"",g=!v&&H.ring!==!1;return a`<svg class="face" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      ${h`
        <circle cx="50" cy="50" r="48" fill=${H.face_color||"transparent"}
          stroke=${l} stroke-width=${g?1.5:0} opacity="0.9"></circle>
        ${x}
        ${u}
        <line x1="50" y1="50" x2="50" y2=${v?24:26} stroke=${l} stroke-width=${v?3:4}
          stroke-linecap="round" transform="rotate(${M} 50 50)"></line>
        <line x1="50" y1="50" x2="50" y2=${v?10:14} stroke=${l} stroke-width=${v?1.8:2.6}
          stroke-linecap="round" transform="rotate(${o} 50 50)"></line>
        ${H.show_seconds!==!1?h`<line x1="50" y1="58" x2="50" y2="10" stroke=${s} stroke-width="1"
              stroke-linecap="round" transform="rotate(${A} 50 50)"></line>`:""}
        <circle cx="50" cy="50" r=${v?2:2.6} fill=${s}></circle>
      `}
    </svg>`}};p(_1,"properties",{...S.properties,_now:{state:!0}}),p(_1,"styles",[S.baseStyles,c`
      /* Sem o ajuste à caixa, a mesma disposição das versões anteriores
         (para telas antigas não mudarem); com ele, vale a da base. */
      :host {
        display: flex;
        flex-direction: column;
        justify-content: inherit;
        white-space: nowrap;
      }
      .fit {
        display: flex;
        flex-direction: column;
        min-width: 0;
        line-height: 1;
      }
      .time {
        display: flex;
        align-items: baseline;
        font-variant-numeric: tabular-nums;
        line-height: 1;
      }
      .ampm {
        font-size: 0.35em;
        margin-left: 0.15em;
        opacity: 0.8;
      }
      .date {
        font-size: 0.28em;
        margin-top: 0.25em;
        opacity: 0.85;
      }
      .date.above {
        margin: 0 0 0.25em;
      }
      .blink .sep {
        animation: blink 1s steps(1) infinite;
      }
      @keyframes blink {
        50% {
          opacity: 0.15;
        }
      }
      /* Flip */
      .flip {
        display: flex;
        gap: 0.08em;
        align-items: center;
      }
      .card {
        position: relative;
        display: inline-block;
        padding: 0.06em 0.12em;
        border-radius: 0.1em;
        background: var(--ssv-flip-card, #1d1d1fe6);
        box-shadow: 0 0.04em 0.12em rgba(0, 0, 0, 0.45);
        font-variant-numeric: tabular-nums;
        animation: flip 0.45s ease-out;
        text-shadow: none;
      }
      .card::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        height: 0.025em;
        min-height: 1px;
        background: rgba(0, 0, 0, 0.55);
      }
      .flip .sep {
        font-size: 0.7em;
        opacity: 0.8;
        padding: 0 0.04em;
      }
      @keyframes flip {
        from {
          transform: perspective(4em) rotateX(-80deg);
          opacity: 0.4;
        }
      }
      /* LED */
      .led {
        display: flex;
        gap: 0.07em;
        align-items: center;
      }
      .seg {
        height: 1em;
        width: 0.6em;
        transform: skewX(-6deg);
        overflow: visible;
      }
      .seg.colon {
        width: 0.2em;
      }
      .seg .on {
        fill: currentColor;
      }
      .seg .off {
        fill: currentColor;
        opacity: 0.08;
      }
      .glow .seg .on {
        filter: drop-shadow(0 0 0.06em currentColor);
      }
      .led .ampm {
        align-self: flex-end;
      }
      .words {
        line-height: 1.1;
      }
      svg.face {
        width: 100%;
        height: 100%;
        overflow: visible;
      }
    `]);Z("ssv-el-clock",_1);var s4=new Set(["off","closed","locked","not_home","idle","standby","disarmed","unavailable","unknown","none",""]);function l4(V){if(!V)return!1;let C=String(V.state),H=V.entity_id?.split(".")[0];return["unavailable","unknown"].includes(C)?!1:H==="climate"||H==="water_heater"?C!=="off":H==="media_player"?["playing","on","buffering"].includes(C):H==="lock"?C!=="locked":H==="person"||H==="device_tracker"?C==="home":H==="alarm_control_panel"?C!=="disarmed":H==="sensor"||H==="number"||H==="input_number"?!1:!s4.has(C)}function Y2(V,C){if(V)return C?V.attributes?.[C]:V.state}function J2(V,C){let H=Y2(V,C);if(H==null||H===""||typeof H=="boolean")return;let L=Number(H);return Number.isFinite(L)?L:void 0}var X2=V=>V!=null&&V!=="";function N0(V,C){let H=J2(C,V.attribute);if(H!==void 0){if(X2(V.high_above)&&H>Number(V.high_above))return V.high_color||"#ff5252";if(X2(V.low_below)&&H<Number(V.low_below))return V.low_color||"#42a5f5"}return V.active_color&&l4(C)?V.active_color:V.icon_color||void 0}function C5(V,C=0,H=100){let L=Number(C),e=Number(H);return V===void 0||!Number.isFinite(L)||!Number.isFinite(e)||e===L?0:Math.max(0,Math.min(1,(V-L)/(e-L)))}function H5(V,C,H){let L=X2(H)?Math.max(0,Math.min(6,Number(H))):void 0;return new Intl.NumberFormat(C,{minimumFractionDigits:L??0,maximumFractionDigits:L??(Math.abs(V)>=100?0:1)}).format(V)}var p4={temperature:"thermometer",humidity:"humidity",pressure:"pressure",precipitation:"precipitation"};function I0(V,C,H,L){let e=L?`--ssv-icon-color:${L}`:"";if(H&&customElements.get("ha-icon"))return a`<ha-icon class="ent-icon" style=${e} .icon=${H}></ha-icon>`;if(C&&customElements.get("ha-state-icon"))return a`<ha-state-icon class="ent-icon" style=${e} .hass=${V} .stateObj=${C} .icon=${H||void 0}></ha-state-icon>`;let r=p4[C?.attributes?.device_class]||"entity";return m(r,"1em",L||"currentColor")}var m4=new Set(["row","column","icon","gauge","bar"]),v4={left:"flex-start",center:"center",right:"flex-end"},z0={cx:50,cy:50,r:40,start:150,sweep:240};function W0(V,C){let{cx:H,cy:L,r:e}=z0,r=M=>{let o=M*Math.PI/180;return`${(H+e*Math.cos(o)).toFixed(2)} ${(L+e*Math.sin(o)).toFixed(2)}`},t=C-V>180?1:0;return`M${r(V)}A${e} ${e} 0 ${t} 1 ${r(C)}`}var s2=class extends S{watchedEntities(){return this.props.entity?[this.props.entity]:[]}fitAxis(){return this.props.layout==="bar"?"height":"both"}get _layout(){return m4.has(this.props.layout)?this.props.layout:"row"}_value(C){let H=this.props,L=q(this.hass),e=J2(C,H.attribute),r=H.unit??(H.attribute?H.suffix||"":C.attributes?.unit_of_measurement||""),t=H.decimals!==void 0&&H.decimals!==""||H.unit!==void 0;if(e!==void 0&&t){let o=H5(e,L,H.decimals);return{text:`${o}${r?` ${r}`:""}`,number:o,unit:r,n:e}}if(H.attribute){let o=Y2(C,H.attribute);return{text:o===void 0?"\u2014":`${o}${H.suffix||""}`,number:o===void 0?"\u2014":String(o),unit:H.suffix||"",n:e}}let M=e!==void 0?H5(e,L):P2(this.hass,C);return{text:P2(this.hass,C),number:M,unit:e!==void 0?r:"",n:e}}render(){let C=this.props,H=this.hass?.states?.[C.entity];if(!H)return a`<div class="empty">${C.entity?i("Entidade n\xE3o encontrada"):i("Escolha uma entidade")}</div>`;let L=this._layout,e=N0(C,H),r=this._value(H),t=C.name||G(this.hass,H),M=C.color_value&&e?`color:${e}`:"",o=()=>I0(this.hass,H,C.icon,e);if(L==="gauge")return this._gauge(H,r,t,e,M,o);if(L==="bar")return this._bar(r,t,e,M,o);let A=L==="icon"||C.show_icon!==!1,l=C.show_name!==!1,s=L==="icon"?C.show_state===!0:C.show_state!==!1,v=v4[this.styleConfig.text_align||"left"];return L==="row"?a`<div class="fit row">
        ${A?o():n}
        <div class="text" style="align-items:${v}">
          ${l?a`<div class="name">${t}</div>`:n}
          ${s?a`<div class="state" style=${M}>${r.text}</div>`:n}
        </div>
      </div>`:a`<div class="fit ${L}" style="align-items:${v}">
      ${A?o():n}
      ${s?a`<div class="state" style=${M}>${r.text}</div>`:n}
      ${l&&L==="column"?a`<div class="name">${t}</div>`:n}
      ${l&&L==="icon"&&C.show_name===!0?a`<div class="name">${t}</div>`:n}
    </div>`}_gauge(C,H,L,e,r,t){let M=this.props,o=M.min??0,A=M.max??100,l=C5(H.n,o,A),{start:s,sweep:v}=z0,x=e||M.bar_color||"#4fc3f7";return a`<div class="fit gauge">
      <div class="dial">
        <svg viewBox="0 0 100 82" aria-hidden="true">
          ${h`<path d=${W0(s,s+v)} fill="none" stroke="currentColor" stroke-opacity="0.18"
            stroke-width="9" stroke-linecap="round"></path>`}
          ${H.n!==void 0&&l>0?h`<path d=${W0(s,s+Math.max(.5,v*l))} fill="none" stroke=${x}
                stroke-width="9" stroke-linecap="round"></path>`:n}
        </svg>
        <div class="center">
          ${M.show_icon!==!1?t():n}
          <div class="value" style=${r}>${H.number}${H.unit?a`<span class="unit">${H.unit}</span>`:n}</div>
        </div>
      </div>
      ${M.show_name!==!1?a`<div class="name">${L}</div>`:n}
    </div>`}_bar(C,H,L,e,r){let t=this.props,M=C5(C.n,t.min??0,t.max??100),o=L||t.bar_color||"#4fc3f7";return a`<div class="fit bar">
      ${t.show_icon!==!1?r():n}
      <div class="bar-body">
        <div class="bar-top">
          <span class="name">${t.show_name!==!1?H:""}</span>
          <span class="value" style=${e}>${C.number}${C.unit?a`<span class="unit">${C.unit}</span>`:n}</span>
        </div>
        <div class="track"><div style="width:${M*100}%;--ssv-bar:${o}"></div></div>
      </div>
    </div>`}};p(s2,"styles",[S.baseStyles,c`
      /* Sem o ajuste à caixa, a disposição das versões anteriores. */
      :host {
        display: flex;
        align-items: center;
        min-width: 0;
      }
      .fit {
        display: flex;
        align-items: center;
        gap: 0.3em;
        min-width: 0;
      }
      .fit.column,
      .fit.icon {
        flex-direction: column;
        gap: 0.08em;
      }
      .text {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .name {
        font-size: 0.42em;
        opacity: 0.8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .state {
        white-space: nowrap;
        line-height: 1.05;
      }
      .column .state {
        font-size: 0.6em;
      }
      .column .name,
      .icon .name {
        font-size: 0.3em;
      }
      .icon .state {
        font-size: 0.35em;
      }
      .ent-icon,
      ha-state-icon,
      ha-icon {
        --mdc-icon-size: 1em;
        width: 1em;
        height: 1em;
        flex: none;
        display: inline-flex;
        color: var(--ssv-icon-color, currentColor);
      }
      /* O tamanho do ícone muda pela fonte do próprio ícone: assim o "1em"
         vale o mesmo dentro dos componentes do HA. */
      .column .ent-icon {
        font-size: 0.9em;
      }
      /* Medidor */
      .fit.gauge {
        flex-direction: column;
        gap: 0;
      }
      .dial {
        position: relative;
        width: 4em;
        height: 3.3em;
      }
      .dial svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .dial .center {
        position: absolute;
        inset: 0.55em 0 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.04em;
        line-height: 1;
      }
      .dial .ent-icon {
        font-size: 0.55em;
      }
      .dial .value {
        font-size: 0.75em;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .dial .unit,
      .bar .unit {
        font-size: 0.5em;
        opacity: 0.75;
        margin-left: 0.1em;
      }
      .gauge .name {
        font-size: 0.32em;
        max-width: 12em;
        margin-top: -0.2em;
        text-align: center;
      }
      /* Barra */
      .fit.bar {
        gap: 0.25em;
      }
      .bar-body {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.12em;
      }
      .bar-top {
        display: flex;
        align-items: baseline;
        gap: 0.4em;
        line-height: 1.1;
      }
      .bar-top .name {
        flex: 1 1 auto;
      }
      .bar-top .value {
        font-size: 0.55em;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .track {
        height: 0.2em;
        border-radius: 0.1em;
        background: rgba(255, 255, 255, 0.18);
        overflow: hidden;
      }
      .track > div {
        height: 100%;
        border-radius: inherit;
        background: var(--ssv-bar, #4fc3f7);
        transition: width 0.6s ease;
      }
    `]);Z("ssv-el-entity",s2);var $1=class extends S{constructor(){super(),this._nonce=0}connectedCallback(){super.connectedCallback(),this._arm()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}updated(C){C.has("config")&&this._arm()}_arm(){clearInterval(this._timer);let C=Number(this.props.refresh_minutes)||0;C>0&&(this._timer=setInterval(()=>this._nonce++,C*6e4))}render(){let C=this.props.url;return!C||!/^(https?:\/\/|\/)/.test(C)?a`<div class="empty">${i("Informe o endere\xE7o da p\xE1gina")}</div>`:n1(this._nonce,a`<iframe
      src=${C}
      loading="lazy"
      referrerpolicy="no-referrer"
      sandbox="allow-scripts allow-same-origin allow-forms"
      style="pointer-events:${this.props.interactive?"auto":"none"}"
    ></iframe>`)}};p($1,"properties",{...S.properties,_nonce:{state:!0}}),p($1,"styles",[S.baseStyles,c`
      :host {
        overflow: hidden;
        border-radius: inherit;
      }
      iframe {
        width: 100%;
        height: 100%;
        border: 0;
        display: block;
        border-radius: inherit;
        background: transparent;
      }
    `]);Z("ssv-el-iframe",$1);var T1=class extends S{willUpdate(C){let H=this.props.src;(C.has("config")||C.has("hass"))&&H!==this._resolved&&this.hass&&(this._resolved=H,X(this.hass,H).then(L=>{this._resolved===H&&(this._url=L)}).catch(()=>this._url=""))}render(){return!this.props.src||!this._url?a`<div class="empty">${this.props.src?"":i("Escolha uma imagem")}</div>`:a`<img src=${this._url} alt="" style="object-fit:${this.props.fit||"cover"}" />`}};p(T1,"properties",{...S.properties,_url:{state:!0}}),p(T1,"styles",[S.baseStyles,c`
      :host {
        overflow: hidden;
        border-radius: inherit;
      }
      img {
        width: 100%;
        height: 100%;
        display: block;
        border-radius: inherit;
      }
    `]);Z("ssv-el-image",T1);var l2=class extends S{watchedEntities(){return this.props.entity?[this.props.entity]:[]}render(){let C=this.props,H=this.hass?.states?.[C.entity];if(!H)return a`<div class="empty">${C.entity?i("Entidade n\xE3o encontrada"):i("Escolha um reprodutor de m\xEDdia")}</div>`;let L=["playing","paused","buffering"].includes(H.state);if(!L&&C.hide_when_idle!==!1)return this.editor?a`<div class="empty">${i("Nada tocando agora")}</div>`:a``;let e=H.attributes,r=e.entity_picture;return a`${C.show_artwork!==!1?r?a`<img class="art" src=${r} alt="" />`:a`<div class="art">${m("music","50%")}</div>`:""}
      <div class="text">
        <div class="title">${e.media_title||(L?"":i("Parado"))}</div>
        ${e.media_artist||e.media_album_name?a`<div class="artist">${e.media_artist||e.media_album_name}</div>`:""}
        ${C.show_source?a`<div class="source">${G(this.hass,H)}</div>`:""}
      </div>`}};p(l2,"styles",[S.baseStyles,c`
      :host {
        display: flex;
        align-items: center;
        gap: 0.6em;
        overflow: hidden;
      }
      .art {
        height: 100%;
        aspect-ratio: 1;
        border-radius: 0.3em;
        object-fit: cover;
        flex: none;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
        background: rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .text {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.15em;
      }
      .title,
      .artist {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .artist {
        font-size: 0.7em;
        opacity: 0.8;
      }
      .source {
        font-size: 0.5em;
        opacity: 0.6;
      }
    `]);Z("ssv-el-media",l2);var p2=class extends S{render(){return a`<ssv-slideshow .hass=${this.hass} .spec=${this.props} ?editor=${this.editor}></ssv-slideshow>`}};p(p2,"styles",[S.baseStyles,c`
      :host {
        overflow: hidden;
        border-radius: inherit;
      }
    `]);Z("ssv-el-photos",p2);var m2=class extends S{render(){let C=this.props,H=C.gradient_to?`linear-gradient(${Number(C.gradient_angle)||135}deg, ${C.fill||"#ffffff22"}, ${C.gradient_to})`:C.fill||"transparent";return a`<div
      class="fill"
      style="background:${H};${C.kind==="circle"?"border-radius:50%":""}"
    ></div>`}};p(m2,"styles",[S.baseStyles,c`
      .fill {
        width: 100%;
        height: 100%;
        border-radius: inherit;
      }
    `]);Z("ssv-el-shape",m2);var B1=class extends S{updated(C){(C.has("config")||C.has("hass"))&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe()}_subscribe(){let C=this.props.text||"",H=this.hass?.connection;if(!E2(C)||!H){this._unsubscribe();return}this._template===C&&this._unsub||(this._unsubscribe(),this._template=C,clearTimeout(this._debounce),this._debounce=setTimeout(()=>{this._unsub=H.subscribeMessage(L=>{L.error?this._error=L.error:(this._error=void 0,this._result=L.result)},{type:"render_template",template:C,report_errors:this.editor}).catch(L=>{this._error=L?.message||String(L),this._unsub=void 0})},this.editor?400:0))}_unsubscribe(){if(clearTimeout(this._debounce),this._unsub){let C=this._unsub;this._unsub=void 0,C.then(H=>H&&H()).catch(()=>{})}this._template=void 0}render(){let C=this.props.text??"";if(!C&&this.editor)return a`<div class="empty">${i("Texto")}</div>`;let H=C;if(E2(C)){if(this._error&&this.editor)return a`<div class="error">${i("Erro no template")}: ${this._error}</div>`;H=this._result===void 0?"":String(this._result)}if(this.props.scroll){let L=Math.max(4,Number(this.props.scroll_seconds)||20);return a`<div class="marquee" style="--ssv-marquee:${L}s">${H}</div>`}return a`<div class="fit text">${H}</div>`}};p(B1,"properties",{...S.properties,_result:{state:!0},_error:{state:!0}}),p(B1,"styles",[S.baseStyles,c`
      :host {
        display: block;
        overflow: hidden;
      }
      .text {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        width: 100%;
      }
      :host([fit]) .text {
        white-space: pre;
        overflow-wrap: normal;
      }
      .marquee {
        white-space: nowrap;
        display: inline-block;
        padding-left: 100%;
        animation: marquee var(--ssv-marquee, 20s) linear infinite;
      }
      @keyframes marquee {
        to {
          transform: translateX(-100%);
        }
      }
      .error {
        font-size: 14px;
        color: #ffab91;
      }
    `]);Z("ssv-el-text",B1);var x4="#ffc93c",c4="#ffb300",u4="#f6e7a8",t1="#f3f6fa",V5="#c5d0dc",L5="#8a96a6",Z4="#4fa3f7",h4="#e3f2fd",S4="#ffd43b";function R(V,C,H,L,e="drift"){return h`<g class=${e}><g transform="translate(${V-21*H} ${C-12.5*H}) scale(${H})" fill=${L}>
    <circle cx="12" cy="16" r="8"></circle>
    <circle cx="21" cy="11" r="10"></circle>
    <circle cx="30" cy="16" r="8"></circle>
    <rect x="12" y="14" width="18" height="10"></rect>
  </g></g>`}function U0(V,C,H){let L=[];for(let e=0;e<8;e++){let r=e*Math.PI/4,t=V+Math.cos(r)*(H+3.5),M=C+Math.sin(r)*(H+3.5),o=V+Math.cos(r)*(H+8),A=C+Math.sin(r)*(H+8);L.push(h`<line x1=${t} y1=${M} x2=${o} y2=${A}></line>`)}return h`<g class="spin" style="transform-origin:${V}px ${C}px" stroke=${c4} stroke-width="2.6" stroke-linecap="round">${L}</g>
    <circle cx=${V} cy=${C} r=${H} fill=${x4}></circle>`}function G0(V=32,C=32,H=1){return h`<g class="rock" style="transform-origin:${V}px ${C}px">
    <path transform="translate(${V-32*H} ${C-32*H}) scale(${H})" fill=${u4}
      d="M29.69 16.01A16 16 0 1 0 45.27 36.77 13 13 0 0 1 29.69 16.01Z"></path>
  </g>`}function v2(V,C,H,L){let e=H*.28,r=`M${V} ${C-H}L${V+e} ${C-e}L${V+H} ${C}L${V+e} ${C+e}L${V} ${C+H}L${V-e} ${C+e}L${V-H} ${C}L${V-e} ${C-e}Z`;return h`<path class="twinkle" style="transform-origin:${V}px ${C}px;animation-delay:${L}s" fill="#fff8d6" d=${r}></path>`}var x2=(V,C=42,H=.35)=>V.map((L,e)=>h`<line class="drop" style="animation-delay:${e*H}s" x1=${L} y1=${C} x2=${L-2} y2=${C+7}
      stroke=${Z4} stroke-width="2.6" stroke-linecap="round"></line>`),q0=(V,C=44)=>V.map((H,L)=>h`<g class="flake" style="animation-delay:${L*.8}s;transform-origin:${H}px ${C}px">
      <circle cx=${H} cy=${C} r="3" fill=${h4}></circle>
    </g>`),f4=(V,C=44)=>V.map((H,L)=>h`<circle class="hail" style="animation-delay:${L*.3}s" cx=${H} cy=${C} r="2.4"
      fill="#ffffff" stroke="#9cc9f5" stroke-width="1"></circle>`),Q0=(V=31,C=32)=>h`<path class="bolt" fill=${S4} stroke="#f2b705" stroke-width="0.8" stroke-linejoin="round"
    d="M${V+5} ${C}L${V-5} ${C+15}H${V+1}L${V-3} ${C+28}L${V+11} ${C+10}H${V+4}L${V+9} ${C}Z"></path>`,g4=()=>[44,50,56].map((V,C)=>h`<line class="fogline" style="animation-delay:${C*.7}s" x1=${12+C%2*6} y1=${V} x2=${50-C%2*4} y2=${V}
      stroke="#d5dde6" stroke-width="3" stroke-linecap="round"></line>`),j0=(V=22,C=3)=>[`M8 ${V}H38a6 6 0 1 0-6-6`,`M8 ${V+10}H48a6 6 0 1 1-6 6`,`M14 ${V+20}H34a5 5 0 1 1-5 5`].slice(0,C).map((H,L)=>h`<path class="gust" style="animation-delay:${L*.6}s" d=${H} fill="none"
        stroke="#d6e8f3" stroke-width="3.4" stroke-linecap="round"></path>`),K0={sunny:()=>U0(32,32,12),"clear-night":()=>h`${G0()}${v2(51,15,5,0)}${v2(12,48,3.5,1.1)}${v2(54,44,3,.5)}`,partlycloudy:()=>h`${U0(24,24,9)}${R(36,40,1.05,t1)}`,"partlycloudy-night":()=>h`${G0(26,26,.7)}${v2(51,13,4,.4)}${R(36,40,1.05,t1)}`,cloudy:()=>h`${R(40,25,.9,V5,"drift slow")}${R(28,37,1.2,t1)}`,fog:()=>h`${R(32,24,1.1,V5)}${g4()}`,rainy:()=>h`${x2([22,32,42])}${R(32,26,1.2,t1)}`,pouring:()=>h`${x2([18,26,34,42,50],42,.2)}${R(32,26,1.25,L5)}`,lightning:()=>h`${R(32,24,1.2,L5)}${Q0()}`,"lightning-rainy":()=>h`${x2([20,44])}${R(32,24,1.2,L5)}${Q0()}`,snowy:()=>h`${q0([22,32,42])}${R(32,26,1.2,t1)}`,"snowy-rainy":()=>h`${x2([22,42])}${q0([32])}${R(32,26,1.2,t1)}`,hail:()=>h`${f4([22,32,42])}${R(32,26,1.2,V5)}`,windy:()=>j0(),"windy-variant":()=>h`${R(30,22,1,t1)}${j0(38,2)}`,exceptional:()=>h`<path d="M32 8L58 54H6Z" fill="#ff8a65" stroke="#ff7043" stroke-width="3" stroke-linejoin="round"></path>
      <rect x="29.5" y="24" width="5" height="16" rx="2.5" fill="#fff"></rect><circle cx="32" cy="46" r="3" fill="#fff"></circle>`};function b4(V,C){return C&&V==="sunny"?"clear-night":C&&V==="partlycloudy"?"partlycloudy-night":K0[V]?V:"cloudy"}function X0(V,C,H,L=!0){let e=K0[b4(V,C)];return a`<svg class="wa ${L?"":"still"}" viewBox="0 0 64 64" width=${H} height=${H} aria-hidden="true">
    ${e()}
  </svg>`}var Y0=c`
  svg.wa {
    flex: none;
    overflow: visible;
    filter: drop-shadow(0 0.03em 0.06em rgba(0, 0, 0, 0.25));
  }
  .wa .spin {
    animation: wa-spin 24s linear infinite;
  }
  .wa .drift {
    animation: wa-drift 7s ease-in-out infinite alternate;
  }
  .wa .drift.slow {
    animation-duration: 11s;
    animation-direction: alternate-reverse;
  }
  .wa .rock {
    animation: wa-rock 8s ease-in-out infinite alternate;
  }
  .wa .twinkle {
    animation: wa-twinkle 2.6s ease-in-out infinite;
  }
  .wa .drop {
    animation: wa-drop 1.1s linear infinite;
  }
  .wa .flake {
    animation: wa-flake 3.2s linear infinite;
  }
  .wa .hail {
    animation: wa-hail 0.9s ease-in infinite;
  }
  .wa .bolt {
    animation: wa-flash 2.8s ease-in-out infinite;
  }
  .wa .fogline {
    animation: wa-fog 5s ease-in-out infinite alternate;
  }
  .wa .gust {
    animation: wa-gust 3s ease-in-out infinite alternate;
  }
  .wa.still *,
  .wa.still {
    animation: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .wa * {
      animation: none !important;
    }
  }
  @keyframes wa-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes wa-drift {
    from {
      transform: translateX(-1.5px);
    }
    to {
      transform: translateX(1.5px);
    }
  }
  @keyframes wa-rock {
    from {
      transform: rotate(-6deg);
    }
    to {
      transform: rotate(6deg);
    }
  }
  @keyframes wa-twinkle {
    50% {
      transform: scale(0.4);
      opacity: 0.4;
    }
  }
  @keyframes wa-drop {
    from {
      transform: translate(0, -4px);
      opacity: 0;
    }
    30% {
      opacity: 1;
    }
    to {
      transform: translate(-3px, 12px);
      opacity: 0;
    }
  }
  @keyframes wa-flake {
    from {
      transform: translate(0, -4px) rotate(0);
      opacity: 0;
    }
    25% {
      opacity: 1;
    }
    to {
      transform: translate(2px, 14px) rotate(180deg);
      opacity: 0;
    }
  }
  @keyframes wa-hail {
    from {
      transform: translateY(-4px);
      opacity: 0;
    }
    30% {
      opacity: 1;
    }
    to {
      transform: translateY(12px);
      opacity: 0;
    }
  }
  @keyframes wa-flash {
    0%,
    40%,
    100% {
      opacity: 1;
    }
    45%,
    55% {
      opacity: 0.55;
    }
    50% {
      opacity: 1;
    }
  }
  @keyframes wa-fog {
    from {
      transform: translateX(-3px);
    }
    to {
      transform: translateX(3px);
    }
  }
  @keyframes wa-gust {
    from {
      transform: translateX(-2.5px);
      opacity: 0.7;
    }
    to {
      transform: translateX(2.5px);
      opacity: 1;
    }
  }
`;var O4=1,y4=2,w4=4,k4={left:"flex-start",center:"center",right:"flex-end"},_4=["N","NE","E","SE","S","SO","O","NO"],$4=["N","NE","E","SE","S","SW","W","NW"];function T4(V,C){return V==="partlycloudy"&&C?i1["partlycloudy-night"]:V==="sunny"&&C?i1["clear-night"]:i1[V]||i1.cloudy}function e5(V={}){return V.icon_style?V.icon_style:V.colored_icons===!1?"mono":"colored"}function c2(V={}){return Array.isArray(V.details)?V.details:V.show_details?["humidity","wind"]:[]}function B4(V,C){return typeof V!="number"?typeof V=="string"?V:"":(String(C).startsWith("pt")?_4:$4)[Math.round((V%360+360)%360/45)%8]}var P1=class extends S{watchedEntities(){return this.props.entity?[this.props.entity]:[]}updated(C){(C.has("config")||C.has("hass"))&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe()}_forecastType(C){let H=C?.attributes?.supported_features||0,L=this.props.show_forecast&&this.props.forecast_type||"daily",e={daily:O4,hourly:y4,twice_daily:w4};return H&e[L]?L:["daily","twice_daily","hourly"].find(r=>H&e[r])}_subscribe(){let C=this.props.entity,H=this.hass?.states?.[C],e=this.props.show_forecast||this.props.show_range||c2(this.props).includes("precipitation")?this._forecastType(H):void 0,r=e?`${C}|${e}`:void 0;r!==this._key&&(this._unsubscribe(),this._key=r,!(!r||!this.hass?.connection)&&(this._unsub=this.hass.connection.subscribeMessage(t=>this._forecast=t.forecast||[],{type:"weather/subscribe_forecast",forecast_type:e,entity_id:C}).catch(()=>this._unsub=void 0)))}_unsubscribe(){this._unsub&&this._unsub.then(C=>C&&C()).catch(()=>{}),this._unsub=void 0,this._key=void 0,this._forecast=void 0}_icon(C,H,L){let e=e5(this.props);if(e==="animated"||e==="illustrated")return X0(C,L,H,e==="animated");let r=e==="colored"&&r0[C]||"currentColor";return m(T4(C,L),H,r)}_details(C,H){let L={feels_like:()=>C.apparent_temperature!==void 0?[m("thermometer","1.1em"),`${i("Sensa\xE7\xE3o")} ${Math.round(C.apparent_temperature)}\xB0`]:void 0,humidity:()=>C.humidity!==void 0?[m("humidity","1.1em"),`${Math.round(C.humidity)}%`]:void 0,wind:()=>C.wind_speed!==void 0?[m("wind","1.1em"),`${Math.round(C.wind_speed)} ${C.wind_speed_unit||""} ${B4(C.wind_bearing,H)}`.trim()]:void 0,pressure:()=>C.pressure!==void 0?[m("pressure","1.1em"),`${Math.round(C.pressure)} ${C.pressure_unit||""}`.trim()]:void 0,uv:()=>C.uv_index!==void 0?[m("uv","1.1em"),`UV ${Math.round(C.uv_index)}`]:void 0,visibility:()=>C.visibility!==void 0?[m("visibility","1.1em"),`${C.visibility} ${C.visibility_unit||""}`.trim()]:void 0,precipitation:()=>{let r=this._forecast?.[0]?.precipitation_probability;return r!=null?[m("precipitation","1.1em"),`${Math.round(r)}%`]:void 0}},e=c2(this.props).map(r=>L[r]?.()).filter(Boolean);return e.length?a`<div class="details">${e.map(([r,t])=>a`<span>${r}${t}</span>`)}</div>`:n}render(){let C=this.props,H=this.hass?.states?.[C.entity];if(!H)return a`<div class="empty">${C.entity?i("Entidade n\xE3o encontrada"):i("Escolha uma entidade de clima")}</div>`;let L=H.attributes,e=this.hass.states["sun.sun"]?.state==="below_horizon",r=L.temperature_unit||"\xB0",t=L.temperature!==void 0?Math.round(L.temperature):"\u2014",M=k4[this.styleConfig.text_align||"left"],o=C.layout==="column"?"column":"row",A=q(this.hass),l=Math.max(1,Math.min(10,Number(C.days)||4)),s=C.show_forecast?(this._forecast||[]).slice(0,l):[],v=this._key?.endsWith("|hourly"),x=v?void 0:this._forecast?.[0];return a`<div class="fit wrap ${o}" style="--ssv-align:${o==="column"?"center":M}">
      <div class="main">
        ${C.show_icon!==!1?this._icon(H.state,o==="column"?"1.25em":"1.1em",e):n}
        <span class="temp">${t}<span class="unit">${r}</span></span>
      </div>
      ${C.show_condition!==!1?a`<div class="cond">${P5(H.state)}</div>`:n}
      ${C.show_range&&x?.temperature!==void 0?a`<div class="range">
            ↑ ${Math.round(x.temperature)}°${x.templow!==void 0&&x.templow!==null?a` &nbsp;↓ ${Math.round(x.templow)}°`:n}
          </div>`:n}
      ${this._details(L,A)}
      ${s.length?a`<div class="forecast">
            ${s.map(u=>{let g=new Date(u.datetime),O=v?new Intl.DateTimeFormat(A,{hour:"2-digit",minute:"2-digit"}).format(g):new Intl.DateTimeFormat(A,{weekday:"short"}).format(g).replace(".",""),b=u.precipitation_probability;return a`<div class="day">
                <span>${O}</span>
                ${this._icon(u.condition,"1.75em",u.is_daytime===!1)}
                <span
                  >${Math.round(u.temperature)}°${u.templow!==void 0&&u.templow!==null?a` <span class="low">${Math.round(u.templow)}°</span>`:n}</span
                >
                ${C.forecast_precip&&b!==void 0&&b!==null?a`<span class="pop">${Math.round(b)}%</span>`:n}
              </div>`})}
          </div>`:n}
    </div>`}};p(P1,"properties",{...S.properties,_forecast:{state:!0}}),p(P1,"styles",[S.baseStyles,Y0,c`
      /* Sem o ajuste à caixa, a disposição das versões anteriores. */
      :host {
        display: flex;
        flex-direction: column;
        gap: 0.12em;
        align-items: inherit;
      }
      .wrap {
        display: flex;
        flex-direction: column;
        align-items: var(--ssv-align, flex-start);
        gap: 0.04em;
        width: 100%;
        min-width: 0;
      }
      .main {
        display: flex;
        align-items: center;
        gap: 0.15em;
        line-height: 1;
      }
      .column .main {
        flex-direction: column;
        gap: 0.05em;
      }
      .temp {
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .unit {
        font-size: 0.5em;
        vertical-align: top;
        opacity: 0.8;
      }
      .cond {
        font-size: 0.3em;
        opacity: 0.9;
        white-space: nowrap;
      }
      .range {
        font-size: 0.26em;
        opacity: 0.85;
        white-space: nowrap;
      }
      .details {
        font-size: 0.24em;
        opacity: 0.85;
        display: flex;
        flex-wrap: wrap;
        justify-content: var(--ssv-align, flex-start);
        gap: 0.2em 0.8em;
        align-items: center;
        margin-top: 0.15em;
      }
      .details span {
        display: inline-flex;
        align-items: center;
        gap: 0.2em;
        white-space: nowrap;
      }
      .forecast {
        display: flex;
        gap: 0.5em;
        margin-top: 0.25em;
        font-size: 0.24em;
      }
      .day {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.15em;
        min-width: 2.6em;
        white-space: nowrap;
      }
      .low,
      .pop {
        opacity: 0.65;
      }
      .pop {
        font-size: 0.8em;
        color: #8ecbff;
        opacity: 0.9;
      }
      svg.icon {
        filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.3));
      }
    `]);Z("ssv-el-weather",P1);var P4="0 2px 4px rgba(0,0,0,.35), 0 4px 18px rgba(0,0,0,.35)";function J0(V={}){return V.font_family&&n0(V.font_family),{color:V.color||"#ffffff","font-family":A0(V.font_family),"font-size":`${Number(V.font_size)||32}px`,"font-weight":String(V.font_weight||400),"font-style":V.italic?"italic":"normal","text-align":V.text_align||"left","letter-spacing":V.letter_spacing?`${V.letter_spacing}px`:"normal","line-height":V.line_height?String(V.line_height):"1.15","text-transform":V.uppercase?"uppercase":"none","text-shadow":V.shadow?P4:"none"}}var F4={left:"flex-start",center:"center",right:"flex-end"},R4={top:"flex-start",center:"center",bottom:"flex-end"};function C7(V={}){let C={"justify-content":F4[V.text_align||"left"],"align-items":R4[V.v_align||"center"]};if(V.background&&(C.background=V.background),V.radius&&(C["border-radius"]=`${V.radius}px`),V.padding&&(C.padding=`${V.padding}px`),V.border_width&&(C.border=`${V.border_width}px solid ${V.border_color||"#ffffff55"}`),V.backdrop_blur){let H=`blur(${V.backdrop_blur}px)`;C["backdrop-filter"]=H,C["-webkit-backdrop-filter"]=H}return V.box_shadow&&(C["box-shadow"]="0 10px 40px rgba(0,0,0,.35)"),C}var E4={clock:"ssv-el-clock",text:"ssv-el-text",weather:"ssv-el-weather",camera:"ssv-el-camera",photos:"ssv-el-photos",image:"ssv-el-image",entity:"ssv-el-entity",media:"ssv-el-media",shape:"ssv-el-shape",iframe:"ssv-el-iframe",calendar:"ssv-el-calendar"},D4=new Set(["camera","photos","image","iframe","media","shape","calendar"]);function N4(V,C,H,L="contain"){let e=V?.width||1280,r=V?.height||800;if(!C||!H)return{sx:1,sy:1,ox:0,oy:0};let t,M;if(L==="stretch")t=C/e,M=H/r;else{let o=L==="cover"?Math.max(C/e,H/r):Math.min(C/e,H/r);t=o,M=o}return{sx:t,sy:M,ox:(C-e*t)/2,oy:(H-r*M)/2}}var F1=class extends f{constructor(){super(),this.mode="runtime",this.scale=1,this._size={width:0,height:0}}connectedCallback(){super.connectedCallback(),this._observer=new ResizeObserver(C=>{let H=C[0].contentRect;(H.width!==this._size.width||H.height!==this._size.height)&&(this._size={width:H.width,height:H.height})}),this._observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect(),this._observer=void 0}get metrics(){return this.mode==="editor"?{sx:this.scale,sy:this.scale,ox:0,oy:0}:N4(this.layout,this._size.width,this._size.height,this.fit||this.layout?.fit)}_element(C,H){let L=this.mode==="editor";if(C.hidden&&!L)return n;let e=E4[C.type];if(!e)return n;let r={left:`${C.x}px`,top:`${C.y}px`,width:`${C.w}px`,height:`${C.h}px`,"z-index":String(H+1),opacity:String(C.opacity??1),...J0(C.style),...C7(C.style)};C.rotation&&(r.transform=`rotate(${C.rotation}deg)`);let t=["el"];(D4.has(C.type)||C.style?.radius)&&t.push("clip"),C.hidden&&t.push("ghost");let M=C.animation||{};this.animate&&M.type&&M.type!=="none"&&(t.push("anim",`anim-${M.type}`),M.type!=="float"&&(r["animation-duration"]=`${Number(M.duration)||900}ms`,r["animation-delay"]=`${Number(M.delay)||0}ms`));let o=b0(e);return a`<div
      class=${t.join(" ")}
      style=${U2(r)}
      data-id=${C.id}
      data-action=${C.tap_action?.action||"default"}
    >
      ${O0`<${o} .hass=${this.hass} .config=${C} ?editor=${L}></${o}>`}
    </div>`}render(){let C=this.layout;if(!C)return a``;let{sx:H,sy:L,ox:e,oy:r}=this.metrics,t=this.shift||{x:0,y:0},M={width:`${C.width}px`,height:`${C.height}px`,transform:`translate(${e+t.x}px, ${r+t.y}px) scale(${H}, ${L})`};return a`<ssv-background
        .hass=${this.hass}
        .background=${C.background}
        ?editor=${this.mode==="editor"}
      ></ssv-background>
      <div class="box" style=${U2(M)}>
        ${a2(C.elements||[],o=>o.id,(o,A)=>this._element(o,A))}
      </div>`}updated(C){C.has("mode")&&this.setAttribute("mode",this.mode)}};p(F1,"properties",{hass:{attribute:!1},layout:{attribute:!1},mode:{type:String},scale:{type:Number},fit:{type:String},shift:{attribute:!1},animate:{type:Boolean},_size:{state:!0}}),p(F1,"styles",c`
    :host {
      position: relative;
      display: block;
      overflow: hidden;
      width: 100%;
      height: 100%;
      background: #000;
      contain: strict;
      user-select: none;
      -webkit-user-select: none;
    }
    .box {
      position: absolute;
      left: 0;
      top: 0;
      transform-origin: 0 0;
      transition: transform 3s ease-in-out;
    }
    :host([mode="editor"]) .box,
    :host([mode="thumb"]) .box {
      transition: none;
    }
    .el {
      position: absolute;
      display: flex;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
    }
    .el > * {
      flex: 1 1 auto;
    }
    .clip {
      overflow: hidden;
    }
    :host([mode="editor"]) .el,
    :host([mode="thumb"]) .el {
      pointer-events: none;
    }
    .ghost {
      opacity: 0.25 !important;
      outline: 1px dashed rgba(255, 255, 255, 0.6);
    }
    .anim {
      animation-fill-mode: both;
      animation-timing-function: cubic-bezier(0.2, 0.7, 0.2, 1);
    }
    .anim-fade {
      animation-name: a-fade;
    }
    .anim-slide_up {
      animation-name: a-slide-up;
    }
    .anim-slide_left {
      animation-name: a-slide-left;
    }
    .anim-zoom {
      animation-name: a-zoom;
    }
    .anim-float {
      animation: a-float 9s ease-in-out infinite alternate;
    }
    @keyframes a-fade {
      from {
        opacity: 0;
      }
    }
    @keyframes a-slide-up {
      from {
        opacity: 0;
        translate: 0 40px;
      }
    }
    @keyframes a-slide-left {
      from {
        opacity: 0;
        translate: 60px 0;
      }
    }
    @keyframes a-zoom {
      from {
        opacity: 0;
        scale: 0.85;
      }
    }
    @keyframes a-float {
      from {
        translate: 0 -6px;
      }
      to {
        translate: 0 6px;
      }
    }
  `);Z("ssv-stage",F1);var I4="cubic-bezier(.2,.7,.2,1)",H7={none:null,fade:[{opacity:0},{opacity:1}],slide_up:[{transform:"translateY(100%)"},{transform:"translateY(0)"}],slide_down:[{transform:"translateY(-100%)"},{transform:"translateY(0)"}],zoom:[{opacity:0,transform:"scale(1.08)"},{opacity:1,transform:"scale(1)"}],blur:[{opacity:0,filter:"blur(24px)"},{opacity:1,filter:"blur(0)"}]},W4={double_tap:"Toque duas vezes para voltar ao painel",hold:"Mantenha pressionado para voltar ao painel",swipe:"Deslize para voltar ao painel"},R1=class extends f{constructor(){super(),this._visible=!1,this._shift={x:0,y:0},this.dim=0,this.behavior={},this._shield=!1,this._leaving=null}get visible(){return this._visible}async show(C,{refresh:H}={}){if(this.layout=C,this._visible&&!this._leaving)return;this._cancelLeave();let L=this._visible;if(this._visible=!0,this._startTimers(),await this.updateComplete,H||L)return;let e=this.renderRoot.querySelector(".screen"),r=H7[this.behavior?.transition_in||"fade"],t=Number(this.behavior?.duration_in??900);e&&r&&t>0&&await e.animate(r,{duration:t,easing:I4,fill:"none"}).finished.catch(()=>{}),this._afterShown()}hide(){if(!this._visible||this._leaving)return;this._stopTimers();let C=this.renderRoot.querySelector(".screen"),H=H7[this.behavior?.transition_out||"fade"],L=Number(this.behavior?.duration_out??250);if(C&&H&&L>0){let e=C.animate([...H].reverse(),{duration:L,easing:"ease-in",fill:"forwards"});this._leaving=e,e.finished.then(()=>this._finishLeave(e),()=>{})}else C&&(C.style.opacity="0"),this._leaving=!0,this._finishLeave(!0)}_finishLeave(C){if(this._leaving===C){if(this._shield){this._pendingFinish=C;return}this._leaving=null,this._visible=!1,this.layout=void 0}}_cancelLeave(){this._leaving&&this._leaving!==!0&&this._leaving.cancel(),this._leaving=null,this._pendingFinish=null}_afterShown(){let C=this.behavior?.return_path;C&&this._visible&&!this._leaving&&location.pathname!==C&&c1(C,!0),this.behavior?.wake_lock&&this._requestWakeLock()}_startTimers(){clearInterval(this._shiftTimer),this.behavior?.burn_in_shift!==!1&&(this._shiftTimer=setInterval(()=>{this._shift={x:Math.round((Math.random()-.5)*24),y:Math.round((Math.random()-.5)*24)}},6e4))}_stopTimers(){clearInterval(this._shiftTimer),this._releaseWakeLock()}async _requestWakeLock(){try{navigator.wakeLock&&!this._wakeLock&&(this._wakeLock=await navigator.wakeLock.request("screen"),this._wakeLock.addEventListener("release",()=>this._wakeLock=null))}catch{this._wakeLock=null}}_releaseWakeLock(){this._wakeLock?.release().catch(()=>{}),this._wakeLock=null}toast(C,H,L=10){clearTimeout(this._toastTimer),this._toast={title:C,message:H},this._toastTimer=setTimeout(()=>this._toast=null,Math.max(1,L)*1e3)}identify(C,H){clearTimeout(this._identifyTimer),this._identify={name:C,detail:H},this._identifyTimer=setTimeout(()=>this._identify=null,6e3)}_showHint(){let C=W4[this.behavior?.dismiss];C&&(clearTimeout(this._hintTimer),this._hint=i(C),this._hintTimer=setTimeout(()=>this._hint=null,2200))}_dismiss(C){this._shield=!0,clearTimeout(this._shieldTimer),this._shieldTimer=setTimeout(()=>this._releaseShield(),1500),this.dispatchEvent(new CustomEvent("ssv-dismiss",{detail:{then:C}}))}_releaseShield(){if(clearTimeout(this._shieldTimer),this._shield=!1,this._pendingFinish){let C=this._pendingFinish;this._pendingFinish=null,this._finishLeave(C)}}_elementFor(C){for(let H of C.composedPath()){if(H===this)break;let L=H?.dataset?.id;if(L&&H.dataset.action&&H.dataset.action!=="default")return(this.layout?.elements||[]).find(e=>e.id===L)||null}return null}_onPointerDown(C){if(this._leaving){C.preventDefault();return}let H=this._elementFor(C),L=H?.tap_action?.action;if(L==="none")return;if(L==="toggle"||L==="call_service"){this._pendingAction={element:H,x:C.clientX,y:C.clientY};return}if(L==="dismiss"||L==="navigate"){C.preventDefault();let t=L==="navigate"?H.tap_action.navigation_path:null;this._dismiss(t?()=>c1(t):null);return}let e=this.behavior?.dismiss||"tap",r=Date.now();if(e==="tap")C.preventDefault(),this._dismiss();else if(e==="double_tap"){let t=this._lastTap;this._lastTap={t:r,x:C.clientX,y:C.clientY},t&&r-t.t<450&&Math.hypot(C.clientX-t.x,C.clientY-t.y)<80?(C.preventDefault(),this._lastTap=null,this._dismiss()):this._showHint()}else e==="hold"?(clearTimeout(this._holdTimer),this._holdStart={x:C.clientX,y:C.clientY},this._holdTimer=setTimeout(()=>{this._holdStart=null,this._dismiss()},650)):e==="swipe"&&(this._swipeStart={x:C.clientX,y:C.clientY})}_onPointerMove(C){this._swipeStart&&Math.hypot(C.clientX-this._swipeStart.x,C.clientY-this._swipeStart.y)>80&&(this._swipeStart=null,this._dismiss()),this._holdStart&&Math.hypot(C.clientX-this._holdStart.x,C.clientY-this._holdStart.y)>30&&(clearTimeout(this._holdTimer),this._holdStart=null)}_onPointerUp(C){if(this._holdStart&&(clearTimeout(this._holdTimer),this._holdStart=null,this._showHint()),this._swipeStart&&(this._swipeStart=null,this._showHint()),this._pendingAction){let{element:H,x:L,y:e}=this._pendingAction;this._pendingAction=null,Math.hypot(C.clientX-L,C.clientY-e)<20&&this._runAction(H)}this._shield&&setTimeout(()=>this._releaseShield(),400)}_runAction(C){let H=C.tap_action||{};if(H.action==="toggle"&&H.entity_id)F2(this.hass,"homeassistant","toggle",{entity_id:H.entity_id}).catch(L=>this.toast(i("Erro"),L?.message||String(L),5));else if(H.action==="call_service"&&H.service){let[L,e]=H.service.split(".");F2(this.hass,L,e,H.data||{}).catch(r=>this.toast(i("Erro"),r?.message||String(r),5))}}_onTouchStart(C){(this._shield||this._leaving)&&C.preventDefault()}render(){return a`${this._visible?a`<div
          class="screen ${this._leaving&&this._shield?"shield":""}"
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerUp}
          @touchstart=${{handleEvent:C=>this._onTouchStart(C),passive:!1}}
          @click=${C=>C.stopPropagation()}
          @contextmenu=${C=>C.preventDefault()}
        >
          ${this.layout?a`<ssv-stage
                .hass=${this.hass}
                .layout=${this.layout}
                .shift=${this._shift}
                mode="runtime"
                animate
              ></ssv-stage>`:n}
          <div class="dim" style="opacity:${Math.min(.95,Number(this.dim)||0)}"></div>
          ${this._hint?a`<div class="hint">${this._hint}</div>`:n}
        </div>`:n}
    ${this._toast?a`<div class="toast" @click=${()=>this._toast=null}>
          ${this._toast.title?a`<b>${this._toast.title}</b>`:n}${this._toast.message}
        </div>`:n}
    ${this._identify?a`<div class="identify">
          ${this._identify.name}<small>${this._identify.detail||""}</small>
        </div>`:n}`}};p(R1,"properties",{hass:{attribute:!1},layout:{attribute:!1},behavior:{attribute:!1},dim:{type:Number},_visible:{state:!0},_shift:{state:!0},_toast:{state:!0},_identify:{state:!0},_hint:{state:!0}}),p(R1,"styles",c`
    :host {
      position: fixed;
      inset: 0;
      z-index: 2147483000;
      pointer-events: none;
      contain: layout style;
    }
    .screen {
      position: absolute;
      inset: 0;
      pointer-events: auto;
      background: #000;
      touch-action: none;
      cursor: none;
      overflow: hidden;
    }
    .screen.shield {
      background: transparent;
    }
    ssv-stage {
      position: absolute;
      inset: 0;
    }
    .dim {
      position: absolute;
      inset: 0;
      background: #000;
      pointer-events: none;
      transition: opacity 2s ease;
    }
    .toast {
      position: absolute;
      left: 50%;
      bottom: 6vh;
      transform: translateX(-50%);
      min-width: min(420px, 80vw);
      max-width: 90vw;
      padding: 18px 24px;
      border-radius: 18px;
      background: rgba(20, 22, 28, 0.82);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      color: #fff;
      font: 400 20px/1.35 system-ui, sans-serif;
      box-shadow: 0 16px 50px rgba(0, 0, 0, 0.45);
      pointer-events: auto;
      animation: rise 0.35s ease-out both;
    }
    .toast b {
      display: block;
      font-size: 1.1em;
      margin-bottom: 4px;
    }
    .identify {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 12px;
      background: rgba(3, 169, 244, 0.9);
      color: #fff;
      font: 600 clamp(28px, 7vw, 96px) / 1.1 system-ui, sans-serif;
      text-align: center;
      animation: rise 0.3s ease-out both;
    }
    .identify small {
      font-size: 0.3em;
      font-weight: 400;
      opacity: 0.9;
    }
    .hint {
      position: absolute;
      left: 50%;
      bottom: 4vh;
      transform: translateX(-50%);
      padding: 10px 18px;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.6);
      color: #fff;
      font: 500 16px system-ui, sans-serif;
      pointer-events: none;
      animation: rise 0.25s ease-out both;
    }
    @keyframes rise {
      from {
        opacity: 0;
        translate: 0 16px;
      }
    }
  `);Z("ssv-overlay",R1);var d=V=>`props.${V}`,V7=["digital","flip","led","ring"],z4=[["","Do tablet"],["server","Do Home Assistant"],["America/Sao_Paulo","S\xE3o Paulo"],["America/Manaus","Manaus"],["America/Noronha","Fernando de Noronha"],["Europe/Lisbon","Lisboa"],["America/New_York","Nova York"],["Europe/London","Londres"],["Europe/Paris","Paris"],["Asia/Tokyo","T\xF3quio"],["UTC","UTC"]],r5=V=>[{key:`${V}source`,label:"Origem das fotos",type:"select",options:[["media","Biblioteca do Smart Screensaver"],["folder","Pasta do Media Source (M\xEDdia do HA)"],["urls","Lista de endere\xE7os (URLs)"]]},{key:`${V}media_ids`,label:"Fotos da biblioteca",type:"media-list",when:C=>(C(`${V}source`)||"media")==="media"},{key:`${V}folder`,label:"Pasta",type:"text",placeholder:"media-source://media_source/local/fotos",help:"Coloque as fotos em /media/fotos e use media-source://media_source/local/fotos",when:C=>C(`${V}source`)==="folder"},{key:`${V}urls`,label:"Endere\xE7os (um por linha)",type:"lines",when:C=>C(`${V}source`)==="urls"},{key:`${V}interval`,label:"Trocar a cada (s)",type:"number",min:3,max:3600},{key:`${V}transition`,label:"Transi\xE7\xE3o",type:"select",options:[["fade","Esmaecer"],["slide","Deslizar"],["kenburns","Ken Burns (zoom lento)"],["none","Nenhuma"]]},{key:`${V}shuffle`,label:"Ordem aleat\xF3ria",type:"boolean"}],Y={clock:{label:"Rel\xF3gio",icon:"clock",text:!0,size:[560,190],style:{font_size:140,font_weight:300,shadow:!0,auto_fit:!0},props:{style:"digital",format:"24h",show_seconds:!1,show_date:!1,date_format:"weekday_long",timezone:""},fields:[{key:d("style"),label:"Tipo",type:"select",options:[["digital","Digital"],["flip","Flip (cart\xF5es)"],["led","LED (7 segmentos)"],["words","Por extenso"],["analog","Anal\xF3gico"],["ring","An\xE9is"],["date","Somente data"]]},{key:d("face"),label:"Mostrador",type:"select",options:[["classic","Cl\xE1ssico (marcas)"],["minimal","Minimalista"],["numbers","N\xFAmeros"],["roman","Algarismos romanos"],["dots","Pontos"]],when:V=>V(d("style"))==="analog"},{key:d("format"),label:"Formato",type:"select",options:[["24h","24 horas"],["12h","12 horas (AM/PM)"],["12h_plain","12 horas (sem AM/PM)"]],when:V=>V7.includes(V(d("style"))||"digital")},{key:d("leading_zero"),label:"Zero \xE0 esquerda (08:05)",type:"boolean",default:!0,when:V=>V7.includes(V(d("style"))||"digital")&&(V(d("format"))||"24h")==="24h"},{key:d("blink"),label:"Dois-pontos piscando",type:"boolean",when:V=>["digital","flip","led"].includes(V(d("style"))||"digital")},{key:d("show_seconds"),label:"Mostrar segundos",type:"boolean",when:V=>!["date","words"].includes(V(d("style")))},{key:d("show_date"),label:"Mostrar a data",type:"boolean",when:V=>["digital","flip","led","words","ring"].includes(V(d("style"))||"digital")},{key:d("date_position"),label:"Posi\xE7\xE3o da data",type:"segmented",options:[["below","Abaixo"],["above","Acima"]],when:V=>["digital","flip","led"].includes(V(d("style"))||"digital")&&V(d("show_date"))},{key:d("date_format"),label:"Formato da data",type:"select",options:[["weekday_long","Segunda-feira, 14 de dezembro"],["full","Segunda-feira, 14 de dezembro de 2026"],["weekday_short","Seg., 14 de dez."],["weekday_numeric","Seg., 14/12"],["long","14 de dezembro de 2026"],["day_month_long","14 de dezembro"],["day_month","14 de dez."],["month_year","Dezembro de 2026"],["short","14/12/2026"],["iso","2026-12-14"],["weekday","Segunda-feira"]],when:V=>V(d("style"))==="date"||V(d("show_date"))},{key:d("timezone"),label:"Fuso hor\xE1rio",type:"select",options:z4},{key:d("card_color"),label:"Cor dos cart\xF5es",type:"color",when:V=>V(d("style"))==="flip"},{key:d("glow"),label:"Brilho (efeito neon)",type:"boolean",default:!0,when:V=>V(d("style"))==="led"},{key:d("face_color"),label:"Cor do mostrador",type:"color",when:V=>V(d("style"))==="analog"},{key:d("ring_hours"),label:"Cor do anel das horas",type:"color",when:V=>V(d("style"))==="ring"},{key:d("ring_minutes"),label:"Cor do anel dos minutos",type:"color",when:V=>V(d("style"))==="ring"},{key:d("accent"),label:"Cor dos segundos",type:"color",when:V=>["analog","ring"].includes(V(d("style")))},{key:d("show_numbers"),label:"N\xFAmeros (12, 3, 6, 9)",type:"boolean",when:V=>V(d("style"))==="analog"&&(V(d("face"))||"classic")==="classic"},{key:d("minute_ticks"),label:"Marcas de minuto",type:"boolean",when:V=>V(d("style"))==="analog"&&(V(d("face"))||"classic")==="classic"}]},text:{label:"Texto",icon:"text",text:!0,size:[600,120],style:{font_size:48,font_weight:400,shadow:!0},props:{text:"Bem-vindo!"},fields:[{key:d("text"),label:"Texto",type:"textarea",help:"Aceita templates do Home Assistant, ex.: {{ states('sensor.temperatura') }} \xB0C"},{key:d("scroll"),label:"Rolar como letreiro",type:"boolean"},{key:d("scroll_seconds"),label:"Dura\xE7\xE3o de uma volta (s)",type:"number",min:4,max:600,when:V=>V(d("scroll"))}]},weather:{label:"Clima",icon:"partlycloudy",text:!0,size:[420,240],style:{font_size:72,font_weight:300,shadow:!0,auto_fit:!0},props:{entity:V=>E(V,["weather"])[0]||"",icon_style:"animated",layout:"row",show_icon:!0,show_condition:!0,show_range:!1,details:[],show_forecast:!0,forecast_type:"daily",days:4},fields:[{key:d("entity"),label:"Entidade de clima",type:"entity",domains:["weather"]},{key:d("icon_style"),label:"Estilo dos \xEDcones",type:"select",options:[["animated","Ilustrados e animados"],["illustrated","Ilustrados (parados)"],["colored","Linhas coloridas"],["mono","Linhas na cor do texto"]],get:V=>e5(V("props"))},{key:d("layout"),label:"Disposi\xE7\xE3o",type:"segmented",options:[["row","\xCDcone ao lado"],["column","\xCDcone em cima"]]},{key:d("show_icon"),label:"\xCDcone",type:"boolean",default:!0},{key:d("show_condition"),label:"Condi\xE7\xE3o (ensolarado, chuva...)",type:"boolean",default:!0},{key:d("show_range"),label:"M\xE1xima e m\xEDnima de hoje",type:"boolean"},{key:d("details"),label:"Detalhes",type:"chips",options:[["feels_like","Sensa\xE7\xE3o t\xE9rmica"],["humidity","Umidade"],["wind","Vento"],["precipitation","Chance de chuva"],["pressure","Press\xE3o"],["uv","\xCDndice UV"],["visibility","Visibilidade"]],get:V=>c2(V("props"))},{key:d("show_forecast"),label:"Previs\xE3o",type:"boolean"},{key:d("forecast_type"),label:"Tipo de previs\xE3o",type:"select",options:[["daily","Di\xE1ria"],["hourly","Por hora"],["twice_daily","Dia e noite"]],when:V=>V(d("show_forecast"))},{key:d("days"),label:"Itens da previs\xE3o",type:"number",min:1,max:10,when:V=>V(d("show_forecast"))},{key:d("forecast_precip"),label:"Chance de chuva na previs\xE3o",type:"boolean",when:V=>V(d("show_forecast"))}]},camera:{label:"C\xE2mera",icon:"camera",size:[480,270],style:{radius:16,font_size:32},props:{entity:V=>E(V,["camera"])[0]||"",mode:"snapshot",refresh:5,fit:"cover",show_name:!0},fields:[{key:d("entity"),label:"C\xE2mera",type:"entity",domains:["camera"]},{key:d("mode"),label:"Exibi\xE7\xE3o",type:"select",options:[["snapshot","Imagem atualizada (leve)"],["mjpeg","V\xEDdeo MJPEG"],["live","Ao vivo (HLS/WebRTC, se dispon\xEDvel)"]]},{key:d("refresh"),label:"Atualizar a cada (s)",type:"number",min:1,max:600,when:V=>(V(d("mode"))||"snapshot")==="snapshot"},{key:d("fit"),label:"Enquadramento",type:"select",options:[["cover","Preencher"],["contain","Mostrar inteira"]]},{key:d("show_name"),label:"Mostrar nome",type:"boolean"},{key:d("name"),label:"Nome personalizado",type:"text",when:V=>V(d("show_name"))}]},photos:{label:"Fotos",icon:"photos",size:[520,380],style:{radius:18,box_shadow:!0},props:{source:"media",media_ids:[],interval:15,transition:"fade",shuffle:!0,fit:"cover"},fields:[...r5("props."),{key:d("fit"),label:"Enquadramento",type:"select",options:[["cover","Preencher"],["contain","Mostrar inteira"]]}]},image:{label:"Imagem",icon:"image",size:[320,320],style:{radius:0},props:{src:"",fit:"contain"},fields:[{key:d("src"),label:"Imagem",type:"media"},{key:d("fit"),label:"Enquadramento",type:"select",options:[["contain","Mostrar inteira"],["cover","Preencher"]]}]},entity:{label:"Sensor / entidade",icon:"sensor",text:!0,size:[380,110],style:{font_size:48,font_weight:400,shadow:!0,auto_fit:!0},props:{entity:V=>E(V,["sensor"]).find(C=>V.states[C]?.attributes?.device_class==="temperature")||"",layout:"row",show_icon:!0,show_name:!0,show_state:!0},fields:[{key:d("entity"),label:"Entidade",type:"entity"},{key:d("layout"),label:"Disposi\xE7\xE3o",type:"select",options:[["row","Em linha (\xEDcone, nome e valor)"],["column","Em coluna (\xEDcone em cima)"],["icon","S\xF3 o \xEDcone"],["gauge","Medidor"],["bar","Barra"]]},{key:d("icon"),label:"\xCDcone",type:"icon",help:"Vazio = \xEDcone do Home Assistant, que muda com o estado (porta aberta/fechada...)"},{key:d("name"),label:"Nome personalizado",type:"text"},{key:d("show_icon"),label:"Mostrar \xEDcone",type:"boolean",default:!0,when:V=>V(d("layout"))!=="icon"},{key:d("show_name"),label:"Mostrar nome",type:"boolean",default:V=>V(d("layout"))!=="icon"},{key:d("show_state"),label:"Mostrar valor",type:"boolean",default:V=>V(d("layout"))!=="icon",when:V=>!["gauge","bar"].includes(V(d("layout")))},{key:d("min"),label:"M\xEDnimo",type:"number",placeholder:"0",when:V=>["gauge","bar"].includes(V(d("layout")))},{key:d("max"),label:"M\xE1ximo",type:"number",placeholder:"100",when:V=>["gauge","bar"].includes(V(d("layout")))},{key:d("attribute"),label:"Mostrar atributo (opcional)",type:"text",placeholder:"temperature"},{key:d("suffix"),label:"Sufixo do atributo",type:"text",when:V=>V(d("attribute"))},{key:d("decimals"),label:"Casas decimais",type:"number",min:0,max:6},{key:d("unit"),label:"Unidade (substitui a do sensor)",type:"text",placeholder:"\xB0C"}],extra:[{title:"Cores",fields:[{key:d("icon_color"),label:"Cor do \xEDcone",type:"color"},{key:d("active_color"),label:"Cor quando ligado / aberto / em casa",type:"color"},{key:d("high_above"),label:"Valor acima de",type:"number",step:"any"},{key:d("high_color"),label:"Cor acima do limite",type:"color",when:V=>V(d("high_above"))!==void 0},{key:d("low_below"),label:"Valor abaixo de",type:"number",step:"any"},{key:d("low_color"),label:"Cor abaixo do limite",type:"color",when:V=>V(d("low_below"))!==void 0},{key:d("bar_color"),label:"Cor do medidor/barra",type:"color",when:V=>["gauge","bar"].includes(V(d("layout")))},{key:d("color_value"),label:"Pintar o valor com a mesma cor",type:"boolean"}]}]},media:{label:"Tocando agora",icon:"music",text:!0,size:[560,120],style:{font_size:32,font_weight:500,shadow:!0},props:{entity:V=>E(V,["media_player"])[0]||"",show_artwork:!0,hide_when_idle:!0,show_source:!1},fields:[{key:d("entity"),label:"Reprodutor",type:"entity",domains:["media_player"]},{key:d("show_artwork"),label:"Capa",type:"boolean"},{key:d("show_source"),label:"Nome do reprodutor",type:"boolean"},{key:d("hide_when_idle"),label:"Esconder quando nada estiver tocando",type:"boolean"}]},calendar:{label:"Agenda",icon:"calendar",text:!0,size:[520,260],style:{font_size:28,shadow:!0},props:{entities:V=>E(V,["calendar"]).slice(0,1),days:3,max_events:5,title:"Pr\xF3ximos eventos"},fields:[{key:d("entities"),label:"Calend\xE1rios",type:"entities",domains:["calendar"]},{key:d("title"),label:"T\xEDtulo",type:"text"},{key:d("days"),label:"Dias \xE0 frente",type:"number",min:1,max:31},{key:d("max_events"),label:"M\xE1ximo de eventos",type:"number",min:1,max:20}]},shape:{label:"Forma",icon:"shape",size:[400,240],style:{radius:24,backdrop_blur:12},props:{kind:"rect",fill:"#00000055"},fields:[{key:d("kind"),label:"Forma",type:"select",options:[["rect","Ret\xE2ngulo"],["circle","C\xEDrculo"]]},{key:d("fill"),label:"Cor",type:"color"},{key:d("gradient_to"),label:"Gradiente at\xE9 (opcional)",type:"color"},{key:d("gradient_angle"),label:"\xC2ngulo do gradiente",type:"number",min:0,max:360,when:V=>V(d("gradient_to"))}]},iframe:{label:"P\xE1gina web",icon:"web",size:[560,360],style:{radius:12},props:{url:"",refresh_minutes:0,interactive:!1},fields:[{key:d("url"),label:"Endere\xE7o",type:"text",placeholder:"https://..."},{key:d("refresh_minutes"),label:"Recarregar a cada (min, 0 = nunca)",type:"number",min:0,max:1440},{key:d("interactive"),label:"Permitir toque dentro da p\xE1gina",type:"boolean"}]}},t5=[{key:"style.font_family",label:"Fonte",type:"font"},{key:"style.font_size",label:"Tamanho",type:"number",min:6,max:2e3},{key:"style.font_weight",label:"Peso",type:"select",options:[[100,"Fino (100)"],[200,"Extraleve (200)"],[300,"Leve (300)"],[400,"Normal (400)"],[500,"M\xE9dio (500)"],[600,"Seminegrito (600)"],[700,"Negrito (700)"],[900,"Black (900)"]]},{key:"style.color",label:"Cor",type:"color"},{key:"style.text_align",label:"Alinhamento",type:"segmented",options:[["left","Esquerda"],["center","Centro"],["right","Direita"]]},{key:"style.v_align",label:"Vertical",type:"segmented",options:[["top","Topo"],["center","Meio"],["bottom","Base"]]},{key:"style.shadow",label:"Sombra no texto",type:"boolean"},{key:"style.uppercase",label:"Mai\xFAsculas",type:"boolean"},{key:"style.italic",label:"It\xE1lico",type:"boolean"},{key:"style.letter_spacing",label:"Espa\xE7amento entre letras (px)",type:"number",min:-20,max:100,step:.5},{key:"style.line_height",label:"Altura da linha",type:"number",min:.6,max:3,step:.05}],L7=[{key:"style.background",label:"Fundo do elemento",type:"color"},{key:"style.radius",label:"Cantos arredondados",type:"number",min:0,max:1e3},{key:"style.padding",label:"Margem interna",type:"number",min:0,max:400},{key:"style.border_width",label:"Borda (px)",type:"number",min:0,max:40},{key:"style.border_color",label:"Cor da borda",type:"color",when:V=>V("style.border_width")},{key:"style.backdrop_blur",label:"Desfoque do que est\xE1 atr\xE1s (vidro)",type:"number",min:0,max:60},{key:"style.box_shadow",label:"Sombra da caixa",type:"boolean"}],e7=[{key:"animation.type",label:"Anima\xE7\xE3o de entrada",type:"select",options:[["none","Nenhuma"],["fade","Esmaecer"],["slide_up","Subir"],["slide_left","Entrar pela direita"],["zoom","Zoom"],["float","Flutuar (cont\xEDnuo)"]]},{key:"animation.delay",label:"Atraso (ms)",type:"number",min:0,max:1e4,step:50,when:V=>!["none","float",void 0,""].includes(V("animation.type"))},{key:"animation.duration",label:"Dura\xE7\xE3o (ms)",type:"number",min:100,max:1e4,step:50,when:V=>!["none","float",void 0,""].includes(V("animation.type"))}],r7=[{key:"tap_action.action",label:"Ao tocar neste elemento",type:"select",options:[["default","Padr\xE3o (sair do descanso)"],["none","Nada (n\xE3o sai do descanso)"],["dismiss","Sair do descanso com um toque"],["navigate","Sair e abrir uma p\xE1gina"],["toggle","Alternar uma entidade"],["call_service","Chamar um servi\xE7o"]]},{key:"tap_action.navigation_path",label:"P\xE1gina",type:"path",when:V=>V("tap_action.action")==="navigate"},{key:"tap_action.entity_id",label:"Entidade",type:"entity",when:V=>V("tap_action.action")==="toggle"},{key:"tap_action.service",label:"Servi\xE7o (dom\xEDnio.servi\xE7o)",type:"text",placeholder:"light.turn_on",when:V=>V("tap_action.action")==="call_service"},{key:"tap_action.data",label:"Dados (JSON)",type:"json",when:V=>V("tap_action.action")==="call_service"}];function I(V,C,H,L){let e=Y[V],[r,t]=e.size,M={};for(let[l,s]of Object.entries(e.props))M[l]=typeof s=="function"?s(C):structuredClone(s);let o=H?.x??L.width/2,A=H?.y??L.height/2;return{id:Q("el_"),type:V,name:"",x:Math.round(Math.max(0,Math.min(L.width-r,o-r/2))),y:Math.round(Math.max(0,Math.min(L.height-t,A-t/2))),w:r,h:t,rotation:0,opacity:1,locked:!1,hidden:!1,style:{color:"#ffffff",font_family:"system-ui",text_align:"left",...structuredClone(e.style)},props:M,animation:{type:"fade",delay:0,duration:900},tap_action:{action:"default"}}}var M5=[[1280,800,'Tablet 10" paisagem (1280\xD7800)'],[800,1280,'Tablet 10" retrato (800\xD71280)'],[1920,1200,"Tablet Full HD+ (1920\xD71200)"],[1920,1080,"Full HD 16:9 (1920\xD71080)"],[1024,768,"iPad cl\xE1ssico 4:3 (1024\xD7768)"],[1180,820,"iPad Air (1180\xD7820)"],[1024,600,'Tablet 7" (1024\xD7600)'],[2560,1600,"Tablet 2K (2560\xD71600)"]];var E1=(V,C)=>C>1?Math.round(V/C)*C:Math.round(V);function M7(V,C){let H=[0,C.width/2,C.width],L=[0,C.height/2,C.height];for(let e of V)e.hidden||(H.push(e.x,e.x+e.w/2,e.x+e.w),L.push(e.y,e.y+e.h/2,e.y+e.h));return{x:H,y:L}}function i5(V,C,H){let L=null;for(let e of V)for(let r of C){let t=r-e.value;Math.abs(t)<=H&&(!L||Math.abs(t)<Math.abs(L.diff))&&(L={diff:t,target:r,edge:e.edge})}return L}function i7(V,C,H,{threshold:L=6,grid:e=0,snap:r=!0}={}){let{x:t,y:M}=V,o=[];if(r){let A=M7(C,H),l=i5([{value:t,edge:"start"},{value:t+V.w/2,edge:"center"},{value:t+V.w,edge:"end"}],A.x,L),s=i5([{value:M,edge:"start"},{value:M+V.h/2,edge:"center"},{value:M+V.h,edge:"end"}],A.y,L);l?(t+=l.diff,o.push({axis:"x",pos:l.target})):e&&(t=E1(t,e)),s?(M+=s.diff,o.push({axis:"y",pos:s.target})):e&&(M=E1(M,e))}else e&&(t=E1(t,e),M=E1(M,e));return{x:Math.round(t),y:Math.round(M),guides:o}}function t7(V,C,H,L,{keepRatio:e=!1,min:r=8}={}){let t=V.w,M=V.h;C.includes("e")&&(t=V.w+H),C.includes("w")&&(t=V.w-H),C.includes("s")&&(M=V.h+L),C.includes("n")&&(M=V.h-L);let o=C==="e"||C==="w",A=C==="n"||C==="s";if(e){let v=V.w||1,x=V.h||1,u;o?u=t/v:A?u=M/x:u=Math.max(t/v,M/x),u=Math.max(u,r/v,r/x),t=v*u,M=x*u}else t=Math.max(r,t),M=Math.max(r,M);let l=V.x,s=V.y;return C.includes("w")&&(l=V.x+V.w-t),C.includes("n")&&(s=V.y+V.h-M),e&&o&&(s=V.y+(V.h-M)/2),e&&A&&(l=V.x+(V.w-t)/2),{x:l,y:s,w:t,h:M}}function a7(V,C,H,L,e,r){if(!C)return t7(V,H,L,e,r);let t=C*Math.PI/180,M=Math.cos(t),o=Math.sin(t),A=t7(V,H,L*M+e*o,-L*o+e*M,r),l=A.x+A.w/2-(V.x+V.w/2),s=A.y+A.h/2-(V.y+V.h/2),v=V.x+V.w/2+l*M-s*o,x=V.y+V.h/2+l*o+s*M;return{x:v-A.w/2,y:x-A.h/2,w:A.w,h:A.h}}function a5(V,C){let{x:H,y:L}=C;if(V.rotation){let e=-V.rotation*Math.PI/180,r=V.x+V.w/2,t=V.y+V.h/2,M=H-r,o=L-t;H=r+M*Math.cos(e)-o*Math.sin(e),L=t+M*Math.sin(e)+o*Math.cos(e)}return H>=V.x&&H<=V.x+V.w&&L>=V.y&&L<=V.y+V.h}var U4=2e3,G4={weather:64};function o7(V,C={},H){let L={...C},e=Number(C.font_size)||G4[V]||32;L.font_size=Math.min(U4,Math.max(6,Math.round(e*H)));for(let t of["padding","radius","border_width"]){let M=Number(C[t]);M&&(L[t]=Math.max(t==="border_width"?1:0,Math.round(M*H)))}let r=Number(C.letter_spacing);return r&&(L.letter_spacing=Math.round(r*H*10)/10),L}function A7(V,C,H,L,{threshold:e=6,grid:r=0,snap:t=!0}={}){let M=[],o=t?M7(H,L):{x:[],y:[]},A=(u,g,O)=>{if(t){let b=i5([{value:u,edge:"edge"}],g,e);if(b)return M.push({axis:O,pos:b.target}),b.target}return r?E1(u,r):u},l=V.x,s=V.y,v=V.x+V.w,x=V.y+V.h;return C.includes("e")&&(v=A(v,o.x,"x")),C.includes("w")&&(l=A(l,o.x,"x")),C.includes("s")&&(x=A(x,o.y,"y")),C.includes("n")&&(s=A(s,o.y,"y")),l=Math.round(l),s=Math.round(s),v=Math.round(v),x=Math.round(x),v-l<8&&(C.includes("w")?l=v-8:v=l+8),x-s<8&&(C.includes("n")?s=x-8:x=s+8),{x:l,y:s,w:v-l,h:x-s,guides:M}}function n7(V,C,H){let L={...V};return H==="left"&&(L.x=0),H==="center"&&(L.x=Math.round((C.width-V.w)/2)),H==="right"&&(L.x=C.width-V.w),H==="top"&&(L.y=0),H==="middle"&&(L.y=Math.round((C.height-V.h)/2)),H==="bottom"&&(L.y=C.height-V.h),L}function d7(V,C,H){let L=H.width/C.width,e=H.height/C.height,r=Math.min(L,e);return V.map(t=>({...t,x:Math.round(t.x*L),y:Math.round(t.y*e),w:Math.max(8,Math.round(t.w*r)),h:Math.max(8,Math.round(t.h*r)),style:t.style?.font_size?{...t.style,font_size:Math.max(6,Math.round(t.style.font_size*r))}:t.style}))}var q4=["n","e","s","w","nw","ne","se","sw"],s7=40,u2="application/x-ssv-element",D1=class extends f{constructor(){super(),this.zoom=0,this.grid=10,this.snap=!0,this._size={width:800,height:600},this._guides=[]}connectedCallback(){super.connectedCallback(),this.tabIndex=0,this._observer=new ResizeObserver(([C])=>{let{width:H,height:L}=C.contentRect;this._size={width:H,height:L}}),this._observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect()}get scale(){if(this.zoom)return this.zoom;let C=this.layout;if(!C)return 1;let H=64;return Math.max(.05,Math.min((this._size.width-H)/C.width,(this._size.height-H)/C.height))}_emit(C,H){this.dispatchEvent(new CustomEvent(C,{detail:H,bubbles:!0,composed:!0}))}_toLayout(C){let H=this.renderRoot.querySelector(".overlay").getBoundingClientRect(),L=this.scale;return{x:(C.clientX-H.left)/L,y:(C.clientY-H.top)/L}}_elementAt(C){let H=this.layout?.elements||[];for(let L=H.length-1;L>=0;L--)if(a5(H[L],C))return H[L];return null}_onPointerDown(C){if(C.button!==0)return;this.focus({preventScroll:!0});let H=C.target.dataset?.handle,L=this._toLayout(C),e=this.layout.elements.find(t=>t.id===this.selectedId),r=null;if(H&&e?r=e:r=e&&this._contains(e,L)&&!C.altKey?e:this._elementAt(L),!r){this._emit("ssv-select",{id:null});return}r.id!==this.selectedId&&this._emit("ssv-select",{id:r.id}),!r.locked&&(C.preventDefault(),this.renderRoot.querySelector(".overlay").setPointerCapture(C.pointerId),this._drag={id:r.id,handle:H||null,start:{x:r.x,y:r.y,w:r.w,h:r.h},rotation:Number(r.rotation)||0,type:r.type,style:r.style||{},scaleText:!!(H&&H.length===2&&Y[r.type]?.text),origin:L,moved:!1})}_contains(C,H){return a5(C,H)}_onPointerMove(C){let H=this._toLayout(C);if(!this._drag){let u=this._elementAt(H),g=u?u.id:null;g!==this._hoverId&&(this._hoverId=g);return}let L=this._drag,e=H.x-L.origin.x,r=H.y-L.origin.y;if(!L.moved&&Math.hypot(e,r)*this.scale<3)return;L.moved=!0;let t=this.layout.elements.filter(u=>u.id!==L.id),M={width:this.layout.width,height:this.layout.height},o={threshold:6/this.scale,grid:C.altKey?0:this.grid,snap:this.snap&&!C.altKey},A,l;if(L.handle){let u=L.scaleText||C.shiftKey,g=a7(L.start,L.rotation,L.handle,e,r,{keepRatio:u});u||L.rotation?A={x:Math.round(g.x),y:Math.round(g.y),w:Math.round(g.w),h:Math.round(g.h),guides:[]}:A=A7(g,L.handle,t,M,o),L.scaleText&&(l=o7(L.type,L.style,g.w/L.start.w))}else{let u=L.start.x+e,g=L.start.y+r;C.shiftKey&&(Math.abs(e)>Math.abs(r)?g=L.start.y:u=L.start.x),A={...i7({x:u,y:g,w:L.start.w,h:L.start.h},t,M,o),w:L.start.w,h:L.start.h}}this._guides=A.guides;let{guides:s,...v}=A,x=l?{...v,style:l}:v;this._emit("ssv-element-change",{id:L.id,changes:x,commit:!1})}_onPointerUp(){let C=this._drag;this._drag=null,this._guides=[],C?.moved&&this._emit("ssv-element-change",{id:C.id,changes:{},commit:!0})}_onDragOver(C){C.dataTransfer.types.includes(u2)&&(C.preventDefault(),C.dataTransfer.dropEffect="copy",this._dropping=!0)}_onDrop(C){this._dropping=!1;let H=C.dataTransfer.getData(u2);H&&(C.preventDefault(),this._emit("ssv-element-add",{type:H,at:this._toLayout(C)}))}_box(C,H){let L=C.id===this.selectedId,e=`left:${C.x*H}px;top:${C.y*H}px;width:${C.w*H}px;height:${C.h*H}px;${C.rotation?`transform:rotate(${C.rotation}deg);`:""}`;return a`<div
      class="box ${L?"selected":""} ${C.id===this._hoverId&&!L?"hover":""} ${C.locked?"locked":""}"
      style=${e}
    >
      ${L&&!C.locked?q4.map(r=>{if((r==="n"||r==="s")&&C.w*H<s7)return n;if((r==="e"||r==="w")&&C.h*H<s7)return n;let t=r.includes("w")?0:r.includes("e")?100:50,M=r.includes("n")?0:r.includes("s")?100:50;return a`<div class="handle ${r}" data-handle=${r} style="left:${t}%;top:${M}%"></div>`}):n}
      ${L&&this._drag?.moved?a`<div class="size">
            ${Math.round(C.x)}, ${Math.round(C.y)} · ${Math.round(C.w)}×${Math.round(C.h)}${this._drag.scaleText&&!d1(C)?` \xB7 ${C.style?.font_size}px`:""}
          </div>`:n}
    </div>`}render(){let C=this.layout;if(!C)return n;let H=this.scale,L=C.width*H,e=C.height*H,r=(this.grid||10)*H;return a`<div class="center">
      <div class="frame" style="width:${L}px;height:${e}px">
        <div class="frame-label">${C.width}×${C.height} · ${Math.round(H*100)}%</div>
        <ssv-stage .hass=${this.hass} .layout=${C} mode="editor" .scale=${H}></ssv-stage>
        ${this.showGrid&&r>=4?a`<div class="gridlines" style="background-size:${r}px ${r}px"></div>`:n}
        <div
          class="overlay ${this._dropping?"dropping":""}"
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerUp}
          @pointerleave=${()=>this._hoverId=null}
          @dragover=${this._onDragOver}
          @dragleave=${()=>this._dropping=!1}
          @drop=${this._onDrop}
        >
          ${a2(C.elements,t=>t.id,t=>this._box(t,H))}
          ${this._guides.map(t=>a`<div
                class="guide ${t.axis}"
                style=${t.axis==="x"?`left:${t.pos*H}px`:`top:${t.pos*H}px`}
              ></div>`)}
        </div>
      </div>
    </div>`}};p(D1,"properties",{hass:{attribute:!1},layout:{attribute:!1},selectedId:{type:String},zoom:{type:Number},grid:{type:Number},showGrid:{type:Boolean},snap:{type:Boolean},_size:{state:!0},_guides:{state:!0},_hoverId:{state:!0},_dropping:{state:!0}}),p(D1,"styles",c`
    :host {
      display: block;
      position: relative;
      overflow: auto;
      background:
        radial-gradient(circle at 1px 1px, rgba(127, 127, 127, 0.18) 1px, transparent 0) 0 0 / 22px 22px,
        var(--ssv-canvas-bg, #0d0f13);
      outline: none;
    }
    .center {
      min-width: 100%;
      min-height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px;
      box-sizing: border-box;
    }
    .frame {
      position: relative;
      flex: none;
      box-shadow:
        0 0 0 1px rgba(255, 255, 255, 0.08),
        0 20px 60px rgba(0, 0, 0, 0.5);
      border-radius: 4px;
    }
    ssv-stage {
      position: absolute;
      inset: 0;
    }
    .overlay {
      position: absolute;
      inset: 0;
      touch-action: none;
    }
    .overlay.dropping {
      outline: 2px dashed var(--ssv-accent, #03a9f4);
      outline-offset: 4px;
    }
    .gridlines {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-image:
        linear-gradient(to right, rgba(255, 255, 255, 0.07) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.07) 1px, transparent 1px);
    }
    .box {
      position: absolute;
      box-sizing: border-box;
      cursor: move;
    }
    .box.locked {
      cursor: default;
    }
    .box.hover {
      outline: 1px solid rgba(3, 169, 244, 0.6);
    }
    .box.selected {
      outline: 2px solid var(--ssv-accent, #03a9f4);
    }
    .handle {
      position: absolute;
      width: 12px;
      height: 12px;
      margin: -6px 0 0 -6px;
      background: #fff;
      border: 2px solid var(--ssv-accent, #03a9f4);
      border-radius: 3px;
      box-sizing: border-box;
      z-index: 2;
      touch-action: none;
    }
    /* Área de toque maior que a alça, voltada para fora da caixa, para as
       alças de um elemento pequeno não disputarem o mesmo ponto. */
    .handle::after {
      content: "";
      position: absolute;
      inset: -4px;
    }
    .handle.nw::after {
      inset: -12px -2px -2px -12px;
    }
    .handle.ne::after {
      inset: -12px -12px -2px -2px;
    }
    .handle.se::after {
      inset: -2px -12px -12px -2px;
    }
    .handle.sw::after {
      inset: -2px -2px -12px -12px;
    }
    .handle.n::after {
      inset: -12px -6px -2px -6px;
    }
    .handle.s::after {
      inset: -2px -6px -12px -6px;
    }
    .handle.e::after {
      inset: -6px -12px -6px -2px;
    }
    .handle.w::after {
      inset: -6px -2px -6px -12px;
    }
    @media (pointer: coarse) {
      .handle {
        width: 18px;
        height: 18px;
        margin: -9px 0 0 -9px;
        border-radius: 50%;
      }
    }
    .handle.nw,
    .handle.se {
      cursor: nwse-resize;
    }
    .handle.ne,
    .handle.sw {
      cursor: nesw-resize;
    }
    .handle.n,
    .handle.s {
      cursor: ns-resize;
    }
    .handle.e,
    .handle.w {
      cursor: ew-resize;
    }
    .size {
      position: absolute;
      left: 50%;
      top: 100%;
      transform: translate(-50%, 8px);
      background: var(--ssv-accent, #03a9f4);
      color: #fff;
      font: 600 11px system-ui, sans-serif;
      padding: 2px 6px;
      border-radius: 4px;
      white-space: nowrap;
      pointer-events: none;
    }
    .guide {
      position: absolute;
      background: #ff4081;
      pointer-events: none;
      z-index: 3;
    }
    .guide.x {
      top: -10000px;
      bottom: -10000px;
      width: 1px;
    }
    .guide.y {
      left: -10000px;
      right: -10000px;
      height: 1px;
    }
    .frame-label {
      position: absolute;
      top: -22px;
      left: 0;
      font: 12px system-ui, sans-serif;
      color: rgba(255, 255, 255, 0.55);
      white-space: nowrap;
    }
  `);Z("ssv-editor-canvas",D1);var Z2=class{constructor(C=100){this.limit=C,this.reset(null)}reset(C){this._past=[],this._future=[],this._present=C===null?null:_(C)}get present(){return this._present}push(C){return P(C,this._present)?!1:(this._present!==null&&this._past.push(this._present),this._past.length>this.limit&&this._past.shift(),this._present=_(C),this._future=[],!0)}replacePresent(C){this._present=_(C)}get canUndo(){return this._past.length>0}get canRedo(){return this._future.length>0}undo(){return this.canUndo?(this._future.push(this._present),this._present=this._past.pop(),_(this._present)):null}redo(){return this.canRedo?(this._past.push(this._present),this._present=this._future.pop(),_(this._present)):null}};var Q4=[{key:"x",label:"X",type:"number",required:!0},{key:"y",label:"Y",type:"number",required:!0},{key:"w",label:"Largura",type:"number",min:8,required:!0},{key:"h",label:"Altura",type:"number",min:8,required:!0},{key:"rotation",label:"Rota\xE7\xE3o (\xB0)",type:"number",min:-360,max:360},{key:"opacity",label:"Opacidade",type:"number",min:0,max:1,step:.05}],j4=[{key:"background.type",label:"Tipo de fundo",type:"select",options:[["color","Cor s\xF3lida"],["gradient","Gradiente"],["image","Imagem"],["slideshow","Apresenta\xE7\xE3o de fotos"],["video","V\xEDdeo"]]},{key:"background.color",label:"Cor de fundo",type:"color"},{key:"background.gradient.from",label:"Gradiente: cor inicial",type:"color",when:V=>V("background.type")==="gradient"},{key:"background.gradient.via",label:"Gradiente: cor do meio (opcional)",type:"color",when:V=>V("background.type")==="gradient"},{key:"background.gradient.to",label:"Gradiente: cor final",type:"color",when:V=>V("background.type")==="gradient"},{key:"background.gradient.kind",label:"Forma do gradiente",type:"select",options:[["linear","Linear"],["radial","Radial"]],when:V=>V("background.type")==="gradient"},{key:"background.gradient.angle",label:"\xC2ngulo",type:"number",min:0,max:360,when:V=>V("background.type")==="gradient"&&V("background.gradient.kind")!=="radial"},{key:"background.src",label:"Imagem de fundo",type:"media",kind:"image",when:V=>V("background.type")==="image"},{key:"background.kenburns",label:"Movimento lento (Ken Burns)",type:"boolean",when:V=>V("background.type")==="image"},...r5("background.slideshow.").map(V=>({...V,when:C=>C("background.type")==="slideshow"&&(!V.when||V.when(C))})),{key:"background.video",label:"V\xEDdeo de fundo",type:"media",kind:"video",when:V=>V("background.type")==="video"},{key:"background.fit",label:"Enquadramento do fundo",type:"select",options:[["cover","Preencher a tela"],["contain","Mostrar inteiro"]],when:V=>["image","slideshow","video"].includes(V("background.type"))},{key:"background.dim",label:"Escurecer",type:"range",min:0,max:.9,step:.05,factor:100,unit:"%"},{key:"background.blur",label:"Desfoque (px)",type:"number",min:0,max:60}],N1=class extends f{_emit(C,H,L,e){this.dispatchEvent(new CustomEvent("ssv-field-change",{detail:{target:C,id:this.selectedId,path:H,value:L,commit:e},bubbles:!0,composed:!0}))}_action(C,H={}){this.dispatchEvent(new CustomEvent("ssv-action",{detail:{action:C,id:this.selectedId,...H},bubbles:!0,composed:!0}))}_ctx(){return{hass:this.hass,media:this.media}}_section(C,H,L=!1){return a`<details class="section" ?open=${L}>
      <summary>${i(C)}</summary>
      ${H}
    </details>`}_elementPanel(C){let H=Y[C.type]||{label:C.type,fields:[]},L=(e,r,{commit:t})=>this._emit("element",e,r,t);return a`<div class="head">
        ${m(H.icon||"shape",22)}
        <h3>${i(H.label)}</h3>
        <button class="btn small icon-only" title=${i("Duplicar (Ctrl+D)")} @click=${()=>this._action("duplicate")}>
          ${m("copy",16)}
        </button>
        <button class="btn small icon-only danger" title=${i("Excluir (Del)")} @click=${()=>this._action("delete")}>
          ${m("delete",16)}
        </button>
      </div>
      <div class="actions">
        ${[["left","alignLeft","Alinhar \xE0 esquerda"],["center","alignCenter","Centralizar na horizontal"],["right","alignRight","Alinhar \xE0 direita"],["top","alignTop","Alinhar ao topo"],["middle","alignMiddle","Centralizar na vertical"],["bottom","alignBottom","Alinhar \xE0 base"]].map(([e,r,t])=>a`<button class="btn small icon-only" title=${i(t)} @click=${()=>this._action("align",{where:e})}>
              ${m(r,16)}
            </button>`)}
        <button class="btn small icon-only" title=${i("Trazer para frente")} @click=${()=>this._action("forward")}>
          ${m("forward",16)}
        </button>
        <button class="btn small icon-only" title=${i("Enviar para tr\xE1s")} @click=${()=>this._action("backward")}>
          ${m("backward",16)}
        </button>
        <button
          class="btn small icon-only ${C.locked?"active":""}"
          title=${C.locked?i("Destravar"):i("Travar posi\xE7\xE3o")}
          @click=${()=>this._emit("element","locked",!C.locked,!0)}
        >
          ${m(C.locked?"lock":"unlock",16)}
        </button>
        <button
          class="btn small icon-only ${C.hidden?"active":""}"
          title=${C.hidden?i("Mostrar"):i("Ocultar")}
          @click=${()=>this._emit("element","hidden",!C.hidden,!0)}
        >
          ${m(C.hidden?"eyeOff":"eye",16)}
        </button>
      </div>
      ${T([{key:"name",label:"Nome na lista de camadas",type:"text",placeholder:i(H.label)}],C,L,this._ctx())}
      ${T(H.fields,C,L,this._ctx())}
      ${this._section("Posi\xE7\xE3o e tamanho",a`<div class="grid3">${T(Q4,C,L,this._ctx())}</div>`)}
      ${(H.extra||[]).map(e=>this._section(e.title,T(e.fields,C,L,this._ctx())))}
      ${H.text?this._section("Texto",T(this._textFields(C),C,L,this._ctx()),!0):n}
      ${this._section("Caixa e efeitos",T(L7,C,L,this._ctx()))}
      ${this._section("Anima\xE7\xE3o",T(e7,C,L,this._ctx()))}
      ${this._section("Ao tocar",T(r7,C,L,this._ctx()))}`}_textFields(C){if(!q2(C))return t5;let H=d1(C);return[{key:"style.auto_fit",label:"Ajustar ao tamanho da caixa",type:"boolean",get:()=>H,help:H?"O conte\xFAdo cresce e diminui junto com a caixa, por qualquer al\xE7a.":"Ligue para que o conte\xFAdo, \xEDcones inclu\xEDdos, cres\xE7a e diminua junto com a caixa."},...t5.filter(L=>!(H&&L.key==="style.font_size"))]}_layoutPanel(C){let H=(r,t,{commit:M})=>this._emit("layout",r,t,M),L=`${C.width}x${C.height}`,e=M5.find(([r,t])=>`${r}x${t}`===L);return a`<div class="head">${m("layouts",22)}<h3>${i("Tela")}</h3></div>
      ${T([{key:"name",label:"Nome da tela",type:"text"}],C,H,this._ctx())}
      ${this._section("Resolu\xE7\xE3o",a`<label class="field">
            <span class="label">${i("Modelo")}</span>
            <select
              @change=${r=>{let[t,M]=r.target.value.split("x").map(Number);t&&M&&this._action("resolution",{width:t,height:M})}}
            >
              ${e?n:a`<option selected value="">${i("Personalizada")} (${C.width}×${C.height})</option>`}
              ${M5.map(([r,t,M])=>a`<option value="${r}x${t}" ?selected=${`${r}x${t}`===L}>${i(M)}</option>`)}
            </select>
          </label>
          <div class="res">
            ${["width","height"].map(r=>a`<label class="field">
                <span class="label">${r==="width"?i("Largura"):i("Altura")}</span>
                <input
                  type="number"
                  min="200"
                  max="7680"
                  .value=${String(C[r])}
                  @change=${t=>{let M=Math.max(200,Math.min(7680,Number(t.target.value)||C[r]));this._action("resolution",{width:r==="width"?M:C.width,height:r==="height"?M:C.height})}}
                />
              </label>`)}
          </div>
          <span class="help">${i("Ao mudar a resolu\xE7\xE3o, os elementos s\xE3o reposicionados proporcionalmente.")}</span>
          ${T([{key:"fit",label:"Em telas com outra propor\xE7\xE3o",type:"select",options:[["contain","Encaixar sem cortar (recomendado)"],["cover","Preencher, podendo cortar as bordas"],["stretch","Esticar"]]}],C,H,this._ctx())}`,!0)}
      ${this._section("Papel de parede",T(j4,C,H,this._ctx()),!0)}
      <p class="help">${i("Clique num elemento para edit\xE1-lo, ou arraste um item da paleta para a tela.")}</p>`}render(){if(!this.layout)return n;let C=this.layout.elements.find(H=>H.id===this.selectedId);return C?this._elementPanel(C):this._layoutPanel(this.layout)}};p(N1,"properties",{hass:{attribute:!1},layout:{attribute:!1},selectedId:{type:String},media:{attribute:!1}}),p(N1,"styles",[$,c`
      :host {
        display: block;
        padding: 14px 14px 40px;
      }
      .head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
      }
      .head h3 {
        margin: 0;
        flex: 1;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 12px;
      }
      .grid3 {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 0 8px;
      }
      .res {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0 8px;
      }
    `]);Z("ssv-inspector",N1);var I1=V=>({id:Q("lay_"),name:V,width:1280,height:800,fit:"contain",background:{type:"color",color:"#000000"},elements:[]});function J(V,C,H={}){return{...V,...C,style:{...V.style,...H.style||{}},props:{...V.props,...H.props||{}},animation:{...V.animation,...H.animation||{}},name:H.name||V.name}}var h2=[{id:"blank",label:"Em branco",description:"Fundo preto, sem elementos",build:(V,C)=>I1(C)},{id:"clock_weather",label:"Rel\xF3gio e clima",description:"Hora grande, data e previs\xE3o sobre um gradiente",build:(V,C)=>{let H=I1(C);H.background={type:"gradient",color:"#0b1020",gradient:{from:"#0f2027",via:"#203a43",to:"#2c5364",angle:135}};let L=J(I("clock",V,null,H),{x:80,y:430,w:680,h:220},{name:"Hora",style:{font_size:170,font_weight:200},props:{show_date:!1}}),e=J(I("clock",V,null,H),{x:88,y:650,w:720,h:70},{name:"Data",style:{font_size:36,font_weight:400,color:"#ffffffcc"},props:{style:"date",date_format:"weekday_long"},animation:{delay:250}}),r=[L,e];return E(V,["weather"]).length&&r.push(J(I("weather",V,null,H),{x:820,y:470,w:380,h:250},{style:{text_align:"right",font_size:72},animation:{delay:500}})),H.elements=r,H}},{id:"photo_frame",label:"Porta-retratos",description:"Fotos em tela cheia com rel\xF3gio discreto",build:(V,C)=>{let H=I1(C);H.fit="cover",H.background={type:"slideshow",color:"#000000",slideshow:{source:"media",media_ids:[],interval:20,transition:"kenburns",shuffle:!0},dim:.15};let L=J(I("shape",V,null,H),{x:40,y:640,w:420,h:120},{name:"Painel de vidro",props:{fill:"#00000066"},style:{radius:22,backdrop_blur:14}}),e=J(I("clock",V,null,H),{x:64,y:650,w:380,h:100},{style:{font_size:76,font_weight:300},props:{show_date:!0,date_format:"day_month"}});return H.elements=[L,e],H}},{id:"camera_wall",label:"C\xE2meras",description:"At\xE9 quatro c\xE2meras com a hora no topo",build:(V,C)=>{let H=I1(C);H.background={type:"color",color:"#05070a"};let L=E(V,["camera"]).slice(0,4),e=L.length?L:[""],r=e.length>1?2:1,t=Math.ceil(e.length/r),M=110,o=16,A=(1232-o*(r-1))/r,l=(800-M-24-o*(t-1))/t,s=e.map((v,x)=>J(I("camera",V,null,H),{x:Math.round(24+x%r*(A+o)),y:Math.round(M+Math.floor(x/r)*(l+o)),w:Math.round(A),h:Math.round(l)},{props:{entity:v,mode:"snapshot",refresh:5},animation:{delay:x*120}}));return s.unshift(J(I("clock",V,null,H),{x:24,y:16,w:600,h:80},{style:{font_size:64,font_weight:300},props:{show_date:!1}})),H.elements=s,H}},{id:"night",label:"Noturno",description:"Rel\xF3gio anal\xF3gico suave, ideal para a madrugada",build:(V,C)=>{let H=I1(C);H.background={type:"color",color:"#000000"};let L=J(I("clock",V,null,H),{x:465,y:225,w:350,h:350},{style:{color:"#8a6d4a",shadow:!1},props:{style:"analog",show_seconds:!1,show_numbers:!1,accent:"#8a6d4a"},animation:{type:"float"}});return H.elements=[L],H}}];var S2=[.25,.33,.5,.67,.75,1,1.25,1.5,2],W1=class extends f{constructor(){super(),this._history=new Z2(120),this._zoom=0,this._grid=10,this._snap=!0,this._showGrid=!1,this._onKey=this._onKey.bind(this)}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this._beforeUnload=C=>{this.dirty&&(C.preventDefault(),C.returnValue="")},window.addEventListener("beforeunload",this._beforeUnload)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),window.removeEventListener("beforeunload",this._beforeUnload)}get layouts(){return Object.values(this.data?.layouts||{}).sort((C,H)=>C.name.localeCompare(H.name))}get saved(){return this.data?.layouts?.[this._layoutId]}get dirty(){return!!(this._draft&&this.saved&&!P(this._normalize(this._draft),this._normalize(this.saved)))}_normalize(C){let{updated_at:H,...L}=C;return L}willUpdate(C){if(C.has("narrow")&&this.toggleAttribute("narrow",this.narrow),!C.has("data")||!this.data)return;let H=this.data.layouts||{};if(!this._layoutId||!H[this._layoutId]){let e=this.data.settings?.default_layout_id;this._open(H[e]?e:Object.keys(H)[0],!0);return}let L=C.get("data")?.layouts?.[this._layoutId];L&&!P(L,H[this._layoutId])&&!this._dirtyAgainst(L)&&this._open(this._layoutId,!0)}_dirtyAgainst(C){return this._draft&&!P(this._normalize(this._draft),this._normalize(C))}_open(C,H=!1){if(!H&&this.dirty&&!confirm(i("H\xE1 altera\xE7\xF5es n\xE3o salvas. Descartar?")))return;let L=this.data?.layouts?.[C];this._layoutId=C,this._draft=L?_(L):null,this._selectedId=null,this._history.reset(this._draft)}_apply(C,H=!0){this._draft=C,H?this._history.push(C):this.requestUpdate()}_updateElement(C,H,L=!0){let e=this._draft.elements.map(r=>r.id===C?H(r):r);this._apply({...this._draft,elements:e},L)}_addElement(C,H){if(!this._draft)return;let L=I(C,this.hass,H,this._draft);this._apply({...this._draft,elements:[...this._draft.elements,L]}),this._selectedId=L.id}_onElementChange(C){let{id:H,changes:L,commit:e}=C.detail;if(!Object.keys(L).length){e&&this._history.push(this._draft),this.requestUpdate();return}this._updateElement(H,r=>({...r,...L}),e)}_onFieldChange(C){let{target:H,id:L,path:e,value:r,commit:t}=C.detail;H==="element"?this._updateElement(L,M=>a1(M,e,r),t):this._apply(a1(this._draft,e,r),t)}_onAction(C){let{action:H,id:L}=C.detail,e=this._draft.elements,r=e.findIndex(t=>t.id===L);switch(H){case"duplicate":this._duplicate(L);break;case"delete":this._delete(L);break;case"forward":case"backward":{let t=H==="forward"?r+1:r-1;if(r<0||t<0||t>=e.length)return;let M=[...e];[M[r],M[t]]=[M[t],M[r]],this._apply({...this._draft,elements:M});break}case"align":this._updateElement(L,t=>({...t,...n7(t,this._draft,C.detail.where)}));break;case"resolution":{let{width:t,height:M}=C.detail;if(t===this._draft.width&&M===this._draft.height)return;let o=d7(this._draft.elements,this._draft,{width:t,height:M});this._apply({...this._draft,width:t,height:M,elements:o});break}default:}}_duplicate(C){let H=this._draft.elements.find(e=>e.id===C);if(!H)return;let L={..._(H),id:Q("el_"),x:H.x+20,y:H.y+20,locked:!1};this._apply({...this._draft,elements:[...this._draft.elements,L]}),this._selectedId=L.id}_delete(C){C&&(this._apply({...this._draft,elements:this._draft.elements.filter(H=>H.id!==C)}),this._selectedId===C&&(this._selectedId=null))}_undo(){let C=this._history.undo();C&&(this._draft=C)}_redo(){let C=this._history.redo();C&&(this._draft=C)}_onKey(C){if(!this.isConnected||!this._draft||this._dialog||this.offsetParent===null)return;let H=C.composedPath()[0];if(H&&["INPUT","TEXTAREA","SELECT"].includes(H.tagName))return;let L=C.ctrlKey||C.metaKey,e=C.key.toLowerCase();if(L&&e==="s")C.preventDefault(),this._save();else if(L&&e==="z"&&!C.shiftKey)C.preventDefault(),this._undo();else if(L&&(e==="y"||e==="z"&&C.shiftKey))C.preventDefault(),this._redo();else if(L&&e==="d"&&this._selectedId)C.preventDefault(),this._duplicate(this._selectedId);else if((C.key==="Delete"||C.key==="Backspace")&&this._selectedId)C.preventDefault(),this._delete(this._selectedId);else if(C.key==="Escape")this._selectedId=null;else if(C.key.startsWith("Arrow")&&this._selectedId){C.preventDefault();let r=C.shiftKey?10:1,t=C.key==="ArrowLeft"?-r:C.key==="ArrowRight"?r:0,M=C.key==="ArrowUp"?-r:C.key==="ArrowDown"?r:0;this._updateElement(this._selectedId,o=>o.locked?o:{...o,x:o.x+t,y:o.y+M})}}async _save(){if(!this._draft||this._saving)return;this._saving=!0;let C=_(this._draft);try{let H=await k.saveLayout(this.hass,C);P(C,this._draft)&&(this._draft=_(H),this._history.replacePresent(H)),y(this,i("Tela salva"))}catch(H){y(this,`${i("N\xE3o foi poss\xEDvel salvar")}: ${w(H)}`)}finally{this._saving=!1}}async _createFromTemplate(C,H){let L=h2.find(r=>r.id===C)||h2[0],e=L.build(this.hass,H||i(L.label));try{let r=await k.saveLayout(this.hass,e);this._dialog=null,this.data={...this.data,layouts:{...this.data.layouts,[r.id]:r}},this._open(r.id,!0)}catch(r){y(this,w(r))}}async _duplicateLayout(){if(this.saved)try{let C=await k.createLayout(this.hass,`${this.saved.name} (${i("c\xF3pia")})`,this.saved.id);this.data={...this.data,layouts:{...this.data.layouts,[C.id]:C}},this._open(C.id)}catch(C){y(this,w(C))}}async _deleteLayout(){if(!(!this.saved||!confirm(i('Excluir a tela "{name}"?',{name:this.saved.name}))))try{await k.deleteLayout(this.hass,this.saved.id),this._layoutId=null}catch(C){y(this,w(C))}}async _sendPreview(C,H){try{let L=await k.preview(this.hass,C,this._draft,H);y(this,L.delivered?i("Pr\xE9via enviada ao tablet"):i("O tablet n\xE3o est\xE1 conectado")),this._dialog=null}catch(L){y(this,w(L))}}_previewHere(){let C=this.renderRoot.querySelector("ssv-overlay");C&&(C.hass=this.hass,C.behavior={transition_in:"fade",duration_in:700,transition_out:"fade",duration_out:250,dismiss:"tap",burn_in_shift:!1},C.show(_(this._draft)))}_sidebar(){let C=this._draft?.elements||[];return a`<div class="side-section">
        <div class="side-title">
          ${i("Telas")}
          <span class="row" style="gap:4px">
            <button class="btn small icon-only" title=${i("Nova tela")} @click=${()=>this._dialog={type:"new",template:"clock_weather",name:""}}>
              ${m("add",16)}
            </button>
            <button class="btn small icon-only" title=${i("Duplicar tela")} @click=${this._duplicateLayout}>${m("copy",16)}</button>
            <button class="btn small icon-only danger" title=${i("Excluir tela")} @click=${this._deleteLayout} ?disabled=${this.layouts.length<2}>
              ${m("delete",16)}
            </button>
          </span>
        </div>
        ${this.layouts.map(H=>a`<div class="layout-item ${H.id===this._layoutId?"on":""}" @click=${()=>this._open(H.id)}>
            ${m("layouts",18)}
            <span>${H.name}</span>
            ${this.data.settings?.default_layout_id===H.id?a`<span class="badge accent">${i("padr\xE3o")}</span>`:n}
          </div>`)}
      </div>
      <div class="side-section">
        <div class="side-title">${i("Elementos")}</div>
        <div class="palette">
          ${Object.entries(Y).map(([H,L])=>a`<div
              class="tile"
              draggable="true"
              role="button"
              tabindex="0"
              title=${i("Arraste para a tela ou clique para adicionar")}
              @keydown=${e=>(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),this._addElement(H))}
              @dragstart=${e=>{e.dataTransfer.setData(u2,H),e.dataTransfer.effectAllowed="copy"}}
              @click=${()=>this._addElement(H)}
            >
              ${m(L.icon,22)}<span>${i(L.label)}</span>
            </div>`)}
        </div>
      </div>
      <div class="side-section">
        <div class="side-title">${i("Camadas")}</div>
        ${C.length===0?a`<div class="help">${i("Nenhum elemento ainda.")}</div>`:n}
        ${[...C].reverse().map(H=>{let L=Y[H.type]||{};return a`<div class="layer ${H.id===this._selectedId?"on":""}" @click=${()=>this._selectedId=H.id}>
            ${m(L.icon||"shape",16)}
            <span class="name" style=${H.hidden?"opacity:.5":""}>${H.name||i(L.label||H.type)}</span>
            <button
              class="tool"
              title=${H.hidden?i("Mostrar"):i("Ocultar")}
              @click=${e=>{e.stopPropagation(),this._updateElement(H.id,r=>({...r,hidden:!r.hidden}))}}
            >
              ${m(H.hidden?"eyeOff":"eye",16)}
            </button>
            <button
              class="tool"
              title=${H.locked?i("Destravar"):i("Travar posi\xE7\xE3o")}
              @click=${e=>{e.stopPropagation(),this._updateElement(H.id,r=>({...r,locked:!r.locked}))}}
            >
              ${m(H.locked?"lock":"unlock",16)}
            </button>
          </div>`})}
      </div>`}_toolbar(){let C=S2.findIndex(H=>H>=(this._zoom||.5));return a`<div class="toolbar">
      <button class="btn icon-only" title=${i("Desfazer (Ctrl+Z)")} ?disabled=${!this._history.canUndo} @click=${this._undo}>${m("undo",18)}</button>
      <button class="btn icon-only" title=${i("Refazer (Ctrl+Y)")} ?disabled=${!this._history.canRedo} @click=${this._redo}>${m("redo",18)}</button>
      <span class="sep"></span>
      <button class="btn icon-only" title=${i("Diminuir zoom")} @click=${()=>this._zoom=S2[Math.max(0,C-1)]}>
        ${m("zoomOut",18)}
      </button>
      <button class="btn small ${this._zoom?"":"active"}" @click=${()=>this._zoom=0}>${i("Ajustar")}</button>
      <button class="btn icon-only" title=${i("Aumentar zoom")} @click=${()=>this._zoom=S2[Math.min(S2.length-1,C+1)]}>
        ${m("zoomIn",18)}
      </button>
      <span class="sep"></span>
      <button class="btn icon-only ${this._showGrid?"active":""}" title=${i("Mostrar grade")} @click=${()=>this._showGrid=!this._showGrid}>
        ${m("grid",18)}
      </button>
      <button class="btn icon-only ${this._snap?"active":""}" title=${i("Guias inteligentes (segure Alt para ignorar)")} @click=${()=>this._snap=!this._snap}>
        ${m("magnet",18)}
      </button>
      <select class="grid-select" style="width:auto" title=${i("Grade")} @change=${H=>this._grid=Number(H.target.value)}>
        ${[0,5,10,20,40].map(H=>a`<option value=${H} ?selected=${H===this._grid}>${H?`${H}px`:i("sem grade")}</option>`)}
      </select>
      <span class="grow"></span>
      ${this.dirty?a`<span class="dirty" title=${i("Altera\xE7\xF5es n\xE3o salvas")}>${i("Altera\xE7\xF5es n\xE3o salvas")}</span>`:n}
      <button class="btn" title=${i("Ver como no tablet (toque para sair)")} @click=${this._previewHere}>${m("play",18)}<span class="lbl">${i("Pr\xE9via")}</span></button>
      <button class="btn" title=${i("Mostrar esta tela num tablet sem salvar")} @click=${()=>this._dialog={type:"send",device:null,duration:30}}>
        ${m("cast",18)}<span class="lbl">${i("Enviar ao tablet")}</span>
      </button>
      <button class="btn primary" ?disabled=${!this.dirty||this._saving} @click=${this._save}>${m("save",18)} ${i("Salvar")}</button>
    </div>`}_dialogView(){let C=this._dialog;if(!C)return n;let H=()=>this._dialog=null;if(C.type==="new")return a`<div class="backdrop" @click=${L=>L.target===L.currentTarget&&H()}>
        <div class="dialog">
          <h2>${i("Nova tela")}</h2>
          <label class="field">
            <span class="label">${i("Nome")}</span>
            <input .value=${C.name} placeholder=${i("Ex.: Sala de estar")} @input=${L=>C.name=L.target.value} />
          </label>
          <div class="templates">
            ${h2.map(L=>{C.previews||={},C.previews[L.id]||=L.build(this.hass,"");let e=C.previews[L.id];return a`<button
                class="template ${C.template===L.id?"on":""}"
                @click=${()=>this._dialog={...C,template:L.id}}
              >
                <ssv-stage .hass=${this.hass} .layout=${e} mode="thumb"></ssv-stage>
                <b>${i(L.label)}</b>
                <small>${i(L.description)}</small>
              </button>`})}
          </div>
          <div class="dialog-actions">
            <button class="btn" @click=${H}>${i("Cancelar")}</button>
            <button class="btn primary" @click=${()=>this._createFromTemplate(C.template,C.name.trim())}>${i("Criar")}</button>
          </div>
        </div>
      </div>`;if(C.type==="send"){let L=Object.values(this.data.devices||{}).filter(r=>r.registered),e=this.data.runtime||{};return a`<div class="backdrop" @click=${r=>r.target===r.currentTarget&&H()}>
        <div class="dialog" style="width:min(480px,100%)">
          <h2>${i("Enviar pr\xE9via ao tablet")}</h2>
          <p class="help">${i("A tela aparece no tablet como descanso, sem ser salva. Toque no tablet para sair.")}</p>
          ${L.length===0?a`<div class="empty-state">${i("Nenhum tablet registrado ainda. Veja a aba Tablets.")}</div>`:n}
          ${L.map(r=>a`<div
              class="device-option ${C.device===r.id?"on":""}"
              @click=${()=>this._dialog={...C,device:r.id}}
            >
              <span class="dot ${e[r.id]?.connected?"on":""}"></span>
              <span class="grow">${r.name}</span>
              <span class="muted">${e[r.id]?.connected?i("conectado"):i("desconectado")}</span>
            </div>`)}
          <label class="field">
            <span class="label">${i("Dura\xE7\xE3o (segundos)")}</span>
            <input type="number" min="3" max="3600" .value=${String(C.duration)} @change=${r=>C.duration=Number(r.target.value)||30} />
          </label>
          <div class="dialog-actions">
            <button class="btn" @click=${H}>${i("Cancelar")}</button>
            <button class="btn primary" ?disabled=${!C.device} @click=${()=>this._sendPreview(C.device,C.duration)}>
              ${i("Enviar")}
            </button>
          </div>
        </div>
      </div>`}return n}render(){return this._draft?a`<aside class=${this._panel==="left"?"show":""}>${this._sidebar()}</aside>
      <main>
        ${this._toolbar()}
        <ssv-editor-canvas
          .hass=${this.hass}
          .layout=${this._draft}
          .selectedId=${this._selectedId}
          .zoom=${this._zoom}
          .grid=${this._grid}
          .snap=${this._snap}
          .showGrid=${this._showGrid}
          @ssv-select=${C=>this._selectedId=C.detail.id}
          @ssv-element-change=${this._onElementChange}
          @ssv-element-add=${C=>this._addElement(C.detail.type,C.detail.at)}
        ></ssv-editor-canvas>
      </main>
      <aside class="right ${this._panel==="right"?"show":""}">
        <ssv-inspector
          .hass=${this.hass}
          .layout=${this._draft}
          .selectedId=${this._selectedId}
          .media=${this.data.media}
          @ssv-field-change=${this._onFieldChange}
          @ssv-action=${this._onAction}
        ></ssv-inspector>
      </aside>
      <div class="mobile-bar">
        <button class="btn small ${this._panel==="left"?"active":""}" @click=${()=>this._panel=this._panel==="left"?null:"left"}>
          ${m("layouts",16)} ${i("Telas e elementos")}
        </button>
        <button class="btn small ${this._panel==="right"?"active":""}" @click=${()=>this._panel=this._panel==="right"?null:"right"}>
          ${m("edit",16)} ${i("Propriedades")}
        </button>
      </div>
      ${this._dialogView()}
      <ssv-overlay @ssv-dismiss=${C=>C.currentTarget.hide()}></ssv-overlay>`:a`<div class="empty-state">${i("Carregando\u2026")}</div>`}value(C){return V2(this._draft,C)}};p(W1,"properties",{hass:{attribute:!1},data:{attribute:!1},narrow:{type:Boolean},_layoutId:{state:!0},_draft:{state:!0},_selectedId:{state:!0},_zoom:{state:!0},_grid:{state:!0},_snap:{state:!0},_showGrid:{state:!0},_saving:{state:!0},_dialog:{state:!0},_panel:{state:!0}}),p(W1,"styles",[$,c`
      :host {
        display: grid;
        grid-template-columns: 240px minmax(0, 1fr) 320px;
        height: 100%;
        min-height: 0;
      }
      :host([narrow]) {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr) auto;
      }
      aside {
        min-height: 0;
        overflow: auto;
        border-right: 1px solid var(--ssv-border);
        background: var(--ssv-card);
      }
      aside.right {
        border-right: none;
        border-left: 1px solid var(--ssv-border);
      }
      :host([narrow]) aside {
        display: none;
      }
      :host([narrow]) aside.show {
        display: block;
        position: fixed;
        inset: 56px 0 0 0;
        z-index: 20;
      }
      .side-section {
        padding: 12px;
        border-bottom: 1px solid var(--ssv-border);
      }
      .side-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--ssv-muted);
        margin-bottom: 8px;
      }
      .layout-item,
      .layer {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 8px;
        border-radius: 8px;
        cursor: pointer;
        min-width: 0;
      }
      .layout-item:hover,
      .layer:hover {
        background: rgba(127, 127, 127, 0.12);
      }
      .layout-item.on,
      .layer.on {
        background: color-mix(in srgb, var(--ssv-accent) 20%, transparent);
      }
      .layout-item span,
      .layer .name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .layer .tool {
        opacity: 0.5;
        background: none;
        border: none;
        cursor: pointer;
        padding: 2px;
        display: flex;
      }
      .layer .tool:hover {
        opacity: 1;
      }
      .palette {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }
      .tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 10px 4px;
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        cursor: grab;
        font-size: 12px;
        text-align: center;
        background: transparent;
        user-select: none;
      }
      .tile:hover {
        border-color: var(--ssv-accent);
        background: color-mix(in srgb, var(--ssv-accent) 10%, transparent);
      }
      main {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        container-type: inline-size;
      }
      @container (max-width: 800px) {
        .toolbar .lbl {
          display: none;
        }
        .toolbar .dirty {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #ffa726;
          overflow: hidden;
          text-indent: 20px;
          white-space: nowrap;
        }
      }
      @container (max-width: 700px) {
        .toolbar .grid-select,
        .toolbar .sep {
          display: none;
        }
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 10px;
        border-bottom: 1px solid var(--ssv-border);
        background: var(--ssv-card);
        flex-wrap: wrap;
      }
      .sep {
        width: 1px;
        height: 24px;
        background: var(--ssv-border);
        margin: 0 4px;
      }
      .dirty {
        font-size: 12px;
        color: #ffa726;
      }
      ssv-editor-canvas {
        flex: 1;
        min-height: 0;
      }
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.55);
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .dialog {
        width: min(720px, 100%);
        max-height: 88vh;
        overflow: auto;
        background: var(--ssv-card);
        border-radius: 14px;
        padding: 20px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
      }
      .templates {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 10px;
        margin: 12px 0;
      }
      .template {
        border: 2px solid var(--ssv-border);
        border-radius: 12px;
        padding: 6px;
        cursor: pointer;
        background: transparent;
        text-align: left;
      }
      .template.on {
        border-color: var(--ssv-accent);
      }
      .template ssv-stage {
        aspect-ratio: 16 / 10;
        height: auto;
        border-radius: 8px;
      }
      .template b {
        display: block;
        margin: 6px 2px 2px;
      }
      .template small {
        color: var(--ssv-muted);
        display: block;
        margin: 0 2px 4px;
      }
      .dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 16px;
      }
      .device-option {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px;
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        margin-bottom: 8px;
        cursor: pointer;
      }
      .device-option.on {
        border-color: var(--ssv-accent);
      }
      .mobile-bar {
        display: none;
      }
      :host([narrow]) .mobile-bar {
        display: flex;
        gap: 6px;
        padding: 8px;
        border-top: 1px solid var(--ssv-border);
        background: var(--ssv-card);
        overflow-x: auto;
      }
    `]);Z("ssv-layout-editor",W1);var z1=class extends f{constructor(){super(),this._uploads=[],this._filter="all"}get items(){return Object.values(this.data?.media||{}).filter(C=>this._filter==="all"||C.kind===this._filter).sort((C,H)=>H.created_at-C.created_at)}_usage(C){return Object.values(this.data?.layouts||{}).filter(H=>JSON.stringify(H).includes(C)).map(H=>H.name)}async _upload(C){for(let H of C){let L={name:H.name,progress:0,error:""};this._uploads=[...this._uploads,L];try{await t2(this.hass,H,e=>{L.progress=e,this.requestUpdate()}),this._uploads=this._uploads.filter(e=>e!==L)}catch(e){L.error=w(e),this._uploads=[...this._uploads],setTimeout(()=>this._uploads=this._uploads.filter(r=>r!==L),8e3)}}}async _rename(C,H){if(H=H.trim(),!(!H||H===C.name))try{await k.renameMedia(this.hass,C.id,H)}catch(L){y(this,w(L))}}async _delete(C){let H=this._usage(C.id),L=H.length?i('"{name}" \xE9 usado em: {layouts}. Essas telas ficar\xE3o sem a imagem. Apagar mesmo assim?',{name:C.name,layouts:H.join(", ")}):i('Apagar "{name}"?',{name:C.name});if(confirm(L))try{await k.deleteMedia(this.hass,C.id)}catch(e){y(this,w(e))}}_drop(C){C.preventDefault(),this._over=!1;let H=[...C.dataTransfer?.files||[]];H.length&&this._upload(H)}render(){let C=Object.values(this.data?.media||{}),H=C.reduce((L,e)=>L+(e.size||0),0);return a`
      <div class="head">
        <h2>${i("Biblioteca de m\xEDdia")}</h2>
        <span class="muted">${i("{n} arquivos \xB7 {size}",{n:C.length,size:N2(H)})}</span>
        <div class="segmented" style="width:auto">
          ${[["all","Tudo"],["image","Imagens"],["video","V\xEDdeos"]].map(([L,e])=>a`<button class=${this._filter===L?"on":""} style="padding:6px 12px" @click=${()=>this._filter=L}>
              ${i(e)}
            </button>`)}
        </div>
        <button class="btn primary" @click=${()=>this.renderRoot.querySelector("input[type=file]").click()}>
          ${m("upload",18)} ${i("Enviar arquivos")}
        </button>
        <input
          type="file"
          multiple
          accept=${r2}
          @change=${L=>{this._upload([...L.target.files]),L.target.value=""}}
        />
      </div>
      <div
        class="drop ${this._over?"over":""}"
        @dragover=${L=>{L.preventDefault(),this._over=!0}}
        @dragleave=${()=>this._over=!1}
        @drop=${this._drop}
      >
        ${m("upload",28)}
        <div>${i("Arraste fotos e v\xEDdeos para c\xE1")}</div>
        <div class="help">${i("JPG, PNG, WebP, GIF, AVIF (at\xE9 25 MB) \xB7 MP4, WebM (at\xE9 200 MB). Os arquivos ficam em /config/smart_screensaver/media.")}</div>
      </div>
      ${this._uploads.length?a`<div class="uploads">
            ${this._uploads.map(L=>a`<div class="upload ${L.error?"error":""}">
                <div class="row">
                  <span class="grow">${L.name}</span>
                  <span>${L.error?L.error:`${Math.round(L.progress*100)}%`}</span>
                </div>
                ${L.error?n:a`<div class="progress"><div style="width:${L.progress*100}%"></div></div>`}
              </div>`)}
          </div>`:n}
      ${this.items.length?a`<div class="grid">
            ${this.items.map(L=>{let e=this._usage(L.id);return a`<div class="item">
                <ssv-thumb .hass=${this.hass} src=${`media:${L.id}`} kind=${L.kind}></ssv-thumb>
                <div class="body">
                  <input .value=${L.name} title=${i("Renomear")} @change=${r=>this._rename(L,r.target.value)} />
                  <div class="meta">
                    <span class="badge">${L.kind==="video"?i("v\xEDdeo"):i("imagem")}</span>
                    <span>${N2(L.size||0)}</span>
                    ${e.length?a`<span class="badge accent" title=${e.join(", ")}>${i("em uso ({n})",{n:e.length})}</span>`:n}
                    <span class="grow"></span>
                    <button class="btn small icon-only danger" title=${i("Apagar")} @click=${()=>this._delete(L)}>${m("delete",16)}</button>
                  </div>
                </div>
              </div>`})}
          </div>`:a`<div class="empty-state">
            ${m("photos",48)}
            <p>${i("Nenhum arquivo ainda.")}</p>
            <p class="help">${i("Voc\xEA tamb\xE9m pode usar fotos da M\xEDdia do Home Assistant (media-source) ou endere\xE7os da internet nos elementos.")}</p>
          </div>`}
    `}};p(z1,"properties",{hass:{attribute:!1},data:{attribute:!1},_uploads:{state:!0},_filter:{state:!0},_over:{state:!0}}),p(z1,"styles",[$,c`
      :host {
        display: block;
        height: 100%;
        overflow: auto;
        padding: 20px;
      }
      .head {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        margin-bottom: 16px;
      }
      .head h2 {
        margin: 0;
        flex: 1;
      }
      .drop {
        border: 2px dashed var(--ssv-border);
        border-radius: 12px;
        padding: 22px;
        text-align: center;
        color: var(--ssv-muted);
        margin-bottom: 18px;
        transition: border-color 0.15s, background 0.15s;
      }
      .drop.over {
        border-color: var(--ssv-accent);
        background: color-mix(in srgb, var(--ssv-accent) 10%, transparent);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 14px;
      }
      .item {
        background: var(--ssv-card);
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .item ssv-thumb {
        aspect-ratio: 16 / 10;
        border-radius: 0;
      }
      .item .body {
        padding: 8px 10px 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .item input {
        padding: 4px 6px;
        font-size: 13px;
      }
      .meta {
        display: flex;
        gap: 6px;
        align-items: center;
        flex-wrap: wrap;
        font-size: 12px;
        color: var(--ssv-muted);
      }
      .progress {
        height: 4px;
        background: rgba(127, 127, 127, 0.2);
        border-radius: 4px;
        overflow: hidden;
        margin-top: 6px;
      }
      .progress > div {
        height: 100%;
        background: var(--ssv-accent);
        transition: width 0.2s;
      }
      .uploads {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-bottom: 16px;
      }
      .upload {
        background: var(--ssv-card);
        border: 1px solid var(--ssv-border);
        border-radius: 10px;
        padding: 8px 12px;
        font-size: 13px;
      }
      .upload.error {
        border-color: var(--ssv-danger);
        color: var(--ssv-danger);
      }
      input[type="file"] {
        display: none;
      }
    `]);Z("ssv-media-library",z1);var K4=`# Ativa o descanso do tablet da sala quando a sala fica vazia
automation:
  - alias: "Descanso quando ningu\xE9m est\xE1 na sala"
    triggers:
      - trigger: state
        entity_id: binary_sensor.presenca_sala
        to: "off"
        for: "00:05:00"
    actions:
      - action: smart_screensaver.activate
        target:
          device_id: <id do dispositivo "Tablet da sala">

  # Volta ao painel quando a campainha toca
  - alias: "Campainha acorda os tablets"
    triggers:
      - trigger: state
        entity_id: binary_sensor.campainha
        to: "on"
    actions:
      - action: smart_screensaver.deactivate   # sem alvo = todos os tablets

  # Mostra um aviso sobre o descanso de tela
  - alias: "Aviso de lixo"
    triggers:
      - trigger: time
        at: "19:00:00"
    conditions:
      - condition: time
        weekday: [tue, thu]
    actions:
      - action: smart_screensaver.show_message
        data:
          title: "Lembrete"
          message: "Colocar o lixo para fora"
          duration: 600`,U1=class extends f{get settings(){return this.data?.settings||{}}async _update(C){try{await k.updateSettings(this.hass,C),y(this,i("Configura\xE7\xF5es salvas"))}catch(H){y(this,`${i("N\xE3o foi poss\xEDvel salvar")}: ${w(H)}`)}}_thisDevice(){try{return window.__smartScreensaver?.deviceId||localStorage.getItem("smart_screensaver_device_id")||""}catch{return""}}render(){let C=this.settings,H=Object.values(this.data?.layouts||{}),L=Object.values(this.data?.devices||{}),e=this._thisDevice(),r=!!window.__smartScreensaver,t=this._paths??(C.excluded_paths||[]).join(`
`);return a`<div class="cards">
      <div class="card">
        <h3>${i("Geral")}</h3>
        <label class="switch">
          <span>
            ${i("Registrar automaticamente novos navegadores")}
            <div class="help">${i("Desligado (recomendado): s\xF3 os tablets que voc\xEA registrar entram em descanso. Ligado: qualquer navegador que abrir o Home Assistant vira um tablet.")}</div>
          </span>
          <input type="checkbox" .checked=${C.auto_register} @change=${M=>this._update({auto_register:M.target.checked})} />
        </label>
        <label class="field">
          <span class="label">${i("Tela padr\xE3o (para tablets sem tela escolhida)")}</span>
          <select @change=${M=>this._update({default_layout_id:M.target.value})}>
            ${H.map(M=>a`<option value=${M.id} ?selected=${C.default_layout_id===M.id}>${M.name}</option>`)}
          </select>
        </label>
        <label class="field">
          <span class="label">${i("Nunca ativar nestas p\xE1ginas (todos os tablets, uma por linha)")}</span>
          <textarea
            rows="4"
            .value=${t}
            @input=${M=>this._paths=M.target.value}
            @change=${async M=>{let o=M.target.value.split(`
`).map(A=>A.trim()).filter(A=>A.startsWith("/"));await this._update({excluded_paths:o}),this._paths=void 0}}
          ></textarea>
          <span class="help">${i("Prefixos de endere\xE7o. O pr\xF3prio editor nunca ativa o descanso.")}</span>
        </label>
      </div>

      <div class="card">
        <h3>${i("Status")}</h3>
        <dl>
          <dt>${i("Vers\xE3o")}</dt>
          <dd>${this.data?.version||"\u2014"}</dd>
          <dt>${i("Tablets registrados")}</dt>
          <dd>${L.filter(M=>M.registered).length}</dd>
          <dt>${i("Conectados agora")}</dt>
          <dd>${Object.values(this.data?.runtime||{}).filter(M=>M.connected).length}</dd>
          <dt>${i("Telas")}</dt>
          <dd>${H.length}</dd>
          <dt>Browser Mod</dt>
          <dd>
            ${this.data?.browser_mod?a`<span class="badge ok">${i("detectado (opcional)")}</span>`:a`<span class="badge">${i("n\xE3o instalado \u2014 n\xE3o \xE9 necess\xE1rio")}</span>`}
          </dd>
          <dt>${i("Este navegador")}</dt>
          <dd>
            ${e?a`<code>${e}</code>`:"\u2014"}
            ${r?n:a`<div class="help" style="color:var(--ssv-danger)">${i("O m\xF3dulo do tablet n\xE3o carregou nesta p\xE1gina. Recarregue com Ctrl+F5 (cache).")}</div>`}
          </dd>
        </dl>
      </div>

      <div class="card">
        <h3>${m("help",18)} ${i("Como funciona")}</h3>
        <ul>
          <li>${i("Abra o Home Assistant no tablet uma vez e registre-o na aba Tablets.")}</li>
          <li>${i("Crie telas na aba Telas e escolha qual cada tablet mostra, inclusive por hor\xE1rio.")}</li>
          <li>${i("O descanso cobre o painel sem fech\xE1-lo: o toque devolve o painel na hora, sem recarregar.")}</li>
          <li>${i("O toque que encerra o descanso n\xE3o \xE9 repassado ao painel (n\xE3o liga nada por engano).")}</li>
          <li>${i("Cada tablet ganha um dispositivo no Home Assistant com sensor, interruptor, sele\xE7\xE3o de tela e bot\xF5es.")}</li>
        </ul>
      </div>

      <div class="card">
        <h3>${i("Endere\xE7os \xFAteis")}</h3>
        <ul>
          <li><code>?ssv=off</code> — ${i("desliga o descanso nesta aba do navegador (ex.: no computador)")}</li>
          <li><code>?ssv=on</code> — ${i("liga de novo")}</li>
          <li><code>?ssv_device=cozinha</code> — ${i("fixa o ID deste navegador (\xFAtil em kiosks que apagam os dados)")}</li>
        </ul>
        <p class="help">${i("Com o Browser Mod instalado, o ID dele \xE9 adotado automaticamente quando o navegador ainda n\xE3o tem um.")}</p>
      </div>

      <div class="card" style="grid-column: 1 / -1">
        <h3>${i("Automa\xE7\xF5es")}</h3>
        <p class="help">
          ${i("Servi\xE7os: smart_screensaver.activate, deactivate, toggle, show_message, set_layout e reload_browser. Eventos: smart_screensaver_activated e smart_screensaver_deactivated.")}
        </p>
        <pre>${K4}</pre>
      </div>
    </div>`}};p(U1,"properties",{hass:{attribute:!1},data:{attribute:!1},_paths:{state:!0}}),p(U1,"styles",[$,c`
      :host {
        display: block;
        height: 100%;
        overflow: auto;
        padding: 20px;
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
        gap: 16px;
        max-width: 1300px;
      }
      pre {
        background: rgba(127, 127, 127, 0.12);
        border-radius: 8px;
        padding: 10px 12px;
        overflow: auto;
        font-size: 12px;
        line-height: 1.5;
        margin: 8px 0;
      }
      code {
        background: rgba(127, 127, 127, 0.15);
        border-radius: 4px;
        padding: 1px 5px;
        font-size: 12px;
      }
      ul {
        padding-left: 18px;
        margin: 6px 0;
        line-height: 1.6;
      }
      dl {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 6px 14px;
        margin: 0;
      }
      dt {
        color: var(--ssv-muted);
      }
      dd {
        margin: 0;
        word-break: break-all;
      }
    `]);Z("ssv-settings",U1);var l7=[["layouts","Telas","layouts"],["devices","Tablets","tablet"],["media","M\xEDdia","photos"],["settings","Configura\xE7\xF5es","cog"]],X4="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",G1=class extends f{constructor(){super(),this._visited=new Set,this._retry=0}connectedCallback(){super.connectedCallback(),this.hass&&!this._unsub&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe(),clearTimeout(this._retryTimer)}get tab(){let C=(this.route?.path||"").split("/")[1];return l7.some(([H])=>H===C)?C:"layouts"}willUpdate(C){C.has("narrow")&&this.toggleAttribute("narrow",this.narrow),C.has("hass")&&this.hass&&(_5(T5(this.hass)),!C.get("hass")&&!this._unsub&&this.isConnected&&this._subscribe()),this._visited.has(this.tab)||(this._visited=new Set([...this._visited,this.tab]))}async _subscribe(){if(!this._subscribing){this._subscribing=!0;try{this._unsub=await k.subscribe(this.hass,C=>this._onMessage(C)),this._error=null,this._retry=0}catch(C){this._error=w(C),this._scheduleRetry()}finally{this._subscribing=!1}}}_unsubscribe(){let C=this._unsub;this._unsub=null,C&&C().catch?.(()=>{})}_scheduleRetry(){clearTimeout(this._retryTimer);let C=Math.min(3e4,1e3*2**this._retry++);this._retryTimer=setTimeout(()=>this.isConnected&&this._subscribe(),C)}_onMessage(C){C.type==="data"?this._data=C.data:C.type==="runtime"&&this._data?this._data={...this._data,runtime:{...this._data.runtime,[C.device_id]:C.runtime}}:C.type==="reload"&&(this._unsubscribe(),this._retry=0,this._scheduleRetry())}_go(C){let H=`/${this.route?.prefix?.replace(/^\//,"")||this.panel?.url_path||"smart-screensaver"}`;c1(`${H}/${C}`,!0)}_menuButton(){return this.narrow?customElements.get("ha-menu-button")?a`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`:a`<button
      class="menu"
      title=${i("Menu")}
      @click=${()=>this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}))}
    >
      <svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d=${X4}></path></svg>
    </button>`:n}_content(){if(!this._data)return a`<div class="center">
        ${this._error?a`${m("alert",40)}
              <div>${i("N\xE3o foi poss\xEDvel carregar o Smart Screensaver")}</div>
              <div class="help">${this._error}</div>
              <button class="btn" @click=${()=>this._subscribe()}>${i("Tentar de novo")}</button>`:a`${m("logo",40)}<div>${i("Carregando\u2026")}</div>`}
      </div>`;let C=this.tab,H=L=>this._visited.has(L);return a`
      ${H("layouts")?a`<ssv-layout-editor .hass=${this.hass} .data=${this._data} .narrow=${this.narrow} ?hidden=${C!=="layouts"}></ssv-layout-editor>`:n}
      ${H("devices")?a`<ssv-devices .hass=${this.hass} .data=${this._data} .narrow=${this.narrow} ?hidden=${C!=="devices"}></ssv-devices>`:n}
      ${H("media")?a`<ssv-media-library .hass=${this.hass} .data=${this._data} ?hidden=${C!=="media"}></ssv-media-library>`:n}
      ${H("settings")?a`<ssv-settings .hass=${this.hass} .data=${this._data} ?hidden=${C!=="settings"}></ssv-settings>`:n}
    `}render(){let C=this.tab,H=Object.values(this._data?.devices||{}).filter(L=>!L.registered).length;return a`
      <header>
        ${this._menuButton()}
        <div class="title">${m("logo",24)}<span>${i(this.panel?.title||"Smart Screensaver")}</span></div>
        <nav>
          ${l7.map(([L,e,r])=>a`<a class=${C===L?"on":""} @click=${()=>this._go(L)} title=${i(e)}>
              ${m(r,20)}<span>${i(e)}</span>
              ${L==="devices"&&H&&!Object.values(this._data?.devices||{}).some(t=>t.registered)?a`<span class="badge accent">${H}</span>`:n}
            </a>`)}
        </nav>
      </header>
      <div class="content">${this._content()}</div>
    `}};p(G1,"properties",{hass:{attribute:!1},narrow:{type:Boolean},route:{attribute:!1},panel:{attribute:!1},_data:{state:!0},_error:{state:!0},_visited:{state:!0}}),p(G1,"styles",[$,c`
      :host {
        display: flex;
        flex-direction: column;
        /* Desde o Home Assistant 2026 o contêiner do painel tem altura
           automática e já desconta as áreas seguras (barra de status). */
        height: 100%;
        height: calc(
          100dvh - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px)
        );
        background: var(--ssv-bg);
      }
      header {
        display: flex;
        align-items: center;
        gap: 6px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        background: var(--app-header-background-color, var(--ssv-card));
        color: var(--app-header-text-color, var(--ssv-text));
        border-bottom: 1px solid var(--app-header-border-bottom, var(--ssv-border));
        flex: none;
      }
      .title {
        font-size: 20px;
        font-weight: 400;
        margin-right: 16px;
        display: flex;
        align-items: center;
        gap: 8px;
        white-space: nowrap;
      }
      nav {
        display: flex;
        gap: 2px;
        height: 100%;
        overflow-x: auto;
        scrollbar-width: none;
      }
      nav a {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 0 14px;
        color: inherit;
        text-decoration: none;
        opacity: 0.75;
        border-bottom: 2px solid transparent;
        white-space: nowrap;
        cursor: pointer;
      }
      nav a.on {
        opacity: 1;
        border-bottom-color: var(--ssv-accent);
      }
      :host([narrow]) nav a span {
        display: none;
      }
      :host([narrow]) .title span {
        display: none;
      }
      .menu {
        background: none;
        border: none;
        color: inherit;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .menu:hover {
        background: rgba(127, 127, 127, 0.15);
      }
      .content {
        flex: 1;
        min-height: 0;
        position: relative;
      }
      .content > * {
        position: absolute;
        inset: 0;
      }
      .content > [hidden] {
        display: none !important;
      }
      .center {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        height: 100%;
        color: var(--ssv-muted);
        text-align: center;
        padding: 20px;
      }
    `]);Z("smart-screensaver-panel",G1);
