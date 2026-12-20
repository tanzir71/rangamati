// Paste into use_figma after html_to_figma, with the ids it returned. At most about 14 frames a call.
// It turns a flat import into the kit: text styles, hugging strips, real stepped pixel frames, colour tokens, clean layer names, the watermark on top.
// Run figma-tokens.js once before the first import. Change CONFIG, not the rest.
const CONFIG = {
  page: '0:1',                                   // the page html_to_figma put the frames on
  ids: ['39:2', '39:36'],                        // the ids it returned
  cols: 5, stepX: 1560, stepY: 930,              // grid for 1440 x 810. For phones: cols 3, stepX 964, stepY 510
  replace: true,                                 // remove an older frame with the same name
  strips: 'Keys|Score|Job strip|Tag|Near miss|Way out|Needs',   // one-line panels placed straight on a screen: add this game's own
};
const PAGE = CONFIG.page, IDS = CONFIG.ids, ONLY = (r) => IDS.includes(r.id), STRIP = new RegExp(`panel_[a-z]+_ (${CONFIG.strips})$`);
const pg=await figma.getNodeByIdAsync(PAGE); await figma.setCurrentPageAsync(pg); await Promise.all(['Jersey 10','Jersey 15'].map(family=>figma.loadFontAsync({family,style:'Regular'})));
// ---------- colour tokens, looked up by value so imported colours bind to them
const vars = await figma.variables.getLocalVariablesAsync('COLOR'), V = Object.fromEntries(vars.map((v) => [v.name, v]));
if (!V['surface/ink']) throw new Error('No tokens in this file. Run figma-tokens.js first.');
const mode = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.variableIds.includes(V['surface/ink'].id)).modes[0].modeId, key = (c) => [c.r, c.g, c.b].map((q) => Math.round(q * 255)).join();
const T={ink:'surface/ink',raise:'surface/ink raised',paper:'surface/paper',shade:'surface/shade',muted:'text/muted',mutp:'text/on paper muted',weave:'brand/weave',lake:'brand/lake',red:'brand/red',go:'brand/go',lamp:'brand/lamp',sky:'brand/sky',goD:'bevel/go',redD:'bevel/red',lakeD:'bevel/lake',lampD:'bevel/lamp'};
const M={}; for(const n of Object.values(T)) if(V[n]) M[key(V[n].valuesByMode[mode])]=V[n]; const B=k=>figma.variables.setBoundVariableForPaint({type:'SOLID',color:{r:0,g:0,b:0}},'color',V[T[k]]); const hx=h=>({type:'SOLID',color:{r:parseInt(h.slice(0,2),16)/255,g:parseInt(h.slice(2,4),16)/255,b:parseInt(h.slice(4,6),16)/255}});
// ---------- the stepped pixel frames, same recipe as PANELS in pixel.js. One unit is 2 px
const ring=(k,W,H,cut=0)=>{const b=H-k-cut,u=2; const p=[[k+2,k],[W-k-2,k],[W-k-2,k+1],[W-k-1,k+1],[W-k-1,k+2],[W-k,k+2],[W-k,b-2],[W-k-1,b-2],[W-k-1,b-1],[W-k-2,b-1],[W-k-2,b],[k+2,b],[k+2,b-1],[k+1,b-1],[k+1,b-2],[k,b-2],[k,k+2],[k+1,k+2],[k+1,k+1],[k+2,k+1]]; return 'M '+p.map(([x,y])=>`${x*u} ${y*u}`).join(' L ')+' Z'};
const bev=(f,d,g)=>(W,H)=>[[ring(0,W,H),B('ink')],[ring(1,W,H),B(d)],[ring(1,W,H,2),B(f)],...(g?[[`M 6 4 L ${W*2-6} 4 L ${W*2-6} 6 L 6 6 Z`,hx(g)]]:[])];
const PN={ink:(W,H)=>[[ring(0,W,H),B('ink')],[ring(1,W,H),B('paper')],[ring(2,W,H),B('ink')]],slot:(W,H)=>[[ring(0,W,H),B('ink')],[ring(1,W,H),B('raise')]],pick:(W,H)=>[[ring(0,W,H),B('ink')],[ring(1,W,H),B('go')],[ring(3,W,H),B('ink')],[ring(4,W,H),B('paper')]],line:(W,H)=>[[ring(0,W,H),B('ink')],[ring(1,W,H),B('shade')],[ring(2,W,H),B('paper')]],paper:bev('paper','shade'),go:bev('go','goD','A6E6B8'),red:bev('red','redD','F58A70'),lake:bev('lake','lakeD','4F9CB0'),lamp:bev('lamp','lampD','FFE08C')};
const S=Object.fromEntries((await figma.getLocalTextStylesAsync()).map(s=>[s.name,s])); const n0={panels:0,fills:0,text:0,hug:0,removed:0};
// ---------- each imported screen
for(const root of [...pg.children]){ if(!ONLY(root)) continue;
 for(const n of root.findAllWithCriteria({types:['TEXT','VECTOR','FRAME','RECTANGLE']})){ if(Array.isArray(n.fills)&&n.fills.length===1&&n.fills[0].type==='SOLID'&&(n.fills[0].opacity??1)>.99&&!n.fills[0].boundVariables?.color){const v=M[key(n.fills[0].color)]; if(v){n.fills=[figma.variables.setBoundVariableForPaint(n.fills[0],'color',v)]; n0.fills++}}
  if(n.type==='TEXT'){ const z=Math.round(n.fontSize), lh=n.lineHeight.unit==='PIXELS'?n.lineHeight.value:18; const s=z===75?S['Hero 75']:z===37?S['Head 37']:z===56?S['Big 56']:z===27?S['Title 27']:z===19?(lh>22?S['Body 19, paragraph']:S['Body 19']):null; if(s){const one=n.textAutoResize==='WIDTH_AND_HEIGHT'; await n.setTextStyleIdAsync(s.id); if(one) n.textAutoResize='WIDTH_AND_HEIGHT'; n0.text++}}
  else if(n.type==='FRAME'){ const o=n.name; let m=o.replace(/^(Image|Icon|Link|Button) - /,'').replace(/^icon (\w+)$/,'icon/$1'); if(m==='Italic Text') m='block'; if(m==='Text'||m==='Text:margin'||m==='Container'){const t=n.children.length===1&&n.children[0].type==='TEXT'?n.children[0].characters.slice(0,32):null; m=t||(n.layoutMode==='HORIZONTAL'?'row':'column')} if(m!==o) n.name=m } }
 // strips hug their text in Figma, whose letters run a pixel or two wider; keep them centred or right-aligned
 for(const f of root.children.filter(c=>c.type==='FRAME'&&STRIP.test(c.name)&&c.layoutMode==='HORIZONTAL')){ const w=f.width,x=f.x,mid=Math.abs(x+w/2-root.width/2)<5,rt=root.width-x-w; try{ f.layoutSizingHorizontal='HUG' }catch(e){ n0.err=String(e) } f.x=mid?Math.round((root.width-f.width)/2):x>root.width*.6?root.width-rt-f.width:x; n0.hug++ }
 // swap the flat import colour for the frame. Names with a colon are wrappers the importer adds for offset elements: skip them
 for(const f of root.findAll(q=>q.type==='FRAME'&&/panel_[a-z]+_/.test(q.name)&&!/:/.test(q.name))){ const m=f.name.match(/panel_([a-z]+)_ ?(.*)$/); const W=Math.round(f.width/2),H=Math.round(f.height/2); const g=figma.createFrame(); g.name='frame, '+m[1]; g.resize(W*2,H*2); g.fills=[]; g.clipsContent=false; for(const [d,p] of PN[m[1]](W,H)){const v=figma.createVector(); v.vectorPaths=[{windingRule:'NONZERO',data:d}]; v.strokes=[]; v.fills=[p]; v.name='pixel'; g.appendChild(v); const nums=d.match(/-?\d+/g).map(Number); v.x=Math.min(...nums.filter((_,i)=>i%2===0)); v.y=Math.min(...nums.filter((_,i)=>i%2===1)); v.constraints={horizontal:'STRETCH',vertical:'STRETCH'}} f.fills=[]; f.insertChild(0,g); if(f.layoutMode!=='NONE') g.layoutPositioning='ABSOLUTE'; g.x=0;g.y=0; g.constraints={horizontal:'STRETCH',vertical:'STRETCH'}; f.name=(m[2]||m[1]).replace(/^Button /,'Button/'); f.clipsContent=false; n0.panels++ }
 for(const w of root.findAll(q=>q.type==='FRAME'&&/^panel_[a-z]+_ .*:/.test(q.name))){ w.name=w.name.replace(/^panel_[a-z]+_ /,'').replace(/:.*$/,'')+', offset'; w.fills=[]; }
 const l=root.children.find(c=>/Watermark/.test(c.name)); if(l){l.name='Watermark, always on'; root.appendChild(l)} }
// ---------- place on the grid in name order ("01 Title" goes first)
for (const id of IDS) {
  const r = await figma.getNodeByIdAsync(id), i = parseInt(r.name.replace(/^\D+/, '')) - 1;
  if (CONFIG.replace) for (const old of [...pg.children]) if (old.id !== r.id && old.name === r.name && !IDS.includes(old.id)) { old.remove(); n0.removed++; }
  if (Number.isFinite(i)) { r.x = (i % CONFIG.cols) * CONFIG.stepX; r.y = Math.floor(i / CONFIG.cols) * CONFIG.stepY; }
}
return { ...n0, mutatedNodeIds: IDS };
