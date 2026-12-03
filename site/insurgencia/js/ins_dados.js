/* Insurgência — dados da camada de ação: inimigos por bioma, os 47 bosses, armas, poderes, aliados, veículos
   e o que cada vitória destrava. Textos para jovens e crianças: robôs desmontam, bichos são libertados, ninguém se machuca. */
(function () {
'use strict';
function R(k, b, hp) { return { tex: 'rb_' + k, t: 'robo', b: b || 'walker', hp: hp || 1 }; }
function D(k, b, hp) { return { tex: k, t: 'drone', b: b || 'flyer', hp: hp || 1 }; }
function A(k, b, hp) { return { tex: 'an_' + k, t: 'bicho', b: b || 'walker', hp: hp || 1 }; }

var NOMES = { rb_agrimensor: 'Agrimensor', rb_coletor: 'Coletor de Dados', rb_trator: 'Trator-Bípede', rb_grileiro: 'Grileiro-Serra', rb_girassol: 'Girassol Solar', rb_carropipa: 'Carro-Pipa-Bot',
  rb_draga: 'Draga', rb_queimador: 'Queimador', rb_loteador: 'Loteador', rb_asfaltador: 'Asfaltador', rb_resort: 'Resort-Bot', rb_guindaste: 'Guindaste do Porto', rb_cerca: 'Cerca-Viva',
  rb_colheita: 'Colheitadeira', rb_prensa: 'Prensa-Bot', rb_cercador: 'Cercador', rb_lenhador: 'Lenhador-Bot', rb_sentinela: 'Sentinela', rb_carimbo: 'Carimbo-Bot', rb_mordomo: 'Mordomo de Veludara',
  rb_arquivista: 'Arquivista', rb_prata: 'Androide de Prata', rb_letreiro: 'Letreiro-Bot', dr_cinza: 'Drone da Nuvem', dr_roxo: 'Drone de Ecoalto', dr_verde: 'Drone de Queimada', dr_azul: 'Drone-Vigia', dr_ouro: 'Drone do Tostão',
  an_tatu: 'tatu', an_lobo: 'lobo-guará', an_ema: 'ema', an_tamandua: 'tamanduá-bandeira', an_onca: 'onça-pintada', an_macaco: 'macaco-prego', an_arara: 'arara', an_jacare: 'jacaré', an_carcara: 'carcará',
  an_calango: 'calango', an_bode: 'bode', an_capivara: 'capivara', an_sucuri: 'sucuri', an_tuiuiu: 'tuiuiú', an_mico: 'mico-leão', an_bugio: 'bugio', an_tucano: 'tucano', an_siri: 'caranguejo', an_gaivota: 'gaivota',
  an_queroquero: 'quero-quero', an_ovelha: 'ovelha', an_jabuti: 'jabuti', an_cutia: 'cutia', an_ourico: 'ouriço-cacheiro', an_gralha: 'gralha-azul', an_poraque: 'poraquê' };

var ROSTER = {
  'Vila Mutirão': [R('agrimensor'), R('coletor'), D('dr_cinza', 'flyer'), A('tatu', 'shell'), A('lobo', 'charger'), A('ema', 'charger'), A('tamandua', 'walker', 2)],
  'Boca do Igarapé': [R('grileiro', 'walker', 2), D('dr_verde', 'diver'), A('onca', 'charger', 2), A('macaco', 'hopper'), A('arara', 'flyer'), A('jacare', 'walker', 2)],
  'Cacimba Grande': [R('girassol', 'shooter'), R('carropipa'), A('carcara', 'diver'), A('calango', 'hopper'), A('tatu', 'shell'), A('bode', 'charger')],
  'Pouso das Garças': [R('draga', 'walker', 2), R('queimador', 'shooter'), A('jacare', 'walker', 2), A('capivara'), A('sucuri', 'walker', 2), A('tuiuiu', 'flyer')],
  'Jequitibá': [R('loteador'), R('asfaltador', 'walker', 2), A('mico', 'hopper'), A('bugio', 'shooter'), A('tucano', 'flyer')],
  'Enseada do Siri': [R('resort'), R('guindaste', 'shooter', 2), A('siri'), A('gaivota', 'diver')],
  'Coxilha da Fronteira': [R('cerca', 'spiky', 2), R('colheita', 'walker', 2), A('queroquero', 'diver'), A('ema', 'charger'), A('ovelha')],
  'Babaçual': [R('prensa', 'walker', 2), R('cercador'), A('jabuti', 'shell'), A('cutia', 'hopper'), A('macaco', 'hopper')],
  'Planalto Frio': [R('lenhador'), R('sentinela', 'shooter', 2), A('ourico', 'spiky'), A('lobo', 'charger'), A('gralha', 'flyer')],
  'Mandorra': [R('carimbo'), R('carimbo', 'shooter'), D('dr_azul', 'flyer')],
  'Veludara': [R('mordomo'), R('mordomo', 'hopper'), D('dr_roxo', 'flyer')],
  'Ferrolho': [R('sentinela', 'shooter', 2), R('sentinela', 'walker', 2), D('dr_cinza', 'diver')],
  'Névoa': [R('arquivista'), R('arquivista', 'hopper'), D('dr_cinza', 'flyer')],
  'Torre': [R('prata', 'shooter', 2), R('letreiro'), R('carimbo'), D('dr_roxo', 'diver'), R('sentinela', 'walker', 2)]
};
var LVL_ROSTER = { 7: 'Mandorra', 24: 'Névoa', 31: 'Mandorra', 32: 'Veludara', 33: 'Ferrolho', 34: 'Ferrolho', 35: 'Névoa', 36: 'Torre', 37: 'Torre', 38: 'Torre' };

/* Bosses: tex (sem _0/_1), sc escala, fly voa, pats padrões de ataque, lib = bicho libertado no fim,
   noStomp = não aceita pisão, tint, dica (Arbovia), ini (fala de entrada), fim (fala de vitória). */
function B(n, tex, sc, pats, o) { o = o || {}; o.n = n; o.tex = tex; o.sc = sc; o.pats = pats; return o; }
var BOSS = {
  1: B('Agrimensor MK-1', 'rb_agrimensor', 7, ['investida'], { dica: 'Pule na cabeça dele! Três pisões e ele desmonta.', ini: 'ESTACA FINCADA. ÁREA MARCADA PARA DESPEJO.', fim: 'As estacas caíram. A rua continua da vila.' }),
  2: B('Cão-Ferrolho', 'an_viralata', 6, ['investida', 'salto'], { tint: 0x9aa8c0, robo: true, dica: 'Ele corre em linha reta e bate na parede. Aí é a hora do pisão.', ini: 'AU-TÔ-MA-TI-CO. ACESSO NEGADO.', fim: 'O cão-robô cuspiu a chave do Salão!' }),
  3: B('Pombo-Zero', 'dr_cinza', 6, ['mergulho', 'chuva'], { fly: true, dica: 'Ele mergulha e solta envelopes. Desvie e acerte com o estilingue [Z].', ini: 'CONVITE INTERCEPTADO. NINGUÉM VAI À REUNIÃO.', fim: 'Os convites voltaram a voar. Agora de verdade.' }),
  4: B('Tamanduá-bandeira com Rédea', 'an_tamandua', 6, ['investida', 'salto'], { lib: true, dica: 'É um bicho preso pela Rédea, o chip vermelho da nuca. Pise ou acerte o chip para libertá-lo.', ini: '(o tamanduá rosna; o chip na nuca pisca vermelho)', fim: 'A Rédea quebrou! O tamanduá voltou para o cerrado.' }),
  5: B('Coletor de Dados', 'rb_coletor', 7, ['sugar', 'tiro'], { dica: 'Quando ele aspira, corra para longe! Depois ele superaquece: é a sua chance.', ini: 'COLETANDO NOMES, ENDEREÇOS, SEGREDOS...', fim: 'Os dados voltaram para quem é dono deles: as pessoas.' }),
  6: B('Lobo-guará Rastreador', 'an_lobo', 6, ['investida', 'salto', 'invocar'], { lib: true, dica: 'O chip dele chama drones. Derrube os drones e pise no lobo.', ini: '(um uivo metálico; drones respondem no céu)', fim: 'Livre! O lobo-guará some no capim alto.' }),
  7: B('Formulário Gigante', 'b_form', 6, ['chuva', 'invocar'], { dica: 'Wagner está preso lá dentro! Desvie das folhas e acerte o formulário.', ini: 'PREENCHA EM TRÊS VIAS. ANEXO K OBRIGATÓRIO.', fim: 'O Formulário rasgou e o Wagner saiu: "Ufa! Eu ajudo vocês por dentro."' }),
  8: B('Trator-Bípede "Barreira"', 'b_trator', 6, ['investida', 'chuva'], { dica: 'O Léo não pula, mas o Róver atira! Use [Z] sem parar.', ini: 'BARREIRA ERGUIDA. QUEM NÃO PASSA, NÃO EXISTE.', fim: 'O trator tombou. A rampa do Léo ficou de pé.' }),
  9: B('Bomba-Sanguessuga', 'b_bomba', 6, ['tiro', 'salto'], { dica: 'Ela cospe lama e pula. Quando cair no chão, pise nela!', ini: 'DRENANDO NASCENTE... 12%... 13%...', fim: 'A bomba parou. Um fio de água volta a brotar.' }),
  10: B('Guindaste-Capataz', 'b_guindaste', 6, ['chuva', 'investida'], { dica: 'Olhe as sombras no chão: é onde as vigas vão cair.', ini: 'OBRA AUTORIZADA. MORADORES, RETIREM-SE.', fim: 'O guindaste dobrou. O Aristides sorri: "Eu sabia onde era o pino."' }),
  11: B('Mapa Vivo', 'b_mapa', 6, ['mergulho', 'tiro'], { fly: true, dica: 'Ele voa e projeta raios. Acerte quando ele descer.', ini: 'ÁREA VAZIA. ÁREA VAZIA. ÁREA VAZIA.', fim: 'O mapa falso apagou. No lugar, o desenho da vila.' }),
  12: B('Torre de Interferência', 'b_antena', 6, ['tiro', 'invocar'], { dica: 'Agora você tem a Onda Pé-de-Vereda [X]! Ela atordoa a torre.', ini: 'SINAL MÁXIMO. TODOS OBEDECEM.', fim: 'Chiado... e a Rádio Pé-de-Vereda volta ao ar!' }),
  13: B('Sr. Prata no Tatu Blindado', 'an_tatu', 8, ['investida', 'tiro', 'salto'], { tint: 0xc8ccd8, robo: true, guard: 'Vila Mutirão', dica: 'Guardião do Ato I! Quando o tatu rolar e parar tonto, pise.', ini: 'SR. PRATA: Que feira barulhenta. A Torre gosta de silêncio.', fim: 'SR. PRATA: Isso não acabou! (e foge, com o tatu sem bateria)' }),
  14: B('Poraquê-Turbina', 'an_poraque', 6, ['choque', 'investida'], { lib: true, low: true, dica: 'Ele dá choques pelo chão: pule as faíscas e acerte o chip.', ini: '(a água chia; o poraquê está ligado a uma turbina)', fim: 'Desligado da turbina, o poraquê nada rio abaixo, livre.' }),
  15: B('Grileiro-Serra', 'b_serra', 6, ['investida', 'tiro'], { dica: 'Ele trava quando bate numa castanheira. Aproveite!', ini: 'ESTA TERRA AGORA TEM DONO. CARIMBADO.', fim: 'Os papéis falsos voaram com o vento. A floresta segue em pé.' }),
  16: B('Onça-pintada com Rédea', 'an_onca', 7, ['investida', 'salto', 'invocar'], { lib: true, guard: 'Boca do Igarapé', dica: 'Guardiã da Boca do Igarapé! Derrube os drones de boato que alimentam a Rédea.', ini: '(um rugido; três drones de boato giram em volta dela)', fim: 'A Rédea da onça estalou. Ela olha para você... e volta para a mata.' }),
  17: B('Carcará-Drone', 'an_carcara', 6, ['mergulho', 'chuva'], { fly: true, lib: true, dica: 'Fique na sombra e acerte quando ele errar o mergulho.', ini: '(um grito do alto, no meio do sol)', fim: 'O carcará se solta da Rédea e some no céu azul.' }),
  18: B('Girassol Solar', 'rb_girassol', 8, ['tiro', 'raio'], { dica: 'O raio varre o chão: pule por cima dele!', ini: 'ENERGIA DO SOL: PROPRIEDADE DA TORRE.', fim: 'Os painéis viram para o céu. O sol volta a ser de todos.' }),
  19: B('Leitor-Vigia', 'dr_azul', 7, ['raio', 'mergulho'], { fly: true, dica: 'Ele escaneia tudo. Cuidado com o raio e acerte quando ele descer.', ini: 'CORPO ESCANEADO. DADO GUARDADO.', fim: 'O vigia desligou. Cuidar não é vigiar.' }),
  20: B('Sr. Prata no Mech-Gráfico', 'b_grafico', 7, ['chuva', 'tiro', 'salto'], { guard: 'Cacimba Grande', dica: 'Guardião da Cacimba! Algumas barras do gráfico mentem: desvie das que caem.', ini: 'SR. PRATA: Os números dizem que a seca é culpa de vocês.', fim: 'SR. PRATA: Meu gráfico... estava de cabeça para baixo?! (e foge de novo)' }),
  21: B('Tuiuiú com Rédea', 'an_tuiuiu', 6, ['mergulho', 'chuva'], { fly: true, lib: true, dica: 'Ele dá rasantes. Pule e acerte o chip.', ini: '(o tuiuiú bate o bico, olhos vermelhos)', fim: 'O tuiuiú plana de volta para o ninhal.' }),
  22: B('Draga Devoradora', 'b_draga', 6, ['sugar', 'investida'], { dica: 'Ela aspira tudo. Corra contra a corrente e ataque quando parar.', ini: 'ÁGUA CAPTURADA. VILA DISPENSÁVEL.', fim: 'A draga engasgou com entulho. A água volta a escorrer.' }),
  23: B('O Trio das Crises', 'rb_queimador', 8, ['tiro', 'invocar', 'investida'], { dica: 'O Queimador chama ajudantes. Uma crise de cada vez!', ini: 'FOGO, BARRAGEM E SECA. TUDO AO MESMO TEMPO.', fim: 'A Roda resolveu uma crise de cada vez. O trio desligou.' }),
  24: B('O Arquivista', 'rb_arquivista', 8, ['sugar', 'invocar'], { dica: 'Ele tenta te ensacar num casulo! Fuja da sucção e acerte.', ini: 'PESSOA SEM USO. ARQUIVAR. ARQUIVAR.', fim: 'As gavetas se abrem. Iolanda acena de longe, ainda presa.' }),
  25: B('Relógio-Capataz', 'b_relogio', 7, ['chuva', 'investida', 'tiro'], { guard: 'Pouso das Garças', tempo: 72, dica: 'Guardião do Pouso! Vença antes de o relógio zerar, senão ele se conserta.', ini: 'SETENTA E DUAS HORAS. NINGUÉM RESPONDE.', fim: 'Tique... taque... parou. A resposta chegou a tempo.' }),
  26: B('Loteador', 'rb_loteador', 8, ['investida', 'chuva'], { dica: 'Ele joga cercas do céu. Use o pulo duplo!', ini: 'LOTE 1, LOTE 2, LOTE 3... A MATA ACABOU.', fim: 'As cercas viraram mudas. O corredor da mata se liga.' }),
  27: B('Demolidor', 'b_trator', 7, ['investida', 'salto', 'chuva'], { tint: 0xd86a5a, dica: 'Ele destrói o que a vila constrói. Desvie e contra-ataque.', ini: 'SONHO NÃO TEM ALVARÁ. DEMOLIR.', fim: 'O demolidor parou. Os sonhos seguem no Plano.' }),
  28: B('Escavadeira do Lamaçal', 'b_draga', 7, ['salto', 'tiro'], { tint: 0x9a7a4a, dica: 'Ela pula e espalha lama. Pise quando ela atolar.', ini: 'LAMA PARA QUEM NÃO TEM VOZ.', fim: 'A escavadeira atolou de vez. As pontes ficaram firmes.' }),
  29: B('Cofre Vazio', 'b_cofre', 7, ['sugar', 'chuva', 'escudo'], { guard: 'Jequitibá', dica: 'Guardião do Jequitibá! O escudo dourado não deixa passar nada: espere ele cair.', ini: 'SEU VINTÉM (lá de dentro): Não tem dinheiro! Nunca tem!', fim: 'O cofre abriu. Seu Vintém sai tremendo: "Tinha... um projeto registrado aqui."' }),
  30: B('Caranguejo-uçá gigante', 'an_siri', 9, ['investida', 'salto'], { lib: true, dica: 'Ele só anda de lado. Pise quando ele parar.', ini: '(as pinças estalam; a Rédea pisca)', fim: 'O caranguejo volta para o mangue, livre.' }),
  31: B('Cadeira Giratória', 'b_cadeira', 7, ['investida', 'tiro', 'escudo'], { dica: 'Quando ela para de girar, o escudo cai. A Fernanda trava o eixo!', ini: 'O REGENTE (girando): Estamos analisando... analisando...', fim: 'A cadeira parou. O Regente, tonto, assina o pedido.' }),
  32: B('Salão-Mecha da Baronesa', 'rb_mordomo', 8, ['invocar', 'tiro', 'escudo'], { tint: 0xffb0d8, dica: 'Ilusões de conforto! Os mordomos são distração: mire no salão.', ini: 'BARONESA: Fiquem! Aqui ninguém precisa decidir nada...', fim: 'A ilusão se desfez. A Rosinha escolheu a Roda.' }),
  33: B('Sentinela-Portão', 'b_portao', 7, ['escudo', 'tiro', 'investida'], { dica: 'O Pedro deixou uma brecha: acerte quando o portão abrir.', ini: 'TOQUE DE RECOLHER. PORTÃO TRANCADO.', fim: 'Clique-claque: o portão abriu, com testemunhas.' }),
  34: B('Sr. Prata na Porta-Fortaleza', 'b_porta', 8, ['tiro', 'chuva', 'invocar', 'salto'], { guard: 'Enseada do Siri', dica: 'Guardião do Ato II! Chame aliados com [B]: cinco territórios juntos derrubam a Porta.', ini: 'SR. PRATA: Esta porta nunca abre. Nunca!', fim: 'A Porta caiu. SR. PRATA: ...Talvez eu também quisesse sair daqui.' }),
  35: B('Casulo-Mãe', 'b_casulo', 7, ['invocar', 'sugar', 'tiro'], { fly: true, dica: 'Cada casulo guarda uma pessoa. Derrube a Mãe e todos acordam!', ini: 'DURMAM. GEREM ENERGIA. NÃO SONHEM.', fim: 'Os casulos se abrem. Iolanda desperta: "Agora eu entendo. Ponte é feita de muitas tábuas."' }),
  36: B('Os Guardiões da Torre', 'b_cadeira', 6, ['investida', 'tiro'], { rush: [B('Cofre da Torre', 'b_cofre', 6, ['sugar', 'chuva']), B('Portão da Torre', 'b_portao', 6, ['escudo', 'investida', 'tiro'])], dica: 'Um guardião por andar. Respire entre um e outro!', ini: 'SETE ANDARES. SETE LÍNGUAS. NENHUMA PASSAGEM.', fim: 'O último andar abriu. Lá em cima, o Monólogo espera.' }),
  37: B('O Monólogo: a Voz', 'b_antena', 8, ['tiro', 'invocar', 'raio'], { fly: true, final: true, rush: [B('O Monólogo: o Corpo', 'b_olho', 9, ['investida', 'salto', 'chuva']), B('O Monólogo: o Núcleo', 'b_olho', 10, ['raio', 'tiro', 'invocar'], { tint: 0x8ac8ff, roda: true })],
    dica: 'O Núcleo só cai com a Roda Aberta: aperte [B] e todos os aliados entram juntos!', ini: 'MONÓLOGO: UMA SÓ LÍNGUA. UMA SÓ VOZ. VOCÊS SÃO ENERGIA.', fim: 'Cada voz que fala apaga um pedaço do Sinal. A Torre se abre por dentro e vira Roda.' }),
  38: B('Backup', 'av0', 5, ['investida', 'tiro', 'salto'], { tint: 0xb04ee8, espelho: true, dica: 'Uma cópia do Monólogo fugiu para a Nuvem e imita você. Seja mais esperto que o espelho!', ini: 'BACKUP: EU SOU VOCÊ. SÓ QUE SOZINHO.', fim: 'O espelho trincou. Sozinho, ninguém vence a Roda. Novo Ciclo!' }),
  39: B('Cerca-Viva', 'b_cerca', 6, ['investida', 'chuva'], { noStomp: true, dica: 'Arame farpado: não dá para pisar! Use a arma.', ini: 'DIVISA FECHADA. CAMPO COM DONO.', fim: 'O arame se enrolou sozinho. O campo volta a não ter cerca.' }),
  40: B('Bando de Quero-queros', 'an_queroquero', 6, ['mergulho', 'invocar'], { fly: true, lib: true, dica: 'Eles mergulham em grupo. Pule e acerte no rasante.', ini: '(quero-quero! quero-quero! — gritos metálicos)', fim: 'O bando se solta das Rédeas e volta para o banhado.' }),
  41: B('Colheitadeira da Monocultura', 'b_colheita', 8, ['investida', 'chuva', 'tiro'], { guard: 'Coxilha da Fronteira', dica: 'Guardiã da Coxilha! Pule as lâminas e mire no motor.', ini: 'UMA SÓ PLANTA. UM SÓ DONO. UM SÓ CAMPO.', fim: 'A colheitadeira parou. O campo volta a ter mil plantas.' }),
  42: B('Prensa-Bot', 'b_prensa', 7, ['salto', 'investida'], { dica: 'Quando ela prensa o chão, pule a onda e pise nela.', ini: 'ÓLEO DO BABAÇU: PROPRIEDADE DA TORRE.', fim: 'A prensa abriu. O coco volta para as quebradeiras.' }),
  43: B('Cercador', 'rb_cercador', 8, ['invocar', 'tiro'], { dica: 'Ele solta jabutis com Rédea. Pise num jabuti e chute o casco no Cercador!', ini: 'BABAÇU CERCADO. ACESSO NEGADO.', fim: 'A porteira abriu. O babaçu livre é de todo mundo.' }),
  44: B('Capataz-Mor', 'rb_sentinela', 9, ['investida', 'tiro', 'invocar', 'salto'], { tint: 0xe8c860, guard: 'Babaçual', dica: 'Guardião do Babaçual! A roda das quebradeiras é mais forte que um capataz.', ini: 'QUEBRA, QUEBRA, QUEBRA. SEM PARAR. SEM PREÇO JUSTO.', fim: 'O capataz desmontou. Preço justo decidido na Roda, com ata e tudo.' }),
  45: B('Ouriço-cacheiro com Rédea', 'an_ourico', 7, ['investida', 'chuva'], { lib: true, noStomp: true, dica: 'Espinhos! Não pise: acerte o chip com a arma.', ini: '(o ouriço se arrepia; espinhos de gelo voam)', fim: 'Livre, o ouriço se enrola e rola pinhal abaixo.' }),
  46: B('Trem-Serraria', 'b_trem', 7, ['investida', 'chuva'], { dica: 'Ele avança soltando toras. Pule as toras e acerte a serra.', ini: 'ARAUCÁRIA CORTADA. TORA CARREGADA.', fim: 'O trem descarrilou devagarinho. As araucárias ficam de pé.' }),
  47: B('Resfriador', 'b_resfria', 8, ['raio', 'chuva', 'invocar', 'escudo'], { guard: 'Planalto Frio', dica: 'Guardião do Planalto! Ele esfria os servidores da Torre com a geada. Desligue-o!', ini: 'TEMPERATURA IDEAL PARA A TORRE. PARA VOCÊS, NÃO.', fim: 'O Resfriador desligou. O fogo de chão aquece o planalto.' })
};

var ARMAS = {
  estilingue: { n: 'Estilingue de pequi', tex: 'ins_pequi', dmg: 1, spd: 760, cd: 300, tipo: 'reto', desc: 'Tiro reto e rápido.' },
  remo: { n: 'Remo-bumerangue', tex: 'ins_remo', dmg: 2, spd: 640, cd: 620, tipo: 'volta', desc: 'Vai e volta, atravessando inimigos.' },
  laco: { n: 'Laço pantaneiro', tex: 'ins_laco', dmg: 1, spd: 600, cd: 480, tipo: 'reto', stun: 1800, desc: 'Prende o inimigo por um tempo.' },
  rede: { n: 'Rede de pesca', tex: 'ins_rede', dmg: 1, spd: 460, cd: 700, tipo: 'reto', stun: 2600, area: 1, desc: 'Prende vários de uma vez.' },
  boleadeira: { n: 'Boleadeira', tex: 'ins_bolea', dmg: 2, spd: 640, cd: 520, tipo: 'arco', stun: 1500, desc: 'Gira em arco e enrola as pernas dos robôs.' },
  macete: { n: 'Macete de quebrar coco', tex: 'ins_macete', dmg: 4, spd: 0, cd: 380, tipo: 'melee', desc: 'Golpe forte, de perto.' },
  pinhao: { n: 'Pinhões', tex: 'ins_pinhao', dmg: 1, spd: 620, cd: 440, tipo: 'triplo', desc: 'Três pinhões em leque.' }
};
var PODERES = {
  jato: { n: "Jato d'Água", custo: 2, desc: 'Um jato da Água-Fala que atravessa a fila de inimigos.' },
  onda: { n: 'Onda Pé-de-Vereda', custo: 3, desc: 'A rádio pirata do Ed atordoa todos os inimigos da tela.' },
  raizes: { n: 'Raízes', custo: 3, desc: 'Um escudo de raízes protege você por 6 segundos.' },
  espera: { n: 'Espera', custo: 3, desc: 'O saber da cisterna: os inimigos ficam lentos por 7 segundos.' },
  cheia: { n: 'Onda da Cheia', custo: 3, desc: 'Uma onda varre o chão e derruba quem estiver nele.' },
  muda: { n: 'Muda-Ponte', custo: 1, desc: 'Faz brotar uma plataforma de muda debaixo dos seus pés.' },
  mare: { n: 'Golpe de Maré', custo: 4, desc: 'Um pisão que derruba tudo o que está no chão da tela.' },
  minuano: { n: 'Minuano', custo: 2, desc: 'Uma rajada de vento empurra e derruba os inimigos à frente.' },
  quebradeiras: { n: 'Roda das Quebradeiras', custo: 4, desc: 'As quebradeiras de coco cercam e quebram os robôs.' },
  geada: { n: 'Geada', custo: 3, desc: 'Congela todos os inimigos da tela por 5 segundos.' }
};
var ALIADOS = {
  zeni: { n: 'Zeni', tex: 'n_zeni', fala: 'Sai da frente, que lá vem a feira inteira!' },
  leo: { n: 'Léo', tex: 'n_leo', fala: 'Rampa liberada! Passa todo mundo!' },
  duda: { n: 'Duda', tex: 'n_marta', fala: 'Agente de saúde chegando! Respira e segue.' },
  ed: { n: 'Ed', tex: 'n_davi', fala: 'No ar, a Rádio Pé-de-Vereda: a vila não se cala!' },
  sebastiao: { n: 'Mestre Sebastião', tex: 'n_sebastiao', fala: 'Segura o remo, que o rio é nosso!' },
  raiza: { n: 'Raiza', tex: 'n_joana', fala: 'Floresta em pé! Ninguém passa por cima dela!' },
  chiquinha: { n: 'Chiquinha', tex: 'n_chiquinha', fala: 'Água da cisterna é de todo mundo, visse?' },
  valdemar: { n: 'Seu Valdemar', tex: 'n_valdemar', fala: 'As formigas avisaram: chegou a hora!' },
  tereza: { n: 'Mestra Tereza', tex: 'n_tereza', fala: 'A cheia vem no tempo dela. E nós também!' },
  alcides: { n: 'Seu Alcides', tex: 'n_alcides', fala: 'Toca o berrante! A boiada vem aí!' },
  teodoro: { n: 'Seu Teodoro', tex: 'n_teodoro', fala: 'Cada muda é uma ponte. Planta!' },
  raquel: { n: 'Raquel', tex: 'n_bruna', fala: 'Dois fragmentos sozinhos morrem. Juntos, curam!' },
  nonato: { n: 'Mestre Nonato', tex: 'n_nonato', fala: 'Joga a rede, meu rei!' },
  lia: { n: 'Dona Lia', tex: 'n_lia', fala: 'Sem mangue, sem siri. Defende o mangue!' },
  iolanda: { n: 'Iolanda', tex: 'n_iolanda', fala: 'Ponte é feita de muitas tábuas. Vamos juntos!' }
};
var VEICULOS = {
  rover: { n: 'Róver do Léo', tex: 'v_rover', vel: 1.6 }, rabeta: { n: 'Rabeta', tex: 'v_barco', vel: 1.7 }, jegue: { n: 'Jegue liberto', tex: 'v_jegue', vel: 1.5 },
  chalana: { n: 'Chalana', tex: 'v_barco', vel: 1.7 }, jangada: { n: 'Jangada', tex: 'v_jangada', vel: 1.7 }, cavalo: { n: 'Cavalo crioulo', tex: 'v_cavalo', vel: 1.9 }, trole: { n: 'Trole de trilho', tex: 'v_trole', vel: 1.8 }
};
/* o que cada boss vencido destrava */
var UNLOCK = {
  2: { aliado: ['zeni'] }, 5: { poder: ['jato'] }, 6: { aliado: ['leo'] }, 8: { veiculo: ['rover'] }, 9: { aliado: ['duda'] }, 12: { poder: ['onda'], aliado: ['ed'] }, 13: { cura: 1 },
  16: { poder: ['raizes'], arma: ['remo'], veiculo: ['rabeta'], aliado: ['sebastiao', 'raiza'] },
  20: { poder: ['espera'], item: ['gibao'], veiculo: ['jegue'], aliado: ['chiquinha', 'valdemar'] },
  25: { poder: ['cheia'], arma: ['laco'], veiculo: ['chalana'], aliado: ['tereza', 'alcides'] },
  29: { poder: ['muda'], aliado: ['teodoro', 'raquel'] },
  34: { poder: ['mare'], arma: ['rede'], veiculo: ['jangada'], aliado: ['nonato', 'lia'] },
  35: { aliado: ['iolanda'] },
  41: { poder: ['minuano'], arma: ['boleadeira'], veiculo: ['cavalo'] },
  44: { poder: ['quebradeiras'], arma: ['macete'] },
  47: { poder: ['geada'], arma: ['pinhao'], veiculo: ['trole'] }
};
/* as Usinas da IA em cada Reino (apresentadas na primeira visita ao mapa do Reino) */
var USINA = {
  'Vila Mutirão': 'A Bomba do Olho-d\'Água drena as veredas para resfriar a Torre. Agrimensores e drones da Nuvem rondam a vila.',
  'Boca do Igarapé': 'A Serraria de biomassa corta a floresta e uma fazenda de dados zumbe no meio da mata. Bichos com Rédea guardam a serraria.',
  'Cacimba Grande': 'O Campo Solar da Torre seca a terra e rouba a água das cisternas. Robôs-girassol seguem o sol.',
  'Pouso das Garças': 'A Barragem e a Máquina de Queimada mudam o ritmo das águas. Dragas e queimadores patrulham a planície.',
  'Jequitibá': 'Servidores da Torre crescem como cidade e cortam o último corredor de mata.',
  'Enseada do Siri': 'A Usina de Maré, o Resort-Fortaleza e o Porto fecham a praia e ameaçam o mangue.',
  'Coxilha da Fronteira': 'Um Parque Eólico cercado e a Colheitadeira da Monocultura dividem o campo.',
  'Babaçual': 'A Prensa de óleo usa as quebradeiras como mão de obra e cerca as palmeiras.',
  'Planalto Frio': 'O Datacenter da Geada resfria a Torre com o frio do planalto, e a serraria corta as araucárias.'
};

window.INS_DADOS = { ROSTER: ROSTER, LVL_ROSTER: LVL_ROSTER, BOSS: BOSS, ARMAS: ARMAS, PODERES: PODERES, ALIADOS: ALIADOS, VEICULOS: VEICULOS, UNLOCK: UNLOCK, USINA: USINA, NOMES: NOMES };
})();
