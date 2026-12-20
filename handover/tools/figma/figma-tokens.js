// Paste into use_figma once for a new file, before the first figma-post.js. Creates the colour tokens and text styles the kit uses.
// Safe to run again: anything that already exists by name is left alone.
const COLLECTION = 'Game colour';
const TOKENS = {
  'surface/ink': '#171A2B', 'surface/ink raised': '#2A3150', 'surface/paper': '#EFECE1', 'surface/shade': '#C8C3B0',
  'text/muted': '#A9AFC8', 'text/on paper muted': '#585D78',
  'brand/go': '#4FB477', 'brand/lamp': '#F0B840', 'brand/red': '#D64532', 'brand/lake': '#2B7386', 'brand/sky': '#74B7D6', 'brand/weave': '#A82F3A',
  'bevel/go': '#2D7A4B', 'bevel/lamp': '#A9781C', 'bevel/red': '#8E2A1E', 'bevel/lake': '#1B4B59',
};
const STYLES = [['Hero 75', 'Jersey 10', 74.667, 60, 0], ['Big 56', 'Jersey 10', 56, 44, 0], ['Head 37', 'Jersey 10', 37.333, 32, 0], ['Title 27', 'Jersey 15', 27, 24, 0], ['Body 19', 'Jersey 10', 18.667, 20, .5], ['Body 19, paragraph', 'Jersey 10', 18.667, 24, .5]];

const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
await Promise.all(['Jersey 10', 'Jersey 15'].map((family) => figma.loadFontAsync({ family, style: 'Regular' })));
const made = { variables: [], styles: [] };
const all = await figma.variables.getLocalVariablesAsync('COLOR'); let col = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === COLLECTION);
for (const [name, hex] of Object.entries(TOKENS)) {
  if (all.some((v) => v.name === name)) continue; col ||= figma.variables.createVariableCollection(COLLECTION);
  const v = figma.variables.createVariable(name, col, 'COLOR'); v.setValueForMode(col.modes[0].modeId, rgb(hex)); v.scopes = name.startsWith('text/') ? ['TEXT_FILL'] : ['FRAME_FILL', 'SHAPE_FILL', 'TEXT_FILL']; made.variables.push(v.id);
}
const have = await figma.getLocalTextStylesAsync();
for (const [name, family, size, lh, ls] of STYLES) {
  if (have.some((s) => s.name === name)) continue; const s = figma.createTextStyle();
  s.name = name; s.fontName = { family, style: 'Regular' }; s.fontSize = size; s.lineHeight = { unit: 'PIXELS', value: lh }; s.letterSpacing = { unit: 'PIXELS', value: ls }; made.styles.push(s.id);
}
return made;
