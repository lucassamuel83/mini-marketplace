// Mini Marketplace - script.js
// Carregado no index.html com: <script src="./script.js" defer></script>

// ===== Etapa 1: Catálogo de produtos =====
const produtos = [
  { id: 1, nome: "Teclado Mecânico RGB", preco: 249.90, imagem: "./imagens/teclado.jpg" },
  { id: 2, nome: "Headset Gamer 7.1", preco: 189.50, imagem: "./imagens/headset.jpg" },
  { id: 3, nome: "Rato Sem Fios Ergonómico", preco: 99.90, imagem: "./imagens/rato.jpg" },
  { id: 4, nome: "Monitor Full HD 24\"", preco: 899.00, imagem: "./imagens/monitor.jpg" },
  { id: 5, nome: "Livro: JavaScript Moderno", preco: 79.90, imagem: "./imagens/livro.jpg" },
  { id: 6, nome: "Mochila para Portátil", preco: 129.90, imagem: "./imagens/mochila.jpg" }
];

// Referência ao DOM
const vitrine = document.getElementById("vitrine");

// Formata um número como moeda: 249.9 -> "R$ 249,90"
function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Percorre o array produtos e cria um card para cada item dentro da vitrine
function renderizarProdutos() {
  vitrine.innerHTML = "";

  produtos.forEach((produto) => {
    const card = document.createElement("article");
    card.className = "card";

    const img = document.createElement("img");
    img.src = produto.imagem;
    img.alt = produto.nome;

    const corpo = document.createElement("div");
    corpo.className = "card-corpo";

    const titulo = document.createElement("h3");
    titulo.textContent = produto.nome;

    const preco = document.createElement("p");
    preco.className = "preco";
    preco.textContent = formatarPreco(produto.preco);

    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = "Adicionar ao Carrinho";
    botao.dataset.id = produto.id; // usado na Etapa 2 para saber qual produto foi clicado

    corpo.append(titulo, preco, botao);
    card.append(img, corpo);
    vitrine.appendChild(card);
  });
}

// Inicialização
renderizarProdutos();
