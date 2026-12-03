/* Insurgência — motor da camada de ação sobre a Entendência.
   Fases laterais: robôs e bichos com Rédea, pisão, armas, poderes da Água-Fala, aliados e um guardião (boss) no fim de cada fase.
   Mapas (Mundo e Reinos): patrulhas, Torres de Sinal, o Colhedor, tiro na direção do movimento e veículos.
   Para jovens e crianças: robôs desmontam em sucata, bichos são libertados, ninguém se machuca de verdade. */
(function () {
'use strict';
var X = window.INSX, ART = window.INS_ARTE, D = window.INS_DADOS;
if (!X || !ART || !D) { if (window.console) console.error('Insurgência: camada de ação não carregou'); return; }
var E = window.E, FONT = X.FONT, W = X.W, H = X.H, GY = X.GY, BARH = X.BARH;
var INS = window.INS = { D: D };

/* ---------- utilidades ---------- */
function snd(n) { try { X.snd(n); } catch (e) {} }
function toast(t) { if (E.ui && E.ui.toast) E.ui.toast(t); }
function rnd(a, b) { return a + Math.random() * (b - a); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function sgn(v) { return v < 0 ? -1 : 1; }
function ov(a, b) { return a && b && a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y; }
function dica(id, txt) { if (!E.flags) return; var k = 'insDica_' + id; if (E.flags[k]) return; E.flags[k] = true; toast(txt); }
function busy(sc) { return !E.ui || E.ui.busy || sc.exiting || sc.leaving || INS.arsenalAberto; }

/* ---------- estado salvo (E.ins) ---------- */
function st() {
  var s = E.ins; if (!s || typeof s !== 'object') s = E.ins = {};
  var d = { sucata: 0, agua: 3, arma: 'estilingue', armas: ['estilingue'], poder: null, poderes: [], aliados: [], veiculos: [], veic: null, veicSel: null, itens: [], bosses: {}, bossN: 0, lib: 0, robos: 0, up: { dano: 0, cantil: 0, colhedor: 0 }, torres: {}, colhedor: {} };
  for (var k in d) if (s[k] === undefined || s[k] === null && d[k] !== null) s[k] = JSON.parse(JSON.stringify(d[k]));
  if (!s.up || typeof s.up !== 'object') s.up = { dano: 0, cantil: 0, colhedor: 0 };
  return s;
}
INS.st = st;
function aguaMax() { var s = st(); return 4 + Math.min(9, E.gotas || 1) + (s.up.cantil || 0) * 2 + (s.up.colhedor || 0); }
function dif() { return (st().bossN || 0) + 1; }
function arma() { return D.ARMAS[st().arma] || D.ARMAS.estilingue; }
function danoArma() { return arma().dmg * (1 + (st().up.dano || 0) * 0.5); }
function addAgua(n) { var s = st(); s.agua = clamp((s.agua || 0) + n, 0, aguaMax()); INS.hud(); }
function addSucata(n) { var s = st(); s.sucata = Math.max(0, (s.sucata || 0) + n); INS.hud(); }
var _svT = null; function salvar() { clearTimeout(_svT); _svT = setTimeout(function () { try { E.persist(); } catch (e) {} }, 1200); }
INS.aguaMax = aguaMax;

/* ---------- texturas ---------- */
function ensureTex(sc) {
  if (sc.textures.exists('ins_pequi')) return;
  var art = ART.build(); Object.keys(art).forEach(function (k) { if (!sc.textures.exists(k)) sc.textures.addCanvas(k, art[k]); });
}
function texOf(sc, base, f) { var k = base + '_' + (f || 0); if (sc.textures.exists(k)) return k; if (sc.textures.exists(base)) return base; return base + '_0'; }

/* ---------- teclas da ação (Z/J atira, X poder, B aliado, R troca/monta, I Arsenal) + controle ---------- */
function mkKeys(sc) { return { k: sc.input.keyboard.addKeys('Z,J,X,B,R,I'), pp: {} }; }
function readKeys(sc, K) {
  var JD = Phaser.Input.Keyboard.JustDown, k = K.k, pad = sc.input.gamepad && sc.input.gamepad.pad1; if (pad && !pad.connected) pad = null;
  function edge(n, cur) { var r = cur && !K.pp[n]; K.pp[n] = cur; return r; }
  function bt(i) { return !!(pad && pad.buttons[i] && pad.buttons[i].pressed); }
  var o = { fire: !!(JD(k.Z) | JD(k.J) | edge('f', bt(5))), poder: !!(JD(k.X) | edge('p', bt(4))), aliado: !!(JD(k.B) | edge('a', bt(3))), troca: !!(JD(k.R) | edge('r', bt(6))), arsenal: !!(JD(k.I) | edge('i', bt(8))) };
  o.held = k.Z.isDown || k.J.isDown || bt(5) || bt(7);
  return o;
}

/* ---------- inimigos: criação comum ---------- */
var VEL = { walker: 75, charger: 80, hopper: 60, shooter: 40, flyer: 95, diver: 95, shell: 70, spiky: 62 };
function mkInimigo(sc, C, def, x, y, seg, mapa) {
  var e = sc.physics.add.sprite(x, y, texOf(sc, def.tex, 0));
  C.grp.add(e);
  var sca = mapa ? 3 : (def.t === 'robo' ? 3.6 : def.t === 'drone' ? 3.4 : 3.6); if (def.tex === 'an_sucuri' || def.tex === 'an_poraque') sca *= 0.8;
  e.setScale(sca).setDepth(mapa ? y : 4);
  e.body.setSize(e.width * 0.72, e.height * 0.8).setOffset(e.width * 0.14, e.height * 0.2);
  e.def = def; e.b = def.b; e.tex = def.tex; e.isBicho = def.t === 'bicho'; e.fly = def.b === 'flyer' || def.b === 'diver' || def.t === 'drone';
  e.hp = def.hp + (dif() > 18 ? 1 : 0) + (dif() > 34 ? 1 : 0); e.dir = Math.random() < 0.5 ? -1 : 1; e.seg = seg; e.home = { x: x, y: y }; e.f = 0; e.fr = 0;
  e.ph = Math.random() * 6; e.spd = (VEL[e.b] || 70) * (1 + Math.min(0.8, dif() * 0.015)); e.ns = sc.time.now + rnd(800, 2200); e.nj = sc.time.now + rnd(600, 1600); e.nd = 0; e.nw = 0;
  e.id = (INS._id = (INS._id || 0) + 1);
  if (e.fly || mapa) e.body.setAllowGravity(false);
  if (mapa && !e.fly && sc.walls) sc.physics.add.collider(e, sc.walls);
  if (e.isBicho) { e.baseTint = 0xffd6d6; e.setTint(e.baseTint); e.chip = sc.add.image(x, y, 'ins_chip').setScale(3).setDepth(mapa ? 3000 : 6); }
  C.en.push(e); return e;
}
function vivos(C) { return C.en.filter(function (e) { return e.active && !e.dead; }); }
function poof(sc, x, y, n, tex) {
  for (var i = 0; i < (n || 6); i++) {
    var f = sc.add.image(x, y, tex || 'ins_faisca').setScale(rnd(2, 3.4)).setDepth(3500);
    sc.tweens.add({ targets: f, x: x + rnd(-70, 70), y: y + rnd(-80, 30), alpha: 0, angle: rnd(-180, 180), duration: rnd(350, 650), onComplete: function (tw, tg) { tg[0].destroy(); } });
  }
}
function numero(sc, x, y, txt, cor) {
  var t = sc.add.text(x, y, txt, { fontFamily: FONT, fontSize: '22px', fontStyle: 'bold', color: cor || '#ffe066', stroke: '#2a1f2d', strokeThickness: 4 }).setOrigin(0.5).setDepth(3600);
  sc.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 700, onComplete: function () { t.destroy(); } });
}
function soltaItem(sc, C, x, y, tipo, n) {
  var key = tipo === 'agua' ? 'ins_agua' : tipo === 'vida' ? 'ins_coracaoP' : 'ins_sucata';
  var it = sc.add.image(x, y, key).setScale(3).setDepth(C.mapa ? 3000 : 6); it.tipo = tipo; it.n = n || 1; it.t0 = sc.time.now; it.vx = rnd(-120, 120); it.vy = C.mapa ? 0 : -rnd(300, 480);
  it.gy = C.mapa ? y : (C.gy || GY) - 14; C.pk.push(it);
}
function hit(sc, C, e, dmg, stun, src) {
  if (!e || e.dead || !e.active) return; var t = sc.time.now;
  if (e.frz > t) dmg = Math.max(dmg, 3);
  e.hp -= dmg; snd('hit');
  if (stun) e.stun = t + stun;
  e.setTintFill(0xffffff); sc.time.delayedCall(70, function () { if (!e.active) return; e.clearTint(); if (e.frz > sc.time.now) e.setTint(0x9fe0ff); else if (e.baseTint) e.setTint(e.baseTint); });
  if (e.hp <= 0) derrota(sc, C, e, src);
  else if (!C.mapa && !e.fly && e.body) e.body.setVelocityY(-180);
}
function derrota(sc, C, e, src) {
  e.dead = true; var s = st(), x = e.x, y = e.y;
  if (e.body) e.body.enable = false;
  if (e.isBicho) {
    s.lib = (s.lib || 0) + 1; snd('liberta');
    if (e.chip) { var ch = e.chip; e.chip = null; sc.tweens.add({ targets: ch, y: ch.y - 90, angle: 360, alpha: 0, duration: 700, onComplete: function () { ch.destroy(); } }); }
    e.clearTint(); e.baseTint = null;
    for (var i = 0; i < 3; i++) { var hz = sc.add.image(x + rnd(-20, 20), y - 30, 'ins_coracaoP').setScale(3).setDepth(3500); sc.tweens.add({ targets: hz, y: y - 110 - i * 20, alpha: 0, duration: 900 + i * 150, onComplete: function (tw, tg) { tg[0].destroy(); } }); }
    var dir = sc.p && sc.p.x < x ? 1 : -1; e.setFlipX(dir < 0);
    sc.tweens.add({ targets: e, x: x + dir * 520, y: C.mapa ? y + rnd(-80, 80) : y, alpha: 0, duration: 1500, onComplete: function () { e.destroy(); } });
    if (Math.random() < 0.6) soltaItem(sc, C, x, y - 20, 'agua', 1);
    dica('livre', 'Bicho libertado! A Rédea da Torre quebrou e ele voltou para casa.');
  } else {
    s.robos = (s.robos || 0) + 1; snd('poof'); poof(sc, x, y - 10, 8);
    var n = 1 + Math.floor(Math.random() * 2) + Math.floor(dif() / 12); for (var j = 0; j < n; j++) soltaItem(sc, C, x, y - 20, 'sucata', 1 + Math.floor(dif() / 15));
    if (Math.random() < 0.25) soltaItem(sc, C, x, y - 20, 'agua', 1);
    if (Math.random() < 0.06) soltaItem(sc, C, x, y - 20, 'vida', 1);
    sc.tweens.add({ targets: e, alpha: 0, scaleY: 0.2, duration: 260, onComplete: function () { e.destroy(); } });
    dica('robo', 'Robô desmontado! Junte a Sucata: ela vira melhoria no Arsenal [I].');
  }
  salvar();
}
function hurt(sc, C, fromX, fromY) {
  var t = sc.time.now, p = sc.p; if (t < C.inv || C.shield > t) return;
  C.inv = t + 1400; snd('hurt'); sc.cameras.main.shake(110, 0.006);
  var dx = p.x - fromX, dy = p.y - (fromY == null ? p.y : fromY), l = Math.hypot(dx, dy) || 1;
  if (C.mapa) { C.kb = t + 220; C.kbv = { x: dx / l * 420, y: dy / l * 420 }; }
  else { C.kb = t + 200; C.kbv = { x: sgn(dx) * 330, y: 0 }; p.body.setVelocityY(-420); }
  sc.tweens.add({ targets: p, alpha: 0.25, yoyo: true, repeat: 6, duration: 90, onComplete: function () { p.setAlpha(1); } });
  if (E.assist) { dica('assist', 'Modo assistido: os golpes não tiram Ânimo.'); return; }
  if (st().itens.indexOf('gibao') >= 0) { C.gib = !C.gib; if (C.gib) { numero(sc, p.x, p.y - 70, 'gibão!', '#e8c878'); return; } }
  if ((E.rec['Ânimo'] || 1) <= 1) { ko(sc, C); return; }
  X.chg('Ânimo', -1);
}
function ko(sc, C) {
  var s = st(), perde = Math.floor((s.sucata || 0) * 0.2); s.sucata -= perde; E.rec['Ânimo'] = 3; C.inv = sc.time.now + 2600;
  try { E.persist(); E.ui.hud(); } catch (e) {}
  toast('Você caiu, mas a Roda te levanta! Ânimo 3' + (perde ? ' · −' + perde + ' sucata' : ''));
  if (!C.mapa && sc.respawn) sc.respawn(false);
  INS.hud();
}

/* ---------- tiro do jogador (lado e mapa) ---------- */
function atirar(sc, C, t) {
  var a = arma(); if (t < C.cdF) return; C.cdF = t + a.cd;
  var p = sc.p, dir = C.mapa ? C.dir : { x: p.flipX ? -1 : 1, y: 0 }, x0 = p.x + dir.x * 34, y0 = p.y + (C.mapa ? dir.y * 30 - 10 : -6), dmg = danoArma();
  snd('tiro');
  if (a.tipo === 'melee') {
    var m = sc.add.image(p.x + dir.x * 50, p.y - 10 + dir.y * 40, a.tex).setScale(4).setDepth(3600).setAngle(-60 * sgn(dir.x || 1));
    sc.tweens.add({ targets: m, angle: 80 * sgn(dir.x || 1), duration: 140, onComplete: function () { m.destroy(); } });
    var box = { x: p.x + (dir.x < 0 ? -130 : dir.x > 0 ? 10 : -60), y: p.y - 70 + (dir.y > 0 ? 40 : dir.y < 0 ? -60 : 0), width: 120, height: 130 };
    vivos(C).forEach(function (e) { if (ov(box, e.body)) hit(sc, C, e, dmg, 600); });
    if (C.boss && ov(box, C.boss.body)) hitBoss(sc, C, dmg, 'arma');
    alvosExtra(sc, C).forEach(function (o) { if (ov(box, o.bb())) o.hit(dmg); });
    return;
  }
  var ang = a.tipo === 'triplo' ? [-0.22, 0, 0.22] : [0];
  ang.forEach(function (da) {
    var dx = dir.x, dy = dir.y, c = Math.cos(da), s = Math.sin(da), vx = (dx * c - dy * s), vy = (dx * s + dy * c);
    var b = sc.add.image(x0, y0, a.tex).setScale(3).setDepth(C.mapa ? 3500 : 6);
    b.vx = vx * a.spd; b.vy = vy * a.spd + (a.tipo === 'arco' && !C.mapa ? -460 : 0); b.g = a.tipo === 'arco' && !C.mapa ? 1300 : 0;
    b.dmg = dmg; b.stun = a.stun || 0; b.area = a.area; b.volta = a.tipo === 'volta'; b.dir = { x: dx, y: dy }; b.t0 = t; b.life = b.volta ? 1500 : 1000; b.hits = {}; b.pierce = b.volta;
    if (b.vx < 0) b.setFlipX(true);
    C.bul.push(b);
  });
}
function updBalas(sc, C, t, dt) {
  var p = sc.p;
  C.bul = C.bul.filter(function (b) {
    if (!b.active) return false;
    if (b.volta) { b.vx -= b.dir.x * 1500 * dt; b.vy -= b.dir.y * 1500 * dt; b.angle += 900 * dt; if (t - b.t0 > 350 && Math.hypot(b.x - p.x, b.y - p.y) < 50) { b.destroy(); return false; } }
    else if (b.texture.key === 'ins_bolea' || b.texture.key === 'ins_pinhao') b.angle += 720 * dt;
    b.vy += (b.g || 0) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (t - b.t0 > b.life || (!C.mapa && b.y > H + 40)) { b.destroy(); return false; }
    var bb = { x: b.x - 14, y: b.y - 14, width: 28, height: 28 }, gone = false;
    vivos(C).some(function (e) {
      if (b.hits[e.id] || !ov(bb, e.body)) return false;
      b.hits[e.id] = 1; hit(sc, C, e, b.dmg, b.stun, 'arma');
      if (b.area) vivos(C).forEach(function (o) { if (o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 150) { o.stun = t + b.stun; numero(sc, o.x, o.y - 40, 'preso!', '#bfe8ff'); } });
      if (!b.pierce) { gone = true; return true; } return false;
    });
    if (!gone && C.boss && !C.boss.dead && ov(bb, C.boss.body) && !b.hits.boss) { b.hits.boss = 1; hitBoss(sc, C, b.dmg, 'arma'); if (!b.pierce) gone = true; else sc.time.delayedCall(300, function () { if (b.hits) b.hits.boss = 0; }); }
    if (!gone) alvosExtra(sc, C).some(function (o) { if (ov(bb, o.bb())) { o.hit(b.dmg); gone = !b.pierce; return true; } return false; });
    if (gone) { poof(sc, b.x, b.y, 2); b.destroy(); return false; }
    return true;
  });
}
function alvosExtra(sc, C) { return C.extra || []; }

/* ---------- projéteis e perigos inimigos ---------- */
function tiroInimigo(sc, C, x, y, vx, vy, tex) {
  var b = sc.add.image(x, y, tex || 'ins_tiroR').setScale(3).setDepth(C.mapa ? 3500 : 6); b.vx = vx; b.vy = vy; b.t0 = sc.time.now; b.life = 3200; b.tipo = 'tiro'; C.eb.push(b); return b;
}
function onda(sc, C, x, dir, cor) { // onda de choque no chão (pule por cima)
  var o = sc.add.image(x, C.gy - 14, cor === 'faisca' ? 'ins_faisca' : 'ins_onda').setScale(4).setDepth(6); o.vx = dir * (380 + dif() * 3); o.vy = 0; o.t0 = sc.time.now; o.life = 1500; o.tipo = 'onda'; C.eb.push(o);
}
function updPerigos(sc, C, t, dt) {
  var pb = sc.p.body;
  C.eb = C.eb.filter(function (b) {
    if (!b.active) return false;
    if (b.tipo === 'queda') { if (t < b.ta) { b.sombra.setAlpha(0.3 + 0.5 * Math.abs(Math.sin(t / 80))); return true; } if (!b.caindo) { b.caindo = true; b.setVisible(true); } b.vy = 950; }
    if (b.tipo === 'raio') { if (t < b.ta) { b.setAlpha(0.25 + 0.3 * Math.abs(Math.sin(t / 60))); return true; } if (!b.ativo) { b.ativo = true; b.setFillStyle(0xff3b3b, 0.85); snd('boom'); } if (t > b.ta + 450) { b.destroy(); return false; }
      if (pb.bottom > b.y - b.height / 2 - 4 && pb.x + pb.width > b.x - b.width / 2 && pb.x < b.x + b.width / 2) hurt(sc, C, sc.p.x - 1); return true; }
    b.x += b.vx * dt; b.y += b.vy * dt; if (b.tipo === 'onda') b.angle += 360 * dt;
    if (b.tipo === 'queda' && b.y >= C.gy - 16) { poof(sc, b.x, b.y, 4, 'ins_onda'); if (b.sombra) b.sombra.destroy(); b.destroy(); return false; }
    if (t - b.t0 > b.life) { if (b.sombra) b.sombra.destroy(); b.destroy(); return false; }
    var r = b.tipo === 'onda' ? 20 : 14, bb = { x: b.x - r, y: b.y - r, width: r * 2, height: r * 2 };
    if (C.shield > t && Math.hypot(b.x - sc.p.x, b.y - sc.p.y) < 80) { poof(sc, b.x, b.y, 2, 'ins_folha'); if (b.sombra) b.sombra.destroy(); b.destroy(); return false; }
    if (ov(bb, pb)) { hurt(sc, C, b.x, b.y); if (b.tipo !== 'onda') { if (b.sombra) b.sombra.destroy(); b.destroy(); return false; } }
    return true;
  });
}
function updItens(sc, C, t, dt) {
  var p = sc.p, s = st();
  C.pk = C.pk.filter(function (it) {
    if (!it.active) return false;
    if (t - it.t0 > 14000) { it.destroy(); return false; }
    var d = Math.hypot(p.x - it.x, p.y - it.y);
    if (t - it.t0 > 350 && d < 170) { it.x += (p.x - it.x) * Math.min(1, dt * 9); it.y += (p.y - 10 - it.y) * Math.min(1, dt * 9); }
    else if (!C.mapa) { it.vy += 1400 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.vx *= 0.98; if (it.y > it.gy) { it.y = it.gy; it.vy = -it.vy * 0.35; it.vx *= 0.6; } }
    else { it.x += it.vx * dt * 0.4; it.vx *= 0.95; }
    if (t - it.t0 > 350 && d < 46) {
      if (it.tipo === 'sucata') { s.sucata = (s.sucata || 0) + it.n; snd('coin'); }
      else if (it.tipo === 'agua') { addAgua(it.n); snd('saber'); }
      else if (it.tipo === 'vida') { X.chg('Ânimo', 1); snd('good'); }
      INS.hud(); it.destroy(); return false;
    }
    return true;
  });
}

/* ---------- poderes da Água-Fala ---------- */
function naTela(sc, o) { var v = sc.cameras.main.worldView; return o.x > v.x - 60 && o.x < v.right + 60 && o.y > v.y - 100 && o.y < v.bottom + 100; }
function anel(sc, x, y, cor, R) { var c = sc.add.circle(x, y, 20, cor, 0).setStrokeStyle(6, cor, 0.9).setDepth(3600); sc.tweens.add({ targets: c, radius: R || 520, alpha: 0, duration: 650, onComplete: function () { c.destroy(); } }); }
function usarPoder(sc, C, t) {
  var s = st(), k = s.poder;
  if (!k) { toast(s.poderes.length ? 'Escolha um poder com [R] ou no Arsenal [I].' : 'Ainda sem poderes: eles chegam com as vitórias contra os guardiões!'); return; }
  var P = D.PODERES[k]; if (!P) return;
  if (k === 'muda' && C.mapa) { toast('A Muda-Ponte só brota nas fases.'); return; }
  if ((s.agua || 0) < P.custo) { toast('Água-Fala insuficiente (' + P.custo + '). Desmonte robôs e liberte bichos para encher o Cantil.'); snd('bad'); return; }
  if (t < (C.cdP || 0)) return; C.cdP = t + 650;
  s.agua -= P.custo; snd('poder'); INS.hud();
  var p = sc.p, dir = C.mapa ? C.dir : { x: p.flipX ? -1 : 1, y: 0 }, ens = vivos(C).filter(function (e) { return naTela(sc, e); }), B = C.boss && !C.boss.dead && naTela(sc, C.boss) ? C.boss : null;
  numero(sc, p.x, p.y - 80, P.n, '#bfe8ff');
  if (k === 'jato') {
    for (var i = 0; i < 12; i++) { var j = sc.add.image(p.x + dir.x * (40 + i * 56), p.y - 8 + dir.y * (40 + i * 56), 'ins_jato').setScale(4).setDepth(3500).setRotation(Math.atan2(dir.y, dir.x)); sc.tweens.add({ targets: j, alpha: 0, duration: 500, delay: i * 18, onComplete: function (tw, tg) { tg[0].destroy(); } }); }
    var lin = function (o) { var rx = o.x - p.x, ry = o.y - p.y, al = rx * dir.x + ry * dir.y, pr = Math.abs(rx * dir.y - ry * dir.x); return al > 0 && al < 720 && pr < 80; };
    ens.forEach(function (e) { if (lin(e)) hit(sc, C, e, 3); }); if (B && lin(B)) hitBoss(sc, C, 3, 'poder'); alvosExtra(sc, C).forEach(function (o) { if (lin(o)) o.hit(3); });
  } else if (k === 'onda') {
    anel(sc, p.x, p.y, 0xffd23a); ens.forEach(function (e) { e.stun = t + 3200; }); if (B) { B.stun = t + 1600; hitBoss(sc, C, 1, 'poder'); }
  } else if (k === 'raizes') {
    C.shield = t + 6000; if (C.shieldImg) C.shieldImg.destroy(); C.shieldImg = sc.add.image(p.x, p.y, 'ins_escudo').setScale(4).setDepth(3600);
  } else if (k === 'espera') {
    C.slow = t + 7000; var ov2 = sc.add.rectangle(W / 2, H / 2, W, H, 0xd8b878, 0.16).setScrollFactor(0).setDepth(3400); sc.time.delayedCall(7000, function () { ov2.destroy(); });
  } else if (k === 'cheia' || k === 'mare') {
    var dm = k === 'mare' ? 3 : 3; sc.cameras.main.shake(k === 'mare' ? 400 : 200, k === 'mare' ? 0.014 : 0.006);
    if (C.mapa) { anel(sc, p.x, p.y, 0x4aa3d8, k === 'mare' ? 460 : 360); ens.forEach(function (e) { if (Math.hypot(e.x - p.x, e.y - p.y) < (k === 'mare' ? 460 : 360)) hit(sc, C, e, dm, 500); }); alvosExtra(sc, C).forEach(function (o) { if (Math.hypot(o.x - p.x, o.y - p.y) < 400) o.hit(dm); }); }
    else {
      [-1, 1].forEach(function (dd) { for (var q = 0; q < 8; q++) { var w = sc.add.image(p.x + dd * q * 70, C.gy - 20, 'ins_agua').setScale(4).setDepth(3500); sc.tweens.add({ targets: w, x: w.x + dd * 500, alpha: 0, duration: 700, delay: q * 30, onComplete: function (tw, tg) { tg[0].destroy(); } }); } });
      ens.forEach(function (e) { if (!e.fly || k === 'mare') hit(sc, C, e, dm, 500); }); if (B && (!B.fly || B.state === 'tonto')) hitBoss(sc, C, dm, 'poder');
    }
  } else if (k === 'muda') {
    var mx = p.x, my = p.body.bottom + 12, pl = C.mudas.create(mx, my, 'px').setVisible(false).setDisplaySize(170, 18).refreshBody();
    var vis = sc.add.rectangle(mx, my, 170, 18, 0x4fbf6a).setStrokeStyle(3, 0x2f8a3a).setDepth(5); for (var f = 0; f < 5; f++) sc.add.image(mx - 70 + f * 35, my - 12, 'ins_folha').setScale(3).setDepth(5).setData('muda', vis);
    p.body.setVelocityY(Math.min(p.body.velocity.y, 0));
    sc.time.delayedCall(9000, function () { if (pl.active) pl.destroy(); sc.tweens.add({ targets: vis, alpha: 0, duration: 400, onComplete: function () { vis.destroy(); } }); });
  } else if (k === 'minuano') {
    for (var v = 0; v < 8; v++) { var vt = sc.add.image(p.x + dir.x * 40, p.y + rnd(-60, 40), 'ins_vento').setScale(4).setDepth(3500).setFlipX(dir.x < 0); sc.tweens.add({ targets: vt, x: vt.x + dir.x * 520, y: vt.y + dir.y * 520, alpha: 0, duration: 520, delay: v * 30, onComplete: function (tw, tg) { tg[0].destroy(); } }); }
    var frente = function (o) { var rx = o.x - p.x, ry = o.y - p.y, al = rx * dir.x + ry * dir.y; return al > -20 && al < 560 && Math.abs(rx * dir.y - ry * dir.x) < 170; };
    ens.forEach(function (e) { if (frente(e)) { hit(sc, C, e, 2, 900); if (e.body && !e.dead) e.body.setVelocity(dir.x * 520, C.mapa ? dir.y * 520 : -300); } });
    if (B && frente(B)) hitBoss(sc, C, 2, 'poder'); alvosExtra(sc, C).forEach(function (o) { if (frente(o)) o.hit(2); });
    if (!C.mapa) { C.kb = t + 180; C.kbv = { x: dir.x * 900, y: 0 }; }
  } else if (k === 'quebradeiras') {
    ['n_cota', 'n_valdete', 'n_nair'].forEach(function (tx, i) {
      var a = i * 2.1, q = sc.add.image(p.x + Math.cos(a) * 60, p.y + 10, tx).setScale(4).setDepth(3500);
      sc.tweens.add({ targets: q, x: p.x + Math.cos(a) * 520, alpha: 0, duration: 900, delay: i * 90, onComplete: function () { q.destroy(); } });
    });
    ens.forEach(function (e) { hit(sc, C, e, 4); }); if (B) hitBoss(sc, C, 3, 'poder'); alvosExtra(sc, C).forEach(function (o) { if (naTela(sc, o)) o.hit(3); });
  } else if (k === 'geada') {
    for (var gq = 0; gq < 14; gq++) { var fl = sc.add.image(sc.cameras.main.worldView.x + rnd(0, W), sc.cameras.main.worldView.y + rnd(0, 200), 'ins_gelo').setScale(3).setDepth(3500); sc.tweens.add({ targets: fl, y: fl.y + 500, alpha: 0, duration: 1400, onComplete: function (tw, tg) { tg[0].destroy(); } }); }
    ens.forEach(function (e) { e.frz = t + 5000; e.setTint(0x9fe0ff); }); if (B) { B.frz = t + 2000; hitBoss(sc, C, 1, 'poder'); }
  }
}
function trocaPoder() { var s = st(); if (!s.poderes.length) { toast('Ainda sem poderes.'); return; } var i = s.poderes.indexOf(s.poder); s.poder = s.poderes[(i + 1) % s.poderes.length]; toast('Poder: ' + D.PODERES[s.poder].n + ' (' + D.PODERES[s.poder].custo + ' de Água-Fala)'); INS.hud(); salvar(); }

/* ---------- aliados (B): entram correndo e derrubam o que estiver na tela ---------- */
function usarAliado(sc, C, t) {
  var s = st(); if (!s.aliados.length) { toast('Ninguém na Roda ainda: aliados chegam quando você vence guardiões!'); return; }
  var B = C.boss && !C.boss.dead ? C.boss : null, roda = !!(B && B.def.roda), agora = Date.now();
  if (agora < (INS.allyT || 0)) { toast('Os aliados estão a caminho: ' + Math.ceil((INS.allyT - agora) / 1000) + ' s'); return; }
  INS.allyT = agora + (roda ? 5000 : 20000);
  C.allyI = ((C.allyI || 0) + 1) % s.aliados.length;
  var lista = roda ? s.aliados.slice() : [s.aliados[C.allyI]], v = sc.cameras.main.worldView, p = sc.p;
  snd('good'); if (roda) { toast('RODA ABERTA! Todas as vozes de Veredália entram juntas!'); sc.cameras.main.flash(300, 255, 240, 200); }
  lista.forEach(function (k, i) {
    var A = D.ALIADOS[k]; if (!A) return;
    var dirx = i % 2 ? -1 : 1, x0 = dirx > 0 ? v.x - 60 : v.right + 60, y0 = C.mapa ? p.y + (i % 3 - 1) * 50 : (C.gy || GY) + 8;
    var a = sc.add.image(x0, y0, A.tex).setScale(4).setOrigin(0.5, C.mapa ? 0.5 : 1).setDepth(3550).setFlipX(dirx < 0);
    if (i === 0) { var fala = sc.add.text(x0, y0 - 140, A.n + ': ' + A.fala, { fontFamily: FONT, fontSize: '17px', color: '#ffffff', backgroundColor: '#14213dee', padding: { x: 8, y: 4 }, wordWrap: { width: 360 } }).setOrigin(0.5, 1).setDepth(3560); sc.tweens.add({ targets: fala, x: dirx > 0 ? v.right - 200 : v.x + 200, duration: 1500, delay: i * 140 }); sc.time.delayedCall(2300, function () { fala.destroy(); }); }
    sc.tweens.add({ targets: a, x: dirx > 0 ? v.right + 80 : v.x - 80, duration: 1500, delay: i * 140, onUpdate: function () { a.y = y0 - Math.abs(Math.sin(a.x / 40)) * 14; }, onComplete: function () { a.destroy(); } });
  });
  sc.time.delayedCall(650, function () {
    if (!sc.sys || !sc.sys.isActive()) return;
    vivos(C).forEach(function (e) { if (naTela(sc, e)) hit(sc, C, e, 3, 600); });
    alvosExtra(sc, C).forEach(function (o) { if (naTela(sc, o)) o.hit(3); });
    if (C.boss && !C.boss.dead && naTela(sc, C.boss)) hitBoss(sc, C, roda ? 2 * lista.length : 3, roda ? 'roda' : 'aliado');
  });
}

/* =====================================================================================
   FASES LATERAIS
   ===================================================================================== */
var L = INS.lado = {};
function roster(lvl) { var k = D.LVL_ROSTER[lvl] || (X.GEN[lvl] ? X.GEN[lvl].dom : X.domOf(lvl)); return D.ROSTER[k] || D.ROSTER['Vila Mutirão']; }
function segsLado(sc) {
  var sol = sc.solids ? sc.solids.getChildren() : [], gy = GY, best = 0;
  sol.forEach(function (o) { var b = o.body; if (b && b.top > 300 && b.top < 720 && b.width > best) { best = b.width; gy = b.top; } });
  var segs = sol.map(function (o) { return o.body; }).filter(function (b) { return b && Math.abs(b.top - gy) <= 8 && b.width > 220; }).map(function (b) { return { l: b.left, r: b.right, y: b.top }; });
  segs.sort(function (a, b) { return a.l - b.l; });
  return { gy: gy, segs: segs };
}
function segEm(C, x, m) { m = m || 0; for (var i = 0; i < C.segs.length; i++) { var s = C.segs[i]; if (x >= s.l + m && x <= s.r - m) return s; } return null; }
L.init = function (sc) {
  ensureTex(sc);
  var lvl = sc.lvl || 1, len = lvl === 1 ? X.LW : (X.LEN[lvl] || 3000), s = st();
  var C = sc._ins = { mapa: false, lvl: lvl, L: len, K: mkKeys(sc), en: [], bul: [], eb: [], pk: [], extra: [], inv: 0, cdF: 0, shield: 0, slow: 0, kb: 0, boss: null, aguaT: sc.time.now, cpx: sc.cp ? sc.cp.x : 0, allyI: -1 };
  C.grp = sc.physics.add.group(); sc.physics.add.collider(C.grp, sc.solids);
  C.mudas = sc.physics.add.staticGroup(); sc.physics.add.collider(sc.p, C.mudas);
  var G = segsLado(sc); C.gy = G.gy; C.segs = G.segs.length ? G.segs : [{ l: 0, r: len, y: GY }];
  spawnLado(sc, C);
  sc.events.once('shutdown', function () { INS.bossBar(null); sc._ins = null; });
  if (s.agua < 2) s.agua = 2;
  if (lvl === 1 && !E.flags.insTut) {
    E.flags.insTut = true;
    sc.time.delayedCall(700, function () { E.ui.run([
      { s: 'ARBOVIA', t: 'A Torre mandou robôs para a vila! Pule na cabeça deles para desmontá-los, ou use o estilingue: [Z] atira (segure para atirar sem parar).' },
      { s: 'ARBOVIA', t: 'Bicho com um chip vermelho na nuca está preso pela Rédea da IA. Um pisão ou um tiro quebra o chip e LIBERTA o bicho: ele volta para casa.' },
      { s: 'ARBOVIA', t: 'Robôs soltam Sucata e às vezes Água-Fala, a água do Cantil que alimenta os poderes. [I] abre o Arsenal com tudo o que você conquistou.' },
      { s: 'ARBOVIA', t: 'No fim de cada fase, um guardião da Torre bloqueia a saída. Resolva a fase do jeito da Roda, conversando e traduzindo, e depois enfrente o guardião!' }]); });
  }
  INS.hud();
};
function spawnLado(sc, C) {
  var ros = roster(C.lvl), d = dif(), n = Math.min(10, 4 + Math.floor(d / 4)); if (sc.noJump) n = 2; if (C.L < 2100) n = Math.min(n, 4);
  var robos = ros.filter(function (r) { return r.t !== 'bicho'; }), bichos = ros.filter(function (r) { return r.t === 'bicho'; });
  var exitX = sc.exitX || (C.L - 90), avoid = [];
  if (sc.npcs) Object.keys(sc.npcs).forEach(function (k) { var o = sc.npcs[k]; if (o && typeof o.x === 'number') avoid.push(o.x); });
  (sc.ecoArr || []).forEach(function (e) { avoid.push(e.x); }); if (sc.eco1) avoid.push(sc.eco1.x); if (sc.eco2) avoid.push(sc.eco2.x);
  var seed = C.lvl * 9973 + 17; function rr() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var placed = [];
  for (var t = 0; t < 240 && placed.length < n; t++) {
    var x = 480 + rr() * Math.max(200, exitX - 820), rel = t > 160;
    if (avoid.some(function (a) { return Math.abs(a - x) < (rel ? 60 : 130); }) || placed.some(function (q) { return Math.abs(q - x) < (rel ? 120 : 200); })) continue;
    var pool = (placed.length % 3 === 2 && bichos.length) ? bichos : (robos.length ? robos : ros), def = pool[Math.floor(rr() * pool.length)];
    if (sc.noJump && (def.b === 'charger' || def.b === 'spiky' || def.b === 'diver')) continue;
    var fly = def.b === 'flyer' || def.b === 'diver' || def.t === 'drone', seg = null;
    if (!fly) { seg = segEm(C, x, 80); if (!seg) continue; }
    placed.push(x);
    mkInimigo(sc, C, def, x, fly ? rnd(230, 360) : C.gy - 70, seg, false);
  }
}
function updLadoInimigo(sc, C, e, t, dt) {
  if (e.dead || !e.active) return;
  var p = sc.p, b = e.body, dx = p.x - e.x, adx = Math.abs(dx), k = C.slow > t ? 0.35 : 1;
  e.fr += dt * 1000; if (e.fr > (e.fly ? 140 : 220)) { e.fr = 0; e.f = 1 - e.f; e.setTexture(texOf(sc, e.tex, e.f)); }
  if (e.chip) { e.chip.setPosition(e.x, e.y - e.displayHeight / 2 - 6); e.chip.setAlpha(Math.floor(t / 260) % 2 ? 1 : 0.55); }
  if (e.frzOn && t > e.frz) { e.frzOn = false; if (e.baseTint) e.setTint(e.baseTint); else e.clearTint(); } if (e.frz > t) e.frzOn = true;
  if (e.y > H + 200) { e.dead = true; if (e.chip) e.chip.destroy(); e.destroy(); return; }
  if (e.frz > t || e.stun > t) { b.setVelocityX(0); if (e.fly) b.setVelocityY(0); if (e.stun > t) e.angle = Math.sin(t / 60) * 8; return; } e.angle = 0;
  var sp = e.spd * k;
  if (e.shell === 'idle') { b.setVelocityX(0); return; }
  if (e.shell === 'roll') {
    b.setVelocityX(e.rdir * 600); e.angle += e.rdir * 900 * dt; if (b.blocked.left) e.rdir = 1; if (b.blocked.right) e.rdir = -1;
    var eb = e.body; vivos(C).forEach(function (o) { if (o !== e && ov(eb, o.body)) hit(sc, C, o, 3); });
    if (C.boss && !C.boss.dead && ov(eb, C.boss.body) && !(e.bossHit > t)) { e.bossHit = t + 500; hitBoss(sc, C, 3, 'casco'); }
    if (t - e.rollT > 2600) { e.shell = null; e.hp = 0; derrota(sc, C, e, 'casco'); }
    return;
  }
  function turn() { if (e.seg) { if (e.x < e.seg.l + 30) e.dir = 1; else if (e.x > e.seg.r - 30) e.dir = -1; } if (b.blocked.left) e.dir = 1; if (b.blocked.right) e.dir = -1; }
  switch (e.b) {
    case 'charger':
      if (e.st === 'tele') { b.setVelocityX(0); e.setTint(Math.floor(t / 60) % 2 ? 0xffffff : (e.baseTint || 0xffffff)); if (t > e.tt) { e.st = 'dash'; e.tt = t + 900; if (e.baseTint) e.setTint(e.baseTint); else e.clearTint(); } }
      else if (e.st === 'dash') { b.setVelocityX(e.dir * 380 * k); if (t > e.tt || b.blocked.left || b.blocked.right || (e.seg && (e.x < e.seg.l + 20 || e.x > e.seg.r - 20))) { e.st = 'rest'; e.tt = t + 900; } }
      else if (e.st === 'rest') { b.setVelocityX(0); if (t > e.tt) e.st = null; }
      else { turn(); b.setVelocityX(e.dir * sp * 0.8); if (adx < 340 && Math.abs(p.y - e.y) < 140 && t > (e.nd || 0)) { e.dir = sgn(dx); e.st = 'tele'; e.tt = t + 420; e.nd = t + 2600; } }
      break;
    case 'hopper':
      turn(); if (b.blocked.down) { b.setVelocityX(e.dir * sp * 0.6); if (t > e.nj) { e.nj = t + rnd(1300, 2200); if (adx < 420) e.dir = sgn(dx); b.setVelocityY(-560 - rnd(0, 140)); b.setVelocityX(e.dir * 170 * k); } }
      break;
    case 'shooter':
      if (Math.abs(e.x - e.home.x) > 90) e.dir = sgn(e.home.x - e.x); turn(); b.setVelocityX(e.dir * sp * 0.5);
      if (adx < 640 && t > e.ns) { e.ns = t + Math.max(1300, 2700 - dif() * 25); var fd = sgn(dx); e.dir = fd; tiroInimigo(sc, C, e.x + fd * 30, e.y - 10, fd * (280 + dif() * 4), 0, e.tex === 'an_bugio' ? 'ins_tiroV' : 'ins_tiroR'); }
      break;
    case 'flyer':
      var tx = e.home.x + Math.sin(t / 1300 + e.ph) * 260, ty = e.home.y + Math.sin(t / 480 + e.ph) * 22; b.setVelocity((tx - e.x) * 2.2 * k, (ty - e.y) * 2.2 * k); e.dir = sgn(b.velocity.x);
      break;
    case 'diver':
      if (e.st === 'dive') { b.setVelocity(e.dvx * k, 520 * k); if (e.y > C.gy - 70) { e.st = 'up'; } }
      else if (e.st === 'up') { b.setVelocity(0, -300 * k); if (e.y <= e.home.y) { e.st = null; e.nd = t + rnd(2000, 3200); } }
      else { var tx2 = e.home.x + Math.sin(t / 1400 + e.ph) * 220, ty2 = e.home.y + Math.sin(t / 500 + e.ph) * 18; b.setVelocity((tx2 - e.x) * 2 * k, (ty2 - e.y) * 2 * k); if (adx < 220 && t > e.nd) { e.st = 'dive'; e.dvx = sgn(dx) * 120; } }
      e.dir = sgn(b.velocity.x || dx);
      break;
    default:
      turn(); b.setVelocityX(e.dir * sp);
  }
  e.setFlipX(e.dir < 0);
}
function toqueLado(sc, C, e, t) {
  var p = sc.p, pb = p.body, eb = e.body;
  if (e.shell === 'idle') { e.shell = 'roll'; e.rdir = p.x < e.x ? 1 : -1; e.rollT = t; snd('hit'); C.inv = Math.max(C.inv, t + 300); dica('casco', 'Chute o bicho enrolado: ele derruba os robôs no caminho e depois vai embora livre!'); return; }
  if (e.shell === 'roll') return;
  var harmless = e.frz > t || e.stun > t;
  if (pb.velocity.y > 40 && pb.bottom - eb.top < 30) {
    if (e.b === 'spiky' && !harmless) { p.body.setVelocityY(-520); hurt(sc, C, e.x); dica('espinho', 'Espinhos! Esse não dá para pisar: use a arma [Z].'); return; }
    var held = sc.ctl && sc.ctl.s && sc.ctl.s.jumpHeld; p.body.setVelocityY(held ? -760 : -560); snd('land');
    if (e.isBicho && e.b === 'shell') { e.shell = 'idle'; e.isBichoShell = true; if (e.chip) { var ch = e.chip; e.chip = null; sc.tweens.add({ targets: ch, y: ch.y - 80, alpha: 0, duration: 600, onComplete: function () { ch.destroy(); } }); } e.clearTint(); e.baseTint = null; e.setScale(e.scaleX, e.scaleY * 0.7); snd('liberta'); return; }
    hit(sc, C, e, harmless ? 3 : 2, 0, 'pisao'); return;
  }
  if (harmless) return;
  if (C.shield > t) { hit(sc, C, e, 1, 500); return; }
  hurt(sc, C, e.x);
}

/* ---------- o guardião (boss) ---------- */
var GENERICO = { n: 'Guardião da Torre', tex: 'rb_sentinela', sc: 8, pats: ['investida', 'tiro', 'salto'], ini: 'ACESSO NEGADO.', dica: 'Pise na cabeça ou use a arma!', fim: 'O guardião desmontou.' };
function bossTex(sc, def, f) { if (def.espelho) return f ? 'av1' : 'av0'; return texOf(sc, def.tex, f); }
L.spawnBoss = function (sc, C) {
  var def0 = D.BOSS[C.lvl] || GENERICO; C.chain = [def0].concat(def0.rush || []); C.ci = 0;
  var p = sc.p, exitX = sc.exitX || (C.L - 90), toEx = exitX >= p.x ? 1 : -1;
  var bx = p.x + toEx * 470; if (Math.abs(exitX - p.x) < 420) bx = p.x - toEx * 470; bx = clamp(bx, 200, C.L - 200);
  var seg = segEm(C, bx, 60); if (!seg) { var best = null, bd = 1e9; C.segs.forEach(function (s) { var cx = (s.l + s.r) / 2, dd = Math.abs(cx - bx); if (dd < bd) { bd = dd; best = s; } }); seg = best; if (seg) bx = clamp(bx, seg.l + 100, seg.r - 100); }
  var l = seg ? Math.max(seg.l + 70, bx - 560) : bx - 400, r = seg ? Math.min(seg.r - 70, bx + 560) : bx + 400;
  C.narrow = (r - l) < 420; if (C.narrow) { l = Math.max(60, bx - 380); r = Math.min(C.L - 60, bx + 380); }
  C.ar = { l: l, r: r, x: bx };
  bossNovo(sc, C, C.chain[0], true);
};
function bossNovo(sc, C, def, first) {
  var d = dif(), B = sc.physics.add.sprite(C.ar.x, -140, bossTex(sc, def, 0));
  B.def = def; B.setScale(def.sc).setDepth(4.5); if (def.tint) B.setTint(def.tint);
  B.body.setSize(B.width * 0.78, B.height * 0.86).setOffset(B.width * 0.11, B.height * 0.14);
  B.fly = !!def.fly; B.hover = !B.fly && (C.narrow || def.low);
  if (B.fly || B.hover) B.body.setAllowGravity(false); else sc.physics.add.collider(B, sc.solids);
  B.hpMax = Math.round((6 + d * 0.8) * (first ? 1 : 0.75) * (def.final ? 1.3 : 1)); B.hp = B.hpMax;
  B.spd = 1 + Math.min(0.9, d * 0.02); B.cd = Math.max(650, 1900 - d * 26);
  B.state = 'entra'; B.t = sc.time.now + 1000; B.pi = 0; B.inv = 0; B.shield = 0; B.stun = 0; B.frz = 0; B.f = 0; B.fr = 0;
  B.homeY = B.fly ? C.gy - 300 : C.gy - B.displayHeight / 2 + 4;
  if (B.fly || B.hover) sc.tweens.add({ targets: B, y: B.homeY, duration: 900, ease: 'Back.easeOut' });
  if (def.tempo) B.tempo = def.tempo * 1000;
  C.boss = B; INS.bossBar(def.n, B.hp, B.hpMax);
  snd('boss'); sc.cameras.main.shake(300, 0.008);
  var falas = [{ s: def.n.toUpperCase(), t: def.ini || '...' }]; if (first && def.dica) falas.push({ s: 'ARBOVIA', t: def.dica });
  E.ui.run(falas);
}
function bossFace(sc, B, p) { B.setFlipX(p.x < B.x); }
L.updBoss = function (sc, C, t, dt) {
  var B = C.boss; if (!B || B.dead || !B.active) return; var p = sc.p, def = B.def, d = dif(), k = C.slow > t ? 0.45 : 1, bd = B.body;
  B.fr += dt * 1000; if (B.fr > 200) { B.fr = 0; B.f = 1 - B.f; B.setTexture(bossTex(sc, def, B.f)); }
  if (B.tempo != null && B.state !== 'entra') { B.tempo -= dt * 1000; if (B.tempo <= 0) { B.tempo = def.tempo * 1000; B.hp = Math.min(B.hpMax, B.hp + Math.ceil(B.hpMax * 0.3)); toast('O relógio zerou e o guardião se consertou! Rápido!'); if (!E.assist && (E.rec['Ânimo'] || 1) > 1) X.chg('Ânimo', -1); } }
  INS.bossBar(def.n + (B.tempo != null ? ' · ' + Math.ceil(B.tempo / 1000) + ' s' : ''), B.hp, B.hpMax, B.shield > t);
  if (B.y > H + 160) { B.setPosition(C.ar.x, -120); bd.setVelocity(0, 0); }
  if (B.x < C.ar.l) { B.x = C.ar.l; if (bd.velocity.x < 0) bd.setVelocityX(0); if (B.state === 'act' && B.pat === 'investida') tonto(B, t, 1100); }
  if (B.x > C.ar.r) { B.x = C.ar.r; if (bd.velocity.x > 0) bd.setVelocityX(0); if (B.state === 'act' && B.pat === 'investida') tonto(B, t, 1100); }
  if (B.frzOn && t > B.frz) { B.frzOn = false; B.clearTint(); if (def.tint) B.setTint(def.tint); } if (B.frz > t && !B.frzOn) { B.frzOn = true; B.setTint(0x9fe0ff); }
  if (B.shieldOn && t > B.shield) { B.shieldOn = false; B.clearTint(); if (def.tint) B.setTint(def.tint); }
  if (B.estrelas) { B.estrelas.setPosition(B.x, B.y - B.displayHeight / 2 - 14); B.estrelas.setVisible(B.state === 'tonto' || B.stun > t); }
  else { B.estrelas = sc.add.text(B.x, B.y, '★ ★ ★', { fontFamily: FONT, fontSize: '20px', color: '#ffe066', stroke: '#2a1f2d', strokeThickness: 4 }).setOrigin(0.5).setDepth(3600).setVisible(false); }
  if (ov(p.body, bd)) bossToque(sc, C, B, t);
  if (B.stun > t || B.frz > t) { bd.setVelocityX(0); if (B.fly || B.hover) bd.setVelocityY(0); return; }
  bossFace(sc, B, p);
  switch (B.state) {
    case 'entra': if (t > B.t && (B.fly || B.hover || bd.blocked.down)) { B.state = 'idle'; B.t = t + B.cd; } break;
    case 'idle':
      if (B.fly) { bd.setVelocity(clamp((p.x - B.x) * 1.2, -170, 170) * k, (B.homeY + Math.sin(t / 400) * 20 - B.y) * 3); }
      else if (B.hover) { bd.setVelocity(clamp((p.x - B.x) * 0.8, -120, 120) * k, (B.homeY - B.y) * 3); }
      else bd.setVelocityX(sgn(p.x - B.x) * 70 * B.spd * k);
      if (t > B.t) {
        B.pat = def.pats[B.pi++ % def.pats.length]; B.state = 'tele'; B.t = t + Math.max(300, 640 - d * 6); bd.setVelocityX(0); if (B.fly || B.hover) bd.setVelocityY(0);
        var ex = sc.add.text(B.x, B.y - B.displayHeight / 2 - 30, '!', { fontFamily: FONT, fontSize: '40px', fontStyle: 'bold', color: '#ff3b3b', stroke: '#2a1f2d', strokeThickness: 6 }).setOrigin(0.5).setDepth(3600);
        sc.tweens.add({ targets: ex, y: ex.y - 20, alpha: 0, duration: 600, onComplete: function () { ex.destroy(); } });
      }
      break;
    case 'tele': if (t > B.t) padrao(sc, C, B, t); else B.x += Math.sin(t / 30) * 1.5; break;
    case 'act': padraoUpd(sc, C, B, t, dt, k); break;
    case 'tonto': bd.setVelocityX(0); if (B.fly && B.y < C.gy - B.displayHeight / 2) bd.setVelocityY(260); else if (B.fly || B.hover) bd.setVelocityY(0); B.angle = Math.sin(t / 70) * 6; if (t > B.t) { B.angle = 0; B.state = B.fly ? 'volta' : 'idle'; B.t = t + B.cd; } break;
    case 'volta': bd.setVelocity(0, (B.homeY - B.y) * 3); if (Math.abs(B.y - B.homeY) < 12) { B.state = 'idle'; B.t = t + B.cd; } break;
  }
};
function tonto(B, t, ms) { B.state = 'tonto'; B.t = t + ms; }
function padrao(sc, C, B, t) {
  var p = sc.p, d = dif(), bd = B.body, pat = B.pat;
  if ((B.fly || B.hover) && pat === 'investida') pat = B.fly ? 'mergulho' : 'investida';
  if (B.fly && pat === 'salto') pat = 'chuva'; if (B.hover && pat === 'salto') pat = 'choque'; if (!B.fly && pat === 'mergulho') pat = 'investida';
  B.pat = pat; B.state = 'act';
  switch (pat) {
    case 'investida': B.dir = sgn(p.x - B.x); B.t = t + 1700; break;
    case 'salto': bd.setVelocityY(-880); bd.setVelocityX(clamp((p.x - B.x) * 1.1, -440, 440)); B.air = false; B.t = t + 3000; break;
    case 'tiro':
      var n = 1 + Math.min(3, Math.floor(d / 10)), ax = p.x - B.x, ay = (p.y - 10) - (B.y - 10), a0 = Math.atan2(ay, ax), spd = 300 + d * 4;
      for (var i = 0; i < n; i++) { var a = a0 + (i - (n - 1) / 2) * 0.22; tiroInimigo(sc, C, B.x + Math.cos(a) * 40, B.y - 10, Math.cos(a) * spd, Math.sin(a) * spd, i % 2 ? 'ins_tiroV' : 'ins_tiroR'); }
      snd('tiro'); B.state = 'idle'; B.t = t + B.cd; break;
    case 'mergulho': B.dvx = clamp((p.x - B.x) * 1.4, -420, 420); B.t = t + 2200; break;
    case 'chuva':
      var m = Math.min(9, 3 + Math.floor(d / 8)), tex = B.def.tex === 'b_form' ? 'ins_rede' : 'ins_tiroV';
      for (var j = 0; j < m; j++) (function (j) {
        var x = clamp(p.x + rnd(-360, 360), C.ar.l - 120, C.ar.r + 120), sh = sc.add.image(x, C.gy - 4, 'ins_sombra').setScale(3).setDepth(5);
        var o = sc.add.image(x, sc.cameras.main.worldView.y - 20, tex).setScale(4).setDepth(6).setVisible(false); o.vx = 0; o.vy = 0; o.t0 = sc.time.now; o.life = 4000; o.tipo = 'queda'; o.ta = sc.time.now + 650 + j * 200; o.sombra = sh; C.eb.push(o);
      })(j);
      B.state = 'idle'; B.t = t + B.cd + 600; break;
    case 'invocar':
      var ros = roster(C.lvl), vivosN = vivos(C).length;
      for (var q = 0; q < 2 && vivosN + q < 5; q++) { var df = ros[Math.floor(Math.random() * ros.length)], fl = df.b === 'flyer' || df.b === 'diver' || df.t === 'drone', xx = clamp(B.x + (q ? 90 : -90), C.ar.l, C.ar.r), sg = segEm(C, xx, 40); if (!fl && !sg) continue; mkInimigo(sc, C, df, xx, fl ? 280 : B.y - 40, sg, false); }
      B.state = 'idle'; B.t = t + B.cd + 400; break;
    case 'sugar': B.t = t + 2200; dica('sugar', 'Ele está aspirando! Corra para o lado contrário.'); break;
    case 'raio':
      var w = (C.ar.r - C.ar.l) + 500, rr = sc.add.rectangle((C.ar.l + C.ar.r) / 2, C.gy - 22, w, 30, 0xff6a6a, 0.3).setDepth(5); rr.tipo = 'raio'; rr.t0 = t; rr.ta = t + 750; rr.life = 2000; C.eb.push(rr);
      dica('raio', 'Raio no chão! Pule na hora em que ele acender.'); B.state = 'idle'; B.t = t + B.cd + 900; break;
    case 'choque': onda(sc, C, B.x, -1, 'faisca'); onda(sc, C, B.x, 1, 'faisca'); snd('boom'); B.state = 'idle'; B.t = t + B.cd; break;
    case 'escudo': B.shield = t + 2300; B.shieldOn = true; B.setTint(0xffd23a); B.t = t + 2300; break;
    default: B.state = 'idle'; B.t = t + B.cd;
  }
}
function padraoUpd(sc, C, B, t, dt, k) {
  var p = sc.p, bd = B.body;
  switch (B.pat) {
    case 'investida': bd.setVelocityX(B.dir * 390 * B.spd * k); if (t > B.t || bd.blocked.left || bd.blocked.right) tonto(B, t, 1100); break;
    case 'salto': if (!bd.blocked.down) B.air = true; if ((B.air && bd.blocked.down) || t > B.t) { onda(sc, C, B.x, -1); onda(sc, C, B.x, 1); sc.cameras.main.shake(160, 0.008); snd('boom'); B.state = 'idle'; B.t = t + B.cd; } break;
    case 'mergulho': bd.setVelocity(B.dvx * k, 640 * k); if (B.y >= C.gy - B.displayHeight / 2 - 6 || t > B.t) { bd.setVelocity(0, 0); B.y = Math.min(B.y, C.gy - B.displayHeight / 2); tonto(B, t, 1000); } break;
    case 'sugar':
      bd.setVelocityX(0); var dir = sgn(B.x - p.x); if (Math.abs(B.x - p.x) > 60) p.x += dir * (160 + dif() * 2) * dt;
      if (Math.random() < 0.4) { var lx = B.x - dir * rnd(200, 420), ly = p.y + rnd(-60, 40), ln = sc.add.image(lx, ly, 'ins_vento').setScale(3).setDepth(5).setAlpha(0.7).setFlipX(dir < 0); sc.tweens.add({ targets: ln, x: B.x, alpha: 0, duration: 400, onComplete: function () { ln.destroy(); } }); }
      if (t > B.t) { tonto(B, t, 1500); B.setTint(0xff8a6a); sc.time.delayedCall(1500, function () { if (B.active && !B.dead) { B.clearTint(); if (B.def.tint) B.setTint(B.def.tint); } }); }
      break;
    case 'escudo': bd.setVelocityX(0); if (t > B.t) tonto(B, t, 900); break;
    default: B.state = 'idle'; B.t = t + B.cd;
  }
}
function bossToque(sc, C, B, t) {
  var p = sc.p, pb = p.body, bb = B.body;
  if (pb.velocity.y > 40 && pb.bottom - bb.top < 40) {
    if (B.def.noStomp) { pb.setVelocityY(-560); hurt(sc, C, B.x); dica('bespinho', 'Esse guardião não aceita pisão: use a arma, os poderes e os aliados!'); return; }
    if (B.shield > t) { pb.setVelocityY(-640); snd('stamp'); return; }
    hitBoss(sc, C, B.state === 'tonto' ? 3 : 2, 'pisao'); pb.setVelocityY(-780); return;
  }
  if (B.stun > t || B.frz > t || B.state === 'entra') return;
  if (C.shield > t) { hitBoss(sc, C, 1, 'raiz'); return; }
  hurt(sc, C, B.x, B.y);
}
function hitBoss(sc, C, dmg, src) {
  var B = C.boss, t = sc.time.now; if (!B || B.dead || B.state === 'entra') return;
  if (B.def.roda && src !== 'roda') { poof(sc, B.x, B.y - 20, 3); snd('stamp'); dica('roda', 'O Núcleo só cai com a Roda Aberta: aperte [B] para chamar TODOS os aliados juntos!'); return; }
  if (B.shield > t && src !== 'roda') { poof(sc, B.x, B.y - 20, 2); snd('stamp'); return; }
  if (t < B.inv) return; B.inv = t + 200;
  if (B.state === 'tonto') dmg = dmg * 1.5;
  dmg = Math.round(dmg * 10) / 10; B.hp -= dmg; snd('hit'); numero(sc, B.x + rnd(-30, 30), B.y - B.displayHeight / 2, '-' + dmg);
  B.setTintFill(0xffffff); sc.time.delayedCall(80, function () { if (!B.active) return; B.clearTint(); if (B.shield > sc.time.now) B.setTint(0xffd23a); else if (B.def.tint) B.setTint(B.def.tint); });
  INS.bossBar(B.def.n, Math.max(0, B.hp), B.hpMax);
  if (B.hp <= 0) bossCai(sc, C, B);
}
function bossCai(sc, C, B) {
  B.dead = true; B.body.enable = false; INS.bossBar(null); if (B.estrelas) B.estrelas.destroy();
  snd('boom'); sc.cameras.main.shake(500, 0.012); sc.cameras.main.flash(200, 255, 255, 255);
  for (var i = 0; i < 4; i++) sc.time.delayedCall(i * 140, function () { if (B.active) poof(sc, B.x + rnd(-60, 60), B.y + rnd(-60, 40), 8); });
  vivos(C).forEach(function (e) { if (!e.isBicho) { e.hp = 0; derrota(sc, C, e); } });
  C.eb.forEach(function (b) { if (b.sombra) b.sombra.destroy(); b.destroy(); }); C.eb = [];
  C.ci++;
  if (C.ci < C.chain.length) {
    sc.tweens.add({ targets: B, alpha: 0, duration: 700, onComplete: function () { B.destroy(); } });
    C.boss = null; sc.time.delayedCall(1500, function () { if (sc._ins === C) bossNovo(sc, C, C.chain[C.ci], false); });
    return;
  }
  var def0 = C.chain[0], s = st(), d0 = dif(), lvl = C.lvl, premio = 10 + d0 * 2;
  if (def0.lib) { B.clearTint(); snd('liberta'); sc.tweens.add({ targets: B, x: B.x + sgn(B.x - sc.p.x) * 700, alpha: 0, duration: 1800, onComplete: function () { B.destroy(); } }); for (var h = 0; h < 6; h++) soltaItem(sc, C, B.x, B.y - 30, 'agua', 1); s.lib = (s.lib || 0) + 1; }
  else { sc.tweens.add({ targets: B, alpha: 0, scaleY: 0.1, duration: 900, onComplete: function () { B.destroy(); } }); }
  for (var q = 0; q < 8; q++) soltaItem(sc, C, B.x + rnd(-40, 40), B.y - 30, 'sucata', 1);
  s.bosses[lvl] = true; s.bossN = (s.bossN || 0) + 1; s.sucata += premio; s.agua = aguaMax();
  var msgs = [{ s: '', t: def0.fim || 'O guardião caiu.' }];
  desbloqueia(D.UNLOCK[lvl], msgs);
  if (def0.guard) msgs.push({ s: 'ARBOVIA', t: 'Você venceu o Guardião de ' + def0.guard + '! A Usina da Torre perdeu força neste Reino.' });
  msgs.push({ s: 'ARBOVIA', t: 'A saída está livre! +' + premio + ' de sucata. (Guardiões vencidos: ' + s.bossN + ' de 47)' });
  C.boss = null; try { E.persist(); } catch (e) {} INS.hud();
  sc.time.delayedCall(900, function () { E.ui.run(msgs); });
}
function desbloqueia(u, msgs) {
  if (!u) return; var s = st();
  (u.arma || []).forEach(function (k) { if (s.armas.indexOf(k) < 0) s.armas.push(k); s.arma = k; var a = D.ARMAS[k]; msgs.push({ s: 'ARSENAL', t: 'Nova arma: ' + a.n + '! ' + a.desc + ' Já está na mão; troque no Arsenal [I].' }); });
  (u.poder || []).forEach(function (k) { if (s.poderes.indexOf(k) < 0) s.poderes.push(k); s.poder = k; var P = D.PODERES[k]; msgs.push({ s: 'ÁGUA-FALA', t: 'Novo poder: ' + P.n + '! ' + P.desc + ' [X] usa (custa ' + P.custo + ' de Água-Fala) · [R] troca de poder.' }); });
  (u.aliado || []).forEach(function (k) { if (s.aliados.indexOf(k) < 0) s.aliados.push(k); var A = D.ALIADOS[k]; msgs.push({ s: A.n.toUpperCase(), t: A.fala + ' (Novo aliado na Roda! Chame com [B].)' }); });
  (u.veiculo || []).forEach(function (k) { if (s.veiculos.indexOf(k) < 0) s.veiculos.push(k); s.veicSel = k; msgs.push({ s: 'VEÍCULO', t: D.VEICULOS[k].n + '! Nos mapas, [R] monta e desmonta: mais rápido e atropela patrulhas.' }); });
  (u.item || []).forEach(function (k) { if (s.itens.indexOf(k) < 0) s.itens.push(k); if (k === 'gibao') msgs.push({ s: 'ARSENAL', t: 'Gibão de couro dos vaqueiros: segura um golpe a cada dois!' }); });
  if (u.cura) { E.rec['Ânimo'] = X.ANIMO_MAX; msgs.push({ s: 'DUDA', t: 'Ânimo cheio! A vila inteira está com você.' }); }
}
L.gate = function (sc, a) {
  var ex = a[a.length - 1]; if (!ex) return a;
  var lvl = sc.lvl || 1, req = /\+1 Lua/.test(ex.lbl); sc._insReq = req;
  if (req && !st().bosses[lvl]) a[a.length - 1] = { x: ex.x, lbl: 'Saída bloqueada: vença o guardião', fn: function () { toast('Um guardião da Torre bloqueia a saída. Vença-o para seguir!'); } };
  return a;
};
L.update = function (sc, t, delta) {
  var C = sc._ins; if (!C || !sc.p || !sc.p.body) return; var dt = Math.min(0.05, delta / 1000), s = st(), keys = readKeys(sc, C.K), bz = busy(sc);
  C.en.forEach(function (e) { if (e.body) e.body.moves = !bz; }); if (C.boss && C.boss.body) C.boss.body.moves = !bz;
  if (keys.arsenal && !(E.ui && E.ui.busy)) { INS.arsenal(); return; }
  if (bz) return;
  var p = sc.p;
  if (t < C.kb && C.kbv) p.body.setVelocityX(C.kbv.x);
  if (C.shieldImg) { if (C.shield > t) C.shieldImg.setPosition(p.x, p.y).setAlpha(0.6 + 0.4 * Math.sin(t / 90)); else { C.shieldImg.destroy(); C.shieldImg = null; } }
  if (sc.cp && sc.cp.x !== C.cpx) { C.cpx = sc.cp.x; if (s.agua < aguaMax()) { s.agua = aguaMax(); toast('Ponto de Roda: o Cantil se encheu de Água-Fala.'); } INS.hud(); }
  if (t - C.aguaT > 6000) { C.aguaT = t; if (s.agua < aguaMax()) addAgua(1); }
  if (keys.fire || (keys.held && t > C.cdF)) atirar(sc, C, t);
  if (keys.poder) usarPoder(sc, C, t);
  if (keys.troca) trocaPoder();
  if (keys.aliado) usarAliado(sc, C, t);
  var pb = p.body;
  C.en.forEach(function (e) { if (!e.dead && e.active) { updLadoInimigo(sc, C, e, t, dt); if (!e.dead && e.active && e.body && ov(pb, e.body)) toqueLado(sc, C, e, t); } });
  C.en = C.en.filter(function (e) { return e.active; });
  updBalas(sc, C, t, dt); updPerigos(sc, C, t, dt); updItens(sc, C, t, dt);
  if (sc._insReq && !s.bosses[C.lvl] && !C.boss && !C.bossWait) { C.bossWait = true; sc.time.delayedCall(600, function () { C.bossWait = false; if (sc._ins === C && !C.boss && !st().bosses[C.lvl] && !busy(sc)) L.spawnBoss(sc, C); }); }
  L.updBoss(sc, C, t, dt);
};

/* =====================================================================================
   MAPAS (Mapa-Mundo e mapas dos Reinos): patrulhas, Torres de Sinal, Colhedor, veículos
   ===================================================================================== */
var M = INS.mapa = {};
M.init = function (sc, tipo) {
  ensureTex(sc);
  var s = st(), C = sc._ins = { mapa: true, tipo: tipo, K: mkKeys(sc), en: [], bul: [], eb: [], pk: [], extra: [], inv: 0, cdF: 0, shield: 0, slow: 0, kb: 0, dir: { x: 1, y: 0 }, aguaT: sc.time.now, allyI: -1, gy: GY };
  C.grp = sc.physics.add.group();
  var bounds = sc.physics.world.bounds, WW = bounds.width, WH = bounds.height + bounds.y, p = sc.p;
  function terra(x, y) { return tipo === 'World' ? !X.aguaMundo(x, y, 50) : !X.aguaReino(x, y, 40); }
  function longe(x, y) {
    if (Math.hypot(x - p.x, y - p.y) < 420) return false;
    var it = (sc.doors || sc.items || []); for (var i = 0; i < it.length; i++) if (Math.hypot(x - it[i].x, y - it[i].y) < 240) return false;
    return true;
  }
  function ponto(cx, cy, R) { for (var tt = 0; tt < 40; tt++) { var a = Math.random() * Math.PI * 2, r = rnd(60, R), x = clamp(cx + Math.cos(a) * r, 80, WW - 80), y = clamp(cy + Math.sin(a) * r * 0.75, bounds.y + 120, WH - 60); if (terra(x, y) && longe(x, y)) return { x: x, y: y }; } return null; }
  var d = dif(), grupos = [];
  if (tipo === 'World') {
    grupos.push({ dom: 'Vila Mutirão', x: 1440, y: 1200, n: 2 });
    X.DOMINIOS.forEach(function (dd) { grupos.push({ dom: dd.n, x: dd.x, y: dd.y + 260, n: 2 + (E.lua >= 5 ? 1 : 0) }); });
  } else {
    var dom = sc.dom || 'Vila Mutirão', ntor = 2, vivas = 0;
    for (var ti = 0; ti < ntor; ti++) { if (!s.torres[dom + '#' + ti]) vivas++; }
    var n = Math.min(10, 5 + Math.floor(d / 8)); if (vivas === 0) n = Math.ceil(n / 2);
    grupos.push({ dom: dom, x: WW / 2, y: WH / 2, n: n, R: Math.max(WW, WH) * 0.5 });
    C.dom = dom;
    for (var tj = 0; tj < ntor; tj++) { if (s.torres[dom + '#' + tj]) continue; var pt = ponto(WW * (tj ? 0.7 : 0.3), WH * 0.55, Math.min(WW, WH) * 0.35); if (pt) mkTorre(sc, C, pt.x, pt.y, dom + '#' + tj); }
    if (!E.flags['usina_' + dom] && D.USINA[dom]) { E.flags['usina_' + dom] = true; sc.time.delayedCall(1500, function () { E.ui.run([{ s: 'ARBOVIA', t: D.USINA[dom] }, { s: 'ARBOVIA', t: 'As antenas roxas são Torres de Sinal: derrube as duas para enfraquecer a patrulha deste Reino. [Z] atira para onde você anda.' }]); }); }
  }
  grupos.forEach(function (g) {
    var ros = D.ROSTER[g.dom] || D.ROSTER['Vila Mutirão'];
    for (var i = 0; i < g.n; i++) { var pt = ponto(g.x, g.y, g.R || 380); if (!pt) continue; var def = ros[Math.floor(Math.random() * ros.length)]; var e = mkInimigo(sc, C, def, pt.x, pt.y, null, true); e.aggro = 300 + d * 3; e.spd = (e.fly ? 120 : 95) * (1 + Math.min(0.7, d * 0.012)); }
  });
  if (tipo === 'World' && E.lua >= 2 && !s.colhedor[E.lua]) sc.time.delayedCall(3500, function () { if (sc._ins === C) mkColhedor(sc, C); });
  if (tipo === 'World' && !E.flags.insTutMapa && E.flags.prologo) { E.flags.insTutMapa = true; sc.time.delayedCall(1800, function () { E.ui.run([{ s: 'ARBOVIA', t: 'Patrulhas da Torre rondam os caminhos! No mapa, [Z] atira para o lado em que você anda e [X] usa o poder da Água-Fala.' }, { s: 'ARBOVIA', t: 'Encostar numa patrulha tira Ânimo. Se preferir só passear, ande longe delas: elas só correm atrás de quem chega perto.' }]); }); }
  if (s.veic && s.veiculos.indexOf(s.veic) >= 0) montar(sc, C, s.veic, true); else s.veic = null;
  sc.events.once('shutdown', function () { INS.bossBar(null); sc._ins = null; });
  INS.hud();
};
function mkTorre(sc, C, x, y, id) {
  var img = sc.add.image(x, y, 'ins_torre').setOrigin(0.5, 1).setScale(4).setDepth(y), d = dif();
  var lbl = sc.add.text(x, y - 176, 'Torre de Sinal', { fontFamily: FONT, fontSize: '14px', color: '#fff', backgroundColor: '#5a2a7acc', padding: { x: 4, y: 1 } }).setOrigin(0.5).setDepth(y + 1);
  var o = { x: x, y: y - 70, hp: 10 + Math.floor(d / 3), hpMax: 10 + Math.floor(d / 3), ns: 0, dead: false, img: img, lbl: lbl };
  o.bb = function () { return { x: x - 32, y: y - 150, width: 64, height: 150 }; };
  o.hit = function (dmg) {
    if (o.dead) return; o.hp -= dmg; snd('hit'); img.setTintFill(0xffffff); sc.time.delayedCall(70, function () { if (img.active) img.clearTint(); }); numero(sc, x, y - 160, '-' + Math.round(dmg * 10) / 10);
    lbl.setText('Torre de Sinal ' + Math.max(0, Math.ceil(o.hp)) + '/' + o.hpMax);
    if (o.hp <= 0) { o.dead = true; st().torres[id] = true; snd('boom'); poof(sc, x, y - 80, 14); sc.cameras.main.shake(300, 0.01); img.destroy(); lbl.destroy(); for (var i = 0; i < 6; i++) soltaItem(sc, C, x + rnd(-40, 40), y - 20, 'sucata', 2); try { X.chg('Visibilidade', 1); } catch (e) {} toast('Torre de Sinal derrubada! A região respira e fica mais visível.'); salvar(); }
  };
  o.upd = function (t) { if (o.dead) return; img.setAlpha(0.85 + 0.15 * Math.sin(t / 200)); var p = sc.p, dd = Math.hypot(p.x - x, p.y - o.y); if (dd < 460 && t > o.ns) { o.ns = t + Math.max(1400, 2600 - dif() * 20); var a = Math.atan2(p.y - o.y, p.x - x), sp = 240 + dif() * 3; tiroInimigo(sc, C, x, o.y - 60, Math.cos(a) * sp, Math.sin(a) * sp, 'ins_tiroV'); } };
  C.extra.push(o);
}
function mkColhedor(sc, C) {
  var p = sc.p, lua = E.lua, d = dif(), x = clamp(p.x + 520, 100, 3100), y = clamp(p.y - 260, 150, 2300);
  var img = sc.add.image(x, y, 'dr_roxo_0').setScale(9).setDepth(4000);
  var o = { x: x, y: y, hp: 12 + lua * 4 + Math.floor(d / 2), dead: false, ns: sc.time.now + 2000, img: img };
  o.hpMax = o.hp;
  o.bb = function () { return { x: o.x - 80, y: o.y - 50, width: 160, height: 100 }; };
  o.hit = function (dmg) {
    if (o.dead) return; o.hp -= dmg; snd('hit'); img.setTintFill(0xffffff); sc.time.delayedCall(70, function () { if (img.active) img.clearTint(); }); numero(sc, o.x, o.y - 60, '-' + Math.round(dmg * 10) / 10);
    INS.bossBar('O Colhedor (Lua ' + lua + ')', Math.max(0, o.hp), o.hpMax);
    if (o.hp <= 0) { o.dead = true; var s = st(); s.colhedor[lua] = true; s.up.colhedor = (s.up.colhedor || 0) + 1; snd('boom'); poof(sc, o.x, o.y, 20); sc.cameras.main.shake(500, 0.012); img.destroy(); INS.bossBar(null);
      var pr = 25 + lua * 5; s.sucata += pr; s.agua = aguaMax(); INS.hud(); salvar(); E.ui.run([{ s: 'ARBOVIA', t: 'O Colhedor caiu! Ele recolhia gente pelas estradas para a Torre. +' + pr + ' de sucata, e o seu Cantil ficou maior (+1 de Água-Fala).' }]); }
  };
  o.upd = function (t, dt) {
    if (o.dead || !img.active) return; var p = sc.p, dx = p.x - o.x, dy = (p.y - 200) - o.y, dd = Math.hypot(dx, dy) || 1, sp = (C.slow > t ? 0.4 : 1) * 110;
    if (o.stun > t || o.frz > t) { } else { o.x += dx / dd * sp * dt; o.y += dy / dd * sp * dt; }
    img.setPosition(o.x, o.y + Math.sin(t / 300) * 10); img.setTexture(Math.floor(t / 120) % 2 ? 'dr_roxo_1' : 'dr_roxo_0'); img.setDepth(o.y + 400);
    if (Math.hypot(p.x - o.x, p.y - o.y) < 620) INS.bossBar('O Colhedor (Lua ' + lua + ')', Math.max(0, o.hp), o.hpMax);
    if (t > o.ns && Math.hypot(p.x - o.x, p.y - o.y) < 600) { o.ns = t + Math.max(1100, 2200 - dif() * 15); var a0 = Math.atan2(p.y - o.y, p.x - o.x); for (var i = -1; i <= 1; i++) tiroInimigo(sc, C, o.x, o.y + 20, Math.cos(a0 + i * 0.25) * 260, Math.sin(a0 + i * 0.25) * 260, 'ins_tiroV'); }
    if (ov(o.bb(), p.body)) hurt(sc, C, o.x, o.y);
  };
  C.extra.push(o); snd('boss');
  if (E.flags['colhedorFala' + lua]) { toast('O Colhedor ronda as estradas!'); return; } E.flags['colhedorFala' + lua] = true;
  E.ui.run([{ s: 'O COLHEDOR', t: 'RECOLHENDO RECURSOS HUMANOS PARA A TORRE...' }, { s: 'ARBOVIA', t: 'É o Colhedor, o drone gigante que ronda as estradas a cada Lua. Derrube-o com a arma e os poderes!' }]);
}
function montar(sc, C, k, silencioso) {
  var s = st(), V = D.VEICULOS[k]; if (!V) return;
  if (C.vs) C.vs.destroy(); C.vs = sc.add.image(sc.p.x, sc.p.y, V.tex + '_0').setScale(4).setOrigin(0.5, 1); C.vk = k; s.veic = k;
  if (!silencioso) { toast('Montou: ' + V.n + ' ([R] desmonta)'); snd('door'); }
}
function desmontar(sc, C) { if (C.vs) { C.vs.destroy(); C.vs = null; } C.vk = null; st().veic = null; toast('Desmontou.'); }
function updMapaInimigo(sc, C, e, t, dt) {
  if (e.dead || !e.active) return;
  e.fr += dt * 1000; if (e.fr > (e.fly ? 140 : 220)) { e.fr = 0; e.f = 1 - e.f; e.setTexture(texOf(sc, e.tex, e.f)); }
  e.setDepth(e.fly ? e.y + 300 : e.y);
  if (e.chip) { e.chip.setPosition(e.x, e.y - e.displayHeight / 2 - 6).setDepth(e.depth + 1); e.chip.setAlpha(Math.floor(t / 260) % 2 ? 1 : 0.55); }
  if (e.frzOn && t > e.frz) { e.frzOn = false; if (e.baseTint) e.setTint(e.baseTint); else e.clearTint(); } if (e.frz > t) e.frzOn = true;
  if (e.frz > t || e.stun > t) { if (!(e.kbT > t)) e.body.setVelocity(0, 0); return; }
  if (e.kbT > t) return;
  var p = sc.p, dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1, k = C.slow > t ? 0.4 : 1, sp = e.spd * k;
  if (dist < e.aggro) { e.body.setVelocity(dx / dist * sp, dy / dist * sp); }
  else {
    if (t > e.nw || !e.tg) { var a = Math.random() * Math.PI * 2, r = rnd(0, 220); e.tg = { x: e.home.x + Math.cos(a) * r, y: e.home.y + Math.sin(a) * r * 0.7 }; e.nw = t + rnd(1800, 3400); }
    var tx = e.tg.x - e.x, ty = e.tg.y - e.y, tl = Math.hypot(tx, ty); if (tl < 12) e.body.setVelocity(0, 0); else e.body.setVelocity(tx / tl * sp * 0.55, ty / tl * sp * 0.55);
  }
  if (e.b === 'shooter' && dist < 480 && t > e.ns) { e.ns = t + Math.max(1500, 2800 - dif() * 20); tiroInimigo(sc, C, e.x, e.y - 10, dx / dist * 260, dy / dist * 260, 'ins_tiroR'); }
  if (Math.abs(e.body.velocity.x) > 2) e.setFlipX(e.body.velocity.x < 0);
}
M.update = function (sc, t, delta) {
  var C = sc._ins; if (!C || !sc.p || !sc.p.body) return; var dt = Math.min(0.05, delta / 1000), s = st(), keys = readKeys(sc, C.K), bz = busy(sc), p = sc.p;
  C.en.forEach(function (e) { if (e.body) e.body.moves = !bz; });
  if (keys.arsenal && !(E.ui && E.ui.busy)) { INS.arsenal(); return; }
  if (C.vs) { C.vs.setPosition(p.x, p.y + 60).setFlipX(p.flipX).setDepth(p.depth + 0.5); var mv = Math.abs(p.body.velocity.x) + Math.abs(p.body.velocity.y) > 5; C.vs.setTexture(D.VEICULOS[C.vk].tex + '_' + (mv && Math.floor(t / 130) % 2 ? 1 : 0)); }
  if (bz) return;
  var v = p.body.velocity; if (Math.abs(v.x) + Math.abs(v.y) > 5) { var l = Math.hypot(v.x, v.y); C.dir = { x: v.x / l, y: v.y / l }; }
  if (C.vk) { var V = D.VEICULOS[C.vk]; p.body.setVelocity(v.x * V.vel, v.y * V.vel); }
  if (t < C.kb && C.kbv) p.body.setVelocity(C.kbv.x, C.kbv.y);
  if (C.shieldImg) { if (C.shield > t) C.shieldImg.setPosition(p.x, p.y).setAlpha(0.6 + 0.4 * Math.sin(t / 90)).setDepth(p.depth + 1); else { C.shieldImg.destroy(); C.shieldImg = null; } }
  if (t - C.aguaT > 6000) { C.aguaT = t; if (s.agua < aguaMax()) addAgua(1); }
  if (keys.fire || (keys.held && t > C.cdF)) atirar(sc, C, t);
  if (keys.poder) usarPoder(sc, C, t);
  if (keys.aliado) usarAliado(sc, C, t);
  if (keys.troca) { if (C.vk) desmontar(sc, C); else if (s.veiculos.length) montar(sc, C, s.veicSel && s.veiculos.indexOf(s.veicSel) >= 0 ? s.veicSel : s.veiculos[s.veiculos.length - 1]); else toast('Sem veículo ainda: o Róver do Léo chega quando você vencer o guardião da fase 8.'); }
  var pb = p.body, movendo = Math.abs(v.x) + Math.abs(v.y) > 40;
  C.en.forEach(function (e) {
    if (e.dead || !e.active) return; updMapaInimigo(sc, C, e, t, dt);
    if (e.dead || !e.active || !e.body || !ov(pb, e.body)) return;
    if (e.frz > t || e.stun > t) { if (e.frz > t) hit(sc, C, e, 3); return; }
    if ((C.vk && movendo) || C.shield > t) { if (!(e.ram > t)) { e.ram = t + 400; hit(sc, C, e, 2); if (!e.dead && e.body) { var dx = e.x - p.x, dy = e.y - p.y, dl = Math.hypot(dx, dy) || 1; e.body.setVelocity(dx / dl * 420, dy / dl * 420); e.kbT = t + 250; } } return; }
    hurt(sc, C, e.x, e.y);
  });
  C.en = C.en.filter(function (e) { return e.active; });
  C.extra.forEach(function (o) { if (o.upd) o.upd(t, dt); }); C.extra = C.extra.filter(function (o) { return !o.dead; });
  updBalas(sc, C, t, dt); updPerigos(sc, C, t, dt); updItens(sc, C, t, dt);
};

/* =====================================================================================
   HUD da ação (na cena UI) e barra do guardião
   ===================================================================================== */
INS.hudInit = function (ui) {
  ensureTex(ui);
  ui.insBox = ui.add.container(0, 0).setDepth(44).setVisible(false);
  ui.insBg = X.pxPanel(ui, 8, H - 56, 640, 48, '#14213d', '#e8a45a', 3, '#0a1020');
  ui.insSuc = ui.add.image(32, H - 32, 'ins_sucata').setScale(3);
  ui.insAg = ui.add.image(150, H - 32, 'ins_agua').setScale(2.6);
  ui.insT = ui.add.text(48, H - 44, '', { fontFamily: FONT, fontSize: '17px', fontStyle: 'bold', color: '#ffffff' });
  ui.insT2 = ui.add.text(170, H - 44, '', { fontFamily: FONT, fontSize: '17px', color: '#bfe8ff' });
  ui.insBox.add([ui.insBg, ui.insSuc, ui.insAg, ui.insT, ui.insT2]);
  ui.insArsBtn = ui.add.text(0, H - 32, 'Arsenal [I]', { fontFamily: FONT, fontSize: '17px', fontStyle: 'bold', color: '#3b2a2a', backgroundColor: '#ffd23a', padding: { x: 8, y: 5 } }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });
  ui.insArsBtn.on('pointerdown', function () { INS.arsenal(); }); ui.insBox.add(ui.insArsBtn);
  ui.bossBox = ui.add.container(0, 0).setDepth(45).setVisible(false);
  ui.bossBg = ui.add.rectangle(W / 2, BARH + 84, 560, 22, 0x14213d).setStrokeStyle(3, 0xe8a45a);
  ui.bossFill = ui.add.rectangle(W / 2 - 276, BARH + 84, 552, 14, 0xd1442e).setOrigin(0, 0.5);
  ui.bossT = ui.add.text(W / 2, BARH + 60, '', { fontFamily: FONT, fontSize: '19px', fontStyle: 'bold', color: '#fff6c8', stroke: '#2a1f2d', strokeThickness: 5 }).setOrigin(0.5);
  ui.bossBox.add([ui.bossBg, ui.bossFill, ui.bossT]);
  INS.hud();
};
INS.hud = function () {
  var ui = E.ui; if (!ui || !ui.insT || !ui.scene) return; var s = st();
  var m = ui.scene.manager, ativo = m.isActive('Trecho') || m.isActive('Sala') || m.isActive('World') || m.isActive('Regiao');
  ui.insBox.setVisible(!!ativo); if (!ativo) { ui.bossBox.setVisible(false); return; }
  var a = arma(), P = s.poder ? D.PODERES[s.poder] : null, mx = aguaMax();
  ui.insT.setText(String(s.sucata || 0));
  ui.insT2.setText((s.agua || 0) + '/' + mx + '   [Z] ' + a.n + '   [X] ' + (P ? P.n + ' (' + P.custo + ')' : '—') + '   [B] ' + (s.aliados.length ? s.aliados.length + ' aliado' + (s.aliados.length > 1 ? 's' : '') : '—'));
  var w = 170 + ui.insT2.width + 20; ui.insArsBtn.x = w + 8; var bw = Math.ceil((w + ui.insArsBtn.width + 22) / 20) * 20;
  if (ui._insW !== bw) { ui._insW = bw; ui.insBg.destroy(); ui.insBg = X.pxPanel(ui, 8, H - 56, bw, 48, '#14213d', '#e8a45a', 3, '#0a1020'); ui.insBox.addAt(ui.insBg, 0); }
};
INS.bossBar = function (nome, hp, max, escudo) {
  var ui = E.ui; if (!ui || !ui.bossBox) return;
  if (!nome) { ui.bossBox.setVisible(false); return; }
  ui.bossBox.setVisible(true); ui.bossT.setText(nome); ui.bossFill.width = Math.max(0, 552 * hp / max); ui.bossFill.setFillStyle(escudo ? 0xffd23a : 0xd1442e);
};

