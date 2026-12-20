// The parts every screen is built from, as plain HTML strings. Port the markup and classes, not the string building.
import { C, icon, bar, bangla, weave } from './pixel.js';
export { weave };
import { GAME } from './game.js';
import { LOGO } from './logo.js';

// ---------- panels
/** Bevelled panels have a 4 px lip at the bottom, so their visible face sits 2 px high. */
export const BEVEL = ['paper', 'go', 'red', 'lake', 'lamp'];
/** Panel padding. [v, h] centres the content on the visible face: flat panels get v above and below, bevelled ones 4 px more below. A string is used as is. */
export const pd = (kind, p) => (Array.isArray(p) ? `${p[0]}px ${p[1]}px ${p[0] + (BEVEL.includes(kind) ? 4 : 0)}px` : p);
/** A panel placed on the screen. Name every panel: the name becomes the Figma layer. */
export const put = (name, kind, pad, at, html, cls = 'row g8') => `<div class="abs p-${kind} ${cls}" data-name="${name}" style="padding:${pd(kind, pad)};${at}">${html}</div>`;
/** A panel inside another. */
export const panel = (kind, pad, html, cls = 'row g8', st = '') => `<div class="p-${kind} ${cls}" style="position:relative;padding:${pd(kind, pad)};${st}">${html}</div>`;
/** A one-line chip, 38 px high like a button. Text always sits in a flex row: bare inline text picks up stray line height. */
export const chip = (kind, html, st = '') => `<div class="p-${kind} row g8" style="position:relative;height:38px;padding:${BEVEL.includes(kind) ? '0 6px 4px' : '0 6px'};${st}">${html}</div>`;

// ---------- text
export const title = (t, c = '') => `<span class="t-title ${c}">${t}</span>`;
export const body = (t, c = '') => `<span class="t-body ${c}">${t}</span>`;
export const rule = `<div data-name="Perforation" style="height:2px;overflow:hidden"><svg width="1200" height="2" viewBox="0 0 600 1" style="display:block" shape-rendering="crispEdges"><path fill="${C.ink}" d="${Array.from({ length: 120 }, (_, i) => `M${i * 5} 0h2v1h-2z`).join('')}"/></svg></div>`;
/** The site link. Goes last on every screen, so nothing covers it. */
export const mark = `<a class="mark" data-name="Watermark" href="${GAME.mark.href}" target="_blank" rel="noopener">${GAME.mark.text}</a>`;
export const logo = (u = 7) => `<svg data-name="Logo" aria-label="${GAME.name}" width="${LOGO.w * u}" height="${LOGO.h * u + 8}" viewBox="0 0 ${LOGO.w} ${LOGO.h + 8 / u}" style="display:block" shape-rendering="crispEdges">${[[1, C.ink], [.75, C.weave], [0, C.paper]].map(([y, c]) => `<path transform="translate(0 ${y})" d="${LOGO.d}" fill="${c}"/>`).join('')}</svg>`;

// ---------- controls
export const btn = (t, kind = 'go', ic) => `<button class="btn p-${kind}" data-name="Button ${t}">${ic ? icon(ic) : ''}<span>${t}</span></button>`;
const key = (k, a) => `<span class="key"><span class="cap">${k}</span><span class="t-body">${a}</span></span>`;
export const keys = (l, at = 'left:50%;transform:translateX(-50%);bottom:20px') => put('Keys', 'ink', [0, 4], at, l.map(([k, a]) => key(k, a)).join(''), 'row g16');

// ---------- pictures
/** A sprite at its own size, centred in a box. Never scale sprites: one sprite pixel is always 2 px. */
export const spr = (f, w, h, st = '') => `<span data-name="${f}" style="display:flex;flex:none;align-items:center;justify-content:center;width:${w}px;height:${h}px;${st}"><img class="px" data-name="${f}" src="img/${f}.png"></span>`;
/** A real frame from the engine behind the interface. Falls back to a flat colour until there is one. */
export const ground = (name, colour = '#4f7f86') => (name ? `<img class="bg" data-name="Engine frame" src="img/bg_${name}.jpg">` : `<div class="bg" data-name="Engine frame" style="background:${colour}"></div>`);

