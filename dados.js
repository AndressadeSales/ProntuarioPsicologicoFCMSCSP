// js/dados.js

/**
 * Obtém a lista atual do localStorage. Se não existir, carrega do JSON original.
 * @param {string} chave - Nome da chave no localStorage (ex: 'pacientes', 'colaboradores')
 * @param {string} caminhoJson - Caminho do arquivo JSON de fallback (ex: 'dados/lista-atendimento.json')
 */
async function obterDados(chave, caminhoJson) {
  const dadosSalvos = localStorage.getItem(chave);
  
  if (dadosSalvos) {
    return JSON.parse(dadosSalvos);
  }

  try {
    const resposta = await fetch(caminhoJson);
    const dadosIniciais = await resposta.json();
    localStorage.setItem(chave, JSON.stringify(dadosIniciais));
    return dadosIniciais;
  } catch (erro) {
    console.error(`Erro ao carregar os dados iniciais de ${caminhoJson}:`, erro);
    return [];
  }
}

/**
 * Guarda a array atualizada no localStorage.
 */
function salvarDados(chave, novosDados) {
  localStorage.setItem(chave, JSON.stringify(novosDados));
}

/**
 * Adiciona um novo registo à lista especificada.
 */
async function adicionarRegistro(chave, caminhoJson, novoItem) {
  const lista = await obterDados(chave, caminhoJson);
  
  // Gera um ID simples se não existir
  if (!novoItem.id) {
    novoItem.id = Date.now().toString();
  }

  lista.push(novoItem);
  salvarDados(chave, lista);
  return lista;
}

/**
 * Remove um registo da lista especificada pelo ID.
 */
async function removerRegistro(chave, caminhoJson, id) {
  let lista = await obterDados(chave, caminhoJson);
  lista = lista.filter(item => item.id !== id && item.id != id);
  salvarDados(chave, lista);
  return lista;
}