const products = [
  {
    id: "nike-tn-red",
    name: "Nike TN Vermelho",
    category: "Tênis",
    price: 599.9,
    tag: "",
    image: "assets/nike-tn-red.png",
    alt: "Tênis Nike TN preto com detalhes vermelhos, segurado em uma loja",
  },
  {
    id: "nike-tn-black",
    name: "Nike TN Triple Black",
    category: "Tênis",
    price: 599.9,
    tag: "",
    image: "assets/nike-tn-black.png",
    alt: "Tênis Nike TN totalmente preto, segurado em uma loja",
  },
  {
    id: "nike-tn-pink-purple",
    name: "Nike TN Rosa e Roxo",
    category: "Tênis",
    price: 599.9,
    tag: "",
    image: "assets/nike-tn-pink-purple.png",
    alt: "Tênis Nike TN rosa e roxo com sola branca, segurado em uma loja",
  },
  {
    id: "polo-red",
    name: "Polos Vermelhas",
    category: "Camisetas",
    price: 149.9,
    tag: "",
    image: "assets/polo-red.png",
    alt: "Duas camisas polo vermelhas dispostas sobre um piso de madeira",
  },
  {
    id: "knit-set-white",
    name: "Conjunto Texturizado Branco",
    category: "Conjuntos",
    price: 249.9,
    tag: "",
    image: "assets/knit-set-white.png",
    alt: "Conjunto branco texturizado de camisa polo e short",
  },
  {
    id: "casual-look-red",
    name: "Look Casual Vermelho e Jeans",
    category: "Conjuntos",
    price: 399.9,
    tag: "",
    image: "assets/casual-look-red.png",
    alt: "Look com polo vermelha, bermuda jeans e tênis branco",
  },
  {
    id: "street-look-green",
    name: "Look Streetwear Hugo Verde",
    category: "Conjuntos",
    price: 399.9,
    tag: "",
    image: "assets/street-look-green.png",
    alt: "Look com camiseta verde, bermuda jeans, boné e tênis",
  },
  {
    id: "nike-set-black",
    name: "Conjunto Nike Preto",
    category: "Conjuntos",
    price: 399.9,
    tag: "",
    image: "assets/nike-set-black.png",
    alt: "Conjunto preto com camiseta, short e tênis Nike",
  },
  {
    id: "nike-shorts-assorted",
    name: "Shorts Nike — Cores Variadas",
    category: "Shorts",
    price: 129.9,
    tag: "",
    image: "assets/nike-shorts-assorted.png",
    alt: "Quatro shorts Nike em diferentes cores",
  },
  {
    id: "eyeglasses-assorted",
    name: "Óculos de Grau — Modelos Variados",
    category: "Acessórios",
    price: 99.9,
    tag: "",
    image: "assets/eyeglasses-assorted.png",
    alt: "Vários óculos de grau com armações coloridas",
  },
  {
    id: "sunglasses-assorted",
    name: "Óculos de Sol — Modelos Variados",
    category: "Acessórios",
    price: 99.9,
    tag: "",
    image: "assets/sunglasses-assorted.png",
    alt: "Vários óculos de sol esportivos expostos sobre uma mesa",
  },
  {
    id: "dark-jeans",
    name: "Calças Jeans Escuras",
    category: "Calças",
    price: 219.9,
    tag: "",
    image: "assets/dark-jeans.png",
    alt: "Duas calças jeans em tons escuros",
  },
  {
    id: "red-caps-assorted",
    name: "Bonés Vermelhos — Modelos Variados",
    category: "Acessórios",
    price: 99.9,
    tag: "",
    image: "assets/red-caps-assorted.png",
    alt: "Vários bonés vermelhos de marcas diferentes",
  },
];

const cart = new Map();
const money = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
let activeFilter = "Todos";
let accountMode = "login";
let toastTimer;

function productCard(product) {
  return `
    <article class="product-card">
      <div class="product-card__image">
        <img src="${product.image}" alt="${product.alt}" loading="lazy" />
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <button class="quick-add" data-add="${product.id}" aria-label="Adicionar ${product.name} à sacola">+</button>
      </div>
      <div class="product-card__info">
        <div><span class="product-card__category">${product.category.toUpperCase()} / H1K</span><h3 class="product-card__name">${product.name}</h3></div>
        <p class="product-card__price">${money(product.price)}</p>
      </div>
    </article>`;
}

function renderShop() {
  const sort = document.querySelector("#sort-products")?.value || "featured";
  let filtered = activeFilter === "Todos"
    ? [...products]
    : products.filter((product) => product.category === activeFilter);
  if (sort === "low") filtered.sort((a, b) => a.price - b.price);
  if (sort === "high") filtered.sort((a, b) => b.price - a.price);
  document.querySelector("#shop-products").innerHTML = filtered.map(productCard).join("");
}

function updateCartBadge() {
  const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  const badge = document.querySelector(".bag-count");
  badge.textContent = count;
  badge.setAttribute("aria-label", `${count} ${count === 1 ? "item" : "itens"}`);
}

