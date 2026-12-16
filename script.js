const $ = id => document.getElementById(id);

/* ---------- Textos ---------- */
const T = {
  ca:{title:"Paleta de llum i ombra",label:"Color base",
    fmt:"Format",ex:"Ex.:",menu:"Aplicacions",close:"Tanca",cp:"Copia la paleta com a imatge",dl:"Descarrega la paleta (PNG)",imgOk:"Imatge copiada",imgErr:"El navegador no ha permès copiar la imatge. Usa el botó de descàrrega.",
    err:"No he reconegut el color. Revisa el format o prova un dels exemples.",
    notFound:"Aquest codi no és a la llista integrada (és limitada). Prova amb RGB o HEX.",
    light:"Llum",base:"Base",shadow:"Ombra",copied:"Copiat",
    theory:"La llum s’aclareix i es desplaça cap al groc (llum càlida). L’ombra s’enfosqueix i es desplaça cap al blau violaci (ombra freda). El càlcul es fa en OKLCH, un espai de color que s’ajusta a la percepció de l’ull. Pantone, RAL i NCS són aproximacions: només hi ha una llista limitada de colors Pantone i RAL, i NCS es calcula amb una fórmula aproximada.",
    apps:"Les meves aplicacions",open:"Obre a Google Play",gp:"Aplicació per a Android"},
  es:{title:"Paleta de luz y sombra",label:"Color base",
    fmt:"Formato",ex:"Ej.:",menu:"Aplicaciones",close:"Cerrar",cp:"Copiar la paleta como imagen",dl:"Descargar la paleta (PNG)",imgOk:"Imagen copiada",imgErr:"El navegador no ha permitido copiar la imagen. Usa el botón de descarga.",
    err:"No he reconocido el color. Revisa el formato o prueba uno de los ejemplos.",
    notFound:"Este código no está en la lista integrada (es limitada). Prueba con RGB o HEX.",
    light:"Luz",base:"Base",shadow:"Sombra",copied:"Copiado",
    theory:"La luz se aclara y se desplaza hacia el amarillo (luz cálida). La sombra se oscurece y se desplaza hacia el azul violáceo (sombra fría). El cálculo se hace en OKLCH, un espacio de color que se ajusta a la percepción del ojo. Pantone, RAL y NCS son aproximaciones: solo hay una lista limitada de colores Pantone y RAL, y NCS se calcula con una fórmula aproximada.",
    apps:"Mis aplicaciones",open:"Abrir en Google Play",gp:"Aplicación para Android"},
  en:{title:"Light and shadow palette",label:"Base colour",
    fmt:"Format",ex:"e.g.",menu:"Apps",close:"Close",cp:"Copy the palette as an image",dl:"Download the palette (PNG)",imgOk:"Image copied",imgErr:"The browser didn’t allow copying the image. Use the download button.",
    err:"I couldn’t recognise that colour. Check the format or try one of the examples.",
    notFound:"That code isn’t in the built-in list (it is limited). Try RGB or HEX.",
    light:"Light",base:"Base",shadow:"Shadow",copied:"Copied",
    theory:"The light is lighter and shifts toward yellow (warm light). The shadow is darker and shifts toward violet blue (cool shadow). The maths runs in OKLCH, a colour space that follows human perception. Pantone, RAL and NCS are approximations: only a limited list of Pantone and RAL colours is built in, and NCS uses an approximate formula.",
    apps:"My apps",open:"Open on Google Play",gp:"Android app"}
};
const APPS = [
  {n:{ca:"Happy Seal",es:"Happy Seal",en:"Happy Seal"},
   u:"https://play.google.com/store/apps/details?id=com.DiasNoches.HappySeal&hl=es",
   i:"IconaHS.png"},
  {n:{ca:"Aqua Reminder",es:"Aqua Reminder",en:"Aqua Reminder"},
   u:"https://play.google.com/store/apps/details?id=com.diasnoches.beureaiguafour",
   i:"IconaAR.png"},
  {n:{ca:"Bloc de notes compartit",es:"Bloc de notas compartido",en:"Shared notes"},
   u:"https://play.google.com/store/apps/details?id=com.diasnoches.llibretacompartidados",
   i:"IconaLlC.png"}
];
let lang = (navigator.language || "ca").slice(0,2);
if (!T[lang]) lang = "en";