// ---------- HUD: four corner pieces and one strip, nothing else
/** 24 blocks, one for each hour from midnight. Night is dark, day is lamp yellow, the marker is now. */
export const dayLine = (h) => `<span class="row" data-name="Day line" style="gap:2px;height:10px;align-items:flex-end">${Array.from({ length: 24 }, (_, i) => { const day = i >= 6 && i < 18, now = Math.floor(h) === i; return `<i style="width:4px;height:${now ? 10 : 4}px;background:${now ? C.paper : i < h ? (day ? C.lamp : C.sky) : day ? 'rgba(240,184,64,.3)' : 'rgba(116,183,214,.28)'}"></i>`; }).join('')}</span>`;
export const place = (native, name, line, h) => put('Place sign', 'ink', '6px 8px 4px', 'left:24px;top:20px', `<div class="row g8" style="align-items:flex-end">${native ? bangla(native, 18) : ''}<span class="t-title lit" style="line-height:${native ? 20 : 24}px">${name}</span></div>${body(line, 'mut')}${h === undefined ? '' : dayLine(h)}`, 'col g4');
/** The joma book in the corner: money in hand, what is due at dawn, and the three mark boxes. */
export const marks = (n, s = 14) => `<span class="row" data-name="Marks" style="gap:4px">${[0, 1, 2].map((i) => `<i style="display:block;width:${s}px;height:${s}px;border:2px solid ${i < n ? C.red : 'currentColor'};background:${i < n ? C.red : 'rgba(0,0,0,0)'};opacity:${i < n ? 1 : .45}"></i>`).join('')}</span>`;
export const wallet = (tk, due, n = 0) => put('Wallet', 'ink', '2px 8px 4px', 'right:24px;top:20px', `<span class="row g8" style="justify-content:flex-end">${icon('coins')}<span class="t-head">${tk}</span></span><span class="row g8" style="justify-content:flex-end">${body(`Joma ${due} at dawn`, 'mut')}${marks(n)}</span>`, 'col g4');
const uneasy = (set, i, v) => i === 1 && set !== GAME.camp && v < .45;
export const meters = (l, n = 10, set = GAME.meters) => `<div class="col" style="gap:2px" data-name="Meters">${l.map((v, i) => `<span class="row g8" style="color:${v <= .2 ? C.red : uneasy(set, i, v) ? C.lamp : set[i][1]}">${icon(uneasy(set, i, v) ? 'worry' : set[i][0])}${bar(v, uneasy(set, i, v) ? C.lamp : set[i][1], n)}</span>`).join('')}</div>`;
export const stairs = (v, top = 60) => `<span class="row" data-name="Throttle" style="align-items:flex-end;gap:2px;height:26px">${Array.from({ length: 10 }, (_, i) => `<i style="width:6px;height:${8 + i * 2}px;background:${i < Math.round(v / top * 10) ? (i < 6 ? C.go : i < 8 ? C.lamp : C.red) : 'rgba(169,175,200,.22)'}"></i>`).join('')}</span>`;
export const helm = (o) => put('Helm', 'ink', [2, 8], 'left:24px;bottom:20px', `${meters(o.meters, 10, o.cng ? GAME.road : GAME.meters)}<div class="col g8"><span class="row g8" style="align-items:flex-end"><span class="t-head">${o.v}</span><span class="t-body mut" style="line-height:24px">${GAME.unit}</span></span>${stairs(o.v, o.top)}${body(o.note, o.low ? 'red' : 'mut')}</div>${o.riders ? `<div class="col g6" data-name="Riders" style="align-items:flex-start">${faces(o.riders)}${body(o.mood, 'mut')}</div>` : ''}`, 'row g20');
/** 148 px square, 124 px map inside. turn: heading in degrees, 0 is up. */
export const mini = (name, turn = 0) => put('Chart window', 'ink', '4px', 'right:24px;bottom:40px;width:148px;height:148px', `<div style="position:relative;width:124px;height:124px;overflow:hidden;background:${C.lake}">${name ? `<img class="px" data-name="Chart" src="img/mini_${name}.png" width="124" height="124">` : ''}<svg class="abs" data-name="You" style="left:52px;top:50px;rotate:${turn}deg" width="20" height="24" viewBox="0 0 10 12" shape-rendering="crispEdges"><path d="M4 0h2v2h1v2h1v2h1v2h1v3H7v-1H3v1H0V8h1V6h1V4h1V2h1z" fill="${C.ink}"/><path d="M4 2h2v2h1v2h1v2h1v1H1V8h1V6h1V4h1z" fill="${C.lamp}"/></svg></div>`, '');
export const job = (ic, t, l, right = '', at = 'left:50%;top:20px;transform:translateX(-50%)') => put('Job strip', 'paper', [0, 8], at, `<span class="lakec" style="display:flex">${icon(ic, 36)}</span><span class="col">${title(t)}${body(l, 'mutp')}</span>${right}`, 'row g12');
/** A small outlined label in the world: a smooth bend, a photo spot. Never a filled slab. */
export const tag = (html, at, name = 'Tag') => put(name, 'ink', '0 6px', at + ';height:38px', html);
export const hud = (o) => place(...o.place) + wallet(...o.wallet) + helm(o) + mini(o.map, o.turn) + (o.keys ? keys(o.keys) : '') + mark;

