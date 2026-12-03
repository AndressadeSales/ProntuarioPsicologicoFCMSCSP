/* ==========================================
   PSISAÚDE - TERMOS DE USO E ASSINATURA DIGITAL
========================================== */

let canvas, ctx;
let desenhando = false;
let possuiTraco = false;

document.addEventListener("DOMContentLoaded", () => {
    preencherNomeUsuario();
    inicializarCanvas();
    verificarAssinaturaExistente();
});

function preencherNomeUsuario() {
    const inputNome = document.getElementById("nomeSignatario");
    const nomeSalvo = localStorage.getItem("usuarioNome") || "Andressa de Sales Fernandes";
    if (inputNome && !inputNome.value) {
        inputNome.value = nomeSalvo;
    }
}

function inicializarCanvas() {
    canvas = document.getElementById("canvasAssinatura");
    if (!canvas) return;

    ctx = canvas.getContext("2d");
    ajustarResolucaoCanvas();

    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Eventos de Mouse
    canvas.addEventListener("mousedown", iniciarDesenho);
    canvas.addEventListener("mousemove", desenhar);
    window.addEventListener("mouseup", pararDesenho);

    // Eventos de Toque (Celular/Tablet/Trackpad)
    canvas.addEventListener("touchstart", (e) => {
        e.preventDefault();
        iniciarDesenho(e.touches[0]);
    }, { passive: false });

    canvas.addEventListener("touchmove", (e) => {
        e.preventDefault();
        desenhar(e.touches[0]);
    }, { passive: false });

    canvas.addEventListener("touchend", pararDesenho);
}

function ajustarResolucaoCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0) {
        canvas.width = rect.width;
        canvas.height = 170;
    }
}

function obterPosicao(evento) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: evento.clientX - rect.left,
        y: evento.clientY - rect.top
    };
}

function iniciarDesenho(evento) {
    desenhando = true;
    const pos = obterPosicao(evento);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
}

function desenhar(evento) {
    if (!desenhando) return;
    const pos = obterPosicao(evento);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    if (!possuiTraco) {
        possuiTraco = true;
        document.getElementById("canvasPlaceholder").style.display = "none";
    }
}

function pararDesenho() {
    if (desenhando) {
        desenhando = false;
        ctx.closePath();
    }
}

function limparAssinatura() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    possuiTraco = false;
    document.getElementById("canvasPlaceholder").style.display = "block";
}

function gerarHashAssinatura(texto) {
    let hash = 0;
    for (let i = 0; i < texto.length; i++) {
        const char = texto.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).toUpperCase().padStart(8, "0");
    return `PSI-${new Date().getFullYear()}-${hex}-${Date.now().toString(36).toUpperCase()}`;
}

document.getElementById("formAssinatura").addEventListener("submit", function (e) {
    e.preventDefault();

    const nome = document.getElementById("nomeSignatario").value.trim();
    const documento = document.getElementById("documentoSignatario").value.trim();
    const concordou = document.getElementById("checkConcordancia").checked;
    const feedback = document.getElementById("feedbackAssinatura");

    feedback.className = "feedback-msg";

    if (!nome || !documento) {
        feedback.textContent = "Preencha seu nome completo e registro profissional/documento.";
        feedback.classList.add("erro");
        return;
    }

    if (!possuiTraco) {
        feedback.textContent = "Por favor, desenhe sua assinatura no quadro antes de confirmar.";
        feedback.classList.add("erro");
        return;
    }

    if (!concordou) {
        feedback.textContent = "Marque a caixa de declaração de leitura e concordância.";
        feedback.classList.add("erro");
        return;
    }

    const agora = new Date().toLocaleString("pt-BR");
    const imagemAssinatura = canvas.toDataURL("image/png");
    const hash = gerarHashAssinatura(`${nome}|${documento}|${agora}`);

    const registroAceite = {
        nome,
        documento,
        dataHora: agora,
        hash,
        imagemAssinatura
    };

    localStorage.setItem("termoUsoAssinado", JSON.stringify(registroAceite));
    exibirComprovante(registroAceite);
});

function verificarAssinaturaExistente() {
    const salvo = localStorage.getItem("termoUsoAssinado");
    if (salvo) {
        try {
            const dados = JSON.parse(salvo);
            exibirComprovante(dados);
        } catch (e) {
            localStorage.removeItem("termoUsoAssinado");
        }
    }
}

function exibirComprovante(dados) {
    document.getElementById("blocoAssinar").classList.add("hidden");
    document.getElementById("blocoComprovante").classList.remove("hidden");

    const badge = document.getElementById("statusAssinaturaBadge");
    badge.className = "status-badge assinado";
    badge.innerHTML = '<i class="fa-solid fa-circle-check"></i> Assinado Digitalmente';

    document.getElementById("compNome").textContent = dados.nome;
    document.getElementById("compDocumento").textContent = dados.documento;
    document.getElementById("compDataHora").textContent = dados.dataHora;
    document.getElementById("compHash").textContent = dados.hash;
    document.getElementById("imgAssinaturaSalva").src = dados.imagemAssinatura;
    document.getElementById("legendaAssinatura").textContent =
        `${dados.nome} (${dados.documento}) — Assinado em ${dados.dataHora}`;
}

function novaAssinatura() {
    if (!confirm("Deseja remover a assinatura atual para assinar novamente?")) return;

    localStorage.removeItem("termoUsoAssinado");
    document.getElementById("blocoComprovante").classList.add("hidden");
    document.getElementById("blocoAssinar").classList.remove("hidden");

    const badge = document.getElementById("statusAssinaturaBadge");
    badge.className = "status-badge pendente";
    badge.innerHTML = '<i class="fa-solid fa-clock"></i> Assinatura Pendente';

    limparAssinatura();
    ajustarResolucaoCanvas();
}