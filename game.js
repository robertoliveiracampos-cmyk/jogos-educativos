/* =========================================================
   Alvo da Ortografia — jogo educacional de Português
   Disciplina: Português | Conteúdo: Ortografia
   Autor: Robert | Turma: 8º A
   ========================================================= */

/* ---------- 1. Palavras e explicações ----------
   Cada rodada tem:
   - "certas": palavras escritas corretamente
   - "erradas": palavras com erro + a forma correta e o motivo
   O jogo mostra as duas juntas espalhadas na tela.
------------------------------------------------- */

const rodadas = [
  // Rodada 1 — erros bem comuns (fácil)
  {
    certas: ["casa", "bola", "gato"],
    erradas: [
      { escrita: "caza", correta: "casa", motivo: '"casa" se escreve com S, não com Z.' },
      { escrita: "boula", correta: "bola", motivo: '"bola" se escreve com B, não com U.' }
    ]
  },
  // Rodada 2 — S, SS, C, Ç
  {
    certas: ["passo", "caça", "mesa"],
    erradas: [
      { escrita: "paso", correta: "passo", motivo: '"passo" tem SS (dois S).' },
      { escrita: "cassa", correta: "caça", motivo: '"caça" se escreve com Ç.' }
    ]
  },
  // Rodada 3 — R e RR, S e SS
  {
    certas: ["carro", "girassol", "professor"],
    erradas: [
      { escrita: "caro", correta: "carro", motivo: '"carro" tem RR (dois R) — "caro" significa outra coisa!' },
      { escrita: "professor", correta: "professor", motivo: 'Essa está certa — mas cuidado com "profesor" (com um S só).' }
    ]
  },
  // Rodada 4 — L e LH, N e NH
  {
    certas: ["trabalho", "banho", "velho"],
    erradas: [
      { escrita: "trabalio", correta: "trabalho", motivo: '"trabalho" se escreve com LH.' },
      { escrita: "banio", correta: "banho", motivo: '"banho" se escreve com NH.' }
    ]
  },
  // Rodada 5 — X e CH, G e J
  {
    certas: ["chave", "girafa", "enxame"],
    erradas: [
      { escrita: "xave", correta: "chave", motivo: '"chave" se escreve com CH.' },
      { escrita: "jirafa", correta: "girafa", motivo: '"girafa" se escreve com G.' }
    ]
  },
  // Rodada 6 — acentuação e mais erros comuns
  {
    certas: ["você", "café", "pão"],
    erradas: [
      { escrita: "voce", correta: "você", motivo: '"você" tem acento circunflexo no final.' },
      { escrita: "cafe", correta: "café", motivo: '"café" tem acento agudo no final.' }
    ]
  },
  // Rodada 7 — desafio final (mais palavras)
  {
    certas: ["exceção", "pássaro", "ontem", "feliz"],
    erradas: [
      { escrita: "esceção", correta: "exceção", motivo: '"exceção" começa com XC e termina com Ç.' },
      { escrita: "pasaro", correta: "pássaro", motivo: '"pássaro" tem SS e acento.' },
      { escrita: "omtem", correta: "ontem", motivo: '"ontem" se escreve com N, não com M antes do T.' }
    ]
  }
];

/* ---------- 2. Elementos da tela ---------- */
const areaJogo     = document.getElementById("areaJogo");
const textoRodada  = document.getElementById("textoRodada");
const textoPontos  = document.getElementById("textoPontos");
const feedback     = document.getElementById("feedback");
const instrucao    = document.getElementById("instrucao");
const telaFinal    = document.getElementById("telaFinal");
const resultadoFinal = document.getElementById("resultadoFinal");
const botaoReiniciar = document.getElementById("botaoReiniciar");

/* ---------- 3. Estado do jogo ---------- */
let rodadaAtual   = 0;     // índice da rodada (0 a 6)
let pontos        = 0;     // acertos
let totalDesafios = 0;     // total de palavras certas que existem no jogo
let inicioTempo   = 0;     // para medir o tempo
let restantesNaRodada = 0; // quantas palavras certas faltam na rodada
let jogoAtivo     = false;

/* Conta quantas palavras certas existem em todas as rodadas
   (usado para maxScore no postMessage final). */
totalDesafios = rodadas.reduce((soma, r) => soma + r.certas.length, 0);

/* ---------- 4. Funções de posição ----------
   Espalha as palavras sem uma em cima da outra.
   Usa posições percentuais dentro da área. */

function posicoesEspalhadas(quantidade) {
  // Grade simples: calcula colunas/linhas para caber todas
  const colunas = quantidade <= 4 ? 2 : 3;
  const linhas = Math.ceil(quantidade / colunas);
  const posicoes = [];

  for (let i = 0; i < quantidade; i++) {
    const col = i % colunas;
    const lin = Math.floor(i / colunas);
    // Percentuais com margem para não encostar nas bordas
    const esquerda = 6 + (col * (88 / colunas));
    const topo = 6 + (lin * (88 / linhas));
    posicoes.push({ esquerda, topo });
  }
  return posicoes;
}

