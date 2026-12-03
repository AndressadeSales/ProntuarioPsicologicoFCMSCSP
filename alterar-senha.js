function mostrarSenha(inputId, icon) {
    const input = document.getElementById(inputId);
    if (input.type === "password") {
        input.type = "text";
        icon.classList.replace("fa-eye", "fa-eye-slash");
    } else {
        input.type = "password";
        icon.classList.replace("fa-eye-slash", "fa-eye");
    }
}

document.getElementById("formAlterarSenha").addEventListener("submit", function (e) {
    e.preventDefault();

    const senhaAtual = document.getElementById("senhaAtual").value;
    const novaSenha = document.getElementById("novaSenha").value;
    const confirmarSenha = document.getElementById("confirmarSenha").value;
    const feedback = document.getElementById("mensagemFeedback");

    feedback.className = "feedback-msg";

    if (novaSenha.length < 6) {
        feedback.textContent = "A nova senha deve ter pelo menos 6 caracteres.";
        feedback.classList.add("erro");
        return;
    }

    if (novaSenha !== confirmarSenha) {
        feedback.textContent = "A nova senha e a confirmação não coincidem.";
        feedback.classList.add("erro");
        return;
    }

    if (senhaAtual === novaSenha) {
        feedback.textContent = "A nova senha deve ser diferente da senha atual.";
        feedback.classList.add("erro");
        return;
    }

    // Salva a nova senha simulada no localStorage
    localStorage.setItem("usuarioSenha", novaSenha);

    feedback.textContent = "Senha alterada com sucesso! Redirecionando...";
    feedback.classList.add("sucesso");

    setTimeout(() => {
        window.location.href = "agenda.html";
    }, 1500);
});