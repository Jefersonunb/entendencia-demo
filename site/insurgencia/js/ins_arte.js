/* Insurgência — arte procedural da camada de ação: robôs humanoides, drones, máquinas-boss, bichos com Rédea,
   projéteis, efeitos, itens e veículos. Mesmo estilo 16 bits da Entendência (contorno escuro, luz no canto, textura). */
(function () {
'use strict';
var OL = '#2a1f2d', g;
function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; g = c.getContext('2d'); return c; }
function r(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function box(x, y, w, h, c) {
  r(x, y, w, h, OL); r(x + 1, y + 1, w - 2, h - 2, c);
  if (w >= 5 && h >= 5) { g.clearRect(x, y, 1, 1); g.clearRect(x + w - 1, y, 1, 1); g.clearRect(x, y + h - 1, 1, 1); g.clearRect(x + w - 1, y + h - 1, 1, 1); }
}
function ell(cx, cy, rx, ry, c) {
  g.fillStyle = c;
  for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) g.fillRect(x, y, 1, 1);
  }
}
function polish(cv) {
  var W = cv.width, H = cv.height, c = cv.getContext('2d'), id = c.getImageData(0, 0, W, H), d = id.data, o = new Uint8ClampedArray(d);
  function A(x, y) { return (x < 0 || y < 0 || x >= W || y >= H) ? 0 : d[(y * W + x) * 4 + 3]; }
  function solid(x, y) { return A(x, y) >= 200; }
  function isOL(i) { return d[i] === 0x2a && d[i + 1] === 0x1f && d[i + 2] === 0x2d && d[i + 3] >= 200; }
  function same(x, y, x2, y2) { if (!solid(x2, y2)) return false; var i = (y * W + x) * 4, j = (y2 * W + x2) * 4; return d[i] === d[j] && d[i + 1] === d[j + 1] && d[i + 2] === d[j + 2]; }
  var x, y, i, k;
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    i = (y * W + x) * 4; if (!solid(x, y) || isOL(i)) continue;
    var f = 1; if (!same(x, y, x - 1, y - 1)) f = 1.13; if (!same(x, y, x + 1, y + 1)) f = 0.8;
    for (k = 0; k < 3; k++) o[i + k] = Math.min(255, d[i + k] * f);
  }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    i = (y * W + x) * 4; if (solid(x, y) || A(x, y) > 0) continue;
    var near = false;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { var xx = x + q[0], yy = y + q[1]; if (solid(xx, yy) && !isOL((yy * W + xx) * 4)) near = true; });
    if (near) { o[i] = 0x2a; o[i + 1] = 0x1f; o[i + 2] = 0x2d; o[i + 3] = 255; }
  }
  id.data.set(o); c.putImageData(id, 0, 0); return cv;
}
function shade(hex, f) { var n = parseInt(hex.slice(1), 16), R = Math.min(255, Math.round(((n >> 16) & 255) * f)), G = Math.min(255, Math.round(((n >> 8) & 255) * f)), B = Math.min(255, Math.round((n & 255) * f)); return '#' + ((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1); }

/* ---------- robôs humanoides (16x24, de frente-lado; 2 quadros de passo) ---------- */
/* o: { c: corpo, a: detalhe, head: visor|capacete|painel|carimbo|cartola|balde|chave|antena, arm: serra|pinca|canhao|lanca|null } */
function robo(o, f) {
  mk(18, 26); var c = o.c, c2 = shade(o.c, 0.72), a = o.a || '#ffd23a', yb = 2;
  // pernas
  box(4, 18 + yb + (f ? 0 : 1) - 2, 4, 8 - (f ? 0 : 1), c2); box(10, 18 + yb + (f ? 1 : 0) - 2, 4, 8 - (f ? 1 : 0), c2);
  r(4, 24, 4, 2, OL); r(10, 24, 4, 2, OL);
  // tronco
  box(3, 10 + yb - 2, 12, 10, c); r(6, 12 + yb - 2, 6, 3, a); r(8, 13 + yb - 2, 2, 1, f ? '#ff3b3b' : '#ffe0e0');
  // braços
  box(0, 11 + yb - 2, 4, 7, c2); box(14, 11 + yb - 2, 4, 7, c2);
  if (o.arm === 'serra') { ell(16, 18, 3, 3, '#c8c8d0'); r(15, 17, 2, 2, OL); }
  else if (o.arm === 'pinca') { r(14, 17, 1, 3, OL); r(17, 17, 1, 3, OL); }
  else if (o.arm === 'canhao') { box(13, 13, 5, 3, '#555a66'); r(17, 14, 1, 1, '#ff6a3a'); }
  else if (o.arm === 'lanca') { r(16, 3, 1, 16, '#8a6a3a'); r(15, 2, 3, 2, '#c8c8d0'); }
  // cabeça
  var hy = 2;
  box(4, hy, 10, 8, c); r(5, hy + 2, 8, 3, '#1a1020'); r(6 + (f ? 2 : 0), hy + 3, 3, 1, '#ff3030');
  if (o.head === 'capacete') { box(3, hy - 1, 12, 4, a); r(3, hy + 2, 12, 1, shade(a, 0.7)); }
  else if (o.head === 'painel') { box(0, 0, 18, 3, '#2a5aa8'); r(4, 0, 1, 3, '#8ab8ff'); r(9, 0, 1, 3, '#8ab8ff'); r(13, 0, 1, 3, '#8ab8ff'); }
  else if (o.head === 'carimbo') { box(3, hy - 2, 12, 4, '#7a4a24'); r(4, hy + 7, 10, 1, '#d1442e'); }
  else if (o.head === 'cartola') { box(5, 0, 8, 4, '#2a2a34'); r(4, 3, 10, 1, '#2a2a34'); r(5, 2, 8, 1, '#b04ee8'); }
  else if (o.head === 'balde') { box(14, 9, 4, 8, '#8a96b0'); r(15, 8, 2, 1, '#555'); }
  else if (o.head === 'chave') { r(8, 0, 2, 2, a); ell(9, 0.5, 2, 1.5, a); }
  else { r(8, 0, 2, 2, a); r(8, 0, 2, 1, '#ff3b3b'); }
  return polish(g.canvas);
}
/* drone (18x12) com hélices piscando */
function drone(c, f) {
  mk(20, 12); r(1, 1, 7, 1, f ? '#dfe8f0' : '#8a96b0'); r(12, 1, 7, 1, f ? '#8a96b0' : '#dfe8f0');
  r(4, 2, 1, 2, OL); r(15, 2, 1, 2, OL);
  box(3, 3, 14, 6, c); r(7, 5, 6, 2, '#1a1020'); r(8 + (f ? 2 : 0), 5, 2, 2, '#ff3030'); r(9, 9, 2, 2, OL);
  return polish(g.canvas);
}
/* máquina-bloco para bosses especiais (24x26): pernas ou esteira + corpo + rosto temático */
function bloco(o, f) {
  mk(26, 28); var c = o.c, c2 = shade(c, 0.7), a = o.a || '#ffd23a';
  if (o.base === 'esteira') { box(1, 21, 24, 6, '#3a3a44'); for (var i = 0; i < 5; i++) ell(4 + i * 4.5 + (f ? 1 : 0), 24, 1.6, 1.6, '#8a8a96'); }
  else { box(5, 20 + (f ? 0 : 1), 5, 8 - (f ? 0 : 1), c2); box(16, 20 + (f ? 1 : 0), 5, 8 - (f ? 1 : 0), c2); }
  box(1, 4, 24, 18, c);
  var fc = o.face;
  if (fc === 'cofre') { ell(13, 13, 6, 6, '#c9a02a'); ell(13, 13, 4, 4, '#ffd23a'); r(12, 9, 2, 8, OL); r(9, 12, 8, 2, OL); }
  else if (fc === 'relogio') { ell(13, 13, 7, 7, '#ffffff'); r(13, 7, 1, 6, OL); r(13, 13, 5, 1, OL); r(12, 12, 3, 3, '#d1442e'); }
  else if (fc === 'papel') { for (var j = 0; j < 5; j++) r(4, 7 + j * 3, 18, 1, '#9aa8c0'); r(17, 16, 5, 4, '#d1442e'); }
  else if (fc === 'porta') { box(8, 8, 10, 14, '#7a4a24'); r(16, 15, 1, 1, '#ffd23a'); r(6, 6, 14, 1, OL); }
  else if (fc === 'portao') { for (var k = 0; k < 6; k++) r(4 + k * 3.6, 6, 1, 15, '#3a3a44'); r(3, 12, 20, 1, '#3a3a44'); ell(13, 14, 2, 2, '#ffd23a'); }
  else if (fc === 'cadeira') { box(6, 0, 14, 10, '#6a3ab8'); r(8, 2, 10, 6, '#8a5ad8'); }
  else if (fc === 'casulo') { ell(13, 13, 8, 9, '#cfd8dc'); ell(13, 13, 5, 6, '#9fb0c0'); r(11, 11, 4, 3, '#ffe0a0'); }
  else if (fc === 'olho') { ell(13, 13, 9, 7, '#ffffff'); ell(13 + (f ? 1 : -1), 13, 5, 5, '#d1442e'); ell(13 + (f ? 1 : -1), 13, 2, 2, '#1a1020'); }
  else if (fc === 'grafico') { box(3, 6, 20, 14, '#ffffff'); r(6, 13, 3, 6, '#3a8cff'); r(11, 9, 3, 10, '#2ecf5a'); r(16, 11, 3, 8, '#d1442e'); }
  else if (fc === 'mapa') { box(3, 6, 20, 14, '#f3e3b0'); r(9, 7, 1, 12, '#c9b88a'); r(16, 7, 1, 12, '#c9b88a'); ell(13, 13, 3, 3, '#3a8cff'); }
  else if (fc === 'antena') { r(12, 0, 2, 6, '#888'); r(8, 1, 10, 1, '#888'); ell(6, 12, 4, 4, '#3a3a44'); ell(20, 12, 4, 4, '#3a3a44'); ell(6, 12, 2, 2, f ? '#ff6a6a' : '#b04ee8'); ell(20, 12, 2, 2, f ? '#b04ee8' : '#ff6a6a'); }
  else if (fc === 'gelo') { r(4, 7, 18, 12, '#bfe8ff'); for (var q = 0; q < 4; q++) r(6 + q * 4, 8, 2, 10, '#8ac8f0'); r(11, 3, 4, 3, '#dfe8f0'); }
  else if (fc === 'bomba') { ell(13, 13, 7, 7, '#5a7a3a'); r(11, 4, 4, 5, '#8a96b0'); r(5, 12, 16, 2, '#3a5a2a'); }
  else if (fc === 'pa') { box(14, 7, 9, 9, '#ffb03a'); r(2, 7, 10, 5, '#8ac8f0'); r(3, 8, 8, 3, '#1a1020'); }
  else if (fc === 'serra') { r(2, 7, 9, 5, '#8ac8f0'); ell(19, 14, 6, 6, '#c8c8d0'); ell(19, 14, 2, 2, OL); }
  else if (fc === 'guindaste') { r(3, 7, 9, 5, '#8ac8f0'); r(13, 0, 3, 12, a); r(13, 0, 12, 2, a); r(23, 2, 1, 8, OL); }
  else { r(4, 8, 18, 5, '#1a1020'); r(7 + (f ? 6 : 0), 9, 5, 3, '#ff3030'); }
  if (o.lamp !== false) { r(11, 1, 4, 3, f ? '#ff3b3b' : a); }
  return polish(g.canvas);
}

/* ---------- bichos novos (16x14, olhando para a direita, 2 quadros) ---------- */
var BICHO = {
  onca: function (f) { mk(22, 14); ell(10, 8, 7, 3.5, '#e8a33a'); ell(18, 6, 3.5, 3, '#e8a33a'); r(19, 3, 1, 2, '#e8a33a'); r(17, 3, 1, 2, '#e8a33a'); r(19, 6, 1, 1, OL); r(21, 7, 1, 1, OL);
    [[6, 6], [9, 9], [12, 6], [14, 9], [8, 8], [11, 7]].forEach(function (p) { r(p[0], p[1], 1, 1, '#5a3a1a'); }); r(1, 6, 3, 1, '#e8a33a'); r(0, 5, 1, 1, '#5a3a1a');
    r(5 + f, 11, 2, 3, '#c8832a'); r(9 - f, 11, 2, 3, '#c8832a'); r(13 + f, 11, 2, 3, '#c8832a'); r(16 - f, 11, 2, 3, '#c8832a'); return polish(g.canvas); },
  tamandua: function (f) { mk(24, 14); ell(11, 7, 7, 4, '#6a5a4a'); r(5, 6, 12, 2, '#2a2420'); r(6, 5, 10, 1, '#e8e0d0'); ell(19, 7, 3, 2, '#8a7a6a'); r(21, 7, 3, 1, '#8a7a6a'); r(19, 6, 1, 1, OL);
    ell(3, 5, 3, 4, '#6a5a4a'); r(6 + f, 10, 2, 4, '#5a4a3a'); r(14 - f, 10, 2, 4, '#5a4a3a'); return polish(g.canvas); },
  carcara: function (f) { mk(20, 14); ell(9, 8, 5, 3, '#6a4a2a'); ell(15, 5, 3, 3, '#f0e8d8'); r(14, 3, 3, 2, '#2a2420'); r(18, 5, 2, 1, '#ffb03a'); r(16, 5, 1, 1, OL); r(2, 8, 4, 2, '#2a2420');
    if (f) { r(6, 1, 7, 5, '#5a3a1a'); } else { r(6, 10, 7, 4, '#5a3a1a'); } return polish(g.canvas); },
  queroquero: function (f) { mk(16, 12); ell(8, 7, 4, 3, '#b8b8b8'); r(6, 8, 5, 2, '#2a2420'); ell(12, 4, 2.5, 2.5, '#8a8a8a'); r(14, 4, 2, 1, '#ff6a5a'); r(10, 1, 2, 2, '#2a2420'); r(13, 3, 1, 1, OL);
    if (f) r(4, 1, 6, 4, '#8a8a8a'); else r(4, 9, 6, 3, '#8a8a8a'); return polish(g.canvas); },
  ourico: function (f) { mk(16, 12); ell(7, 7, 6, 4, '#7a6a5a'); for (var i = 0; i < 7; i++) r(2 + i * 2, 1 + (i % 2), 1, 4, '#f0e8d8'); ell(13, 8, 2.5, 2, '#9a8a7a'); r(14, 7, 1, 1, OL); r(4 + f, 10, 2, 2, '#5a4a3a'); r(9 - f, 10, 2, 2, '#5a4a3a'); return polish(g.canvas); },
  jabuti: function (f) { mk(18, 12); ell(8, 6, 7, 5, '#6a4a2a'); [[5, 4], [9, 3], [8, 7], [4, 7], [12, 6]].forEach(function (p) { box(p[0], p[1], 3, 3, '#e8a33a'); }); ell(16, 8, 2, 2, '#8a7a4a'); r(16, 7, 1, 1, OL);
    r(3 + f, 10, 2, 2, '#8a7a4a'); r(11 - f, 10, 2, 2, '#8a7a4a'); return polish(g.canvas); },
  sucuri: function (f) { mk(30, 10); for (var x = 1; x < 26; x++) { var y = 5 + Math.round(2 * Math.sin((x + f * 3) / 3)); r(x, y, 1, 4, '#5a7a2a'); if (x % 4 === 0) r(x, y + 1, 1, 2, '#2a3a1a'); } ell(27, 6, 3, 2.5, '#6a8a3a'); r(28, 5, 1, 1, OL); return polish(g.canvas); },
  poraque: function (f) { mk(28, 10); for (var x = 1; x < 24; x++) { var y = 4 + Math.round(1.5 * Math.sin((x + f * 4) / 3)); r(x, y, 1, 3, '#4a5a7a'); } ell(25, 5, 3, 2.5, '#5a6a8a'); r(26, 4, 1, 1, '#ffe066'); if (f) { r(6, 1, 1, 2, '#ffe066'); r(14, 8, 1, 2, '#ffe066'); } return polish(g.canvas); },
  tuiuiu: function (f) { mk(18, 16); ell(8, 9, 5, 3.5, '#f8f4e8'); r(12, 3, 2, 6, '#2a2420'); ell(13, 3, 2, 2, '#2a2420'); r(12, 6, 2, 1, '#d1442e'); r(15, 3, 3, 1, '#2a2420'); r(13, 2, 1, 1, '#fff');
    if (f) r(3, 3, 7, 4, '#e8e4d8'); else r(3, 11, 7, 4, '#e8e4d8'); r(7, 12, 1, 4, '#2a2420'); return polish(g.canvas); },
  bugio: function (f) { mk(16, 16); ell(8, 9, 4, 4, '#8a3a1a'); ell(11, 4, 3, 3, '#8a3a1a'); r(12, 3, 1, 1, OL); r(11, 6, 3, 1, '#2a1410'); r(2, 6, 2, 1, '#8a3a1a'); r(1, 3, 1, 3, '#8a3a1a');
    r(6 + f, 12, 2, 4, '#6a2a10'); r(10 - f, 12, 2, 4, '#6a2a10'); return polish(g.canvas); }
};

/* ---------- projéteis, efeitos e itens ---------- */
var MISC = {
  ins_pequi: function () { mk(6, 6); ell(3, 3, 2.6, 2.6, '#c8d84a'); r(2, 1, 1, 1, '#f0f8a0'); return g.canvas; },
  ins_remo: function () { mk(14, 4); r(0, 1, 10, 2, '#a8682c'); ell(11, 2, 3, 2, '#c8883c'); return g.canvas; },
  ins_bolea: function () { mk(12, 6); ell(2, 3, 2, 2, '#7a4a24'); ell(10, 3, 2, 2, '#7a4a24'); r(3, 3, 6, 1, '#e8d8b0'); return g.canvas; },
  ins_laco: function () { mk(10, 10); ell(5, 5, 4, 4, '#d8b878'); ell(5, 5, 2.6, 2.6, 'rgba(0,0,0,0)'); g.clearRect(3, 3, 4, 4); return g.canvas; },
  ins_rede: function () { mk(12, 12); for (var i = 0; i < 12; i += 3) { r(i, 0, 1, 12, '#e8e0d0'); r(0, i, 12, 1, '#e8e0d0'); } return g.canvas; },
  ins_macete: function () { mk(10, 10); r(4, 3, 2, 7, '#7a4a24'); box(0, 0, 10, 4, '#8a6a3a'); return g.canvas; },
  ins_pinhao: function () { mk(6, 8); ell(3, 4, 2.5, 3.5, '#8a4a22'); r(2, 2, 1, 2, '#c8783c'); return g.canvas; },
  ins_tiroR: function () { mk(8, 8); ell(4, 4, 3.6, 3.6, '#ff3b3b'); ell(4, 4, 1.8, 1.8, '#ffd0d0'); return g.canvas; },
  ins_tiroV: function () { mk(8, 8); ell(4, 4, 3.6, 3.6, '#b04ee8'); ell(4, 4, 1.8, 1.8, '#f0d0ff'); return g.canvas; },
  ins_onda: function () { mk(10, 10); ell(5, 6, 5, 4, '#d8c8a8'); ell(5, 7, 3, 2, '#f0e8d0'); return g.canvas; },
  ins_jato: function () { mk(16, 6); r(0, 1, 16, 4, '#4aa3d8'); r(0, 2, 16, 1, '#bfe8ff'); return g.canvas; },
  ins_agua: function () { mk(10, 12); ell(5, 7, 4, 4.5, '#4aa3d8'); r(4, 1, 2, 4, '#4aa3d8'); r(3, 5, 2, 2, '#bfe8ff'); return g.canvas; },
  ins_gelo: function () { mk(10, 10); r(4, 0, 2, 10, '#bfe8ff'); r(0, 4, 10, 2, '#bfe8ff'); r(2, 2, 6, 6, '#e8f8ff'); return g.canvas; },
  ins_folha: function () { mk(8, 6); ell(4, 3, 3.6, 2.4, '#4fbf6a'); r(1, 3, 6, 1, '#2f8a3a'); return g.canvas; },
  ins_vento: function () { mk(16, 8); r(0, 2, 10, 1, '#e8f8ff'); r(3, 4, 12, 1, '#e8f8ff'); r(1, 6, 8, 1, '#e8f8ff'); return g.canvas; },
  ins_sucata: function () { mk(9, 9); ell(4.5, 4.5, 4, 4, '#9aa0aa'); ell(4.5, 4.5, 1.6, 1.6, OL); [[4, 0], [4, 8], [0, 4], [8, 4]].forEach(function (p) { r(p[0], p[1], 1, 1, '#6a707a'); }); r(2, 2, 2, 1, '#e0e6ee'); return g.canvas; },
  ins_chip: function () { mk(7, 4); r(0, 0, 7, 4, '#1a1020'); r(1, 1, 2, 2, '#ff3030'); r(4, 1, 2, 1, '#30d0ff'); return g.canvas; },
  ins_coracaoP: function () { mk(9, 8); r(1, 1, 3, 3, '#ff5a7a'); r(5, 1, 3, 3, '#ff5a7a'); r(1, 3, 7, 2, '#ff5a7a'); r(2, 5, 5, 1, '#ff5a7a'); r(3, 6, 3, 1, '#ff5a7a'); r(2, 2, 1, 1, '#ffd0dc'); return g.canvas; },
  ins_faisca: function () { mk(6, 6); r(2, 0, 2, 6, '#ffe066'); r(0, 2, 6, 2, '#ffe066'); r(2, 2, 2, 2, '#ffffff'); return g.canvas; },
  ins_escudo: function () { mk(40, 40); g.strokeStyle = 'rgba(79,191,106,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(20, 20, 17, 0, Math.PI * 2); g.stroke(); g.fillStyle = 'rgba(79,191,106,0.18)'; g.fill();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; r(Math.round(20 + Math.cos(a) * 17) - 1, Math.round(20 + Math.sin(a) * 17) - 1, 3, 3, '#2f8a3a'); } return g.canvas; },
  ins_torre: function () { mk(20, 40); box(6, 6, 8, 34, '#6a6a78'); for (var y = 8; y < 38; y += 6) { r(7, y, 6, 1, '#4a4a58'); } r(9, 0, 2, 7, '#8a8a96'); ell(10, 2, 3, 2, '#b04ee8'); box(1, 12, 6, 5, '#3a3a44'); box(13, 12, 6, 5, '#3a3a44'); return polish(g.canvas); },
  ins_sombra: function () { mk(24, 6); ell(12, 3, 11, 2.6, 'rgba(0,0,0,0.35)'); return g.canvas; }
};
/* veículos e montarias (vistos de lado; o jogador vai em cima) */
var VEIC = {
  v_rover: function (f) { mk(26, 14); box(3, 3, 18, 6, '#3a8cff'); r(19, 0, 2, 5, '#3a3a44'); ell(6, 11, 3, 3, OL); ell(19, 11, 3, 3, OL); ell(6, 11, 1.5, 1.5, f ? '#c8c8d0' : '#8a8a96'); ell(19, 11, 1.5, 1.5, f ? '#8a8a96' : '#c8c8d0'); r(22, 6, 3, 2, '#ffd23a'); return polish(g.canvas); },
  v_barco: function (f) { mk(30, 12); r(1, 5, 28, 3, '#a8682c'); r(3, 8, 24, 2, '#7a4a24'); r(0, 4, 3, 2, '#a8682c'); r(27, 3, 3, 3, '#a8682c'); r(1, 10 + f, 28, 2, '#4aa3d8'); r(4, 3, 3, 2, '#3a3a44'); return polish(g.canvas); },
  v_jangada: function (f) { mk(30, 26); r(1, 18, 28, 3, '#c8a060'); r(14, 0, 2, 18, '#7a4a24'); for (var y = 1; y < 16; y++) r(16, y, Math.round((16 - y) * 0.8), 1, '#f8f4e8'); r(1, 21 + f, 28, 2, '#4aa3d8'); return polish(g.canvas); },
  v_jegue: function (f) { mk(24, 18); ell(11, 9, 8, 4, '#9a8a7a'); r(18, 3, 4, 6, '#9a8a7a'); r(19, 0, 1, 4, '#9a8a7a'); r(21, 0, 1, 4, '#9a8a7a'); r(20, 5, 1, 1, OL); r(22, 7, 2, 2, '#c8b8a8'); r(2, 7, 2, 4, '#6a5a4a');
    r(5 + f, 12, 2, 6, '#7a6a5a'); r(9 - f, 12, 2, 6, '#7a6a5a'); r(14 + f, 12, 2, 6, '#7a6a5a'); r(17 - f, 12, 2, 6, '#7a6a5a'); return polish(g.canvas); },
  v_cavalo: function (f) { mk(26, 20); ell(12, 9, 9, 4, '#8a4a22'); r(19, 2, 5, 7, '#8a4a22'); r(22, 3, 4, 3, '#8a4a22'); r(23, 4, 1, 1, OL); r(17, 1, 3, 8, '#2a1a10'); r(1, 7, 3, 6, '#2a1a10');
    r(5 + f, 12, 2, 8, '#6a3a1a'); r(9 - f, 12, 2, 8, '#6a3a1a'); r(15 + f, 12, 2, 8, '#6a3a1a'); r(19 - f, 12, 2, 8, '#6a3a1a'); return polish(g.canvas); },
  v_trole: function (f) { mk(28, 12); box(2, 2, 24, 6, '#8a6a3a'); r(12, 0, 4, 3, '#3a3a44'); ell(7, 10, 2.5, 2.5, OL); ell(21, 10, 2.5, 2.5, OL); r(0, 11, 28, 1, '#6a6a6a'); r(6 + f, 9, 2, 1, '#c8c8d0'); return polish(g.canvas); }
};

/* paletas e modelos de robôs por bioma/reino (nome usado nos textos) */
var ROBOS = {
  agrimensor: { c: '#c8c0a8', a: '#ffd23a', head: 'capacete' }, coletor: { c: '#8a96b0', a: '#3a8cff', head: 'balde' }, trator: { c: '#e8a33a', a: '#3a3a44', head: 'capacete' },
  grileiro: { c: '#7a8a5a', a: '#d1442e', head: 'antena', arm: 'serra' }, girassol: { c: '#c8b8e0', a: '#2a5aa8', head: 'painel' }, carropipa: { c: '#4a7ab8', a: '#bfe8ff', head: 'balde' },
  draga: { c: '#6a7a6a', a: '#ffb03a', head: 'capacete', arm: 'pinca' }, queimador: { c: '#b84a2a', a: '#ffd23a', head: 'antena', arm: 'canhao' }, loteador: { c: '#d8d0c0', a: '#d1442e', head: 'capacete', arm: 'lanca' },
  asfaltador: { c: '#4a4a54', a: '#ffd23a', head: 'capacete' }, resort: { c: '#f0f0f8', a: '#3ab8c8', head: 'cartola' }, guindaste: { c: '#ffb03a', a: '#3a3a44', head: 'capacete', arm: 'pinca' },
  cerca: { c: '#8a8a7a', a: '#c8c8d0', head: 'antena', arm: 'lanca' }, colheita: { c: '#2f8a3a', a: '#ffd23a', head: 'capacete', arm: 'serra' }, prensa: { c: '#7a5a3a', a: '#c8a060', head: 'antena', arm: 'pinca' },
  cercador: { c: '#9a7a5a', a: '#ffd23a', head: 'capacete', arm: 'lanca' }, lenhador: { c: '#5a6a7a', a: '#d1442e', head: 'antena', arm: 'serra' }, sentinela: { c: '#3a4050', a: '#ff3b3b', head: 'chave', arm: 'canhao' },
  carimbo: { c: '#9aa8c0', a: '#7a4a24', head: 'carimbo' }, mordomo: { c: '#e1a0e8', a: '#ffd23a', head: 'cartola' }, arquivista: { c: '#c8ccd8', a: '#9aa0aa', head: 'antena', arm: 'pinca' },
  prata: { c: '#c8ccd8', a: '#9fa8da', head: 'antena', arm: 'canhao' }, vintem: { c: '#c9a02a', a: '#ffd23a', head: 'chave' }, letreiro: { c: '#b04ee8', a: '#ff7a7a', head: 'antena', arm: 'canhao' }
};
var BLOCOS = {
  b_trator: { c: '#e8a33a', base: 'esteira', face: 'pa' }, b_cofre: { c: '#9aa0aa', face: 'cofre' }, b_relogio: { c: '#6a5a8a', face: 'relogio' }, b_form: { c: '#e8e0d0', face: 'papel' },
  b_porta: { c: '#5a3a2a', face: 'porta', base: 'esteira' }, b_portao: { c: '#4a4a54', face: 'portao', base: 'esteira' }, b_cadeira: { c: '#3a2a5a', face: 'cadeira' }, b_casulo: { c: '#8a96b0', face: 'casulo' },
  b_olho: { c: '#cfd8dc', face: 'olho', lamp: false }, b_grafico: { c: '#c8ccd8', face: 'grafico' }, b_mapa: { c: '#8a96b0', face: 'mapa' }, b_antena: { c: '#4a4a54', face: 'antena', base: 'esteira' },
  b_gelo: { c: '#5a7a9a', face: 'gelo', base: 'esteira' }, b_bomba: { c: '#4a6a4a', face: 'bomba', base: 'esteira' }, b_serra: { c: '#7a8a5a', face: 'serra', base: 'esteira' }, b_guindaste: { c: '#3a3a44', face: 'guindaste', base: 'esteira', a: '#ffb03a' },
  b_colheita: { c: '#2f8a3a', face: 'serra', base: 'esteira' }, b_prensa: { c: '#7a5a3a', face: 'pa', base: 'esteira' }, b_trem: { c: '#5a6a7a', face: 'serra', base: 'esteira' }, b_cerca: { c: '#8a8a7a', face: 'portao' },
  b_resfria: { c: '#3a6a8a', face: 'gelo', base: 'esteira' }, b_draga: { c: '#6a7a6a', face: 'pa', base: 'esteira' }
};

window.INS_ARTE = {
  ROBOS: ROBOS, BLOCOS: BLOCOS, BICHOS: Object.keys(BICHO), VEIC: Object.keys(VEIC),
  build: function () {
    var out = {};
    Object.keys(ROBOS).forEach(function (k) { out['rb_' + k + '_0'] = robo(ROBOS[k], 0); out['rb_' + k + '_1'] = robo(ROBOS[k], 1); });
    [['dr_cinza', '#8a96b0'], ['dr_roxo', '#7a4ab8'], ['dr_verde', '#5a7a3a'], ['dr_ouro', '#c9a02a'], ['dr_azul', '#3a6ab8']].forEach(function (d) { out[d[0] + '_0'] = drone(d[1], 0); out[d[0] + '_1'] = drone(d[1], 1); });
    Object.keys(BLOCOS).forEach(function (k) { out[k + '_0'] = bloco(BLOCOS[k], 0); out[k + '_1'] = bloco(BLOCOS[k], 1); });
    Object.keys(BICHO).forEach(function (k) { out['an_' + k + '_0'] = BICHO[k](0); out['an_' + k + '_1'] = BICHO[k](1); });
    Object.keys(MISC).forEach(function (k) { out[k] = MISC[k](); });
    Object.keys(VEIC).forEach(function (k) { out[k + '_0'] = VEIC[k](0); out[k + '_1'] = VEIC[k](1); });
    return out;
  }
};
})();