/* ---------- Conversions ---------- */
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const gam = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
const clamp255 = v => Math.max(0, Math.min(255, Math.round(v)));

function rgbAOklch([r,g,b]) {
  r = lin(r); g = lin(g); b = lin(b);
  const l = Math.cbrt(.4122214708*r + .5363325363*g + .0514459929*b);
  const m = Math.cbrt(.2119034982*r + .6806995451*g + .1073969566*b);
  const s = Math.cbrt(.0883024619*r + .2817188376*g + .6299787005*b);
  const L = .2104542553*l + .793617785*m - .0040720468*s;
  const A = 1.9779984951*l - 2.428592205*m + .4505937099*s;
  const B = .0259040371*l + .7827717662*m - .808675766*s;
  return { L, C: Math.hypot(A,B), H: (Math.atan2(B,A) * 180 / Math.PI + 360) % 360 };
}
function oklchARgb({L,C,H}) {
  for (;; C -= .002) {
    const A = C * Math.cos(H * Math.PI / 180), B = C * Math.sin(H * Math.PI / 180);
    const l = (L + .3963377774*A + .2158037573*B) ** 3;
    const m = (L - .1055613458*A - .0638541728*B) ** 3;
    const s = (L - .0894841775*A - 1.291485548*B) ** 3;
    const v = [
       4.0767416621*l - 3.3077115913*m + .2309699292*s,
      -1.2684380046*l + 2.6097574011*m - .3413193965*s,
      -.0041960863*l - .7034186147*m + 1.7076147010*s
    ];
    if (C <= 0 || v.every(x => x >= -.001 && x <= 1.001))
      return v.map(x => clamp255(255 * gam(Math.min(1, Math.max(0, x)))));
  }
}
function rgbHsl([r,g,b]) {
  r/=255; g/=255; b/=255;
  const mx = Math.max(r,g,b), mn = Math.min(r,g,b), d = mx - mn, l = (mx + mn) / 2;
  const s = d ? d / (1 - Math.abs(2*l - 1)) : 0;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(((h * 60) + 360) % 360), Math.round(s*100), Math.round(l*100)];
}
function hslRgb(h,s,l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => { const k = (n + h/30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)].map(x => clamp255(x * 255));
}
function rgbCmyk([r,g,b]) {
  const k = 1 - Math.max(r,g,b) / 255;
  if (k >= 1) return [0,0,0,100];
  return [(1 - r/255 - k)/(1 - k), (1 - g/255 - k)/(1 - k), (1 - b/255 - k)/(1 - k), k].map(x => Math.round(x*100));
}
const cmykRgb = ([c,m,y,k]) => [c,m,y].map(x => clamp255(255 * (1 - x) * (1 - k)));
const hex = c => '#' + c.map(x => x.toString(16).padStart(2,'0')).join('');
const hexRgb = h => h.match(/../g).map(x => parseInt(x,16));

/* ---------- Taules Pantone i RAL (limitades) ---------- */
const PANTONE = [
 ["11-4201","Cloud Dancer","F0EEE9"],["13-1023","Peach Fuzz","FFBE98"],["13-1106","Sand Dollar","DECDBE"],
 ["13-1520","Rose Quartz","F7CAC9"],["13-0647","Illuminating","F5DF4D"],["14-0848","Mimosa","EFC050"],
 ["15-0343","Greenery","88B04B"],["15-3919","Serenity","92A8D1"],["15-4020","Cerulean","9BB7D4"],
 ["15-5217","Blue Turquoise","53B0AE"],["15-5519","Turquoise","45B5AA"],["16-1546","Living Coral","FF6F61"],
 ["17-1230","Mocha Mousse","A47864"],["17-1463","Tangerine Tango","DD4124"],["17-2031","Fuchsia Rose","C74375"],
 ["17-3938","Very Peri","6667AB"],["17-5104","Ultimate Gray","939597"],["17-5641","Emerald","009473"],
 ["18-1438","Marsala","955251"],["18-1750","Viva Magenta","BB2649"],["18-2120","Honeysuckle","D94F70"],
 ["18-3224","Radiant Orchid","B163A3"],["18-3838","Ultra Violet","5F4B8B"],["18-3943","Blue Iris","5A5B9F"],
 ["19-1557","Chili Pepper","9B1B30"],["19-4052","Classic Blue","0F4C81"],
 ["032 C","Red 032 C","EF3340"],["Yellow C","Yellow C","FEDD00"],["021 C","Orange 021 C","FE5000"],
 ["Green C","Green C","00AB84"],["Process Blue C","Process Blue C","0085CA"],["Reflex Blue C","Reflex Blue C","001489"],
 ["Violet C","Violet C","440099"],["Warm Red C","Warm Red C","F9423A"],["Black 6 C","Black 6 C","101820"]
];
const RAL = {1001:"C2B078",1003:"F9A800",1015:"E6D690",2004:"E75B12",3000:"AF2B1E",3020:"CC0605",
 4005:"6C4675",5002:"20214F",5005:"154889",5012:"3B83BD",5015:"2271B3",6001:"287233",6005:"2F4538",
 6018:"57A639",7016:"293133",7035:"CBD0CC",8017:"45322E",9003:"ECECE7",9005:"0E0E10",9010:"F1ECE1",9016:"F1F0EA"};
