const products = [
  {
    id: "camiseta-core",
    name: "Camiseta Core Oversized",
    category: "Camisetas",
    price: 129.9,
    tag: "MAIS VENDIDO",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    alt: "Camiseta branca de corte oversized",
  },
  {
    id: "calca-cargo",
    name: "Calça Cargo Utility",
    category: "Calças",
    price: 249.9,
    tag: "NOVO DROP",
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80",
    alt: "Calça urbana em tom neutro",
  },
  {
    id: "tenis-street",
    name: "Tênis Street 01",
    category: "Tênis",
    price: 399.9,
    tag: "HYPE PICK",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    alt: "Tênis esportivo vermelho",
  },
  {
    id: "moletom-heavy",
    name: "Moletom Heavyweight",
    category: "Camisetas",
    price: 289.9,
    tag: "",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
    alt: "Moletom casual em tom escuro",
  },
  {
    id: "bone-five",
    name: "Boné 5 Panel H1K",
    category: "Acessórios",
    price: 99.9,
    tag: "HYPE PICK",
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=80",
    alt: "Boné preto de aba curva",
  },
  {
    id: "camiseta-graphic",
    name: "Tee Graphic 1000",
    category: "Camisetas",
    price: 149.9,
    tag: "NOVO DROP",
    image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=80",
    alt: "Camiseta streetwear estampada",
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

document.querySelector("#home-products").innerHTML = products.slice(0, 4).map(productCard).join("");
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
