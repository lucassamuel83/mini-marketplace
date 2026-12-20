// ===== Etapa 1: Catálogo de produtos =====
const produtos = [
  { id: 1, nome: "Teclado Mecânico RGB", preco: 249.90, imagem: "./imagens/teclado.jpg" },
  { id: 2, nome: "Headset Gamer 7.1", preco: 189.50, imagem: "./imagens/headset.jpg" },
  { id: 3, nome: "Rato Sem Fios Ergonómico", preco: 99.90, imagem: "./imagens/rato.jpg" },
  { id: 4, nome: "Monitor Full HD 24\"", preco: 899.00, imagem: "./imagens/monitor.jpg" },
  { id: 5, nome: "Livro: JavaScript Moderno", preco: 79.90, imagem: "./imagens/livro.jpg" },
  { id: 6, nome: "Mochila para Portátil", preco: 129.90, imagem: "./imagens/mochila.jpg" }
];

// ===== Etapa 2: Carrinho (persistido no localStorage) =====
let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

// Referências ao DOM
const vitrine = document.getElementById("vitrine");
const listaCarrinho = document.getElementById("lista-carrinho");
const carrinhoVazio = document.getElementById("carrinho-vazio");
const totalCarrinho = document.getElementById("total-carrinho");
const btnFinalizar = document.getElementById("btn-finalizar");
const msgCarrinho = document.getElementById("msg-carrinho");

const secaoCheckout = document.getElementById("checkout");
const totalCheckout = document.getElementById("total-checkout");
const formCheckout = document.getElementById("form-checkout");
const inputCep = document.getElementById("input-cep");
const btnBuscarCep = document.getElementById("btn-buscar-cep");
const msgCep = document.getElementById("msg-cep");
const inputRua = document.getElementById("input-rua");
const inputBairro = document.getElementById("input-bairro");
const inputCidade = document.getElementById("input-cidade");
const inputNumero = document.getElementById("input-numero");

const secaoConfirmacao = document.getElementById("confirmacao");
const msgConfirmacao = document.getElementById("msg-confirmacao");

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function calcularTotal() {
  return carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
}

function salvarCarrinho() {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function mostrarFeedback(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.classList.remove("erro", "ok");
  if (tipo) {
    elemento.classList.add(tipo);
  }
}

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
    botao.addEventListener("click", () => adicionarAoCarrinho(produto.id));

    corpo.append(titulo, preco, botao);
    card.append(img, corpo);
    vitrine.appendChild(card);
  });
}

function adicionarAoCarrinho(id) {
  const produto = produtos.find((p) => p.id === id);
  if (!produto) return;

  const existente = carrinho.find((item) => item.id === id);
  if (existente) {
    existente.quantidade += 1;
  } else {
    carrinho.push({ id: produto.id, nome: produto.nome, preco: produto.preco, quantidade: 1 });
  }

  salvarCarrinho();
  renderizarCarrinho();
  mostrarFeedback(msgCarrinho, `"${produto.nome}" adicionado ao carrinho.`, "ok");
}

function removerDoCarrinho(id) {
  carrinho = carrinho.filter((item) => item.id !== id);
  salvarCarrinho();
  renderizarCarrinho();
  mostrarFeedback(msgCarrinho, "Item removido do carrinho.", "");
}

function renderizarCarrinho() {
  listaCarrinho.innerHTML = "";

  carrinho.forEach((item) => {
    const li = document.createElement("li");

    const info = document.createElement("div");
    info.className = "item-info";
    const nome = document.createElement("strong");
    nome.textContent = item.nome;
    const detalhe = document.createElement("span");
    detalhe.textContent = `${item.quantidade} x ${formatarPreco(item.preco)}`;
    info.append(nome, detalhe);

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn-remover";
    botao.textContent = "Remover";
    botao.addEventListener("click", () => removerDoCarrinho(item.id));

    li.append(info, botao);
    listaCarrinho.appendChild(li);
  });

  const vazio = carrinho.length === 0;
  carrinhoVazio.hidden = !vazio;
  btnFinalizar.disabled = vazio;
  totalCarrinho.textContent = formatarPreco(calcularTotal());

  // Se o carrinho ficar vazio, o checkout deixa de fazer sentido
  if (vazio) {
    secaoCheckout.hidden = true;
  } else {
    totalCheckout.textContent = formatarPreco(calcularTotal());
  }
}

// ===== Etapa 3: Checkout e ViaCEP =====
function abrirCheckout() {
  if (carrinho.length === 0) {
    mostrarFeedback(msgCarrinho, "Adicione pelo menos 1 item para finalizar a compra.", "erro");
    return;
  }
  secaoConfirmacao.hidden = true;
  totalCheckout.textContent = formatarPreco(calcularTotal());
  secaoCheckout.hidden = false;
  secaoCheckout.scrollIntoView({ behavior: "smooth" });
  inputCep.focus();
}

async function buscarEndereco(cep) {
  const cepLimpo = cep.replace(/\D/g, "");

  if (!/^\d{8}$/.test(cepLimpo)) {
    mostrarFeedback(msgCep, "CEP inválido: introduza 8 dígitos numéricos.", "erro");
    return;
  }

  mostrarFeedback(msgCep, "A procurar endereço...", "");
  btnBuscarCep.disabled = true;

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);

    if (!resposta.ok) {
      throw new Error("Falha na comunicação com o serviço de CEP.");
    }

    const dados = await resposta.json();

    if (dados.erro) {
      mostrarFeedback(msgCep, "CEP não encontrado. Confirme o número e tente novamente.", "erro");
      return;
    }

    inputRua.value = dados.logradouro || "";
    inputBairro.value = dados.bairro || "";
    inputCidade.value = `${dados.localidade}/${dados.uf}`;
    mostrarFeedback(msgCep, "Endereço preenchido com sucesso.", "ok");
    inputNumero.focus();
  } catch (erro) {
    mostrarFeedback(msgCep, "Não foi possível consultar o CEP. Verifique a ligação e tente novamente.", "erro");
    console.error(erro);
  } finally {
    btnBuscarCep.disabled = false;
  }
}

// ===== Etapa 4: Conclusão do pedido =====
function confirmarPedido(event) {
  event.preventDefault();

  if (carrinho.length === 0) {
    return;
  }

  const rua = inputRua.value.trim();
  const numero = inputNumero.value.trim();
  const cidade = inputCidade.value.trim();

  if (!rua || !inputBairro.value.trim() || !cidade || !numero) {
    mostrarFeedback(msgCep, "Preencha o endereço completo (use o CEP e indique o número).", "erro");
    return;
  }

  const total = formatarPreco(calcularTotal());

  msgConfirmacao.textContent =
    `Compra realizada com sucesso! Seu pedido no valor de ${total} será enviado para ${rua}, ${numero} - ${cidade}.`;

  carrinho = [];
  localStorage.removeItem("carrinho");
  renderizarCarrinho();

  formCheckout.reset();
  mostrarFeedback(msgCep, "", "");
  mostrarFeedback(msgCarrinho, "", "");
  secaoCheckout.hidden = true;
  secaoConfirmacao.hidden = false;
  secaoConfirmacao.scrollIntoView({ behavior: "smooth" });
}

// ===== Eventos e inicialização =====
btnFinalizar.addEventListener("click", abrirCheckout);
btnBuscarCep.addEventListener("click", () => buscarEndereco(inputCep.value));
inputCep.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    buscarEndereco(inputCep.value);
  }
});
formCheckout.addEventListener("submit", confirmarPedido);

renderizarProdutos();
renderizarCarrinho();