const normP = s => s.toLowerCase().replace(/pantone|pms|tcx|tpx|[\s\-_]/g,'');

/* ---------- NCS (aproximació) ---------- */
const NCS_PURE = {y:[255,211,0], r:[196,2,51], b:[0,135,189], g:[0,159,107]};
function parseNcs(s) {
  const m = s.replace(/ncs/,'').match(/(\d{2})(\d{2})\s*-\s*(n|[yrbg](?:\d{2}[yrbg])?)/);
  if (!m) return null;
  const bl = +m[1], ch = +m[2], t = m[3];
  const w = Math.max(0, 100 - bl - ch);
  let hue = [128,128,128];
  if (t !== 'n') {
    const a = NCS_PURE[t[0]], p = t.length > 1 ? +t.slice(1,3)/100 : 0, b = NCS_PURE[t[3]] || a;
    hue = a.map((v,i) => v*(1-p) + b[i]*p);
  }
  if (t === 'n') return [0,1,2].map(() => clamp255(255 * w / 100));
  return hue.map(v => clamp255(v*ch/100 + 255*w/100));
}

/* ---------- Lectura del color ---------- */
// Retorna {rgb, a} o llança "err" / "notFound"
function parseColor(str) {
  const s = str.trim().toLowerCase();
  if (!s) throw "err";
  if (/^(pantone|pms)/.test(s)) {
    const q = normP(s);
    const f = PANTONE.find(e => normP(e[0]) === q || normP(e[1]) === q) ||
              (q.length >= 4 && PANTONE.find(e => normP(e[1]).includes(q)));
    if (!f) throw "notFound";
    return {rgb: hexRgb(f[2]), a: 1};
  }
  if (/^ral/.test(s)) {
    const n = s.match(/\d{4}/);
    if (!n || !RAL[n[0]]) throw "notFound";
    return {rgb: hexRgb(RAL[n[0]]), a: 1};
  }
  if (/^ncs/.test(s)) {
    const c = parseNcs(s);
    if (!c) throw "err";
    return {rgb: c, a: 1};
  }
  const h = s.match(/^#?([0-9a-f]{3,8})$/);
  if (h && (s[0] === '#' || [3,4,6,8].includes(h[1].length)) && ![5,7].includes(h[1].length)) {
    let x = h[1];
    if (x.length <= 4) x = x.replace(/./g, d => d + d);
    const v = hexRgb(x);
    return {rgb: v.slice(0,3), a: v[3] === undefined ? 1 : Math.round(v[3]/255*100)/100};
  }
  const fm = s.match(/^(rgba?|hsla?|oklch|cmyk)\b/);
  const kind = fm ? fm[1] : 'rgb';
  const body = fm ? s.slice(fm[0].length) : s;
  if (/[^\d\s,.%()\/\-+deg]/.test(body)) throw "err";
  const nums = (body.match(/-?\d*\.?\d+/g) || []).map(Number);
  const alpha = v => v === undefined ? 1 : Math.min(1, Math.max(0, v > 1 ? v/100 : v));
  const pct = body.includes('%');
  if (kind.startsWith('rgb')) {
    if (nums.length < 3 || nums.length > 4 || nums.slice(0,3).some(x => x < 0 || x > 255)) throw "err";
    return {rgb: nums.slice(0,3).map(clamp255), a: alpha(nums[3])};
  }
  if (kind.startsWith('hsl')) {
    if (nums.length < 3 || nums.length > 4) throw "err";
    return {rgb: hslRgb(nums[0], Math.min(100,nums[1]), Math.min(100,nums[2])), a: alpha(nums[3])};
  }
  if (kind === 'oklch') {
    if (nums.length < 3 || nums.length > 4) throw "err";
    const L = (nums[0] > 1 || (pct && nums[0] > 0)) ? nums[0]/100 : nums[0];
    return {rgb: oklchARgb({L: Math.min(1, Math.max(0,L)), C: Math.max(0,nums[1]), H: nums[2]}), a: alpha(nums[3])};
  }
  if (kind === 'cmyk') {
    if (nums.length !== 4) throw "err";
    const sc = Math.max(...nums) > 1 ? 100 : 1;
    return {rgb: cmykRgb(nums.map(x => Math.min(1, x/sc))), a: 1};
  }
  throw "err";
}

const FORMATS = [
 ['rgb','RGB','108, 175, 162'],['rgba','RGBA','108, 175, 162, 0.8'],['hex','HEX','#6CAFA2'],
 ['hsl','HSL','170, 27%, 55%'],['hsla','HSLA','170, 27%, 55%, 0.8'],['oklch','OKLCH','0.72 0.07 178'],
 ['cmyk','CMYK','38, 0, 7, 31'],['pantone','PANTONE','18-3838'],['ral','RAL','5015'],['ncs','NCS','S 2030-B50G']];
function parseFmt(fmt, text) {
  const t = text.trim().replace(/^(rgba?|hsla?|oklch|cmyk|pantone|pms|ral|ncs)\b\s*/i,'').replace(/^\(|\)$/g,'').trim();
  if (!t) throw "err";
  if (fmt === 'hex') return parseColor(t[0] === '#' ? t : '#' + t);
  if (['pantone','ral','ncs'].includes(fmt)) return parseColor(fmt + ' ' + t);
  return parseColor((fmt.startsWith('rgb') ? 'rgb' : fmt.startsWith('hsl') ? 'hsl' : fmt) + '(' + t + ')');
}

/* ---------- Paleta ---------- */
function cap(h, objectiu, maxim) {
  const d = ((objectiu - h + 540) % 360) - 180;
  return h + Math.max(-maxim, Math.min(maxim, d));
}
function paleta(base) {
  const {L,C,H} = rgbAOklch(base);
  const gris = C < .02;
  return [
    ['light', oklchARgb({ L: L + (1 - L) * .45, C: gris ? .02 : C * .9, H: gris ? 95 : cap(H, 100, 18) })],
    ['base', base],
    ['shadow', oklchARgb({ L: L * .66, C: gris ? .025 : C * 1.05, H: gris ? 280 : cap(H, 285, 25) })]
  ];
}
function formats(c, a) {
  const o = rgbAOklch(c), hs = rgbHsl(c), cm = rgbCmyk(c);
  const al = a < 1;
  const a2 = Math.round(a * 100) / 100;
  return [
    ['RGB', al ? `rgba(${c.join(', ')}, ${a2})` : `rgb(${c.join(', ')})`],
    ['HEX', (hex(c) + (al ? Math.round(a*255).toString(16).padStart(2,'0') : '')).toUpperCase()],
    ['HSL', al ? `hsla(${hs[0]}, ${hs[1]}%, ${hs[2]}%, ${a2})` : `hsl(${hs[0]}, ${hs[1]}%, ${hs[2]}%)`],
    ['OKLCH', `oklch(${(o.L*100).toFixed(1)}% ${o.C.toFixed(3)} ${Math.round(o.H)}${al ? ' / ' + a2 : ''})`],
    ['CMYK', `cmyk(${cm.join('%, ')}%)`]
  ];
}

/* ---------- Pantalla ---------- */
function actualitza() {
  let r;
  if (!$('col').value.trim()) { $('error').textContent = ''; return; }
  try { r = parseFmt($('fmt').value, $('col').value); }
  catch (e) { $('error').textContent = T[lang][e] || T[lang].err; return; }
  $('error').textContent = '';
  const p = paleta(r.rgb), hx = p.map(x => hex(x[1]));
  actual = {p, a: r.a};
  $('picker').value = hx[1];
  const es = $('esfera').style;
  hx.forEach((h, i) => es.setProperty('--c' + (i + 1), h));
  document.documentElement.style.setProperty('--acc', hx[1]);
  pinta(p, r.a);
}
function traduir() {
  document.documentElement.lang = lang;
  document.title = T[lang].title;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = T[lang][e.dataset.t]);
  document.querySelectorAll('#mostres strong').forEach(e => e.textContent = T[lang][e.dataset.k]);
  titol();
  $('esfera').setAttribute('aria-label', T[lang].title);
  $('obre').setAttribute('aria-label', T[lang].menu);
  $('tanca').setAttribute('aria-label', T[lang].close);
  $('copia').title = $('copia').ariaLabel = T[lang].cp;
  $('baixa').title = $('baixa').ariaLabel = T[lang].dl;
  posaPlaceholder();
  document.querySelectorAll('#idiomes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang));
  actualitza();
  pintaApps();
}
function ph(cls, nom) {
  const d = document.createElement('div');
  d.className = 'ph ' + cls; d.textContent = nom[0]; return d;
}
function pintaApps() {
  $('llista').textContent = '';
  APPS.forEach((a, k) => {
    const nom = a.n[lang];
    const l = document.createElement('a'); l.style.setProperty('--i', k);
    l.href = a.u; l.target = '_blank'; l.rel = 'noopener';
    const im = new Image(); im.className = 'ico'; im.alt = '';
    im.onerror = () => im.replaceWith(ph('ico', nom));
    im.src = a.i;
    const t = document.createElement('span'); t.textContent = nom;
    l.append(im, t); $('llista').append(l);
  });
}

$('mostres').addEventListener('click', async e => {
  const b = e.target.closest('button'), col = e.target.closest('.color');
  const text = b ? b.dataset.v : col ? col.dataset.hex : null;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    if (b) {
      b.dataset.copiat = '1'; b.textContent = T[lang].copied;
      setTimeout(() => { delete b.dataset.copiat; b.textContent = b.dataset.v; }, 900);
    } else avis(T[lang].copied + ' ' + text);
    esclata(e);
  } catch { if (b) getSelection().selectAllChildren(b); }
});
$('col').addEventListener('input', actualitza);
$('picker').addEventListener('input', e => { $('fmt').value = 'hex'; posaPlaceholder(); $('col').value = e.target.value.toUpperCase(); actualitza(); });
$('idiomes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { lang = b.dataset.l; traduir(); } });
$('fmt').innerHTML = FORMATS.map(f => `<option value="${f[0]}">${f[1]}</option>`).join('');
function posaPlaceholder() { $('col').placeholder = T[lang].ex + ' ' + FORMATS.find(f => f[0] === $('fmt').value)[2]; }
$('fmt').addEventListener('change', () => { $('col').value = ''; posaPlaceholder(); $('col').focus(); });
function calaix(obert) {
  document.body.classList.toggle('obert', obert);
  $('calaix').inert = !obert;
  $('obre').setAttribute('aria-expanded', obert);
  (obert ? $('tanca') : $('obre')).focus();
}
$('obre').addEventListener('click', () => calaix(true));
$('tanca').addEventListener('click', () => calaix(false));
$('vel').addEventListener('click', () => calaix(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('obert')) calaix(false); });
let actual = null;
function imatgePaleta() {
  return new Promise((res, rej) => {
    if (!actual) return rej();
    const c = document.createElement('canvas'); c.width = 900; c.height = 300;
    const g = c.getContext('2d');
    actual.p.forEach(([k, col], i) => { g.fillStyle = `rgba(${col.join(',')},${actual.a})`; g.fillRect(i * 300, 0, 300, 300); });
    c.toBlob(b => b ? res(b) : rej(), 'image/png');
  });
}
let tAvis;
function avis(t) { $('estat').textContent = t; clearTimeout(tAvis); tAvis = setTimeout(() => $('estat').textContent = '', 2500); }
$('copia').addEventListener('click', async () => {
  try {
    await navigator.clipboard.write([new ClipboardItem({'image/png': imatgePaleta()})]);
    avis(T[lang].imgOk);
  } catch { avis(T[lang].imgErr); }
});
$('baixa').addEventListener('click', async () => {
  try {
    const url = URL.createObjectURL(await imatgePaleta());
    const a = document.createElement('a'); a.href = url; a.download = 'paleta.png';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch { avis(T[lang].imgErr); }
});
const calma = matchMedia('(prefers-reduced-motion: reduce)');
function construeix() {
  $('mostres').innerHTML = ['light', 'base', 'shadow'].map((k, i) => `<div class="mostra" style="--i:${i}">
    <div class="color"></div><strong data-k="${k}"></strong>
    ${['RGB', 'HEX', 'HSL', 'OKLCH', 'CMYK'].map(n => `<div class="fila"><span>${n}</span><button></button></div>`).join('')}
  </div>`).join('');
}
function pinta(p, a) {
  document.querySelectorAll('#mostres .mostra').forEach((card, i) => {
    const c = p[i][1], bloc = card.querySelector('.color');
    bloc.style.backgroundColor = `rgba(${c.join(',')},${a})`;
    bloc.dataset.hex = hex(c).toUpperCase();
    const botons = card.querySelectorAll('.fila button');
    formats(c, a).forEach(([n, v], j) => {
      botons[j].dataset.v = v;
      if (!botons[j].dataset.copiat) botons[j].textContent = v;
    });
  });
}
function titol() {
  const h = document.querySelector('h1');
  h.textContent = ''; h.setAttribute('aria-label', T[lang].title);
  const mots = T[lang].title.split(' ');
  let i = 0;
  mots.forEach((m, k) => {
    const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
    [...m].forEach(ch => { const s = document.createElement('span'); s.textContent = ch; s.style.setProperty('--i', i++); w.append(s); });
    h.append(w); if (k < mots.length - 1) h.append(' ');
  });
}
function esclata(e) {
  if (calma.matches || !actual) return;
  if (navigator.vibrate) navigator.vibrate(12);
  let x = e.clientX, y = e.clientY;
  if (!x && !y) {
    const r = (e.target.closest('button') || e.target).getBoundingClientRect();
    x = r.left + r.width / 2; y = r.top + r.height / 2;
  }
  const cols = actual.p.map(([k, c]) => `rgb(${c.join(',')})`);
  for (let i = 0; i < 14; i++) {
    const d = document.createElement('i'); d.className = 'part';
    d.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 3]}`;
    document.body.append(d);
    const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 60;
    d.animate([
      {transform: 'translate(-50%,-50%) scale(1)', opacity: 1},
      {transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r + 20}px)) scale(0)`, opacity: 0}
    ], {duration: 600 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)'}).onfinish = () => d.remove();
  }
}
// Ona en prémer botons i enllaços
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('button, #llista a');
  if (!el || calma.matches) return;
  const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
  const s = document.createElement('span'); s.className = 'ond';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  el.append(s); s.addEventListener('animationend', () => s.remove());
});
// Rebot en fer clic
document.addEventListener('click', e => {
  const el = e.target.closest('button, #esfera, .color, #llista a, .mostra strong');
  if (!el) return;
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
});
document.addEventListener('animationend', e => e.target.classList.remove('pop'));
// L'esfera segueix el cursor o el dit
const esf = $('esfera');
function llum(e) {
  const r = esf.getBoundingClientRect();
  esf.style.setProperty('--lx', Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)) + '%');
  esf.style.setProperty('--ly', Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)) + '%');
}
const repos = () => { esf.style.setProperty('--lx', '33%'); esf.style.setProperty('--ly', '30%'); };
esf.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') esf.setPointerCapture(e.pointerId); llum(e); });
esf.addEventListener('pointermove', llum);
esf.addEventListener('pointerleave', repos);
esf.addEventListener('pointercancel', repos);
esf.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') repos(); });
esf.addEventListener('click', esclata);
$('copia').addEventListener('click', esclata);
$('baixa').addEventListener('click', esclata);
// El títol també salta en tocar-lo (mòbil)
const h1 = document.querySelector('h1');
h1.addEventListener('pointerdown', () => {
  h1.classList.remove('bota'); void h1.offsetWidth; h1.classList.add('bota');
  setTimeout(() => h1.classList.remove('bota'), 1500);
});
// Perquè :active funcioni també a iOS Safari
document.addEventListener('touchstart', () => {}, {passive: true});
construeix();
traduir();