function showToast(message) {
  const toast = document.querySelector(".toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function renderCart() {
  const container = document.querySelector("#cart-content");
  const entries = [...cart.entries()];
  if (!entries.length) {
    container.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart__icon">◯</div>
        <h2>SUA SACOLA ESTÁ VAZIA.</h2>
        <p>Tem muita coisa boa esperando por você.</p>
        <button class="button button--dark" data-view="shop">EXPLORAR PRODUTOS <span>↗</span></button>
      </div>`;
    return;
  }

  const subtotal = entries.reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + product.price * quantity;
  }, 0);
  const items = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `
      <article class="cart-item">
        <img src="${product.image}" alt="${product.alt}" />
        <div class="cart-item__info">
          <span>${product.category.toUpperCase()} / H1K</span>
          <h3>${product.name}</h3>
          <p>${money(product.price)}</p>
          <div class="cart-item__actions">
            <div class="quantity-control" aria-label="Quantidade">
              <button data-quantity="${id}" data-change="-1" aria-label="Diminuir quantidade">−</button>
              <span>${quantity}</span>
              <button data-quantity="${id}" data-change="1" aria-label="Aumentar quantidade">+</button>
            </div>
            <button class="remove-item" data-remove="${id}">Remover</button>
          </div>
        </div>
        <strong class="cart-item__price">${money(product.price * quantity)}</strong>
      </article>`;
  }).join("");

  container.innerHTML = `
    <div class="cart-list">${items}</div>
    <aside class="cart-summary">
      <h2>RESUMO DO PEDIDO</h2>
      <div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>Entrega</span><span>A calcular</span></div>
      <div class="summary-row summary-row--total"><span>Total estimado</span><span>${money(subtotal)}</span></div>
      <button class="button button--dark" data-checkout>CONTINUAR <span>↗</span></button>
      <small>Checkout não ativo. Esta é uma demonstração visual sem compra real.</small>
    </aside>`;
}

function navigate(view) {
  const target = document.querySelector(`#view-${view}`);
  if (!target) return;
  document.querySelectorAll(".view").forEach((section) => section.classList.remove("is-visible"));
  target.classList.add("is-visible");
  const activeLabel = { home: "Início", shop: "Novidades", about: "A loja" }[view];
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("is-active", link.textContent.trim() === activeLabel);
  });
  document.querySelector(".main-nav").classList.remove("is-open");
  if (view === "cart") renderCart();
  if (view === "shop") renderShop();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelector("#home-products").innerHTML = products.slice(0, 6).map(productCard).join("");
renderShop();

document.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    event.preventDefault();
    navigate(viewButton.dataset.view);
    return;
  }

  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    const id = addButton.dataset.add;
    cart.set(id, (cart.get(id) || 0) + 1);
    updateCartBadge();
    showToast(`${products.find((product) => product.id === id).name} adicionado à sacola`);
    return;
  }

  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) {
    activeFilter = filterButton.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((button) => {
      button.classList.toggle("is-selected", button === filterButton);
    });
    renderShop();
    return;
  }

  const quantityButton = event.target.closest("[data-quantity]");
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    const next = (cart.get(id) || 0) + Number(quantityButton.dataset.change);
    if (next <= 0) cart.delete(id);
    else cart.set(id, next);
    updateCartBadge();
    renderCart();
    return;
  }

  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    cart.delete(removeButton.dataset.remove);
    updateCartBadge();
    renderCart();
    showToast("Produto removido da sacola");
    return;
  }

  if (event.target.closest("[data-checkout]")) {
    showToast("Checkout demonstrativo — nenhuma compra será realizada.");
    return;
  }

  const modeButton = event.target.closest("[data-account-mode]");
  if (modeButton) {
    accountMode = modeButton.dataset.accountMode;
    document.querySelectorAll("[data-account-mode]").forEach((button) => {
      button.classList.toggle("is-active", button === modeButton);
    });
    const signup = accountMode === "signup";
    document.querySelector(".signup-field").classList.toggle("is-hidden", !signup);
    document.querySelector("#account-title").innerHTML = signup ? "CRIE SEU <em>HYPE.</em>" : "ENTRE NO <em>HYPE.</em>";
    document.querySelector("#account-subtitle").textContent = signup
      ? "Crie sua conta e fique por dentro das novidades."
      : "Acesse sua conta para continuar.";
    document.querySelector(".account-submit").innerHTML = `${signup ? "CRIAR CONTA" : "ENTRAR"} <span>↗</span>`;
  }
});

document.querySelector("#sort-products").addEventListener("change", renderShop);
document.querySelector(".search-toggle").addEventListener("click", () => {
  const search = document.querySelector(".search-bar");
  search.classList.toggle("is-open");
  if (search.classList.contains("is-open")) search.querySelector("input").focus();
});
document.querySelector(".search-bar").addEventListener("submit", (event) => {
  event.preventDefault();
  const term = event.currentTarget.querySelector("input").value.trim().toLocaleLowerCase("pt-BR");
  if (!term) return;
  navigate("shop");
  activeFilter = "Todos";
  document.querySelectorAll(".filter-button").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.filter === "Todos");
  });
  const matches = products.filter((product) =>
    `${product.name} ${product.category}`.toLocaleLowerCase("pt-BR").includes(term),
  );
  document.querySelector("#shop-products").innerHTML = matches.length
    ? matches.map(productCard).join("")
    : `<div class="empty-cart"><h2>NENHUM RESULTADO.</h2><p>Tente buscar por camiseta, calça ou tênis.</p></div>`;
});
document.querySelector(".menu-toggle").addEventListener("click", () => {
  document.querySelector(".main-nav").classList.toggle("is-open");
});
document.querySelector("#account-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showToast(accountMode === "login"
    ? "Login demonstrativo — nenhum dado foi enviado."
    : "Cadastro demonstrativo — nenhum dado foi enviado.");
});
document.querySelector(".forgot-link").addEventListener("click", (event) => {
  event.preventDefault();
  showToast("Recuperação de senha indisponível nesta demonstração.");
});
document.querySelector(".newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  event.currentTarget.reset();
  showToast("Inscrição demonstrativa recebida. Obrigado!");
});
