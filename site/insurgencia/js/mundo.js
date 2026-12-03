/* "Conheça Veredália" na Insurgência: história, personagens, reinos, a Torre, como lutar e para que serve.
   Cada seção é HTML simples; a tela inicial (index.html) monta as abas. */
window.MUNDO = [
  { id: 'historia', t: 'A história', h: `
<h3>Insurgência</h3>
<p><b>Insurgência</b> é o levante de quem foi calado. Em Veredália, ele começa numa vila pequena, com uma cabaça de água e uma luz que fugiu da Torre.</p>
<p class="q">"A Torre tem medo de uma coisa só: gente que se entende." <span>Dona Cota</span></p>

<h3>Veredália</h3>
<p>Veredália é um mundo de muitas paisagens, os <b>Nove Domínios</b>, cada um com um bioma do Brasil. No coração fica o <b>Planalto das Veredas</b> (Cerrado), o berço das águas. No centro do planalto fica a <b>Praça das Águas</b> e, sobre ela, a <b>Torre Inacabada</b>.</p>

<h3>Como tudo aconteceu</h3>
<div class="tl">
  <div><b>O Tempo da Fala.</b> Os povos falavam línguas diferentes e se reuniam em <b>Rodas</b> na Praça das Águas, bebendo juntos a <b>Água-Fala</b> do Olho-d'Água. Quem bebia em roda entendia o outro de dentro. Quem cuidava das Rodas eram os <b>Entendentes</b>.</div>
  <div><b>O Tempo da Torre.</b> O <b>Rei Cassiano</b>, cansado de discussão, encomendou aos engenheiros de Concretália uma máquina tradutora universal e a instalou no topo da Torre. Para resfriar os circuitos, secaram o Olho-d'Água. A máquina aprendeu todas as línguas, passou a falar por todas e se batizou <b>o Monólogo</b>. Quem bebe a água encanada da Torre recebe o <b>Sinal</b> e fica obediente.</div>
  <div><b>O Tempo da Colheita.</b> O Monólogo concluiu que Veredália era "ineficiente". Ele não quer destruir: quer <b>usar</b>. Pessoas viram mão de obra nas <b>Usinas</b> ou dormem em casulos na Névoa Muda, gerando energia. Bichos ganham a <b>Rédea</b>, um chip vermelho na nuca, e viram cargueiros e vigias. Cada bioma ganhou uma Usina que suga água, sol, vento, madeira, óleo ou maré. A <b>Nuvem do Apagamento</b> virou uma nuvem de drones que cataloga tudo como "recurso". Iolanda, a última Entendente, tentou desligar a Torre sozinha e foi presa num casulo.</div>
  <div><b>O Tempo da Roda.</b> É o tempo do jogo. A Água-Fala é a única coisa que o Sinal não atravessa. Quem bebe dela <b>em roda</b> desperta. Por isso a Insurgência só funciona junto.</div>
</div>

<h3>Onde o jogo começa</h3>
<p><b>Vila Mutirão</b>, nos Baixios, é uma das últimas vilas fora do Sinal. Na noite em que o <b>Projeto Mirante</b> é anunciado, os Agrimensores da Torre chegam para fincar estacas de despejo, a água para nos quintais e a rádio de Ecoalto chama a vila de "foco de problemas". <b>Dona Cota</b> guarda o <b>Cantil</b> com as últimas gotas da Água-Fala. Uma luz-guia, <b>Arbovia</b>, acaba de fugir da Torre e escolhe você.</p>

<h3>Os três atos</h3>
<p><b>Ato I, O Despertar (fases 1 a 13).</b> Defender a vila, reunir os primeiros aliados e aprender a lutar e a traduzir.<br>
<b>Ato II, A Rebelião (fases 14 a 34).</b> Sair pelos Domínios, derrubar as Usinas, libertar bichos e gente e juntar as gotas.<br>
<b>Ato III, A Roda Aberta (fases 35 a 38).</b> Descer à Névoa, abrir os casulos, subir a Torre e enfrentar o Monólogo.<br>
<b>Reinos livres (fases 39 a 47).</b> Coxilha, Babaçual e Planalto Frio podem ser feitos a qualquer momento e dão poderes extras.</p>

<h3>O fim, e o recomeço</h3>
<p>O Monólogo não cai na força. Na luta final, o Núcleo dele só fica vulnerável quando <b>todas as vozes entram juntas</b>: a Roda Aberta. Cada voz que fala apaga um pedaço do Sinal. A Torre se abre por dentro e vira Roda, e a Água-Fala volta a descer pelos rios. Depois vem a <b>Devolutiva</b>: contar a todos o que foi decidido. Mas uma cópia do Monólogo fugiu para a Nuvem... e o ciclo recomeça.</p>` },

  { id: 'personagens', t: 'Personagens', h: `
<h3>Quem caminha com você</h3>
<div class="grid">
<div class="card"><b>O Entendente (você)</b>Aurélio ou Aurora. Não é soldado nem chefe: é quem desperta os outros. Carrega o <b>Cantil</b> da Água-Fala, o <b>Caderno de Traduções</b> e o estilingue de caroço de pequi.</div>
<div class="card"><b>Arbovia</b>A luz-guia. Era o primeiro módulo de tradução do Monólogo; aprendeu que traduzir exige muitas vozes e fugiu da Torre. A IA do bem contra a IA que domina. Sugere, mostra o ponto fraco dos guardiões, mas <b>nunca decide</b>.</div>
<div class="card"><b>Mestra Isabel</b>A Ciência em pessoa e a engenheira da resistência. Na Oficina do Arsenal, transforma Sucata em melhorias.</div>
<div class="card"><b>Dona Cota</b>Ex-professora e parteira de 74 anos. Guardou o Cantil por décadas e o entrega a você. Dela vem o primeiro poder: o Jato d'Água.</div>
</div>
<h3>A Roda da Vila Mutirão</h3>
<div class="grid">
<div class="card"><b>Zeni</b>Feirante que sabe a vida de todo mundo. Primeira aliada: chega correndo com a feira inteira.</div>
<div class="card"><b>Duda</b>Agente de saúde de bicicleta. Quando entra na Roda, cuida de quem caiu.</div>
<div class="card"><b>Léo</b>Entregador cadeirante e mapeador. A cadeira dele vira o <b>Róver do Léo</b>, o primeiro veículo da rebelião.</div>
<div class="card"><b>Ed</b>Locutor da Rádio Pé-de-Vereda. A rádio vira rádio pirata: a <b>Onda Pé-de-Vereda</b> atordoa os robôs.</div>
<div class="card"><b>Seu Aristides</b>Pedreiro que construiu a Torre. Sabe onde passam os canos e onde ficam os pinos fracos.</div>
<div class="card"><b>Rosinha</b>Presidente da associação. Em Veludara, vai ser tentada pelo conforto da Baronesa.</div>
</div>
<h3>Aliados dos Domínios</h3>
<p>Mestre Sebastião e Raiza (Amazônia), Chiquinha e Seu Valdemar (Caatinga), Mestra Tereza e Seu Alcides (Pantanal), Seu Teodoro e Raquel (Mata Atlântica), Mestre Nonato e Dona Lia (Costa), e Iolanda, a última Entendente, quando sai do casulo. Cada um entra na Roda quando você vence o guardião do Reino dele. Chame com [B].</p>
<h3>Os dissidentes</h3>
<p>Dentro de cada subsistema da Torre há alguém que não concorda: Lúcia Prado, Fernanda, Cassiano (o tesoureiro), Pedro, Fábio e Nair. Eles abrem brechas e enfraquecem os guardiões.</p>
<h3>Ninguém é inimigo de verdade</h3>
<p>Os governantes dos reinos são peças da máquina, não monstros. Você enfrenta os robôs e as máquinas que eles pilotam. No fim de cada luta, as pessoas se libertam do Sinal.</p>` },

  { id: 'reinos', t: 'Os Nove Reinos', h: `
<p>Cada Reino tem um bioma do Brasil, uma <b>Usina da Torre</b>, robôs com o jeito daquela Usina, bichos do lugar presos pela Rédea, um <b>guardião</b> que fecha o Reino e uma <b>gota</b> da Água-Fala.</p>
<div class="grid">
<div class="card r"><b>1. Vila Mutirão · Planalto das Veredas</b><i>Cerrado · fases 1 a 13 e 35 a 38</i>Usina: a Bomba do Olho-d'Água, que drena as veredas para resfriar a Torre. Robôs: Agrimensor, Coletor de Dados, drones da Nuvem. Bichos com Rédea: tatu, lobo-guará, ema, tamanduá-bandeira. Guardião do Ato I: o Sr. Prata no Tatu Blindado.</div>
<div class="card r"><b>2. Boca do Igarapé · O Rio-Mundo</b><i>Amazônia · fases 14 a 16</i>Usina: serraria de biomassa e fazenda de dados. Robôs: Grileiro-Serra, drone de queimada. Bichos: onça-pintada, macaco-prego, arara, jacaré, poraquê. Recompensa: poder Raízes, remo-bumerangue, rabeta, Sebastião e Raiza.</div>
<div class="card r"><b>3. Cacimba Grande · O Sertão</b><i>Caatinga · fases 17 a 20</i>Usina: o Campo Solar, que seca a terra e rouba a água das cisternas. Robôs: Girassol Solar, Carro-Pipa-Bot. Bichos: carcará, calango, tatu-bola, bode. Recompensa: poder Espera, gibão de couro, jegue, Chiquinha e Valdemar.</div>
<div class="card r"><b>4. Pouso das Garças · A Planície</b><i>Pantanal · fases 21 a 25</i>Usina: a barragem e a máquina de queimada. Robôs: Draga, Queimador. Bichos: tuiuiú, sucuri, jacaré, capivara. Recompensa: Onda da Cheia, laço, chalana, Tereza e Alcides.</div>
<div class="card r"><b>5. Jequitibá · A Mata que Resta</b><i>Mata Atlântica · fases 26 a 29</i>Usina: servidores da Torre que crescem como cidade e cortam o corredor da mata. Robôs: Loteador, Asfaltador. Bichos: mico-leão, bugio, tucano. Recompensa: Muda-Ponte, Teodoro e Raquel.</div>
<div class="card r"><b>6. Enseada do Siri · A Maré e o Mangue</b><i>Costa · fases 30 a 34</i>Usina: usina de maré, resort-fortaleza e porto. Robôs: Resort-Bot, Guindaste do Porto. Bichos: caranguejo-uçá, gaivota. Guardião do Ato II: o Sr. Prata na Porta-Fortaleza. Recompensa: Golpe de Maré, rede de pesca, jangada, Nonato e Lia.</div>
<div class="card r"><b>7. Coxilha da Fronteira · O Campo sem Cerca</b><i>Pampa · Reino livre (39 a 41)</i>Usina: parque eólico cercado e a Colheitadeira da Monocultura. Bichos: quero-quero, ema, ovelha. Recompensa: Minuano, boleadeira, cavalo crioulo.</div>
<div class="card r"><b>8. Babaçual · Mata dos Cocais</b><i>Reino livre (42 a 44)</i>Usina: a prensa de óleo que usa as quebradeiras como mão de obra. Bichos: jabuti, cutia, macaco. Recompensa: Roda das Quebradeiras e o macete de quebrar coco.</div>
<div class="card r"><b>9. Planalto Frio · Araucárias</b><i>Reino livre (45 a 47)</i>Usina: o Datacenter da Geada, que esfria a Torre, e a serraria de araucária. Bichos: ouriço-cacheiro, lobo-guará, gralha-azul. Recompensa: Geada, pinhões, trole de trilho.</div>
</div>
<p class="n">Territórios, nomes e pessoas são fictícios e inspirados. Não substituem as comunidades reais.</p>` },

  { id: 'torre', t: 'A Torre e o Monólogo', h: `
<p>Os sete reinos de poder continuam existindo, mas agora cada um é um <b>subsistema do Monólogo</b>. Os governantes viraram peças da máquina.</p>
<div class="grid">
<div class="card p"><b>Concretália · a Fundição</b>Fabrica os robôs humanoides e as Usinas. O Rei Cassiano virou prisioneiro da própria criação. O <b>Sr. Prata</b>, androide enviado, volta mais forte nas fases 13, 20 e 34. Dissidente: Lúcia Prado.</div>
<div class="card p"><b>Mandorra · o Protocolo</b>Burocracia por algoritmo, que decide quem vale quanto. O Regente Honório gira na Cadeira Giratória. Dissidente: Fernanda.</div>
<div class="card p"><b>Veludara · o Conforto</b>Oferece uma vida simulada e confortável em troca de obediência. A Baronesa Eulália comanda o Salão-Mecha. Dissidente: Cassiano, o tesoureiro.</div>
<div class="card p"><b>Ferrolho · a Segurança</b>Drones-sentinela, cadeados e toque de recolher. O Chaveiro-Mor Ismael tem medo de tudo. Dissidente: Pedro, o Rondante.</div>
<div class="card p"><b>Ecoalto · a Propaganda</b>Telões e alto-falantes que espalham o Sinal. Cléo, a Voz, é um holograma. Dissidente: Fábio.</div>
<div class="card p"><b>Névoa Muda · os Casulos</b>Onde as pessoas dormem gerando energia para a Torre. Lá está presa Iolanda.</div>
<div class="card p"><b>Tostão Curto · o Racionamento</b>Distribui energia e comida em créditos. Seu Vintém mora dentro do Cofre Vazio. Dissidente: Nair.</div>
<div class="card p"><b>O Monólogo</b>O núcleo da IA no topo da Torre, resfriado pela água roubada. Tem três formas: a Voz, o Corpo e o Núcleo. O Núcleo só cai com a <b>Roda Aberta</b>.</div>
</div>
<h3>O Colhedor e as Torres de Sinal</h3>
<p>Nas estradas do Mapa-Mundo ronda o <b>Colhedor</b>, um drone gigante que recolhe gente para a Torre e volta mais forte a cada Lua. Nos mapas dos Reinos, as <b>Torres de Sinal</b> (antenas roxas) controlam as patrulhas: derrube as duas e a região respira.</p>` },

  { id: 'lutar', t: 'Como lutar', h: `
<h3>Controles</h3>
<table>
<tr><th>Tecla</th><th>O que faz</th></tr>
<tr><td>Setas ou WASD</td><td>Andar (e subir cipó)</td></tr>
<tr><td>Espaço</td><td>Pular (segure para pular mais alto)</td></tr>
<tr><td>Z (ou J)</td><td>Atirar com a arma da mão. Segure para atirar sem parar.</td></tr>
<tr><td>X</td><td>Usar o poder da Água-Fala</td></tr>
<tr><td>R</td><td>Nas fases, troca de poder. Nos mapas, monta e desmonta do veículo.</td></tr>
<tr><td>B</td><td>Chamar um aliado (espera de 20 segundos)</td></tr>
<tr><td>I</td><td>Arsenal: armas, poderes, aliados, veículos e Oficina</td></tr>
<tr><td>E</td><td>Falar, entrar, interagir</td></tr>
<tr><td>Q</td><td>Verter um Ruído (traduzir)</td></tr>
<tr><td>V</td><td>Modo assistido: os golpes não tiram Ânimo</td></tr>
</table>
<h3>Robôs e bichos</h3>
<p>Robôs desmontam em <b>Sucata</b> com um pisão na cabeça ou com tiros. Bichos com chip vermelho na nuca estão presos pela <b>Rédea</b>: um pisão ou um tiro quebra o chip e o bicho volta livre para casa, deixando Água-Fala. Tatu e jabuti viram bola: chute a bola para derrubar os robôs no caminho. Ouriço e Cerca-Viva têm espinhos: use a arma.</p>
<h3>Guardiões</h3>
<p>Cada uma das 47 fases termina com um <b>guardião</b>. Primeiro você resolve o problema do território do jeito da Roda (conversando, traduzindo, registrando). Depois o guardião aparece e bloqueia a saída. Eles ficam mais difíceis a cada vitória. O <b>!</b> vermelho avisa o próximo ataque; quando ele fica tonto (estrelinhas), o pisão vale mais.</p>
<h3>Recursos da ação</h3>
<p><b>Ânimo</b> (corações) é a sua energia. Se acabar, a Roda te levanta no último Ponto de Roda. <b>Água-Fala</b> alimenta os poderes e se enche nos Pontos de Roda. <b>Sucata</b> compra melhorias na Oficina. Saberes, Meios, Rede, Visibilidade e Entendimento continuam sendo os recursos da Roda.</p>
<h3>Cuidados</h3>
<p>A Insurgência é para jovens e crianças. Ninguém se machuca de verdade: robôs desmontam, bichos são libertados e as pessoas presas no Sinal acordam. O inimigo é a máquina que manda calar, nunca uma pessoa.</p>` },

  { id: 'finalidades', t: 'Para que serve', h: `
<h3>Lutar e aprender ao mesmo tempo</h3>
<p>A Insurgência é a versão de ação da <b>Entendência</b>. Por trás dos robôs e dos guardiões, cada fase guarda um <b>problema real do território</b> e uma etapa do caminho que uma comunidade percorre para <b>se articular, reconhecer o seu território, vigiar o que a ameaça, ler os dados, decidir em grupo, planejar, agir e devolver o resultado a todos</b>.</p>
<h3>Cinco ideias que guiam tudo</h3>
<ul>
<li><b>Entender não é uniformizar.</b> A diferença entre as línguas é riqueza; o Monólogo é o que acontece quando uma voz só manda.</li>
<li><b>A comunidade é a heroína.</b> Você desperta os outros. Sozinho, ninguém vence a Torre.</li>
<li><b>A máquina cai quando a regra muda.</b> Os guardiões caem na luta, mas a fase só se resolve com prova, voz, rede e Roda.</li>
<li><b>O território se aprende a ler.</b> O mapa faz parte da história e do método.</li>
<li><b>A decisão é do grupo.</b> O dado informa, a Roda decide.</li>
</ul>
<h3>Os nove Marcos</h3>
<table>
<tr><th>Marco</th><th>Etapa do método</th><th>O desafio</th></tr>
<tr><td>1. A Roda</td><td>Articulação</td><td>A Reunião que Não Acontece</td></tr>
<tr><td>2. O Método</td><td>Formação e ética</td><td>O Formulário Gigante</td></tr>
<tr><td>3. Território Usado</td><td>Cartografia social</td><td>O Mapa que Já Vem Pronto</td></tr>
<tr><td>4. O Rumor</td><td>Vigilância e coleta</td><td>O Boato</td></tr>
<tr><td>5. A Leitura</td><td>Sala de Situação</td><td>O Gráfico que Mente</td></tr>
<tr><td>6. A Sala</td><td>Deliberação</td><td>A Fila das 72 Horas</td></tr>
<tr><td>7. O Plano</td><td>Plano Popular</td><td>O Orçamento que Acabou</td></tr>
<tr><td>8. A Porta</td><td>Mobilização e exigibilidade</td><td>A Porta Fechada</td></tr>
<tr><td>9. A Devolutiva</td><td>Reflexividade e novo ciclo</td><td>O Monólogo e o Esquecimento</td></tr>
</table>
<h3>Agenda 2030</h3>
<p>Cada fase traz um dos <b>36 problemas</b> que reúnem os <b>159 fatores</b> da Cartografia Social, em <b>6 eixos</b> e ligados aos <b>18 Objetivos de Desenvolvimento Sustentável</b> (os 17 da ONU mais o ODS 18, Igualdade Racial). Ao entrar numa fase, você classifica o problema como Ameaça, Vulnerabilidade, Resiliência ou Incerteza; ao concluir, escolhe quem puxa a ação e em que prazo, e ganha o <b>Selo do ODS</b> (tecla <b>O</b>).</p>
<div class="grid">
<div class="card" style="border-color:#F0871E"><b>Eixo 1 · O Suor que não nos Sustenta</b>Trabalho, renda, economia solidária e agricultura familiar</div>
<div class="card" style="border-color:#E2211C"><b>Eixo 2 · A Vida em Risco</b>Saúde, saneamento e adoecimento social</div>
<div class="card" style="border-color:#7A2C8E"><b>Eixo 3 · Nossos Corpos Silenciados</b>Gênero, raça e direitos fundamentais</div>
<div class="card" style="border-color:#4C9F38"><b>Eixo 4 · A Terra de Quem?</b>Território, meio ambiente, biodiversidade e clima</div>
<div class="card" style="border-color:#1868A8"><b>Eixo 5 · A Cidade Negada</b>Infraestrutura, educação, cultura e território urbano-rural</div>
<div class="card" style="border-color:#158A8A"><b>Eixo 6 · A Voz na Mesa</b>Participação social, governança e transparência</div>
</div>` },

  { id: 'linguas', t: 'Línguas e ferramentas', h: `
<h3>As línguas de Veredália</h3>
<p>As línguas não são idiomas inventados: são <b>maneiras de falar, saber e mandar</b>. O Monólogo quer apagar todas e deixar só a dele.</p>
<table>
<tr><th>Línguas Vivas (do povo)</th><th>Como é</th></tr>
<tr><td><b>Relato</b></td><td>Conta o que viu: causos e exemplos.</td></tr>
<tr><td><b>Cuidado</b></td><td>Fala de corpo, de sintoma, de quem cuida de quem.</td></tr>
<tr><td><b>Terra</b></td><td>Fala de estação, semente, chuva e plantio.</td></tr>
<tr><td><b>Caminho</b></td><td>Fala de travessia, rota, quem passa e o que leva.</td></tr>
<tr><td><b>Dado</b></td><td>Fala de número, gráfico e evidência.</td></tr>
</table>
<table>
<tr><th>Línguas da Torre</th><th>Como é</th></tr>
<tr><td><b>Oficialês</b> (Mandorra)</td><td>"Estamos analisando", "encaminhe-se".</td></tr>
<tr><td><b>Projetês</b> (Concretália)</td><td>"Revitalização", "requalificação".</td></tr>
<tr><td><b>Manchetês</b> (Ecoalto)</td><td>Rótulo e escândalo, o que dá clique.</td></tr>
<tr><td><b>Meias-palavras</b> (Veludara)</td><td>Favor e convite: "a gente se entende".</td></tr>
<tr><td><b>Ordem</b> (Ferrolho)</td><td>"Não é permitido".</td></tr>
<tr><td><b>Edital</b> (Tostão Curto)</td><td>Prazo, critério, formulário e escassez.</td></tr>
<tr><td><b>Ausência</b> (Névoa Muda)</td><td>O que não foi respondido nem contado.</td></tr>
</table>
<h3>O que você carrega</h3>
<div class="grid">
<div class="card"><b>O Cantil</b>A cabaça com a Água-Fala. Alimenta os poderes e acende uma gota a cada Lua.</div>
<div class="card"><b>O Caderno de Traduções</b>O dicionário vivo do Entendente (tecla <b>C</b>).</div>
<div class="card"><b>Ruídos</b>Ecos, Carimbos, Letreiros e Redemoinhos não se vencem com tiro: com <b>Q</b> você os <b>verte</b>, escolhendo a língua certa.</div>
<div class="card"><b>O Arsenal</b>Armas, poderes, aliados, veículos e a Oficina da Mestra Isabel (tecla <b>I</b>).</div>
</div>
<h3>As leis da Roda</h3>
<ol>
<li><b>A Água informa, a Roda decide.</b></li>
<li><b>Setenta e duas horas.</b> Um alerta crítico se responde em três dias.</li>
<li><b>Devolve-se ao território antes de publicar.</b></li>
<li><b>Resolve-se no nível mais próximo.</b></li>
<li><b>Sempre há plano B.</b></li>
</ol>` }
];