/* =====================================================================================
   ARSENAL [I]: armas, poderes, aliados, veículos, oficina e contas da rebelião (janela HTML)
   ===================================================================================== */
var ARS = null;
function custoUp(k) { var n = st().up[k] || 0; return k === 'dano' ? 25 * (n + 1) : 30 * (n + 1); }
function onde(lvl) { var n = X.levelName ? X.levelName(lvl) : 'fase ' + lvl; return 'vença o guardião da fase ' + lvl + ' (' + n + ')'; }
function quemDestrava(tipo, k) { for (var l in D.UNLOCK) { var u = D.UNLOCK[l]; if (u[tipo] && u[tipo].indexOf(k) >= 0) return +l; } return 0; }
INS.arsenal = function () {
  if (INS.arsenalAberto) { INS.arsenalFecha(); return; }
  if (!E.game || (E.ui && E.ui.busy)) return; // não abre por cima de conversa
  var m = E.game.scene; if (!(m.isActive('Trecho') || m.isActive('Sala') || m.isActive('World') || m.isActive('Regiao'))) { toast('O Arsenal abre nas fases e nos mapas.'); return; }
  INS.arsenalAberto = true; try { E.game.input.keyboard.resetKeys(); E.game.input.keyboard.enabled = false; } catch (e) {} if (E.ui) { E.ui.busy = true; E.ui.promptT && E.ui.promptT.setVisible(false); }
  if (!ARS) {
    ARS = document.createElement('div'); ARS.id = 'insArs';
    ARS.style.cssText = 'position:fixed;inset:0;z-index:20;background:#000b;display:flex;align-items:center;justify-content:center;font-family:"Pixelify Sans","Trebuchet MS",sans-serif';
    document.body.appendChild(ARS);
    ARS.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b) INS.arsenalAcao(b.getAttribute('data-a'), b.getAttribute('data-k')); else if (e.target === ARS) INS.arsenalFecha(); });
    document.addEventListener('keydown', function (e) { if (!INS.arsenalAberto) return; if (e.key === 'Escape' || e.key === 'i' || e.key === 'I') { e.preventDefault(); INS.arsenalFecha(); } });
  }
  ARS.style.display = 'flex'; INS.arsenalDesenha(); snd('page');
};
INS.arsenalFecha = function () { INS.arsenalAberto = false; if (ARS) ARS.style.display = 'none'; try { E.game.input.keyboard.enabled = true; E.game.input.keyboard.resetKeys(); } catch (e) {} if (E.ui) { E.ui.busy = false; E.ui.lock = E.ui.time.now + 200; if (E.ui.proxQ) E.ui.proxQ(); } INS.hud(); salvar(); };
INS.arsenalAcao = function (a, k) {
  var s = st();
  if (a === 'fecha') { INS.arsenalFecha(); return; }
  if (a === 'arma' && s.armas.indexOf(k) >= 0) s.arma = k;
  else if (a === 'poder' && s.poderes.indexOf(k) >= 0) s.poder = k;
  else if (a === 'veic' && s.veiculos.indexOf(k) >= 0) s.veicSel = k;
  else if (a === 'up') {
    if (k === 'folego') { if (s.sucata >= 15 && E.rec['Ânimo'] < X.ANIMO_MAX) { s.sucata -= 15; E.rec['Ânimo'] = X.ANIMO_MAX; snd('good'); try { E.ui.hud(); } catch (e) {} } else snd('bad'); }
    else { var max = 4, n = s.up[k] || 0, c = custoUp(k); if (n < max && s.sucata >= c) { s.sucata -= c; s.up[k] = n + 1; snd('good'); if (k === 'cantil') s.agua = aguaMax(); } else snd('bad'); }
  }
  snd('move'); INS.arsenalDesenha(); INS.hud(); salvar();
};
INS.arsenalDesenha = function () {
  var s = st(), h = [];
  function btn(a, k, on, txt, dis) { return '<button data-a="' + a + '" data-k="' + k + '" ' + (dis ? 'disabled ' : '') + 'style="font:700 16px inherit;font-family:inherit;margin:3px;padding:6px 10px;border:3px solid #3b2a2a;border-radius:8px;cursor:' + (dis ? 'default' : 'pointer') + ';background:' + (on ? '#ffd23a' : dis ? '#d8d0c0' : '#fff') + ';color:' + (dis ? '#8a7a6a' : '#3b2a2a') + '">' + txt + '</button>'; }
  function sec(t) { h.push('<h3 style="margin:14px 0 4px;color:#b4411f;font-size:21px;border-bottom:3px dotted #e8a45a">' + t + '</h3>'); }
  h.push('<div style="width:1000px;max-width:94vw;max-height:88vh;overflow:auto;background:#fff8e1;border:4px solid #3b2a2a;border-radius:10px;padding:18px 26px;color:#3b2a2a;font-size:17px;line-height:1.4">');
  h.push('<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;color:#b4411f;font-size:30px">Arsenal da Insurgência</h2>' + btn('fecha', '', false, '✕ Fechar [I]') + '</div>');
  h.push('<p style="margin:6px 0"><b>Sucata:</b> ' + s.sucata + ' · <b>Água-Fala:</b> ' + s.agua + '/' + aguaMax() + ' · <b>Guardiões vencidos:</b> ' + (s.bossN || 0) + ' de 47 · <b>Robôs desmontados:</b> ' + (s.robos || 0) + ' · <b>Bichos libertados:</b> ' + (s.lib || 0) + '</p>');
  sec('Armas [Z]');
  Object.keys(D.ARMAS).forEach(function (k) { var a = D.ARMAS[k], tem = s.armas.indexOf(k) >= 0; h.push(btn('arma', k, s.arma === k, tem ? a.n : '??? · ' + onde(quemDestrava('arma', k)), !tem)); });
  h.push('<div style="font-size:15px;color:#6a4a2a">' + arma().desc + '</div>');
  sec('Poderes da Água-Fala [X] · trocar: [R] nas fases');
  Object.keys(D.PODERES).forEach(function (k) { var P = D.PODERES[k], tem = s.poderes.indexOf(k) >= 0; h.push(btn('poder', k, s.poder === k, tem ? P.n + ' (' + P.custo + ')' : '??? · ' + onde(quemDestrava('poder', k)), !tem)); });
  if (s.poder) h.push('<div style="font-size:15px;color:#6a4a2a">' + D.PODERES[s.poder].desc + '</div>');
  sec('Aliados na Roda [B]');
  h.push('<div>' + (s.aliados.length ? s.aliados.map(function (k) { return '<span style="display:inline-block;margin:3px;padding:4px 10px;background:#e8f8e0;border:2px solid #4c9f38;border-radius:8px">' + D.ALIADOS[k].n + '</span>'; }).join('') : 'Ninguém ainda: a primeira aliada chega no guardião da fase 2.') + '</div>');
  h.push('<div style="font-size:15px;color:#6a4a2a">Cada chamada traz um aliado que atravessa a tela derrubando robôs (espera de 20 s). Contra o Núcleo do Monólogo, [B] chama a Roda Aberta: todos juntos.</div>');
  sec('Veículos (nos mapas, [R] monta)');
  Object.keys(D.VEICULOS).forEach(function (k) { var V = D.VEICULOS[k], tem = s.veiculos.indexOf(k) >= 0; h.push(btn('veic', k, s.veicSel === k, tem ? V.n : '??? · ' + onde(quemDestrava('veiculo', k)), !tem)); });
  if (s.itens.indexOf('gibao') >= 0) h.push('<div>Equipamento: <b>Gibão de couro</b> (segura um golpe a cada dois).</div>');
  sec('Oficina da Mestra Isabel (gasta Sucata)');
  [['dano', 'Afiar a arma (+50% de dano)'], ['cantil', 'Cantil maior (+2 de Água-Fala)']].forEach(function (u) {
    var n = s.up[u[0]] || 0, c = custoUp(u[0]), mx = n >= 4; h.push(btn('up', u[0], false, u[1] + ' · nível ' + n + '/4' + (mx ? ' (máximo)' : ' · custa ' + c), mx || s.sucata < c));
  });
  h.push(btn('up', 'folego', false, 'Fôlego: Ânimo cheio · custa 15', s.sucata < 15 || E.rec['Ânimo'] >= X.ANIMO_MAX));
  h.push('<p style="font-size:14px;color:#6a4a2a;margin-top:14px">Controles: setas/WASD andam · Espaço pula · [Z] atira (segure) · [X] poder · [R] troca poder (fases) ou monta veículo (mapas) · [B] aliado · [E] fala · [Q] Verte um Ruído · [I] Arsenal · [V] modo assistido (sem perder Ânimo).</p>');
  h.push('</div>');
  ARS.innerHTML = h.join('');
};