/* ---------- 5. Embaralhar array (Fisher-Yates) ---------- */
function embaralhar(lista) {
  const copia = lista.slice();
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/* ---------- 6. Iniciar uma rodada ---------- */
function iniciarRodada() {
  const dados = rodadas[rodadaAtual];
  restantesNaRodada = dados.certas.length;
  textoRodada.textContent = "Rodada " + (rodadaAtual + 1) + " de " + rodadas.length;
  feedback.textContent = "";
  feedback.className = "feedback";
  areaJogo.innerHTML = "";

  // Junta certas + erradas e embaralha
  const itens = [];
  dados.certas.forEach(p => itens.push({ escrita: p, certa: true }));
  dados.erradas.forEach(e => itens.push({ escrita: e.escrita, certa: false, info: e }));

  const misturadas = embaralhar(itens);
  const posicoes = posicoesEspalhadas(misturadas.length);

  // Cria o botão de cada palavra
  misturadas.forEach((item, indice) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "palavra";
    botao.textContent = item.escrita;
    botao.style.left = posicoes[indice].esquerda + "%";
    botao.style.top  = posicoes[indice].topo + "%";

    botao.addEventListener("click", () => tratarClique(botao, item));
    areaJogo.appendChild(botao);
  });

  jogoAtivo = true;
}

/* ---------- 7. Tratar clique em palavra ---------- */
function tratarClique(botao, item) {
  if (!jogoAtivo) return;
  if (botao.classList.contains("acertou")) return; // já acertou, ignora

  if (item.certa) {
    // ACERTO
    botao.classList.add("acertou");
    botao.disabled = true;
    pontos++;
    textoPontos.textContent = "Pontos: " + pontos;
    feedback.textContent = 'Isso! "' + item.escrita + '" está escrita corretamente. ✅';
    feedback.className = "feedback certo";
    restantesNaRodada--;

    if (restantesNaRodada === 0) {
      // Terminou a rodada
      jogoAtivo = false;
      setTimeout(proximaRodada, 700);
    }
  } else {
    // ERRO — feedback curto com explicação
    botao.classList.add("errou");
    feedback.textContent = 'Ops! "' + item.info.escrita + '" está errada. ' + item.info.motivo;
    feedback.className = "feedback errado";

    // Depois de um instante, tira a marca vermelha para tentar de novo
    setTimeout(() => {
      botao.classList.remove("errou");
    }, 900);
  }
}

/* ---------- 8. Próxima rodada ou fim ---------- */
function proximaRodada() {
  rodadaAtual++;
  if (rodadaAtual < rodadas.length) {
    iniciarRodada();
  } else {
    finalizarJogo();
  }
}

/* ---------- 9. Finalizar jogo ---------- */
function finalizarJogo() {
  jogoAtivo = false;
  const tempoEmMs = Date.now() - inicioTempo;

  resultadoFinal.innerHTML =
    "Você acertou <strong>" + pontos + "</strong> de <strong>" + totalDesafios + "</strong> palavras.<br>" +
    "Tempo: <strong>" + Math.round(tempoEmMs / 1000) + "s</strong>";

  telaFinal.classList.remove("escondido");
  instrucao.textContent = "Jogo concluído!";

  // Contrato do portal: avisa que terminou
  window.parent.postMessage({
    type: "vrgame:finish",
    score: pontos,
    maxScore: totalDesafios,
    timeMs: tempoEmMs,
    detail: { jogo: "alvo-da-ortografia" }
  }, "*");
}

/* ---------- 10. Reiniciar ---------- */
function reiniciarJogo() {
  rodadaAtual = 0;
  pontos = 0;
  inicioTempo = Date.now();
  textoPontos.textContent = "Pontos: 0";
  instrucao.textContent = "Clique apenas nas palavras escritas corretamente!";
  telaFinal.classList.add("escondido");
  iniciarRodada();
}

/* ---------- 11. Começar o jogo ---------- */
function comecarJogo() {
  reiniciarJogo();
}

botaoReiniciar.addEventListener("click", reiniciarJogo);

/* =========================================================
   CONTRATO DO PORTAL
   ========================================================= */

// 1) Avisar que o jogo carregou
window.parent.postMessage({ type: "vrgame:ready" }, "*");

// 2) Escutar tema e tela cheia
window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || !dados.type) return;

  if (dados.type === "vrgame:theme") {
    // Espera algo como { type: "vrgame:theme", theme: "dark" }
    if (dados.theme === "dark") {
      document.body.classList.add("tema-escuro");
    } else if (dados.theme === "light") {
      document.body.classList.remove("tema-escuro");
    }
  }

  if (dados.type === "vrgame:fullscreen") {
    // Se o portal pedir tela cheia, tentamos entrar/sair.
    // Alguns navegadores só permitem via interação do usuário, então
    // ignoramos erros silenciosamente.
    try {
      if (dados.fullscreen === true && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (dados.fullscreen === false && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (e) {
      // Sem problema se não for permitido
    }
  }
});

// 3) Enviar a altura do documento quando a tela mudar
function enviarAltura() {
  window.parent.postMessage({
    type: "vrgame:resize",
    height: document.documentElement.scrollHeight
  }, "*");
}
window.addEventListener("resize", enviarAltura);
window.addEventListener("load", enviarAltura);
setTimeout(enviarAltura, 300);

// 4) Respeitar preferência do sistema por tema escuro
if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
  document.body.classList.add("tema-escuro");
}

/* ---------- 12. Iniciar ---------- */
comecarJogo();
