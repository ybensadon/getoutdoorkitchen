/* GOK homepage designer mock: state, pricing (port of src/lib/estimate.ts), 2.5D SVG, UI. */
/* Ported from the approved UI/UX mock (/workspace/gok-homepage-redesign/mock/app.js) into a mountable module.
   Prices come from the site's sourced price table (toPriceTable), passed in by the caller. */
export function createDesigner(T, hooks) {
'use strict';
hooks = hooks || {};
var offs = [];
var dockObs = null, copyTimer = null;
function on(t, type, fn, opts){ t.addEventListener(type, fn, opts); offs.push(function(){ t.removeEventListener(type, fn, opts); }); }

/* ---------- catalog ---------- */
var LAYOUTS = [
  {id:'straight', name:'Straight', path:'M3 12h26'},
  {id:'l-shape', name:'L-shaped', path:'M6 4v16h22'},
  {id:'u-shape', name:'U-shaped', path:'M4 4v16h24V4'},
  {id:'galley', name:'Galley', path:'M3 7h26M3 15h26'},
  {id:'island', name:'Island', rect:true}
];
var FRAMING = [
  {id:'concrete-block', name:'Concrete block', calcBase:null},
  {id:'steel-stud', name:'Steel stud + cement board', short:'Steel stud', calcBase:null},
  {id:'masonry', name:'Masonry', calcBase:null},
  {id:'modular-kit', name:'Modular kit', calcBase:'modular'}
];
var CLAD = [
  {id:'stone-veneer', name:'Stone veneer', calc:'stone-veneer', top:'#C9B79C', left:'#B5A186', right:'#9E8A6E'},
  {id:'stucco', name:'Stucco', calc:'stucco', top:'#EFE3D0', left:'#E6D6BE', right:'#D3C0A3'},
  {id:'brick', name:'Brick', calc:'brick', top:'#B9604A', left:'#A8533E', right:'#8E4433'},
  {id:'porcelain-tile', name:'Porcelain / tile', short:'Porcelain tile', calc:'wood-look-porcelain', top:'#D9D2C7', left:'#CBC3B6', right:'#B3AA9C'},
  {id:'wood', name:'Wood', calc:'reclaimed-wood', top:'#A8744A', left:'#96643E', right:'#7C5131'}
];
var TOPS = [
  {id:'granite', name:'Granite', top:'#A9A199', left:'#8E867E', right:'#787069', speck:'#5E564F'},
  {id:'concrete', name:'Concrete', top:'#BDB7AE', left:'#A49E95', right:'#8E8880'},
  {id:'porcelain', name:'Porcelain', top:'#F1EBE2', left:'#DDD5C9', right:'#C9C0B3'},
  {id:'soapstone', name:'Soapstone', top:'#5C635E', left:'#4A504C', right:'#3B403D'},
  {id:'stainless', name:'Stainless', top:'#DDE0E2', left:'#BFC4C7', right:'#A6ABAE'},
  {id:'quartzite', name:'Quartzite', top:'#E3DED5', left:'#CCC5BA', right:'#B5AEA2', speck:'#FFFFFF'},
  {id:'tile', name:'Tile', top:'#D7A77E', left:'#C08F67', right:'#A87A55'},
  {id:'butcher-block', name:'Butcher block', top:'#C08F5C', left:'#A87A4A', right:'#8F663B'}
];
var PATIO = [
  {id:'pavers', name:'Pavers', fill:'#D8C7AE', line:'#C2AF93'},
  {id:'concrete', name:'Concrete', fill:'#CFCBC4', line:'#BFBBB3'},
  {id:'flagstone', name:'Flagstone', fill:'#C9BBA6', line:'#B0A18A'},
  {id:'deck', name:'Deck', fill:'#B98A5E', line:'#A2754B'}
];
var COOK = [
  {id:'built-in-gas-grill', name:'Built-in gas grill', short:'Gas grill', sizes:['30','36','42']},
  {id:'kamado', name:'Kamado / charcoal', short:'Kamado'},
  {id:'pellet-grill', name:'Pellet grill / smoker', short:'Pellet grill'},
  {id:'pizza', name:'Pizza oven', fuels:[['wood-fired-pizza-oven','Wood-fired'],['gas-pizza-oven','Gas']]},
  {id:'flat-top-plancha', name:'Flat-top griddle / teppanyaki', short:'Flat-top griddle'},
  {id:'side-burner', name:'Side burner'},
  {id:'power-burner', name:'Power burner', unpriced:true},
  {id:'warming-drawer', name:'Warming drawer'}
];
var COOK_MORE = ['power-burner', 'warming-drawer'];
var STORE = [
  {id:'outdoor-refrigerator', name:'Outdoor fridge'},
  {id:'ice-maker', name:'Ice maker'},
  {id:'beverage-center', name:'Beverage center'},
  {id:'sink-and-faucet', name:'Sink & faucet', short:'Sink'},
  {id:'trash-pull-out', name:'Trash pull-out'},
  {id:'storage-drawers-and-doors', name:'Access doors & storage drawers', short:'Storage drawers'},
  {id:'paper-towel-drawer', name:'Paper-towel / utensil drawer', short:'Utensil drawer', unpriced:true},
  {id:'prep-station', name:'Prep station', unpriced:true},
  {id:'kegerator', name:'Kegerator'},
  {id:'wine-fridge', name:'Wine cooler'},
  {id:'drop-in-cooler', name:'Drop-in ice bin / ice bucket', short:'Ice bin'},
  {id:'cocktail-station', name:'Cocktail station'}
];
var STORE_POPULAR = ['outdoor-refrigerator', 'ice-maker', 'beverage-center', 'sink-and-faucet', 'storage-drawers-and-doors'];
var STORE_MORE = ['kegerator', 'wine-fridge', 'drop-in-cooler', 'cocktail-station', 'trash-pull-out', 'paper-towel-drawer', 'prep-station'];
var COVERS = [
  {id:'open', name:'Open sky'},
  {id:'pergola', name:'Pergola'},
  {id:'roof', name:'Solid roof'},
  {id:'louvered', name:'Louvered roof'}
];
var COMFORT = [
  {id:'vent-hood', name:'Vent hood'},
  {id:'lighting', name:'Task / under-counter LED lighting', short:'LED lighting'},
  {id:'patio-heater', name:'Gas patio heater', short:'Patio heater'},
  {id:'fire-pit-cooking-table', name:'Fire pit table', short:'Fire pit'},
  {id:'outdoor-tv', name:'Outdoor TV'},
  {id:'overhead-infrared-heater', name:'Overhead infrared heater', short:'Infrared heater'},
  {id:'outdoor-audio', name:'Outdoor speakers'},
  {id:'ceiling-fans', name:'Ceiling fan'},
  {id:'misting-system', name:'Misting system'}
];
var COMFORT_POPULAR = ['vent-hood', 'outdoor-tv', 'patio-heater', 'lighting'];
var COMFORT_MORE = ['overhead-infrared-heater', 'fire-pit-cooking-table', 'outdoor-audio', 'ceiling-fans', 'misting-system'];
var UTIL_IDS = ['vent-hood','gas-line','ng-propane-conversion-kit','propane-tank-and-regulator','electrical-gfci','plumbing-and-drain','water-line-hose-bib','tankless-hot-water'];
var GAS_ITEMS = ['built-in-gas-grill','pellet-grill','gas-pizza-oven','flat-top-plancha','side-burner','power-burner','patio-heater', 'overhead-infrared-heater'];

var TABS = [
  {id:'layout', n:'1', label:'Layout', title:'Layout & size', pillar:'Function'},
  {id:'finishes', n:'2', label:'Finishes', title:'Structure & finishes', pillar:'Design'},
  {id:'cooking', n:'3', label:'Cooking', title:'Cooking', pillar:'Function'},
  {id:'storage', n:'4', label:'Prep', aria:'Cold and prep', title:'Cold, wet, prep & storage', pillar:'Function'},
  {id:'comfort', n:'5', label:'Comfort', title:'Shelter, comfort & upgrades', pillar:'Function + Design'}
];

var DEFAULT = {layout:'l-shape', ft:18, bar:true, seats:3, framing:'concrete-block', clad:'stone-veneer', top:'porcelain', patio:'pavers',
  cook:['built-in-gas-grill','wood-fired-pizza-oven','side-burner'], grill:'36', store:['outdoor-refrigerator','sink-and-faucet','storage-drawers-and-doors'],
  cover:'pergola', comfort:[], gfci:true, arr:null};

var EXAMPLES = [
  {name:'Weeknight straight run', desc:'Straight · 10 ft · stucco · concrete top', img:'img/ok-steel-800.webp',
   cfg:{layout:'straight', ft:10, bar:false, seats:0, framing:'concrete-block', clad:'stucco', top:'concrete', patio:'concrete', cook:['built-in-gas-grill'], grill:'30', store:['storage-drawers-and-doors'], cover:'open', comfort:[], gfci:true}},
  {name:'L-shaped pizza corner', desc:'L-shaped · 18 ft · stone veneer · pergola', img:'img/ok-pergola-800.webp',
   cfg:JSON.parse(JSON.stringify(DEFAULT))},
  {name:'U-shaped entertainer', desc:'U-shaped · 22 ft · brick · louvered roof', img:'img/ok-pool-800.webp',
   cfg:{layout:'u-shape', ft:22, bar:true, seats:4, framing:'masonry', clad:'brick', top:'granite', patio:'flagstone', cook:['built-in-gas-grill','flat-top-plancha','side-burner'], grill:'42', store:['outdoor-refrigerator','beverage-center','sink-and-faucet','trash-pull-out','storage-drawers-and-doors'], cover:'louvered', comfort:['vent-hood','lighting'], gfci:true}},
  {name:'Island bar with kamado', desc:'Island · 12 ft · wood cladding · 4 seats', img:'img/ok-island-800.webp',
   cfg:{layout:'island', ft:12, bar:true, seats:4, framing:'steel-stud', clad:'wood', top:'butcher-block', patio:'deck', cook:['kamado','flat-top-plancha'], grill:'36', store:['beverage-center','prep-station'], cover:'open', comfort:['fire-pit-cooking-table'], gfci:true}}
];

/* ---------- helpers ---------- */
function $(s, r){ return (r||document).querySelector(s); }
function $all(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function byId(list, id){ for (var i=0;i<list.length;i++) if (list[i].id===id) return list[i]; return null; }
function usd(n){ if (n < 10) return '$' + n.toFixed(2); var r = n >= 10000 ? Math.round(n/100)*100 : n >= 1000 ? Math.round(n/10)*10 : Math.round(n); return '$' + r.toLocaleString('en-US'); }
function span(r){ return r ? usd(r.low) + '–' + usd(r.high) : null; }

/* ---------- state <-> URL ---------- */
var S = clone(DEFAULT), tab = 'layout';
var moreOpen = {};
function allItems(s){
  var it = s.cook.concat(s.store, s.comfort);
  if (s.bar && s.seats > 0) it.push('dining-set-and-bar-stools');
  if (s.gfci) it.push('electrical-gfci');
  if (needsGas(s)) it.push('gas-line');
  if (needsWater(s)) it.push('plumbing-and-drain');
  return it;
}
function needsGas(s){ return s.cook.concat(s.comfort).some(function(i){ return GAS_ITEMS.indexOf(i) >= 0; }); }
function needsWater(s){ return s.store.indexOf('sink-and-faucet') >= 0 || s.store.indexOf('ice-maker') >= 0 || s.store.indexOf('cocktail-station') >= 0; }
function toQuery(s){
  var q = new URLSearchParams();
  q.set('layout', s.layout); q.set('ft', String(s.ft)); q.set('bar', s.bar ? '1' : '0'); q.set('seats', String(s.bar ? s.seats : 0));
  q.set('frame', s.framing); q.set('clad', s.clad); q.set('top', s.top); q.set('patio', s.patio);
  q.set('cook', s.cook.join(',')); q.set('grill', s.grill); q.set('store', s.store.join(','));
  q.set('cover', s.cover); q.set('comfort', s.comfort.join(',')); q.set('gfci', s.gfci ? '1' : '0');
  if (s.arr) q.set('arr', s.arr.map(function(r){ return r.join(','); }).join('|'));
  return q.toString().replace(/%2C/g, ',');
}
function calcQuery(s){
  // Existing /cost-calculator params: layout, ft, cover, top, base, dist, fuel, items
  var fr = byId(FRAMING, s.framing), cl = byId(CLAD, s.clad);
  var base = fr && fr.calcBase ? fr.calcBase : (cl ? cl.calc : 'stone-veneer');
  var cover = s.cover === 'louvered' ? 'roof' : s.cover;
  var items = allItems(s);
  var q = new URLSearchParams({layout:s.layout, ft:String(s.ft), cover:cover, top:s.top, base:base, dist:'close', fuel: needsGas(s) ? 'natural-gas' : 'wood-charcoal', items:items.join(',')});
  q.set('design', toQuery(s));
  return '/cost-calculator?' + q.toString().replace(/%2C/g, ',').replace(/%7C/g, '|');
}
function fromQuery(){
  var q = new URLSearchParams(location.search);
  if (![...q.keys()].length) return;
  var s = clone(DEFAULT);
  function pick(list, v, d){ return byId(list, v) ? v : d; }
  function ids(list, v){ return (v||'').split(',').filter(function(i){ return !!byId(list, i); }); }
  if (q.get('layout')) s.layout = pick(LAYOUTS, q.get('layout'), s.layout);
  if (q.get('ft')) s.ft = Math.min(30, Math.max(6, Math.round(Number(q.get('ft'))||s.ft)));
  if (q.has('bar')) s.bar = q.get('bar') === '1';
  if (q.get('seats')) s.seats = Math.min(8, Math.max(0, Math.round(Number(q.get('seats'))||0)));
  if (q.get('frame')) s.framing = pick(FRAMING, q.get('frame'), s.framing);
  if (q.get('clad')) s.clad = pick(CLAD, q.get('clad'), s.clad);
  if (q.get('top')) s.top = pick(TOPS, q.get('top'), s.top);
  if (q.get('patio')) s.patio = pick(PATIO, q.get('patio'), s.patio);
  if (q.has('cook')) s.cook = ids(COOK.concat([{id:'wood-fired-pizza-oven'},{id:'gas-pizza-oven'}]), q.get('cook'));
  if (q.get('grill')) s.grill = ['30','36','42'].indexOf(q.get('grill')) >= 0 ? q.get('grill') : s.grill;
  if (q.has('store')) s.store = ids(STORE, q.get('store'));
  if (q.get('cover')) s.cover = pick(COVERS, q.get('cover'), s.cover);
  if (q.has('comfort')) s.comfort = ids(COMFORT, q.get('comfort'));
  if (q.has('gfci')) s.gfci = q.get('gfci') === '1';
  if (q.get('arr')) s.arr = q.get('arr').split('|').map(function(r){ return r.split(',').filter(Boolean); });
  S = s;
}

/* ---------- pricing: port of estimate.ts, with widget choices mapped onto calculator inputs ---------- */
function add(a,b){ if (a && b) return {low:a.low+b.low, high:a.high+b.high}; return a || b; }
function times(r,n){ return {low:r.low*n, high:r.high*n}; }
function blockCount(ft, depth, courses){ return Math.ceil(courses * (2*(ft*12)/16 + 2*(depth*12)/16)); }
var NAMES = {};
COOK.concat(STORE, COMFORT).forEach(function(c){ NAMES[c.id] = c.name; });
NAMES['wood-fired-pizza-oven'] = 'Wood-fired pizza oven'; NAMES['gas-pizza-oven'] = 'Gas pizza oven';
NAMES['dining-set-and-bar-stools'] = 'Bar stools'; NAMES['gas-line'] = 'Gas line'; NAMES['plumbing-and-drain'] = 'Plumbing & drain'; NAMES['electrical-gfci'] = 'GFCI electrical';
function priceItems(s){
  return s.cook.concat(s.store, s.comfort).filter(function(i){ return i !== 'power-burner' && i !== 'paper-towel-drawer'; })
    .concat(s.bar && s.seats > 0 ? ['dining-set-and-bar-stools'] : []);
}
function estimate(s){
  var lines = [], w = T.wages[''];
  var framing = byId(FRAMING, s.framing), clad = byId(CLAD, s.clad);
  var blockCore = s.framing === 'concrete-block';
  var blocks = blockCore ? blockCount(s.ft, T.depthFt, T.courses) : 0;
  var structure = null, sq = [];
  if (blockCore && T.materials['cmu-block']) structure = times(T.materials['cmu-block'], blocks);
  else sq.push(framing.name);
  sq.push(clad.name + ' cladding');
  var covKey = s.cover === 'louvered' ? 'roof' : s.cover;
  var cov = T.covers[covKey];
  if (cov){ var r = cov.item ? T.items[cov.item] : T.materials[cov.material]; if (r) structure = add(structure, r); else sq.push('Cover'); }
  lines.push({key:'Structure & shelter', range:structure, quote:sq});

  var topDef = T.countertops[s.top];
  var topR = topDef && T.materials[topDef.material] ? times(T.materials[topDef.material], s.ft * T.depthFt) : null;
  lines.push({key:'Countertop', range:topR, quote: topR ? [] : [byId(TOPS, s.top).name]});

  var apps = null, aq = [];
  priceItems(s).forEach(function(id){
    if (UTIL_IDS.indexOf(id) >= 0) return;
    var rr = T.items[id];
    if (rr) apps = add(apps, rr); else aq.push(NAMES[id] || id);
  });
  s.cook.concat(s.store).forEach(function(id){ if (id === 'power-burner' || id === 'paper-towel-drawer') aq.push(NAMES[id]); });
  lines.push({key:'Appliances & extras', range:apps, quote:aq});

  var ut = null, uq = [], d = T.distanceFt.close;
  if (s.gfci){ var c = T.materials['uf-cable'], g = T.materials['gfci']; if (c && g) ut = add(ut, {low:c.low*d[0]+g.low, high:c.high*d[1]+g.high}); }
  if (needsGas(s)) uq.push('Gas line');
  if (needsWater(s)) uq.push('Plumbing & drain');
  lines.push({key:'Utilities', range:ut, quote:uq});

  var labor = null, lq = [];
  if (blockCore && blocks > 0){
    var hL = (blocks / T.masonry.unitsPerDay.high) * T.masonry.hoursPerDay, hH = (blocks / T.masonry.unitsPerDay.low) * T.masonry.hoursPerDay;
    labor = add(labor, {low:hL*w.brickmason.low, high:hH*w.brickmason.high});
    lq.push('Finish and helper time');
  } else lq.push('Structure labor');
  if (s.gfci){
    var e = T.electrical;
    labor = add(labor, {low:((d[0]/100)*e.per100Ft + e.fixed)*e.factor.low*w.electrician.low, high:((d[1]/100)*e.per100Ft + e.fixed)*e.factor.high*w.electrician.high});
  }
  if (needsGas(s)) lq.push('Gas line install');
  if (needsWater(s)) lq.push('Plumbing install');
  lq.push('Countertop install', 'Appliance setup');
  lines.push({key:'Labor', range:labor, quote:lq});
  lines.push({key:'Patio base', range:null, quote:[byId(PATIO, s.patio).name]});
  var total = null; lines.forEach(function(l){ total = add(total, l.range); });
  return {lines:lines, total:total};
}

/* ---------- 2.5D isometric SVG ---------- */
var KX = 0.866, KY = 0.5, SCALE = 27;
function P(x,y,z){ return [(x - y) * KX * SCALE, (x + y) * KY * SCALE - z * SCALE]; }
function pts(a){ return a.map(function(p){ return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
function shade(hex, f){ var n = parseInt(hex.slice(1), 16), r = (n>>16)&255, g = (n>>8)&255, b = n&255; r = Math.round(Math.min(255, r*f)); g = Math.round(Math.min(255, g*f)); b = Math.round(Math.min(255, b*f)); return '#' + ((1<<24) + (r<<16) + (g<<8) + b).toString(16).slice(1); }

function box(x0,y0,x1,y1,z0,z1,c,o){
  o = o || {};
  var s = '';
  var stroke = o.stroke || 'rgba(31,26,22,.22)';
  // top
  s += '<polygon points="' + pts([P(x0,y0,z1), P(x1,y0,z1), P(x1,y1,z1), P(x0,y1,z1)]) + '" fill="' + c.top + '" stroke="' + stroke + '" stroke-width=".6"/>';
  // left face (y = y1)
  s += '<polygon points="' + pts([P(x0,y1,z1), P(x1,y1,z1), P(x1,y1,z0), P(x0,y1,z0)]) + '" fill="' + c.left + '" stroke="' + stroke + '" stroke-width=".6"/>';
  // right face (x = x1)
  s += '<polygon points="' + pts([P(x1,y0,z1), P(x1,y1,z1), P(x1,y1,z0), P(x1,y0,z0)]) + '" fill="' + c.right + '" stroke="' + stroke + '" stroke-width=".6"/>';
  return s;
}
function facePattern(kind, x0, x1, y, z0, z1, col, axis){
  // draws joints on a vertical face. axis 'x': face at constant y; axis 'y': face at constant x
  var s = '', i;
  function L(a, za, b, zb){ var p = axis === 'x' ? P(a, y, za) : P(y, a, za), q = axis === 'x' ? P(b, y, zb) : P(y, b, zb); return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="' + col + '" stroke-width=".7"/>'; }
  if (kind === 'brick'){
    var rows = 6, h = (z1 - z0) / rows;
    for (i = 1; i < rows; i++) s += L(x0, z0 + i*h, x1, z0 + i*h);
    for (i = 0; i < rows; i++){ var off = (i % 2) ? 0.35 : 0; for (var u = x0 + off + 0.35; u < x1 - 0.05; u += 0.7) s += L(u, z0 + i*h, u, z0 + (i+1)*h); }
  } else if (kind === 'stone-veneer'){
    var rows2 = 4, h2 = (z1 - z0) / rows2;
    for (i = 1; i < rows2; i++) s += L(x0, z0 + i*h2, x1, z0 + i*h2);
    for (i = 0; i < rows2; i++){ var off2 = (i % 2) ? 0.5 : 0.9; for (var v = x0 + off2; v < x1 - 0.1; v += 1.1 + ((i*7 + Math.round(v*3)) % 3) * 0.25) s += L(v, z0 + i*h2, v, z0 + (i+1)*h2); }
  } else if (kind === 'porcelain-tile'){
    for (var t = x0 + 1; t < x1 - 0.05; t += 1) s += L(t, z0, t, z1);
    s += L(x0, (z0+z1)/2, x1, (z0+z1)/2);
  } else if (kind === 'wood'){
    for (var wd = x0 + 0.45; wd < x1 - 0.05; wd += 0.45) s += L(wd, z0, wd, z1);
  }
  return s;
}

// geometry: returns list of runs {x0,y0,x1,y1, axis:'x'|'y', len}
var D = 2.5, CH = 2.75, CT = 0.14;
function geometry(s){
  var ft = s.ft, runs = [];
  if (s.layout === 'straight') runs.push({x0:0, y0:0, x1:ft, y1:D, axis:'x'});
  else if (s.layout === 'island') runs.push({x0:0, y0:0, x1:ft, y1:3, axis:'x', island:true});
  else if (s.layout === 'l-shape'){ var a = ft * 0.55, b = ft - a + D; runs.push({x0:0, y0:0, x1:D, y1:b, axis:'y'}); runs.push({x0:0, y0:b - D, x1:a, y1:b, axis:'x'}); }
  else if (s.layout === 'u-shape'){ var m = ft * 0.42, side = (ft - m + 2*D) / 2; runs.push({x0:0, y0:0, x1:m, y1:D, axis:'x', back:true}); runs.push({x0:0, y0:0, x1:D, y1:side, axis:'y'}); runs.push({x0:m - D, y0:0, x1:m, y1:side, axis:'y'}); }
  else if (s.layout === 'galley'){ var L = ft / 2; runs.push({x0:0, y0:0, x1:L, y1:D, axis:'x'}); runs.push({x0:0, y0:D + 3.5, x1:L, y1:2*D + 3.5, axis:'x', galley:true}); }
  runs.forEach(function(r){ r.len = r.axis === 'x' ? r.x1 - r.x0 : r.y1 - r.y0; });
  return runs;
}
function bounds(runs){
  var b = {x0:1e9, y0:1e9, x1:-1e9, y1:-1e9};
  runs.forEach(function(r){ b.x0 = Math.min(b.x0, r.x0); b.y0 = Math.min(b.y0, r.y0); b.x1 = Math.max(b.x1, r.x1); b.y1 = Math.max(b.y1, r.y1); });
  return b;
}

// front faces: which faces are visible and are "fronts" (guest/cook side) where doors go
var WIDTHS = function(s){ return {'built-in-gas-grill': Number(s.grill)/12 + 0.3, 'kamado': 2.4, 'pellet-grill': 3.2, 'wood-fired-pizza-oven': 3.4, 'gas-pizza-oven': 2.6,
    'flat-top-plancha': 2.8, 'side-burner': 1.4, 'power-burner': 1.8, 'outdoor-refrigerator': 2, 'ice-maker': 1.4, 'beverage-center': 2,
    'sink-and-faucet': 2, 'trash-pull-out': 1.4, 'storage-drawers-and-doors': 2.6, 'paper-towel-drawer': 1.2, 'prep-station': 2.2,
    'warming-drawer': 2.2, 'kegerator': 2, 'wine-fridge': 2, 'drop-in-cooler': 1.6, 'cocktail-station': 2.6}; };
// Display runs, in the order the block strip shows them, mapped onto geometry runs.
function runDefs(s, runs){
  if (s.layout === 'l-shape') return [{name: s.bar ? 'Main run' : 'Main run', run: runs[1]}, {name: s.bar ? 'Return / bar run' : 'Return run', run: runs[0]}];
  if (s.layout === 'u-shape') return [{name:'Back / main run', run: runs[0]}, {name:'Left run', run: runs[1]}, {name:'Right run', run: runs[2]}];
  if (s.layout === 'galley') return [{name:'Main run', run: runs[0]}, {name:'Galley run', run: runs[1]}];
  return [{name: s.layout === 'island' ? 'Island run' : 'Counter run', run: runs[0]}];
}
function selectedBlocks(s){ return s.cook.concat(s.store); }
// Same start padding as the original auto-placement: corner runs leave room for the adjoining run.
function runPad(s, r, runs){
  var corner = s.layout !== 'straight' && s.layout !== 'island' && s.layout !== 'galley';
  var startPad = corner ? D + 0.1 : 0.4;
  var cur = 0.4;
  if ((cur < startPad && r !== runs[runs.length - 1]) || r.axis === 'y'){ if (cur < D + 0.1 && runs.length > 1) cur = D + 0.1; }
  return cur;
}
function runCapacity(s, d, runs){
  var st = runPad(s, d.run, runs);
  return {start: st, cap: d.run.len - 0.3 - st};
}
function usedLen(s, ids){ var W = WIDTHS(s); return ids.reduce(function(a, id, i){ return a + (W[id] || 2) + (i ? 0.35 : 0); }, 0); }

// Build the arrangement: s.arr is an array (per display run) of block ids, or null for auto.
function arrangement(s, runs){
  runs = runs || geometry(s);
  var defs = runDefs(s, runs), sel = selectedBlocks(s), n = defs.length;
  var arr;
  if (s.arr && s.arr.length === n){
    arr = s.arr.map(function(r){ return r.filter(function(id){ return sel.indexOf(id) >= 0; }); });
    var have = [].concat.apply([], arr);
    // de-duplicate
    var seen = {}; arr = arr.map(function(r){ return r.filter(function(id){ if (seen[id]) return false; seen[id] = 1; return true; }); });
    have = [].concat.apply([], arr);
    sel.forEach(function(id){ if (have.indexOf(id) < 0){ // new block: first run with room, else last run
      var placedNew = false;
      for (var i = 0; i < n && !placedNew; i++){ if (usedLen(s, arr[i].concat([id])) <= runCapacity(s, defs[i], runs).cap + 0.01){ arr[i].push(id); placedNew = true; } }
      if (!placedNew) arr[n - 1].push(id);
    } });
  } else {
    arr = defs.map(function(){ return []; });
    var auto = autoPlace(s, runs);
    auto.placed.forEach(function(p){ for (var i = 0; i < n; i++) if (defs[i].run === p.run) arr[i].push(p.kind); });
    auto.unplaced.forEach(function(id){ // put leftovers on the run with the most free counter, if any fits
      var best = -1, bestFree = -1;
      for (var i = 0; i < n; i++){ var free = runCapacity(s, defs[i], runs).cap - usedLen(s, arr[i]); if (usedLen(s, arr[i].concat([id])) <= runCapacity(s, defs[i], runs).cap + 0.01 && free > bestFree){ best = i; bestFree = free; } }
      arr[best >= 0 ? best : n - 1].push(id);
    });
  }
  return {defs: defs, arr: arr};
}
function autoPlace(s, runs){
  var list = selectedBlocks(s), W = WIDTHS(s);
  var order = runs.slice();
  if (s.layout === 'l-shape' || s.layout === 'u-shape') order = runs.slice().reverse();
  var placed = [], unplaced = [], ri = 0, cursor = [];
  order.forEach(function(){ cursor.push(0.4); });
  list.forEach(function(kind){
    var w = W[kind] || 2, tries = 0, done = false;
    while (tries < order.length){
      var r = order[ri % order.length], ci = ri % order.length;
      if (cursor[ci] < runPad(s, r, runs)) cursor[ci] = runPad(s, r, runs);
      if (cursor[ci] + w <= r.len - 0.3){ placed.push({kind:kind, run:r, u0:cursor[ci], u1:cursor[ci] + w}); cursor[ci] += w + 0.35; done = true; break; }
      ri++; tries++;
    }
    if (!done) unplaced.push(kind);
  });
  return {placed: placed, unplaced: unplaced};
}
function startPadCheck(s, r, runs){
  if (runs.length > 1 && s.layout !== 'galley') return D + 0.1;
  return 0.4;
}
// returns placed appliances {kind, run, u0, u1}; sets placeItems.overflow
function placeItems(s, runs){
  var A = arrangement(s, runs), W = WIDTHS(s), placed = [], overflow = [];
  A.defs.forEach(function(d, i){
    var c = runCapacity(s, d, runs), cur = c.start;
    A.arr[i].forEach(function(kind){
      var w = W[kind] || 2;
      if (cur + w <= d.run.len - 0.3 + 0.001){ placed.push({kind:kind, run:d.run, u0:cur, u1:cur + w, di:i}); cur += w + 0.35; }
      else overflow.push(kind);
    });
  });
  placeItems.overflow = overflow;
  placeItems.arr = A;
  return placed;
}

function applianceSVG(p, s, top){
  var r = p.run, k = p.kind, out = '';
  var z = CH + CT;
  var inset = 0.45;
  var x0, x1, y0, y1;
  if (r.axis === 'x'){ x0 = r.x0 + p.u0; x1 = r.x0 + p.u1; y0 = r.y0 + inset; y1 = r.y1 - inset; }
  else { y0 = r.y0 + p.u0; y1 = r.y0 + p.u1; x0 = r.x0 + inset; x1 = r.x1 - inset; }
  var steel = {top:'#D5D9DB', left:'#B7BDC0', right:'#9BA1A5'};
  var dark = {top:'#3A3D3F', left:'#2E3133', right:'#242729'};
  function lid(c, h){ return box(x0, y0, x1, y1, z, z + h, c); }
  function frontPanel(kind){
    // stainless door/drawer on the visible front face
    var st = 'rgba(31,26,22,.28)';
    if (r.axis === 'x' || r.island){
      var yf = r.y1, a0 = x0, a1 = x1;
      var p1 = P(a0 + 0.1, yf, CH - 0.25), p2 = P(a1 - 0.1, yf, CH - 0.25), p3 = P(a1 - 0.1, yf, 0.35), p4 = P(a0 + 0.1, yf, 0.35);
      out += '<polygon points="' + pts([p1,p2,p3,p4]) + '" fill="#C9CED1" stroke="' + st + '" stroke-width=".7"/>';
      if (kind === 'drawers'){ var m = P(a0 + 0.1, yf, (CH - 0.25 + 0.35)/2), m2 = P(a1 - 0.1, yf, (CH - 0.25 + 0.35)/2); out += '<line x1="' + m[0] + '" y1="' + m[1] + '" x2="' + m2[0] + '" y2="' + m2[1] + '" stroke="' + st + '"/>'; }
      var h1 = P(a0 + 0.35, yf, CH - 0.5), h2 = P(a1 - 0.35, yf, CH - 0.5);
      out += '<line x1="' + h1[0] + '" y1="' + h1[1] + '" x2="' + h2[0] + '" y2="' + h2[1] + '" stroke="#6E7478" stroke-width="1.6" stroke-linecap="round"/>';
      if (kind === 'glass'){ var g1 = P(a0 + 0.3, yf, CH - 0.45), g2 = P(a1 - 0.3, yf, CH - 0.45), g3 = P(a1 - 0.3, yf, 0.55), g4 = P(a0 + 0.3, yf, 0.55); out += '<polygon points="' + pts([g1,g2,g3,g4]) + '" fill="#3E5560" opacity=".85"/>'; }
      if (kind === 'fridge'){ for (var v = 0; v < 3; v++){ var va = P(a0 + 0.3, yf, 0.55 + v*0.18), vb = P(a1 - 0.3, yf, 0.55 + v*0.18); out += '<line x1="' + va[0] + '" y1="' + va[1] + '" x2="' + vb[0] + '" y2="' + vb[1] + '" stroke="#8C9296" stroke-width=".8"/>'; } }
    } else {
      var xf = r.x1, b0 = y0, b1 = y1;
      var q1 = P(xf, b0 + 0.1, CH - 0.25), q2 = P(xf, b1 - 0.1, CH - 0.25), q3 = P(xf, b1 - 0.1, 0.35), q4 = P(xf, b0 + 0.1, 0.35);
      out += '<polygon points="' + pts([q1,q2,q3,q4]) + '" fill="#B7BDC0" stroke="' + st + '" stroke-width=".7"/>';
      var k1 = P(xf, b0 + 0.35, CH - 0.5), k2 = P(xf, b1 - 0.35, CH - 0.5);
      out += '<line x1="' + k1[0] + '" y1="' + k1[1] + '" x2="' + k2[0] + '" y2="' + k2[1] + '" stroke="#6E7478" stroke-width="1.6" stroke-linecap="round"/>';
    }
  }
  function knobs(n){
    if (!(r.axis === 'x' || r.island)) return;
    for (var i = 0; i < n; i++){ var u = x0 + (x1 - x0) * (i + 0.5) / n; var c = P(u, r.y1, CH - 0.12); out += '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="2.4" fill="#2B2E30"/>'; }
  }
  var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  if (k === 'built-in-gas-grill'){
    out += box(x0, y0, x1, y1, z, z + 0.22, steel);
    var lidC = {top:'#4B5054', left:'#3C4144', right:'#2F3336'};
    if (r.axis === 'x' || r.island){
      var ly1 = y0 + (y1 - y0) * 0.62;
      out += box(x0, y0, x1, ly1, z + 0.22, z + 0.95, lidC);
      // domed top hint: lighter band
      var b1 = P(x0 + 0.1, ly1, z + 0.8), b2 = P(x1 - 0.1, ly1, z + 0.8);
      out += '<line x1="' + b1[0].toFixed(1) + '" y1="' + b1[1].toFixed(1) + '" x2="' + b2[0].toFixed(1) + '" y2="' + b2[1].toFixed(1) + '" stroke="#6A7075" stroke-width="1.2"/>';
      var hA = P(x0 + (x1 - x0) * 0.25, ly1, z + 0.62), hB = P(x0 + (x1 - x0) * 0.75, ly1, z + 0.62);
      out += '<line x1="' + hA[0].toFixed(1) + '" y1="' + hA[1].toFixed(1) + '" x2="' + hB[0].toFixed(1) + '" y2="' + hB[1].toFixed(1) + '" stroke="#D5D9DB" stroke-width="3" stroke-linecap="round"/>';
      // grates on the front part
      for (var gi = 1; gi < 5; gi++){ var gx = x0 + (x1 - x0) * gi / 5; var g1 = P(gx, ly1 + 0.05, z + 0.23), g2 = P(gx, y1 - 0.05, z + 0.23); out += '<line x1="' + g1[0].toFixed(1) + '" y1="' + g1[1].toFixed(1) + '" x2="' + g2[0].toFixed(1) + '" y2="' + g2[1].toFixed(1) + '" stroke="#8C9296" stroke-width=".8"/>'; }
    } else {
      var lx1 = x0 + (x1 - x0) * 0.62;
      out += box(x0, y0, lx1, y1, z + 0.22, z + 0.95, lidC);
      var hC = P(lx1, y0 + (y1 - y0) * 0.25, z + 0.62), hD = P(lx1, y0 + (y1 - y0) * 0.75, z + 0.62);
      out += '<line x1="' + hC[0].toFixed(1) + '" y1="' + hC[1].toFixed(1) + '" x2="' + hD[0].toFixed(1) + '" y2="' + hD[1].toFixed(1) + '" stroke="#D5D9DB" stroke-width="3" stroke-linecap="round"/>';
    }
    knobs(s.grill === '42' ? 4 : 3);
  } else if (k === 'kamado'){
    var rr = Math.min(x1 - x0, y1 - y0) / 2;
    var base = P(cx, cy, z), topc = P(cx, cy, z + 1.9);
    out += '<ellipse cx="' + base[0].toFixed(1) + '" cy="' + (base[1]).toFixed(1) + '" rx="' + (rr*SCALE*1.15).toFixed(1) + '" ry="' + (rr*SCALE*0.62).toFixed(1) + '" fill="#1F3B2C"/>';
    out += '<path d="M' + (base[0] - rr*SCALE*1.1).toFixed(1) + ' ' + base[1].toFixed(1) + ' C ' + (base[0] - rr*SCALE*1.2).toFixed(1) + ' ' + (base[1] - 1.4*SCALE).toFixed(1) + ', ' + (topc[0] - rr*SCALE*0.8).toFixed(1) + ' ' + (topc[1] - 0.2*SCALE).toFixed(1) + ', ' + topc[0].toFixed(1) + ' ' + (topc[1] - 0.25*SCALE).toFixed(1) + ' C ' + (topc[0] + rr*SCALE*0.8).toFixed(1) + ' ' + (topc[1] - 0.2*SCALE).toFixed(1) + ', ' + (base[0] + rr*SCALE*1.2).toFixed(1) + ' ' + (base[1] - 1.4*SCALE).toFixed(1) + ', ' + (base[0] + rr*SCALE*1.1).toFixed(1) + ' ' + base[1].toFixed(1) + ' Z" fill="#2C5440" stroke="#1B3327" stroke-width=".8"/>';
    out += '<ellipse cx="' + topc[0].toFixed(1) + '" cy="' + (topc[1] - 0.22*SCALE).toFixed(1) + '" rx="' + (rr*SCALE*0.75).toFixed(1) + '" ry="' + (rr*SCALE*0.4).toFixed(1) + '" fill="#35624A" stroke="#1B3327" stroke-width=".8"/>';
    out += '<rect x="' + (topc[0] - 3).toFixed(1) + '" y="' + (topc[1] - 0.55*SCALE).toFixed(1) + '" width="6" height="7" rx="2" fill="#1B1D1E"/>';
  } else if (k === 'pellet-grill'){
    out += lid(dark, 0.9);
    out += box(x1, y0 + 0.2, x1 + 0.9 > r.x1 && r.axis === 'x' ? x1 : x1 + 0.9, y1 - 0.2, z, z + 1.3, {top:'#4A4E50', left:'#3B3E40', right:'#2F3234'});
    knobs(1);
  } else if (k === 'wood-fired-pizza-oven' || k === 'gas-pizza-oven'){
    var col = k === 'gas-pizza-oven' ? {top:'#C9CED1', left:'#AEB4B8', right:'#969CA0'} : {top:'#C8794F', left:'#B86A43', right:'#9E5836'};
    out += box(x0, y0, x1, y1, z, z + 0.35, {top:'#8E847A', left:'#7C736A', right:'#6A625A'});
    var dx0 = x0 + 0.15, dx1 = x1 - 0.15, dy0 = y0 + 0.1, dy1 = y1 - 0.1;
    var zb = z + 0.35, wall = 0.55, hd = 0.85;
    out += box(dx0, dy0, dx1, dy1, zb, zb + wall, col);
    // dome: vertical silhouette between the two extreme rim points, closed by the lower half of the rim ellipse
    var rims = [P(dx0, dy0, zb + wall), P(dx1, dy0, zb + wall), P(dx1, dy1, zb + wall), P(dx0, dy1, zb + wall)];
    var li = 0, ri = 0;
    rims.forEach(function(p, i){ if (p[0] < rims[li][0]) li = i; if (p[0] > rims[ri][0]) ri = i; });
    var Lp = rims[li], Rp = rims[ri];
    var ccx = (Lp[0] + Rp[0]) / 2, ccy = (Lp[1] + Rp[1]) / 2, rx = (Rp[0] - Lp[0]) / 2;
    var topY = ccy - hd * SCALE;
    var dpath = 'M' + Lp[0].toFixed(1) + ' ' + Lp[1].toFixed(1) + ' C ' + Lp[0].toFixed(1) + ' ' + (Lp[1] - hd * SCALE * 0.95).toFixed(1) + ', ' + (ccx - rx * 0.55).toFixed(1) + ' ' + topY.toFixed(1) + ', ' + ccx.toFixed(1) + ' ' + topY.toFixed(1) + ' C ' + (ccx + rx * 0.55).toFixed(1) + ' ' + topY.toFixed(1) + ', ' + Rp[0].toFixed(1) + ' ' + (Rp[1] - hd * SCALE * 0.95).toFixed(1) + ', ' + Rp[0].toFixed(1) + ' ' + Rp[1].toFixed(1);
    out += '<path d="' + dpath + ' C ' + Rp[0].toFixed(1) + ' ' + (Rp[1] + rx * 0.5).toFixed(1) + ', ' + Lp[0].toFixed(1) + ' ' + (Lp[1] + rx * 0.5).toFixed(1) + ', ' + Lp[0].toFixed(1) + ' ' + Lp[1].toFixed(1) + ' Z" fill="' + col.left + '"/>';
    out += '<path d="' + dpath + ' A ' + rx.toFixed(1) + ' ' + (rx * 0.5).toFixed(1) + ' 0 0 1 ' + Lp[0].toFixed(1) + ' ' + Lp[1].toFixed(1) + ' Z" fill="' + col.top + '" stroke="rgba(31,26,22,.2)" stroke-width=".6"/>';
    // chimney at the back of the dome
    var chx = (dx0 + dx1) / 2 - 0.22, chy = dy0 + 0.15;
    out += box(chx, chy, chx + 0.44, chy + 0.44, zb + wall + hd * 0.55, zb + wall + hd + 0.55, {top:'#4A4642', left: shade(col.left, 0.88), right: shade(col.right, 0.88)});
    // arched mouth on the left (front) face
    var my = dy1, mx0 = (dx0 + dx1) / 2 - 0.6, mx1 = (dx0 + dx1) / 2 + 0.6;
    var m1 = P(mx0, my, zb), m2 = P(mx1, my, zb);
    var mw = (m2[0] - m1[0]) / 2;
    out += '<path d="M' + m1[0].toFixed(1) + ' ' + m1[1].toFixed(1) + ' L' + m1[0].toFixed(1) + ' ' + (m1[1] - 0.22 * SCALE).toFixed(1) + ' A ' + mw.toFixed(1) + ' ' + (mw * 0.95).toFixed(1) + ' 0 0 1 ' + m2[0].toFixed(1) + ' ' + (m2[1] - 0.22 * SCALE).toFixed(1) + ' L' + m2[0].toFixed(1) + ' ' + m2[1].toFixed(1) + ' Z" fill="#2A211B"/>';
    if (k === 'wood-fired-pizza-oven') out += '<ellipse cx="' + ((m1[0] + m2[0]) / 2).toFixed(1) + '" cy="' + ((m1[1] + m2[1]) / 2 - 2).toFixed(1) + '" rx="' + (mw * 0.6).toFixed(1) + '" ry="2.6" fill="#E5873A" opacity=".95"/>';
  } else if (k === 'flat-top-plancha'){
    out += box(x0, y0, x1, y1, z, z + 0.18, dark);
    knobs(2);
  } else if (k === 'side-burner' || k === 'power-burner'){
    out += box(x0, y0, x1, y1, z, z + 0.08, steel);
    var bc = P(cx, cy, z + 0.1), br = (k === 'power-burner' ? 0.55 : 0.4) * SCALE;
    out += '<ellipse cx="' + bc[0].toFixed(1) + '" cy="' + bc[1].toFixed(1) + '" rx="' + br.toFixed(1) + '" ry="' + (br*0.55).toFixed(1) + '" fill="#2B2E30"/>';
    out += '<ellipse cx="' + bc[0].toFixed(1) + '" cy="' + bc[1].toFixed(1) + '" rx="' + (br*0.45).toFixed(1) + '" ry="' + (br*0.25).toFixed(1) + '" fill="#5A5F62"/>';
    knobs(1);
  } else if (k === 'sink-and-faucet'){
    out += box(x0 + 0.1, y0 + 0.1, x1 - 0.1, y1 - 0.1, z - 0.02, z + 0.03, {top:'#9AA3A8', left:'#9AA3A8', right:'#8A9398'});
    out += box(x0 + 0.25, y0 + 0.25, x1 - 0.25, y1 - 0.25, z, z + 0.04, {top:'#5E6A70', left:'#5E6A70', right:'#525D63'});
    var fb = P(cx, y0 + 0.3, z), ft = P(cx, y0 + 0.3, z + 1.1), fe = P(cx, y0 + 0.9, z + 1.1);
    out += '<path d="M' + fb[0].toFixed(1) + ' ' + fb[1].toFixed(1) + ' L' + ft[0].toFixed(1) + ' ' + ft[1].toFixed(1) + ' Q ' + ft[0].toFixed(1) + ' ' + (ft[1] - 6).toFixed(1) + ' ' + fe[0].toFixed(1) + ' ' + fe[1].toFixed(1) + '" fill="none" stroke="#8E9599" stroke-width="2.4" stroke-linecap="round"/>';
  } else if (k === 'prep-station'){
    out += box(x0 + 0.2, y0 + 0.3, x1 - 0.2, y1 - 0.3, z, z + 0.08, {top:'#C9A26E', left:'#B08A58', right:'#9A774A'});
  } else if (k === 'warming-drawer'){ frontPanel('drawers');
  } else if (k === 'kegerator' || k === 'wine-fridge'){ frontPanel('glass');
  } else if (k === 'drop-in-cooler' || k === 'cocktail-station'){
    var ix0 = x0 + 0.12, ix1 = x1 - 0.12, iy0 = y0 + 0.12, iy1 = y1 - 0.12;
    out += '<polygon points="' + pts([P(ix0 - 0.08, iy0 - 0.08, z + 0.02), P(ix1 + 0.08, iy0 - 0.08, z + 0.02), P(ix1 + 0.08, iy1 + 0.08, z + 0.02), P(ix0 - 0.08, iy1 + 0.08, z + 0.02)]) + '" fill="#C9CED1" stroke="rgba(31,26,22,.3)" stroke-width=".6"/>';
    var bx1 = k === 'cocktail-station' ? ix0 + (ix1 - ix0) * 0.55 : ix1;
    out += '<polygon points="' + pts([P(ix0, iy0, z + 0.03), P(bx1, iy0, z + 0.03), P(bx1, iy1, z + 0.03), P(ix0, iy1, z + 0.03)]) + '" fill="#8FB4C9" stroke="#5E8499" stroke-width=".6"/>';
    // ice cubes
    for (var ic = 0; ic < 5; ic++){ var qx = ix0 + 0.15 + ((ic * 0.37) % Math.max(0.2, bx1 - ix0 - 0.4)), qy = iy0 + 0.15 + ((ic * 0.53) % Math.max(0.2, iy1 - iy0 - 0.4)); var qc = P(qx, qy, z + 0.12); out += '<rect x="' + (qc[0] - 3).toFixed(1) + '" y="' + (qc[1] - 2.5).toFixed(1) + '" width="6" height="4.5" rx="1" fill="#EAF4F8" stroke="#A9C7D6" stroke-width=".5"/>'; }
    if (k === 'cocktail-station'){
      ['#3E6B4A', '#A9482B', '#C9A24A'].forEach(function(col, bi){ var bxp = bx1 + 0.2 + bi * 0.28, byp = iy0 + 0.35 + (bi % 2) * 0.6; if (bxp > ix1 - 0.1) return; out += box(bxp, byp, bxp + 0.2, byp + 0.2, z + 0.03, z + 0.75, {top:'#E8E2D6', left: col, right: shade(col, 0.85)}); });
    }
    frontPanel(k === 'cocktail-station' ? 'drawers' : 'door');
  } else if (k === 'outdoor-refrigerator'){ frontPanel('fridge');
  } else if (k === 'beverage-center'){ frontPanel('glass');
  } else if (k === 'ice-maker'){ frontPanel('fridge');
  } else if (k === 'storage-drawers-and-doors'){ frontPanel('drawers');
  } else if (k === 'trash-pull-out' || k === 'paper-towel-drawer'){ frontPanel('door');
  }
  return {svg: out, front: true};
}

function runSVG(r, s, clad, top){
  var out = '';
  var cc = {top: clad.top, left: clad.left, right: clad.right};
  var isSteel = s.framing === 'modular-kit';
  if (isSteel) cc = {top:'#4A4E50', left:'#3E4244', right:'#313537'};
  out += box(r.x0, r.y0, r.x1, r.y1, 0, CH, cc);
  if (!isSteel){
    var joint = shade(clad.right, 0.78), jointL = shade(clad.left, 0.8);
    out += facePattern(clad.id, r.x0, r.x1, r.y1, 0, CH, jointL, 'x');
    out += facePattern(clad.id, r.y0, r.y1, r.x1, 0, CH, joint, 'y');
  } else {
    // modular kit: panel seams + stainless doors
    for (var u = r.x0 + 2; u < r.x1 - 0.2; u += 2){ var a = P(u, r.y1, 0.1), b = P(u, r.y1, CH - 0.1); out += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#5C6164" stroke-width=".8"/>'; }
  }
  // toe kick
  var tk = '';
  // countertop with overhang
  var ov = 0.12, bov = (s.bar && r.axis === 'x') ? 1.0 : 0;
  var tx0 = r.x0 - ov, tx1 = r.x1 + ov, ty0 = r.y0 - ov - (s.bar && r.island ? 0 : 0), ty1 = r.y1 + ov + bov;
  if (s.bar && r.axis === 'y'){ tx1 = r.x1 + ov + 1.0; }
  var tc = {top: top.top, left: top.left, right: top.right};
  out += box(tx0, ty0, tx1, ty1, CH, CH + CT, tc);
  if (top.id === 'butcher-block' || top.id === 'tile'){
    var lc = shade(top.top, 0.86);
    for (var g = tx0 + 0.4; g < tx1; g += 0.4){ var p1 = P(g, ty0, CH + CT), p2 = P(g, ty1, CH + CT); out += '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="' + lc + '" stroke-width=".8"/>'; }
    if (top.id === 'tile') for (var g2 = ty0 + 0.4; g2 < ty1; g2 += 0.4){ var q1 = P(tx0, g2, CH + CT), q2 = P(tx1, g2, CH + CT); out += '<line x1="' + q1[0].toFixed(1) + '" y1="' + q1[1].toFixed(1) + '" x2="' + q2[0].toFixed(1) + '" y2="' + q2[1].toFixed(1) + '" stroke="' + lc + '" stroke-width=".8"/>'; }
  }
  if (top.speck){
    var n = Math.round((tx1 - tx0) * (ty1 - ty0) * 1.6);
    for (var i = 0; i < n; i++){ var sx = tx0 + ((i * 0.618034) % 1) * (tx1 - tx0), sy = ty0 + ((i * 0.381966 + 0.17) % 1) * (ty1 - ty0); var pp = P(sx, sy, CH + CT); out += '<circle cx="' + pp[0].toFixed(1) + '" cy="' + pp[1].toFixed(1) + '" r="1.1" fill="' + (i % 2 ? top.speck : shade(top.top, 0.7)) + '" opacity=".7"/>'; }
  }
  r._top = {x0:tx0, y0:ty0, x1:tx1, y1:ty1};
  return out;
}

function stoolsSVG(s, runs){
  if (!s.bar || !s.seats) return '';
  var out = '', n = s.seats, placed = 0;
  // seat along the bar side of horizontal runs first
  var hosts = runs.filter(function(r){ return r.axis === 'x'; }).concat(runs.filter(function(r){ return r.axis === 'y'; }));
  var spots = [];
  hosts.forEach(function(r){
    if (r.axis === 'x'){ var L = r.x1 - r.x0; var cap = Math.max(1, Math.floor(L / 2)); for (var i = 0; i < cap; i++) spots.push({x: r.x0 + L*(i + 0.5)/cap, y: r._top.y1 + 0.75, r:r}); }
    else { var L2 = r.y1 - r.y0 - D; var cap2 = Math.max(1, Math.floor(L2 / 2)); for (var j = 0; j < cap2; j++) spots.push({x: r._top.x1 + 0.75, y: r.y0 + D + L2*(j + 0.5)/cap2, r:r}); }
  });
  for (var k = 0; k < Math.min(n, spots.length); k++){
    var sp = spots[k];
    var b = P(sp.x, sp.y, 0), t = P(sp.x, sp.y, 2.3);
    out += '<ellipse cx="' + b[0].toFixed(1) + '" cy="' + b[1].toFixed(1) + '" rx="9" ry="4" fill="rgba(31,26,22,.12)"/>';
    [[-0.45,-0.45],[0.45,-0.45],[-0.45,0.45],[0.45,0.45]].forEach(function(o){ var a = P(sp.x + o[0], sp.y + o[1], 0), c = P(sp.x + o[0]*0.8, sp.y + o[1]*0.8, 2.2); out += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + c[0].toFixed(1) + '" y2="' + c[1].toFixed(1) + '" stroke="#5B4636" stroke-width="1.8"/>'; });
    out += '<ellipse cx="' + t[0].toFixed(1) + '" cy="' + t[1].toFixed(1) + '" rx="' + (0.72*SCALE).toFixed(1) + '" ry="' + (0.4*SCALE).toFixed(1) + '" fill="#8A5E3C" stroke="#5B4636" stroke-width=".8"/>';
    out += '<ellipse cx="' + t[0].toFixed(1) + '" cy="' + (t[1] - 1.5).toFixed(1) + '" rx="' + (0.66*SCALE).toFixed(1) + '" ry="' + (0.36*SCALE).toFixed(1) + '" fill="#A0724B"/>';
  }
  return out;
}

function shelterSVG(s, runs, part){
  if (s.cover === 'open') return '';
  var b = bounds(runs), out = '';
  var x0 = b.x0 - 1.2, x1 = b.x1 + 1.2, y0 = b.y0 - 1.2, y1 = b.y1 + 1.6 + (s.bar ? 1 : 0);
  var H = 8.2;
  var post = {top:'#8A6A4A', left:'#7A5B3D', right:'#644A31'};
  var posts = [[x0, y0],[x1 - 0.45, y0],[x0, y1 - 0.45],[x1 - 0.45, y1 - 0.45]];
  function postSVG(p){ return box(p[0], p[1], p[0] + 0.45, p[1] + 0.45, 0, H, post); }
  if (part === 'back'){ out += postSVG(posts[0]) + postSVG(posts[1]) + postSVG(posts[2]); }
  if (part === 'front'){ out += postSVG(posts[3]); }
  if (part === 'roof'){
    var zr = H;
    // beams around
    var beam = {top:'#8A6A4A', left:'#7A5B3D', right:'#644A31'};
    if (s.cover === 'pergola'){
      out += box(x0 - 0.3, y0, x1 + 0.3, y0 + 0.35, zr, zr + 0.5, beam);
      out += box(x0 - 0.3, y1 - 0.35, x1 + 0.3, y1, zr, zr + 0.5, beam);
      out += box(x0, y0, x0 + 0.35, y1, zr, zr + 0.45, beam);
      out += box(x1 - 0.35, y0, x1, y1, zr, zr + 0.45, beam);
      var slats = '';
      for (var u = x0 + 0.4; u < x1 - 0.3; u += 0.9){ slats += box(u, y0 - 0.5, u + 0.18, y1 + 0.5, zr + 0.5, zr + 0.72, {top:'#A07B55', left:'#8C6A48', right:'#76583A'}); }
      out += slats;
    } else {
      var roofC = s.cover === 'louvered' ? {top:'#E6E1D8', left:'#CFC8BC', right:'#B8B0A3'} : {top:'#5B514A', left:'#4A423C', right:'#3B342F'};
      out += box(x0 - 0.4, y0 - 0.4, x1 + 0.4, y1 + 0.4, zr, zr + 0.55, roofC);
      if (s.cover === 'louvered'){
        for (var v = y0 - 0.2; v < y1 + 0.3; v += 0.62){ var a = P(x0 - 0.4, v, zr + 0.56), c = P(x1 + 0.4, v, zr + 0.56); out += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + c[0].toFixed(1) + '" y2="' + c[1].toFixed(1) + '" stroke="#8E877B" stroke-width="2.2"/>'; var a5 = P(x0 - 0.4, v + 0.22, zr + 0.56), c5 = P(x1 + 0.4, v + 0.22, zr + 0.56); out += '<line x1="' + a5[0].toFixed(1) + '" y1="' + a5[1].toFixed(1) + '" x2="' + c5[0].toFixed(1) + '" y2="' + c5[1].toFixed(1) + '" stroke="#F7F3EC" stroke-width="1.4"/>'; }
      } else {
        for (var v2 = y0 - 0.2; v2 < y1 + 0.3; v2 += 0.7){ var a2 = P(x0 - 0.4, v2, zr + 0.55), c2 = P(x1 + 0.4, v2, zr + 0.55); out += '<line x1="' + a2[0].toFixed(1) + '" y1="' + a2[1].toFixed(1) + '" x2="' + c2[0].toFixed(1) + '" y2="' + c2[1].toFixed(1) + '" stroke="#6B605A" stroke-width="1"/>'; }
      }
    }
    if (s.comfort.indexOf('lighting') >= 0){
      // warm glow strip under the roof edge
      var g1 = P(x0, y1, H - 0.05), g2 = P(x1, y1, H - 0.05);
      out += '<line x1="' + g1[0].toFixed(1) + '" y1="' + g1[1].toFixed(1) + '" x2="' + g2[0].toFixed(1) + '" y2="' + g2[1].toFixed(1) + '" stroke="#F2C66D" stroke-width="3" stroke-linecap="round" opacity=".95"/>';
    }
  }
  return out;
}

function extrasSVG(s, runs, part){
  var b = bounds(runs), out = '';
  if (part === 'hood' && s.comfort.indexOf('vent-hood') >= 0 && s.cover !== 'open'){
    // hood over the grill: find grill position roughly center of the main run
    var r = runs[runs.length - 1];
    var cx = (r.x0 + r.x1) / 2, y0 = r.y0 + 0.2, y1 = r.y1 - 0.2;
    out += box(cx - 1.8, y0, cx + 1.8, y1, 5.2, 6.1, {top:'#D5D9DB', left:'#B7BDC0', right:'#9BA1A5'});
    out += box(cx - 0.6, (y0+y1)/2 - 0.5, cx + 0.6, (y0+y1)/2 + 0.5, 6.1, 8.2, {top:'#C3C8CB', left:'#AEB4B7', right:'#959BA0'});
  }
  if (part === 'ground'){
    if (s.comfort.indexOf('patio-heater') >= 0){
      var hx = b.x0 - 1.8, hy = b.y1 + 1.4;
      var c0 = P(hx, hy, 0), c1 = P(hx, hy, 6.6);
      out += '<ellipse cx="' + c0[0].toFixed(1) + '" cy="' + c0[1].toFixed(1) + '" rx="12" ry="5" fill="#6B625A"/>';
      out += '<line x1="' + c0[0].toFixed(1) + '" y1="' + c0[1].toFixed(1) + '" x2="' + c1[0].toFixed(1) + '" y2="' + c1[1].toFixed(1) + '" stroke="#8C9296" stroke-width="2.5"/>';
      out += '<ellipse cx="' + c1[0].toFixed(1) + '" cy="' + c1[1].toFixed(1) + '" rx="22" ry="7" fill="#B9BEC1" stroke="#8C9296" stroke-width=".8"/>';
      out += '<ellipse cx="' + c1[0].toFixed(1) + '" cy="' + (c1[1] + 4).toFixed(1) + '" rx="9" ry="3" fill="#E5873A" opacity=".85"/>';
    }
    if (s.comfort.indexOf('fire-pit-cooking-table') >= 0){
      var fx0 = b.x1 + 2.2, fy0 = b.y0 + 0.5;
      out += box(fx0, fy0, fx0 + 3.2, fy0 + 2.2, 0, 1.5, {top:'#8E847A', left:'#7C736A', right:'#6A625A'});
      var fc = P(fx0 + 1.6, fy0 + 1.1, 1.5);
      out += '<ellipse cx="' + fc[0].toFixed(1) + '" cy="' + fc[1].toFixed(1) + '" rx="14" ry="7" fill="#3A302A"/>';
      out += '<path d="M' + fc[0].toFixed(1) + ' ' + (fc[1] - 22).toFixed(1) + ' C ' + (fc[0] - 8).toFixed(1) + ' ' + (fc[1] - 10).toFixed(1) + ', ' + (fc[0] - 6).toFixed(1) + ' ' + (fc[1] + 2).toFixed(1) + ', ' + fc[0].toFixed(1) + ' ' + (fc[1] + 2).toFixed(1) + ' C ' + (fc[0] + 7).toFixed(1) + ' ' + (fc[1] + 1).toFixed(1) + ', ' + (fc[0] + 8).toFixed(1) + ' ' + (fc[1] - 10).toFixed(1) + ', ' + fc[0].toFixed(1) + ' ' + (fc[1] - 22).toFixed(1) + ' Z" fill="#E5873A"/>';
      out += '<path d="M' + fc[0].toFixed(1) + ' ' + (fc[1] - 12).toFixed(1) + ' C ' + (fc[0] - 4).toFixed(1) + ' ' + (fc[1] - 6).toFixed(1) + ', ' + (fc[0] - 3).toFixed(1) + ' ' + (fc[1] + 1).toFixed(1) + ', ' + fc[0].toFixed(1) + ' ' + (fc[1] + 1).toFixed(1) + ' C ' + (fc[0] + 3).toFixed(1) + ' ' + (fc[1]).toFixed(1) + ', ' + (fc[0] + 4).toFixed(1) + ' ' + (fc[1] - 6).toFixed(1) + ', ' + fc[0].toFixed(1) + ' ' + (fc[1] - 12).toFixed(1) + ' Z" fill="#F2C66D"/>';
    }
  }
  if (part === 'led' && s.comfort.indexOf('lighting') >= 0){
    runs.forEach(function(r){
      var a = P(r.x0 + 0.1, r.y1 + 0.02, 0.18), c = P(r.x1 - 0.1, r.y1 + 0.02, 0.18);
      out += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + c[0].toFixed(1) + '" y2="' + c[1].toFixed(1) + '" stroke="#F2C66D" stroke-width="2.5" opacity=".9"/>';
      var a2 = P(r.x1 + 0.02, r.y0 + 0.1, 0.18), c2 = P(r.x1 + 0.02, r.y1 - 0.1, 0.18);
      out += '<line x1="' + a2[0].toFixed(1) + '" y1="' + a2[1].toFixed(1) + '" x2="' + c2[0].toFixed(1) + '" y2="' + c2[1].toFixed(1) + '" stroke="#F2C66D" stroke-width="2.5" opacity=".9"/>';
    });
  }
  return out;
}

var uid = 0;
function upgradesSVG(s, runs){
  var out = '', b = bounds(runs), has = function(id){ return s.comfort.indexOf(id) >= 0; };
  var covered = s.cover !== 'open';
  var sx0 = b.x0 - 1.2, sx1 = b.x1 + 1.2, sy0 = b.y0 - 1.2;
  var zr = 8.2;
  // mounting plane: the back beam (y = sy0) when covered, else a slim stand behind the back run
  var tvZ1 = covered ? zr - 0.05 : 7.4, tvZ0 = tvZ1 - 2.1;
  var cxm = (b.x0 + b.x1) / 2;
  if (has('outdoor-tv')){
    var tx0 = cxm - 1.7, tx1 = cxm + 1.7, ty = covered ? sy0 + 0.36 : b.y0 - 0.35;
    if (!covered){
      var sb = P(cxm, ty + 0.1, 0), st = P(cxm, ty + 0.1, tvZ0);
      out += '<line x1="' + sb[0].toFixed(1) + '" y1="' + sb[1].toFixed(1) + '" x2="' + st[0].toFixed(1) + '" y2="' + st[1].toFixed(1) + '" stroke="#4A4642" stroke-width="3"/>';
      out += '<ellipse cx="' + sb[0].toFixed(1) + '" cy="' + sb[1].toFixed(1) + '" rx="12" ry="4.5" fill="#4A4642"/>';
    } else {
      var mh = P(cxm, ty, zr - 0.02), mb = P(cxm, ty, tvZ1);
      out += '<line x1="' + mh[0].toFixed(1) + '" y1="' + mh[1].toFixed(1) + '" x2="' + mb[0].toFixed(1) + '" y2="' + mb[1].toFixed(1) + '" stroke="#3A3D3F" stroke-width="3"/>';
    }
    // TV: box thin in y, screen on the +y (front) face
    out += box(tx0 - 0.08, ty - 0.12, tx1 + 0.08, ty + 0.06, tvZ0 - 0.08, tvZ1 + 0.08, {top:'#3A3D3F', left:'#2B2E30', right:'#232628'});
    var s1 = P(tx0, ty + 0.07, tvZ1), s2 = P(tx1, ty + 0.07, tvZ1), s3 = P(tx1, ty + 0.07, tvZ0), s4 = P(tx0, ty + 0.07, tvZ0);
    out += '<polygon points="' + pts([s1, s2, s3, s4]) + '" fill="#1E3A4C"/>';
    out += '<polygon points="' + pts([s1, [(s1[0] + s2[0]) / 2, (s1[1] + s2[1]) / 2], [(s4[0] + s3[0]) / 2, (s4[1] + s3[1]) / 2], s4]) + '" fill="#3E7C8C" opacity=".8"/>';
    out += '<polygon points="' + pts([s1, s2, s3, s4]) + '" fill="none" stroke="#0F1416" stroke-width="1.2"/>';
  }
  if (covered && has('overhead-infrared-heater')){
    var hx0 = sx0 + 0.8, hx1 = hx0 + 3.2, hy = sy0 + 0.6;
    out += box(hx0, hy, hx1, hy + 0.5, zr - 0.55, zr - 0.25, {top:'#4A4642', left:'#3A3733', right:'#2E2B28'});
    var g1 = P(hx0 + 0.15, hy + 0.5, zr - 0.5), g2 = P(hx1 - 0.15, hy + 0.5, zr - 0.5);
    out += '<line x1="' + g1[0].toFixed(1) + '" y1="' + g1[1].toFixed(1) + '" x2="' + g2[0].toFixed(1) + '" y2="' + g2[1].toFixed(1) + '" stroke="#E5873A" stroke-width="3.5" stroke-linecap="round"/>';
  }
  if (covered && has('ceiling-fans')){
    var fx = cxm + (has('outdoor-tv') ? 0 : 0), fy = (sy0 + b.y1) / 2 + 0.6;
    if (has('outdoor-tv')) fx = b.x0 + (b.x1 - b.x0) * 0.22;
    var rod0 = P(fx, fy, zr), rod1 = P(fx, fy, zr - 1.1);
    out += '<line x1="' + rod0[0].toFixed(1) + '" y1="' + rod0[1].toFixed(1) + '" x2="' + rod1[0].toFixed(1) + '" y2="' + rod1[1].toFixed(1) + '" stroke="#5B514A" stroke-width="2"/>';
    out += '<ellipse cx="' + rod1[0].toFixed(1) + '" cy="' + rod1[1].toFixed(1) + '" rx="' + (1.9 * SCALE).toFixed(1) + '" ry="' + (0.62 * SCALE).toFixed(1) + '" fill="none" stroke="#7A5B3D" stroke-width="2.2" opacity=".9"/>';
    out += '<circle cx="' + rod1[0].toFixed(1) + '" cy="' + rod1[1].toFixed(1) + '" r="4" fill="#5B4636"/>';
  }
  if (covered && has('misting-system')){
    for (var mi = 0; mi < 5; mi++){ var mx = sx0 + 0.6 + (sx1 - sx0 - 1.2) * mi / 4; var m0 = P(mx, sy0 + 1.0, zr - 0.05), m1 = P(mx, sy0 + 1.25, zr - 1.0);
      out += '<circle cx="' + m0[0].toFixed(1) + '" cy="' + m0[1].toFixed(1) + '" r="1.8" fill="#6E8C99"/>';
      out += '<line x1="' + m0[0].toFixed(1) + '" y1="' + (m0[1] + 3).toFixed(1) + '" x2="' + m1[0].toFixed(1) + '" y2="' + m1[1].toFixed(1) + '" stroke="#9CC3D4" stroke-width="1.4" stroke-dasharray="1.5 2.5"/>'; }
  }
  if (has('outdoor-audio')){
    // small speakers at the two back corners (on posts when covered)
    [[sx0 + 0.05, sy0 + 0.05], [sx1 - 0.5, sy0 + 0.05]].forEach(function(pp){
      if (covered){ out += box(pp[0] - 0.1, pp[1] + 0.46, pp[0] + 0.55, pp[1] + 0.8, 6.3, 7.3, {top:'#3A3D3F', left:'#2B2E30', right:'#232628'}); }
      else { out += box(pp[0], b.y0 - 0.9, pp[0] + 0.7, b.y0 - 0.35, 0, 1.0, {top:'#3A3D3F', left:'#2B2E30', right:'#232628'}); }
    });
  }
  return out;
}

function renderScene(s, opts){
  opts = opts || {};
  var id = 'sc' + (++uid);
  var runs = geometry(s);
  var clad = byId(CLAD, s.clad), top = Object.assign({id:s.top}, byId(TOPS, s.top)), patio = byId(PATIO, s.patio);
  var b = bounds(runs);
  var padL = 2.6, padR = 2.6, padB = 2.4, padT = 2.2;
  if (s.comfort.indexOf('patio-heater') >= 0) padL += 1.2;
  if (s.comfort.indexOf('fire-pit-cooking-table') >= 0) padR += 4.2;
  if (s.bar && s.seats) padB += 1.2;
  var px0 = b.x0 - padL, px1 = b.x1 + padR, py0 = b.y0 - padT, py1 = b.y1 + padB;
  if (s.cover !== 'open'){ px0 = Math.min(px0, b.x0 - 1.6); py0 = Math.min(py0, b.y0 - 1.6); px1 = Math.max(px1, b.x1 + 1.6); py1 = Math.max(py1, b.y1 + 2.2 + (s.bar ? 1 : 0)); }
  var svg = '';
  // patio slab
  var pc = {top: patio.fill, left: shade(patio.fill, 0.86), right: shade(patio.fill, 0.76)};
  svg += box(px0, py0, px1, py1, -0.35, 0, pc, {stroke:'rgba(31,26,22,.12)'});
  var pl = '';
  if (patio.id === 'pavers'){
    for (var u = px0 + 1; u < px1; u += 1){ var a = P(u, py0, 0), c = P(u, py1, 0); pl += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + c[0].toFixed(1) + '" y2="' + c[1].toFixed(1) + '" stroke="' + patio.line + '" stroke-width=".8"/>'; }
    for (var v = py0 + 0.5; v < py1; v += 0.5){ var a2 = P(px0, v, 0), c2 = P(px1, v, 0); pl += '<line x1="' + a2[0].toFixed(1) + '" y1="' + a2[1].toFixed(1) + '" x2="' + c2[0].toFixed(1) + '" y2="' + c2[1].toFixed(1) + '" stroke="' + patio.line + '" stroke-width=".8"/>'; }
  } else if (patio.id === 'deck'){
    for (var v3 = py0 + 0.45; v3 < py1; v3 += 0.45){ var a3 = P(px0, v3, 0), c3 = P(px1, v3, 0); pl += '<line x1="' + a3[0].toFixed(1) + '" y1="' + a3[1].toFixed(1) + '" x2="' + c3[0].toFixed(1) + '" y2="' + c3[1].toFixed(1) + '" stroke="' + patio.line + '" stroke-width="1"/>'; }
  } else if (patio.id === 'flagstone'){
    for (var i = 0; i < 26; i++){ var sx = px0 + ((i * 0.618034) % 1) * (px1 - px0 - 1.2), sy = py0 + ((i * 0.414214 + 0.3) % 1) * (py1 - py0 - 1); var w = 0.8 + (i % 3) * 0.25, h = 0.6 + (i % 2) * 0.3;
      pl += '<polygon points="' + pts([P(sx, sy, 0), P(sx + w, sy + 0.05, 0), P(sx + w + 0.1, sy + h, 0), P(sx - 0.05, sy + h - 0.05, 0)]) + '" fill="none" stroke="' + patio.line + '" stroke-width=".9"/>'; }
  } else {
    for (var u4 = px0 + 4; u4 < px1; u4 += 4){ var a4 = P(u4, py0, 0), c4 = P(u4, py1, 0); pl += '<line x1="' + a4[0].toFixed(1) + '" y1="' + a4[1].toFixed(1) + '" x2="' + c4[0].toFixed(1) + '" y2="' + c4[1].toFixed(1) + '" stroke="' + patio.line + '" stroke-width=".8"/>'; }
  }
  var corners = [P(px0, py0, 0), P(px1, py0, 0), P(px1, py1, 0), P(px0, py1, 0)];
  svg += '<clipPath id="' + id + '"><polygon points="' + pts(corners) + '"/></clipPath><g clip-path="url(#' + id + ')">' + pl + '</g>';
  // plants in back corners for life
  function plant(x, y, sc){ var p = P(x, y, 0); var o = '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + (p[1] + 2).toFixed(1) + '" rx="' + (12*sc) + '" ry="' + (5*sc) + '" fill="rgba(31,26,22,.12)"/>';
    o += '<path d="M' + (p[0] - 9*sc).toFixed(1) + ' ' + p[1].toFixed(1) + ' L' + (p[0] - 7*sc).toFixed(1) + ' ' + (p[1] - 12*sc).toFixed(1) + ' L' + (p[0] + 7*sc).toFixed(1) + ' ' + (p[1] - 12*sc).toFixed(1) + ' L' + (p[0] + 9*sc).toFixed(1) + ' ' + p[1].toFixed(1) + ' Z" fill="#B5714D"/>';
    [[-6,-16],[0,-24],[6,-16],[-3,-20],[3,-20]].forEach(function(q, k){ o += '<ellipse cx="' + (p[0] + q[0]*sc).toFixed(1) + '" cy="' + (p[1] + q[1]*sc).toFixed(1) + '" rx="' + (6*sc).toFixed(1) + '" ry="' + (10*sc).toFixed(1) + '" fill="' + (k % 2 ? '#4F7156' : '#3E5A44') + '" transform="rotate(' + (q[0]*4) + ' ' + (p[0] + q[0]*sc).toFixed(1) + ' ' + (p[1] + q[1]*sc).toFixed(1) + ')"/>'; });
    return o; }
  if (!opts.thumb){ svg += plant(px0 + 1.1, py0 + 1.1, 1); }

  svg += shelterSVG(s, runs, 'back');
  svg += extrasSVG(s, runs, 'ground');
  // runs: painter order by (x0 + y0)
  var sorted = runs.slice().sort(function(a, c){ return (a.x0 + a.y0) - (c.x0 + c.y0); });
  // shadow under runs
  runs.forEach(function(r){ svg += '<polygon points="' + pts([P(r.x0 + 0.3, r.y0 + 0.3, 0.01), P(r.x1 + 0.5, r.y0 + 0.3, 0.01), P(r.x1 + 0.5, r.y1 + 0.5, 0.01), P(r.x0 + 0.3, r.y1 + 0.5, 0.01)]) + '" fill="rgba(31,26,22,.10)"/>'; });
  var placed = placeItems(s, runs);
  sorted.forEach(function(r){
    svg += runSVG(r, s, clad, top);
    placed.filter(function(p){ return p.run === r; }).forEach(function(p){ svg += applianceSVG(p, s, top).svg; });
    svg += extrasSVG(s, runs, 'led');
  });
  svg += stoolsSVG(s, runs);
  svg += extrasSVG(s, runs, 'hood');
  svg += shelterSVG(s, runs, 'front');
  svg += shelterSVG(s, runs, 'roof');
  if (!opts.thumb || true) svg += upgradesSVG(s, runs);

  // compute viewBox from extents
  var maxZ = s.cover !== 'open' ? 9.2 : 5.2;
  var ex = [P(px0, py0, 0), P(px1, py0, 0), P(px1, py1, 0), P(px0, py1, 0), P(px0, py0, -0.35), P(px1, py1, -0.35), P(px0, py1, -0.35), P(px1, py0, maxZ), P(px0, py0, maxZ), P(px1, py1, maxZ), P(px0, py1, maxZ)];
  var xs = ex.map(function(p){ return p[0]; }), ys = ex.map(function(p){ return p[1]; });
  var minX = Math.min.apply(null, xs) - 10, maxX = Math.max.apply(null, xs) + 10, minY = Math.min.apply(null, ys) - 10, maxY = Math.max.apply(null, ys) + 10;
  var label = byId(LAYOUTS, s.layout).name + ' outdoor kitchen, ' + s.ft + ' ft, ' + clad.name.toLowerCase() + ' cladding, ' + top.name.toLowerCase() + ' countertop';
  return '<svg viewBox="' + minX.toFixed(0) + ' ' + minY.toFixed(0) + ' ' + (maxX - minX).toFixed(0) + ' ' + (maxY - minY).toFixed(0) + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + esc(label) + '">' + svg + '</svg>';
}

/* ---------- configurator UI ---------- */
function optBtn(label, on, attrs, extra){
  var shown = extra && extra.short ? extra.short : label;
  var aria = extra && extra.short && extra.short !== label ? ' aria-label="' + esc(label) + '"' : '';
  var quote = extra && extra.q ? '<span class="q" title="' + esc(extra.q) + '">Get quote</span>' : '';
  return '<button type="button" class="opt' + (extra && extra.tog ? ' tog' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + aria + ' ' + attrs + '>' +
    (extra && extra.tog ? '<span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg></span>' : '') +
    (extra && extra.sw ? '<span class="sw" style="background:' + extra.sw + '"></span>' : '') +
    (extra && extra.lp ? extra.lp : '') +
    '<span>' + esc(shown) + '</span>' + quote + '</button>';
}
function priceTag(id){ return T.items[id] ? null : 'Get a quote'; }
function layoutIcon(l){
  return '<svg class="lp" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">' + (l.rect ? '<rect x="5" y="7" width="22" height="10" rx="1.5"/>' : '<path d="' + l.path + '"/>') + '</svg>';
}
function group(title, small, inner){ return '<div class="grp"><div class="grp-h"><b>' + title + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</div>' + inner + '</div>'; }

function isOn(s, list, id){
  if (id === 'pizza') return s.cook.indexOf('wood-fired-pizza-oven') >= 0 || s.cook.indexOf('gas-pizza-oven') >= 0;
  if (id === 'bar-stools') return s.bar && s.seats > 0;
  return s[list].indexOf(id) >= 0;
}
function itemChip(s, list, id){
  var c = byId(list === 'cook' ? COOK : list === 'store' ? STORE : COMFORT, id);
  var attr = list === 'cook' ? 'data-cook' : list === 'store' ? 'data-store' : 'data-comfort';
  var q = (c.unpriced || (c.id !== 'pizza' && !T.items[c.id])) ? 'Get a quote' : null;
  return optBtn(c.name, isOn(s, list, id), attr + '="' + id + '"', {tog:true, q:q, short:c.short});
}
function chips(s, list, ids){ return '<div class="opts">' + ids.map(function(id){ return itemChip(s, list, id); }).join('') + '</div>'; }
function moreBlock(s, key, list, ids, extra){
  var n = ids.length;
  var sel = ids.filter(function(id){ return isOn(s, list, id); }).length;
  var inner = '<div class="opts">' + ids.map(function(id){ return itemChip(s, list, id); }).join('') + (extra || '') + '</div>';
  return '<details class="more" data-more="' + key + '"' + (moreOpen[key] ? ' open' : '') + '><summary aria-label="More appliances and upgrades, ' + n + ' more"><span>More upgrades</span>' +
    (sel ? '<span class="sel">' + sel + ' selected</span>' : '') +
    '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary>' + inner + '</details>';
}

function panelHTML(s){
  var h = '';
  var t = byId(TABS, tab);
  h += '<div class="p-head"><h3>' + t.title + '</h3><span class="p-pillar">' + t.pillar + '</span></div>';
  if (tab === 'layout'){
    h += group('Layout', 'Pick a shape', '<div class="opts">' + LAYOUTS.map(function(l){ return optBtn(l.name, s.layout === l.id, 'data-set="layout" data-val="' + l.id + '"', {lp: layoutIcon(l), short:l.short}); }).join('') + '</div>');
    h += group('Linear footage', 'Total counter run', '<div class="slider"><input type="range" min="6" max="30" step="1" value="' + s.ft + '" id="ftRange" aria-label="Linear footage in feet"><output>' + s.ft + ' ft</output></div><div class="ticks"><span>6 ft</span><span>30 ft</span></div>');
    h += '<div class="grp"><div class="rowline"><div><b style="font:650 14px/1.2 var(--sans)">Bar overhang</b></div><button type="button" class="switch" style="width:auto;gap:12px" aria-pressed="' + s.bar + '" data-toggle="bar"><span class="st"></span></button></div></div>';
    if (s.bar) h += group('Seating', '0–8 stools', '<div class="stepper"><button type="button" data-step="-1" aria-label="Fewer stools">−</button><output aria-live="polite">' + s.seats + '</output><button type="button" data-step="1" aria-label="More stools">+</button></div>');
  } else if (tab === 'finishes'){
    h += group('Framing', 'Inside the island', '<div class="opts">' + FRAMING.map(function(f){ var priced = f.id === 'concrete-block'; return optBtn(f.name, s.framing === f.id, 'data-set="framing" data-val="' + f.id + '"', priced ? {short:f.short} : {q:'Get a quote', short:f.short}); }).join('') + '</div>');
    h += group('Exterior cladding', '', '<div class="opts">' + CLAD.map(function(c){ return optBtn(c.name, s.clad === c.id, 'data-set="clad" data-val="' + c.id + '"', {sw:c.left, q:'Get a quote', short:c.short}); }).join('') + '</div>');
    h += group('Countertop', '', '<div class="opts">' + TOPS.map(function(c){ var priced = !!(T.countertops[c.id] && T.materials[T.countertops[c.id].material]); return optBtn(c.name, s.top === c.id, 'data-set="top" data-val="' + c.id + '"', priced ? {sw:c.top, short:c.short} : {sw:c.top, q:'Get a quote', short:c.short}); }).join('') + '</div>');
    h += group('Patio base', 'Underfoot', '<div class="opts">' + PATIO.map(function(c){ return optBtn(c.name, s.patio === c.id, 'data-set="patio" data-val="' + c.id + '"', {sw:c.fill, q:'Get a quote', short:c.short}); }).join('') + '</div>');
    h += '<p class="hint">Finishes without a sourced price yet show “Get a quote” and are listed beside your range, never guessed.</p>';
  } else if (tab === 'cooking'){
    h += chips(s, 'cook', COOK.filter(function(c){ return COOK_MORE.indexOf(c.id) < 0; }).map(function(c){ return c.id; }));
    if (s.cook.indexOf('built-in-gas-grill') >= 0) h += '<div class="grp" style="margin-top:12px"><div class="grp-h"><b>Grill size</b></div><div class="seg" role="group" aria-label="Grill size">' + ['30','36','42'].map(function(z){ return '<button type="button" data-grill="' + z + '" aria-pressed="' + (s.grill === z) + '">' + z + '″</button>'; }).join('') + '</div><p class="hint">One sourced range covers built-in grills; size changes the drawing.</p></div>';
    if (s.cook.indexOf('wood-fired-pizza-oven') >= 0 || s.cook.indexOf('gas-pizza-oven') >= 0) h += '<div class="grp" style="margin-top:12px"><div class="grp-h"><b>Pizza oven fuel</b></div><div class="seg" role="group" aria-label="Pizza oven fuel"><button type="button" data-pizza="wood-fired-pizza-oven" aria-pressed="' + (s.cook.indexOf('wood-fired-pizza-oven') >= 0) + '">Wood-fired</button><button type="button" data-pizza="gas-pizza-oven" aria-pressed="' + (s.cook.indexOf('gas-pizza-oven') >= 0) + '">Gas</button></div></div>';
    h += moreBlock(s, 'cooking', 'cook', COOK_MORE);
  } else if (tab === 'storage'){
    h += chips(s, 'store', STORE_POPULAR);
    h += moreBlock(s, 'storage', 'store', STORE_MORE);
  } else if (tab === 'comfort'){
    h += group('Shelter', '', '<div class="opts">' + COVERS.map(function(c){ return optBtn(c.name, s.cover === c.id, 'data-set="cover" data-val="' + c.id + '"', {short:c.short}); }).join('') + '</div>');
    var stools = s.bar ? optBtn('Bar stools', s.seats > 0, 'data-jump-tab="layout"', {tog:true}) : '';
    h += group('Comfort & upgrades', '', '<div class="opts">' + COMFORT_POPULAR.slice(0, 2).map(function(id){ return itemChip(s, 'comfort', id); }).join('') + stools +
      COMFORT_POPULAR.slice(2).map(function(id){ return itemChip(s, 'comfort', id); }).join('') + '</div>' + moreBlock(s, 'comfort', 'comfort', COMFORT_MORE));
    h += group('Utilities', '', '<button type="button" class="switch" aria-pressed="' + s.gfci + '" data-toggle="gfci"><span><b>GFCI electrical</b><small>Outdoor circuit and weather-resistant outlets, priced from cable, outlet and electrician time</small></span><span class="st"></span></button>' +
      '<div style="display:grid;gap:6px;margin-top:8px">' +
      (needsGas(s) ? '<div class="ql"><span><b>Gas line</b> · needed for your gas appliances</span><span class="q">Get a quote</span></div>' : '') +
      (needsWater(s) ? '<div class="ql"><span><b>Plumbing &amp; drain</b> · for the sink, ice maker or cocktail station</span><span class="q">Get a quote</span></div>' : '') +
      (!needsGas(s) && !needsWater(s) ? '<p class="hint">Add a gas appliance or a sink to see gas and plumbing here.</p>' : '') + '</div>');
  }
  return h;
}

function badges(s){
  return {
    layout: 1 + (s.bar ? 1 : 0),
    finishes: 4,
    cooking: s.cook.length,
    storage: s.store.length,
    comfort: (s.cover !== 'open' ? 1 : 0) + s.comfort.length + (s.gfci ? 1 : 0)
  };
}

function renderTabs(){
  var bd = badges(S);
  $('#tabs').innerHTML = TABS.map(function(t){
    var pil = t.id === 'finishes' ? 'Design' : (t.id === 'comfort' ? '' : 'Function');
    return '<button type="button" class="tab" role="tab" id="tab-' + t.id + '" aria-selected="' + (tab === t.id) + '" aria-controls="panel" data-tab="' + t.id + '" aria-label="' + t.n + ' ' + (t.aria || t.label) + '">' +
      '<span class="tn">' + t.n + '</span><span class="tl">' + t.label + '</span>' + (bd[t.id] ? '<span class="tb" aria-label="' + bd[t.id] + ' selected">' + bd[t.id] + '</span>' : '') + '</button>';
  }).join('');
  var i = TABS.findIndex(function(t){ return t.id === tab; });
  $('#backBtn').disabled = i === 0;
  var nx = TABS[i + 1];
  $('#nextBtn').textContent = nx ? 'Next →' : 'See cost →';
  $('#nextBtn').setAttribute('aria-label', nx ? 'Next: ' + nx.title : 'See your cost');
}

function renderCost(){
  var e = estimate(S);
  $('#cbVal').textContent = e.total ? span(e.total) : 'Get a quote';
  var quotes = [];
  e.lines.forEach(function(l){ l.quote.forEach(function(q){ if (quotes.indexOf(q) < 0) quotes.push(q); }); });
  $('#cbSub').textContent = 'Priced parts only · prices checked ' + T.checked;
  var show = e.lines.filter(function(l){ return l.key !== 'Patio base' || true; });
  $('#cbLines').innerHTML = show.map(function(l){
    var v = l.range ? span(l.range) : 'Get a quote';
    var extra = l.range && l.quote.length ? ' + quote' : '';
    return '<div class="' + (l.range ? '' : 'q') + '"><span>' + l.key + '</span><span>' + v + extra + '</span></div>';
  }).join('');
  $('#cbNote').innerHTML = '<b>AI-assisted estimate:</b> your choices are matched to dated, cited prices so you can compare designs as you go. “Get a quote” marks parts without a sourced price yet. <a href="/cost-calculator#sources">See sources</a>.';
  $('#dockVal').textContent = e.total ? span(e.total) : 'Get a quote';
  $('#openCalc').href = calcQuery(S);
  renderCta();
}

function renderLegend(){
  var clad = byId(CLAD, S.clad), top = byId(TOPS, S.top), patio = byId(PATIO, S.patio);
  $('#pvLegend').innerHTML = '<span><i style="background:' + clad.left + '"></i>' + esc(clad.name) + '</span><span><i style="background:' + top.top + '"></i>' + esc(top.name) + '</span><span><i style="background:' + patio.fill + '"></i>' + esc(patio.name) + '</span><span><i style="background:#8A6A4A"></i>' + esc(byId(COVERS, S.cover).name) + '</span>';
  $('#pvSum').textContent = byId(LAYOUTS, S.layout).name + ' · ' + S.ft + ' ft' + (S.bar && S.seats ? ' · ' + S.seats + ' seats' : '');
}

function render(keepPanel){
  if (!keepPanel) $('#panel').innerHTML = panelHTML(S);
  renderTabs();
  $('#stage').innerHTML = renderScene(S);
  renderLegend();
  renderCost();
  renderBlocks();
  renderExamples();
  syncUrl();
}

var touched = false;
function stateKey(s){ var c = clone(s); c.arr = c.arr || null; return JSON.stringify(c); }
var DEFAULT_KEY = stateKey(DEFAULT);
function isCustomized(){ return stateKey(S) !== DEFAULT_KEY; }
function syncUrl(){
  if (hooks.preview) return;
  if (!touched && !location.search && !isCustomized()) return;
  touched = true;
  try { history.replaceState(null, '', location.pathname + '?' + toQuery(S) + (location.hash || '')); } catch (e) {}
}

/* CTA copy: "Build Mine" while the design is the untouched default, "Open design" once customized. */
var ARROW = ' <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
/* Mobile dock primary action: same copy rule as the estimate-bar CTA. */
function renderDockCta(){
  var d = $('#dockCost'); if (!d) return;
  var custom = isCustomized();
  d.textContent = custom ? 'Open design' : 'Build Mine';
  d.setAttribute('aria-label', custom ? 'Open my full design: go to your live estimate' : 'Build Mine: go to your live estimate');
  d.dataset.cta = custom ? 'open' : 'build';
}

function renderCta(){
  var a = $('#openCalc'); if (!a) return;
  var custom = isCustomized();
  a.innerHTML = (custom ? 'Open design' : 'Build Mine') + ARROW;
  a.setAttribute('aria-label', custom ? 'Open my full design in the full cost calculator' : 'Build Mine: open this design in the full cost calculator');
  a.dataset.cta = custom ? 'open' : 'build';
  renderDockCta();
}

/* ---------- modular building-block strip ---------- */
var selBlk = null;
var SHORT = {'built-in-gas-grill':'Gas grill', 'kamado':'Kamado', 'pellet-grill':'Pellet grill', 'wood-fired-pizza-oven':'Pizza oven', 'gas-pizza-oven':'Gas oven',
  'flat-top-plancha':'Flat-top griddle', 'side-burner':'Side burner', 'power-burner':'Power burner', 'warming-drawer':'Warming drawer',
  'outdoor-refrigerator':'Outdoor fridge', 'ice-maker':'Ice maker', 'beverage-center':'Beverage center', 'sink-and-faucet':'Sink', 'trash-pull-out':'Trash pull-out',
  'storage-drawers-and-doors':'Storage drawers', 'paper-towel-drawer':'Utensil drawer', 'prep-station':'Prep station', 'kegerator':'Kegerator', 'wine-fridge':'Wine cooler',
  'drop-in-cooler':'Ice bin', 'cocktail-station':'Cocktail station'};
function blockWidthLabel(s, id){ var w = WIDTHS(s)[id] || 2; if (id === 'built-in-gas-grill') return s.grill + '″'; return Math.round((w - 0.3) * 12) + '″'; }
function blockName(s, id){ return SHORT[id] || NAMES[id] || id; }
function arrangementTips(s, A, overflow){
  var tips = [], HOT = ['built-in-gas-grill', 'kamado', 'pellet-grill', 'wood-fired-pizza-oven', 'gas-pizza-oven', 'flat-top-plancha', 'side-burner', 'power-burner'];
  var COLD = ['outdoor-refrigerator', 'ice-maker', 'beverage-center', 'kegerator', 'wine-fridge'];
  if (overflow.length) tips.push('<b>Not enough counter:</b> ' + overflow.map(function(id){ return SHORT[id] || id; }).join(', ') + ' ' + (overflow.length > 1 ? 'need' : 'needs') + ' more counter. Move blocks between runs or add footage.');
  A.arr.forEach(function(r){
    for (var i = 1; i < r.length; i++){
      if ((HOT.indexOf(r[i]) >= 0 && COLD.indexOf(r[i-1]) >= 0) || (COLD.indexOf(r[i]) >= 0 && HOT.indexOf(r[i-1]) >= 0)){
        var cold = COLD.indexOf(r[i]) >= 0 ? r[i] : r[i-1];
        tips.push('<b>Tip:</b> ' + (SHORT[cold] || cold) + ' sits right next to a hot appliance. Leaving a prep or storage block between them keeps the cold unit cooler.');
        return;
      }
    }
  });
  return tips;
}
function renderBlocks(){
  var runs = geometry(S), A = arrangement(S, runs), n = A.defs.length;
  placeItems(S, runs);
  var overflow = placeItems.overflow || [];
  if (selBlk && selectedBlocks(S).indexOf(selBlk) < 0) selBlk = null;
  var flat = [].concat.apply([], A.arr);
  $('#runs').innerHTML = A.defs.map(function(d, i){
    var ids = A.arr[i];
    var blocks = ids.map(function(id){
      var gi = flat.indexOf(id);
      var sel = selBlk === id;
      return '<div class="blk' + (sel ? ' sel' : '') + (overflow.indexOf(id) >= 0 ? ' over-cap' : '') + '" draggable="false" tabindex="0" role="button" data-blk="' + id + '" data-run="' + i + '" aria-pressed="' + sel + '" aria-label="' + esc(blockName(S, id)) + ', ' + esc(d.name) + ', position ' + (ids.indexOf(id) + 1) + ' of ' + ids.length + '. Use arrow keys to move.">' +
        '<span class="grip" aria-hidden="true">⋮⋮</span><span class="bt"><span class="bn">' + esc(blockName(S, id)) + '</span><span class="bw">' + blockWidthLabel(S, id) + '</span></span>' +
        '<span class="mv"><button type="button" data-mv="-1" data-blk="' + id + '" aria-label="Move ' + esc(blockName(S, id)) + ' left"' + (gi === 0 ? ' disabled' : '') + '>←</button><button type="button" data-mv="1" data-blk="' + id + '" aria-label="Move ' + esc(blockName(S, id)) + ' right"' + (gi === flat.length - 1 ? ' disabled' : '') + '>→</button></span></div>';
    }).join('') || '<span class="slot-empty">Drop blocks here</span>';
    return '<div class="run" data-run="' + i + '"' + (n > 1 ? '' : ' style="flex-basis:100%"') + '>' + (n > 1 ? '<span class="run-name">' + esc(d.name) + '</span>' : '') + '<div class="slots">' + blocks + '</div></div>';
  }).join('');
  var tips = arrangementTips(S, A, overflow);
  var t = $('#blocksTip');
  t.hidden = !tips.length;
  t.innerHTML = tips.length ? '<span aria-hidden="true">ⓘ</span><span>' + tips[0] + '</span>' : '';
}
function commitArr(arr){ S.arr = arr.map(function(r){ return r.slice(); }); }
function locate(arr, id){ for (var i = 0; i < arr.length; i++){ var k = arr[i].indexOf(id); if (k >= 0) return [i, k]; } return null; }
function moveBlock(id, dir){
  var A = arrangement(S), arr = A.arr.map(function(r){ return r.slice(); }), loc = locate(arr, id);
  if (!loc) return;
  var ri = loc[0], k = loc[1];
  arr[ri].splice(k, 1);
  var nk = k + dir;
  if (nk < 0){ if (ri > 0){ ri--; nk = arr[ri].length; } else nk = 0; }
  else if (nk > arr[ri].length){ if (ri < arr.length - 1){ ri++; nk = 0; } else nk = arr[ri].length; }
  arr[ri].splice(nk, 0, id);
  commitArr(arr);
  $('#blocksLive').textContent = blockName(S, id) + ' moved to ' + A.defs[ri].name + ', position ' + (nk + 1);
  render();
  var el = document.querySelector('.blk[data-blk="' + id + '"]'); if (el && document.activeElement !== document.body && kbFocus) el.focus();
}
function swapBlocks(a, b){
  var A = arrangement(S), arr = A.arr.map(function(r){ return r.slice(); }), la = locate(arr, a), lb = locate(arr, b);
  if (!la || !lb) return;
  arr[la[0]][la[1]] = b; arr[lb[0]][lb[1]] = a;
  commitArr(arr);
  $('#blocksLive').textContent = blockName(S, a) + ' and ' + blockName(S, b) + ' swapped';
  render();
}
function dropBlock(id, run, beforeId){
  var A = arrangement(S), arr = A.arr.map(function(r){ return r.slice(); }), loc = locate(arr, id);
  if (!loc || id === beforeId) return;
  arr[loc[0]].splice(loc[1], 1);
  var idx = beforeId ? arr[run].indexOf(beforeId) : arr[run].length;
  if (idx < 0) idx = arr[run].length;
  arr[run].splice(idx, 0, id);
  commitArr(arr);
  $('#blocksLive').textContent = blockName(S, id) + ' moved to ' + A.defs[run].name;
  render();
}
var kbFocus = false;

function exampleHTML(x, i){
    var e = estimate(x.cfg);
    return '<button type="button" class="ex" data-ex="' + i + '"><div class="thumb">' + renderScene(x.cfg, {thumb:true}) + '</div><div class="b"><h3>' + esc(x.name) + '</h3><p>' + esc(x.desc) + '</p><div class="pr">' + span(e.total) + '<small>Priced parts only · Get a quote for finishes</small></div><span class="go">Load design →</span></div></button>';
}
function renderExamples(){
  var g = $('#exGrid');
  if (!g) return;
  g.innerHTML = EXAMPLES.map(exampleHTML).join('');
}
/* ---------- events ---------- */
on(document, 'toggle', function(ev){
  var d = ev.target; if (d && d.dataset && d.dataset.more) moreOpen[d.dataset.more] = d.open;
}, true);
/* block strip: tap to select, tap another block to swap, arrows to move */
on(document, 'click', function(ev){
  var mv = ev.target.closest('[data-mv]');
  if (mv){ kbFocus = false; selBlk = mv.dataset.blk; moveBlock(mv.dataset.blk, Number(mv.dataset.mv)); ev.stopPropagation(); return; }
  var blk = ev.target.closest('.blk');
  if (blk){
    var id = blk.dataset.blk;
    if (suppressClick){ suppressClick = false; return; }
    if (selBlk && selBlk !== id){ swapBlocks(selBlk, id); selBlk = null; renderBlocks(); return; }
    selBlk = selBlk === id ? null : id; renderBlocks(); return;
  }
  if (selBlk && !ev.target.closest('#blocks')){ selBlk = null; renderBlocks(); }
}, false);
var suppressClick = false;
on(document, 'keydown', function(ev){
  var blk = ev.target.closest && ev.target.closest('.blk');
  if (!blk) return;
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight'){ ev.preventDefault(); kbFocus = true; selBlk = blk.dataset.blk; moveBlock(blk.dataset.blk, ev.key === 'ArrowLeft' ? -1 : 1); kbFocus = false; }
  else if (ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); var id = blk.dataset.blk; if (selBlk && selBlk !== id){ swapBlocks(selBlk, id); selBlk = null; renderBlocks(); } else { selBlk = selBlk === id ? null : id; renderBlocks(); } var e2 = document.querySelector('.blk[data-blk="' + id + '"]'); if (e2) e2.focus(); }
  else if (ev.key === 'Escape'){ selBlk = null; renderBlocks(); }
});

/* desktop drag and drop + pointer drag (mouse / touch) */
var dragId = null;
on(document, 'dragstart', function(ev){
  var blk = ev.target.closest && ev.target.closest('.blk'); if (!blk) return;
  dragId = blk.dataset.blk; blk.classList.add('dragging');
  try { ev.dataTransfer.setData('text/plain', dragId); ev.dataTransfer.effectAllowed = 'move'; } catch (e) {}
});
function clearDropMarks(){ $all('.dropbefore,.dropafter').forEach(function(e){ e.classList.remove('dropbefore', 'dropafter'); }); $all('.run.over').forEach(function(e){ e.classList.remove('over'); }); }
function dropTarget(ev){
  var runEl = ev.target.closest && ev.target.closest('.run'); if (!runEl) return null;
  var over = ev.target.closest('.blk');
  var before = null;
  if (over && over.dataset.blk !== dragId){
    var r = over.getBoundingClientRect();
    if (ev.clientX < r.left + r.width / 2) before = over.dataset.blk;
    else { var nx = over.nextElementSibling; while (nx && !nx.classList.contains('blk')) nx = nx.nextElementSibling; before = nx ? nx.dataset.blk : null; if (before === dragId){ var nx2 = nx.nextElementSibling; while (nx2 && !nx2.classList.contains('blk')) nx2 = nx2.nextElementSibling; before = nx2 ? nx2.dataset.blk : null; } }
    return {run: Number(runEl.dataset.run), before: before, mark: over, after: ev.clientX >= r.left + r.width / 2};
  }
  if (!over){
    // empty area: insert before the first block whose centre is right of the pointer
    var bl = $all('.blk', runEl);
    for (var i = 0; i < bl.length; i++){ var rr = bl[i].getBoundingClientRect(); if (ev.clientX < rr.left + rr.width / 2 && bl[i].dataset.blk !== dragId){ before = bl[i].dataset.blk; break; } }
  }
  return {run: Number(runEl.dataset.run), before: before, mark: null};
}
on(document, 'dragover', function(ev){
  if (!dragId) return; var t = dropTarget(ev); if (!t) return;
  ev.preventDefault(); clearDropMarks();
  ev.target.closest('.run').classList.add('over');
  if (t.mark) t.mark.classList.add(t.after ? 'dropafter' : 'dropbefore');
});
on(document, 'drop', function(ev){
  if (!dragId) return; var t = dropTarget(ev); ev.preventDefault(); clearDropMarks();
  var id = dragId; dragId = null;
  if (t) dropBlock(id, t.run, t.before);
});
on(document, 'dragend', function(){ dragId = null; clearDropMarks(); $all('.blk.dragging').forEach(function(e){ e.classList.remove('dragging'); }); });

/* touch drag: long-press-free drag once the finger moves > 8px on a block */
var pd = null;
on(document, 'pointerdown', function(ev){
  var blk = ev.target.closest && ev.target.closest('.blk'); if (!blk || ev.target.closest('[data-mv]')) return;
  pd = {id: blk.dataset.blk, x: ev.clientX, y: ev.clientY, active: false, el: blk};
});
on(document, 'pointermove', function(ev){
  if (!pd) return;
  if (!pd.active && Math.abs(ev.clientX - pd.x) + Math.abs(ev.clientY - pd.y) > 8){ pd.active = true; dragId = pd.id; pd.el.classList.add('dragging'); }
  if (pd.active){ var el = document.elementFromPoint(ev.clientX, ev.clientY); if (el){ var fake = {target: el, clientX: ev.clientX}; var t = dropTarget(fake); clearDropMarks(); if (t){ var runEl = el.closest('.run'); if (runEl) runEl.classList.add('over'); if (t.mark) t.mark.classList.add(t.after ? 'dropafter' : 'dropbefore'); } } }
}, {passive: true});
on(document, 'pointerup', function(ev){
  if (!pd) return;
  if (pd.active){
    var el = document.elementFromPoint(ev.clientX, ev.clientY); var t = el ? dropTarget({target: el, clientX: ev.clientX}) : null;
    clearDropMarks(); var id = pd.id; dragId = null; suppressClick = true;
    if (t) dropBlock(id, t.run, t.before); else renderBlocks();
  }
  pd = null;
});
on(document, 'pointercancel', function(){ pd = null; dragId = null; clearDropMarks(); });

on(document, 'click', function(ev){
  var el = ev.target.closest('button, a');
  if (!el) return;
  if (el.dataset.tab){ tab = el.dataset.tab; $('#panel').innerHTML = panelHTML(S); renderTabs(); return; }
  if (el.dataset.set){ S[el.dataset.set] = el.dataset.val; render(); return; }
  if (el.dataset.toggle){ var k = el.dataset.toggle; S[k] = !S[k]; if (k === 'bar' && S.bar && S.seats === 0) S.seats = 3; render(); return; }
  if (el.dataset.step){ S.seats = Math.min(8, Math.max(0, S.seats + Number(el.dataset.step))); render(); return; }
  if (el.dataset.cook){
    var c = el.dataset.cook;
    if (c === 'pizza'){ var has = S.cook.indexOf('wood-fired-pizza-oven') >= 0 || S.cook.indexOf('gas-pizza-oven') >= 0; S.cook = S.cook.filter(function(i){ return i !== 'wood-fired-pizza-oven' && i !== 'gas-pizza-oven'; }); if (!has) S.cook.push('wood-fired-pizza-oven'); }
    else { var ix = S.cook.indexOf(c); if (ix >= 0) S.cook.splice(ix, 1); else S.cook.push(c); }
    render(); return;
  }
  if (el.dataset.grill){ S.grill = el.dataset.grill; render(); return; }
  if (el.dataset.pizza){ S.cook = S.cook.filter(function(i){ return i !== 'wood-fired-pizza-oven' && i !== 'gas-pizza-oven'; }); S.cook.push(el.dataset.pizza); render(); return; }
  if (el.dataset.store){ var j = S.store.indexOf(el.dataset.store); if (j >= 0) S.store.splice(j, 1); else S.store.push(el.dataset.store); render(); return; }
  if (el.dataset.comfort){ var m = S.comfort.indexOf(el.dataset.comfort); if (m >= 0) S.comfort.splice(m, 1); else S.comfort.push(el.dataset.comfort); render(); return; }
  if (el.dataset.jumpTab){ tab = el.dataset.jumpTab; $('#panel').innerHTML = panelHTML(S); renderTabs(); return; }
  if (el.dataset.ex !== undefined){ S = clone(EXAMPLES[Number(el.dataset.ex)].cfg); tab = 'layout'; render(); $('#designer').scrollIntoView({behavior:'smooth', block:'start'}); return; }
  if (el.dataset.jump){
    var j2 = el.dataset.jump;
    if (j2 === 'cost'){ $('#cost').scrollIntoView({behavior:'smooth', block:'center'}); return; }
    tab = j2 === 'design' ? 'finishes' : 'layout'; $('#panel').innerHTML = panelHTML(S); renderTabs();
    if (window.innerWidth <= 760) $('#config').scrollIntoView({behavior:'smooth', block:'start'});
    return;
  }
  if (el.id === 'nextBtn'){
    var i = TABS.findIndex(function(t){ return t.id === tab; });
    if (i < TABS.length - 1){ tab = TABS[i + 1].id; $('#panel').innerHTML = panelHTML(S); renderTabs(); }
    else $('#cost').scrollIntoView({behavior:'smooth', block:'center'});
    return;
  }
  if (el.id === 'backBtn'){ var i2 = TABS.findIndex(function(t){ return t.id === tab; }); if (i2 > 0){ tab = TABS[i2 - 1].id; $('#panel').innerHTML = panelHTML(S); renderTabs(); } return; }
  if (el.id === 'copyLink'){
    var url = 'https://www.getoutdoorkitchen.com/?' + toQuery(S) + '#designer';
    var done = function(){ el.querySelector('span').textContent = 'Link copied'; copyTimer = setTimeout(function(){ var sp = el.querySelector('span'); if (sp) sp.textContent = 'Copy link'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, done); else done();
    return;
  }
  if (el.id === 'dockCost'){ $('#cost').scrollIntoView({behavior:'smooth', block:'start'}); return; }
});
on(document, 'input', function(ev){
  if (ev.target.id === 'ftRange'){ S.ft = Number(ev.target.value); ev.target.nextElementSibling.textContent = S.ft + ' ft'; $('#stage').innerHTML = renderScene(S); renderLegend(); renderCost(); renderExamples(); renderCta(); syncUrl(); }
});

// mobile dock: hide while the cost bar is on screen
if (!hooks.preview && typeof window !== 'undefined' && 'IntersectionObserver' in window){
  if ($('#dock') && $('#cost')){ dockObs = new IntersectionObserver(function(en){ var d = $('#dock'); if (d) d.classList.toggle('hide', en[0].isIntersecting); }, {threshold:0.2}); dockObs.observe($('#cost')); }
}

if (!hooks.preview) fromQuery();
else if (hooks.state) S = Object.assign(clone(DEFAULT), clone(hooks.state));
[['cooking','cook',COOK_MORE],['storage','store',STORE_MORE],['comfort','comfort',COMFORT_MORE]].forEach(function(m){ if (m[2].some(function(id){ return S[m[1]].indexOf(id) >= 0; })) moreOpen[m[0]] = true; });
var tp = !hooks.preview && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('tab') : null; if (tp && byId(TABS, tp)) tab = tp;
$('#panel').innerHTML = panelHTML(S);
render();

return {
  getState: function(){ return clone(S); },
  defaults: function(){ return clone(DEFAULT); },
  examples: function(){ return clone(EXAMPLES); },
  defaultState: function(){ return clone(DEFAULT); },
  scene: function(s, o){ return renderScene(s || S, o); },
  estimate: function(s){ return estimate(s || S); },
  query: function(s){ return toQuery(s || S); },
  calcHref: function(s){ return calcQuery(s || S); },
  examplesHTML: function(){ return EXAMPLES.map(exampleHTML).join(''); },
  summary: function(s){ s = s || S; return byId(LAYOUTS, s.layout).name + ' · ' + s.ft + ' ft' + (s.bar && s.seats ? ' · ' + s.seats + ' seats' : ''); },
  destroy: function(){
    offs.forEach(function(f){ f(); });
    if (dockObs) dockObs.disconnect();
    clearTimeout(copyTimer);
  }
};
}