/* =====================================================================================
   ganchos nas cenas da Entendência
   ===================================================================================== */
function wrap(C, nome, depois) { var o = C.prototype[nome]; if (!o) return; C.prototype[nome] = function () { var r = o.apply(this, arguments); try { depois.call(this, r, arguments); } catch (e) { console.error('Insurgência', nome, e); } return r; }; }
wrap(X.Trecho, 'create', function () { L.init(this); });
if (X.Sala.prototype.hasOwnProperty('create')) wrap(X.Sala, 'create', function () { L.init(this); });
wrap(X.Trecho, 'update', function (r, a) { L.update(this, a[0], a[1]); });
if (X.Sala.prototype.hasOwnProperty('update')) wrap(X.Sala, 'update', function (r, a) { L.update(this, a[0], a[1]); });
['Trecho', 'Sala'].forEach(function (nm) {
  var C = X[nm]; if (!C.prototype.hasOwnProperty('items')) return; var oi = C.prototype.items;
  C.prototype.items = function () { var a = oi.apply(this, arguments); try { return L.gate(this, a); } catch (e) { console.error(e); return a; } };
});
wrap(X.World, 'create', function () { M.init(this, 'World'); });
wrap(X.World, 'update', function (r, a) { M.update(this, a[0], a[1] || 16); });
wrap(X.Regiao, 'create', function () { M.init(this, 'Regiao'); });
wrap(X.Regiao, 'update', function (r, a) { M.update(this, a[0], a[1] || 16); });
wrap(X.UI, 'create', function () { INS.hudInit(this); });
(function () { var o = X.UI.prototype.update; X.UI.prototype.update = function () { var r = o ? o.apply(this, arguments) : undefined; try { var t = this.time.now; if (!this._insT || t - this._insT > 400) { this._insT = t; INS.hud(); } } catch (e) {} return r; }; })();
})();
