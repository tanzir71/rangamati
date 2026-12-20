// A night under canvas. Pure.
/** How good a spot is, from 0 to 1, and the one thing wrong with it. slope in metres over 6 m, shoreM: metres from the water, trees: 0 to 1, rising: metres the lake will come up tonight. */
export function judge({ slope, shoreM, trees, wind, elephants, rising = 0 }) { const bad = []; let q = 1; if (slope > .9) { q -= .35; bad.push('slope'); } if (shoreM < 4 + rising * 6) { q -= .4; bad.push('water'); } if (shoreM > 40) { q -= .1; bad.push('far'); } if (wind > .5 && trees < .3) { q -= .25; bad.push('wind'); } if (elephants) { q -= .5; bad.unshift('elephants'); } return { quality: Math.max(0, +q.toFixed(2)), why: bad[0] || 'good' }; }
/** One bundle of wood burns for 3 hours. The fire must last from dark to first light, 10 hours, or the cold wakes you. */
export const fireHours = (bundles) => bundles * 3;
/** What morning brings. rest 0 to 1 makes the next day easier: steadier hands and patient guests. */
export function night({ quality, bundles, food, guests }) { const fire = Math.min(1, fireHours(bundles) / 10), fed = Math.min(1, food / Math.max(1, Math.ceil((1 + guests) / 2))), rest = +(quality * .5 + fire * .3 + fed * .2).toFixed(2); return { rest, guestMood: +(.35 + .65 * rest).toFixed(2), woke: fire < .7 ? 'cold' : fed < .5 ? 'hungry' : quality < .5 ? 'damp' : null }; }