// ---------- cards
/** People aboard, or any set of slots. [sprite, state]: 1 filled, 0 empty. */
export const faces = (list) => `<span class="row g6">${list.map(([f, on]) => `<span class="p-${on ? 'lamp' : 'slot'}" style="width:52px;height:52px;padding:0;display:flex;justify-content:center;align-items:flex-end;${on ? '' : 'opacity:.5'}">${on && f ? `<img class="px" data-name="${f}" src="img/face_${f}.png" style="margin-bottom:-4px">` : ''}</span>`).join('')}</span>`;
export const stats = (o) => o.map(([v, l]) => `<span class="col g4"><span class="t-head">${v}</span>${body(l, 'mutp')}</span>`).join('');
/** Arcade number with a red and an ink edge. Once per game: the final score. */
export const bigScore = (t, w = 270) => `<span style="position:relative;height:66px;width:${w}px;display:block">${[[8, C.ink], [4, C.red], [0, C.lamp]].map(([y, c]) => `<span class="abs t-hero" style="left:0;top:${y}px;color:${c}">${t}</span>`).join('')}</span>`;
/** Bar for paper cards: the empty blocks are dark instead of pale. */
export const barOnPaper = (v, c = C.lake, n = 10, w = 8, h = 10) => bar(v, c, n, w, h).replace(/rgba\(169,175,200,.22\)/g, 'rgba(23,26,43,.14)');

// ---------- phone, 844 x 390
export const stick = `<div class="abs p-slot" data-name="Steer" style="left:24px;bottom:24px;width:112px;height:112px;opacity:.86"></div><div class="abs p-paper" data-name="Thumb" style="left:66px;bottom:62px;width:44px;height:44px"></div>`;
export const pad = (ic, t, at, k = 'ink') => `<div class="abs p-${k} col" data-name="Touch ${t}" style="padding:${pd(k, [2, 0])};width:72px;height:72px;align-items:center;justify-content:center;${at}">${icon(ic)}${body(t)}</div>`;
export const phoneHud = (o) => put('Place sign', 'ink', [0, 4], 'left:16px;top:10px', `${o.native ? bangla(o.native, 14) : title(o.name)}${body(o.line, 'mut')}`, 'row g12') + put('Wallet', 'ink', [0, 4], 'right:16px;top:10px', icon('coins') + title(o.tk) + marks(o.marks, 12), 'row g8')
  + (o.meters ? put('Needs', 'ink', [0, 4], 'left:50%;transform:translateX(-50%);bottom:10px', `${o.v === undefined ? '' : `<span class="t-title" style="min-width:34px">${o.v}</span>`}${o.meters.map((v, i) => { const S = o.set || GAME.meters; return `<span class="row g4" style="color:${v <= .2 ? C.red : S[i][1]}">${icon(S[i][0])}${bar(v, S[i][1], 4)}</span>`; }).join('')}`, 'row g12') : '') + mark;
