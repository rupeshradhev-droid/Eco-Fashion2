
const $ = (selector) => document.querySelector(selector);

const money = (amount) =>
  "₹" + Number(amount).toLocaleString("en-IN");

let activeFilter = "All";
let currentPage = 1;
let searchTerm = "";
let sortMode = "featured";

const perPage = 10;

function getCart() {
  return JSON.parse(localStorage.getItem("ecoCart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("ecoCart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const element = $("#cartCount");

  if (element) {
    element.textContent = getCart().reduce(
      (total, item) => total + item.qty, 0
    );
  }
}

function toast(message) {
  const element = $("#toast");
  if (!element) return;

  element.textContent = message;
  element.classList.add("show");

  setTimeout(() => element.classList.remove("show"), 2100);
}

function addToCart(id) {
  const cart = getCart();
  const item = cart.find((product) => product.id === id);

  if (item) {
    item.qty++;
  } else {
    cart.push({ id, qty: 1, size: "M" });
  }

  saveCart(cart);
  toast("ADDED TO YOUR BAG ✳");
}

function renderProducts() {
  const grid = $("#productGrid");
  if (!grid) return;

  let list = products.filter((product) => {
    const categoryMatch =
      activeFilter === "All" ||
      product.category === activeFilter;

    const searchMatch =
      `${product.name} ${product.category}`
        .toLowerCase()
        .includes(searchTerm);

    return categoryMatch && searchMatch;
  });

  if (sortMode === "low") {
    list.sort((a, b) => a.price - b.price);
  }

  if (sortMode === "high") {
    list.sort((a, b) => b.price - a.price);
  }

  const pages = Math.max(1, Math.ceil(list.length / perPage));
  currentPage = Math.min(currentPage, pages);

  const start = (currentPage - 1) * perPage;
  const shown = list.slice(start, start + perPage);

  grid.innerHTML = shown.map((product, index) => `
    <article class="product-card"
      style="animation-delay:${index * 35}ms">

      <div class="product-image">
        <img
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
          onerror="this.src='https://placehold.co/600x800?text=Image+Not+Available'"
        >

        ${product.tag
          ? `<span class="product-tag">${product.tag}</span>`
          : ""}

        <button class="quick-add"
          onclick="addToCart(${product.id})">
          ＋ QUICK ADD — ${money(product.price)}
        </button>
      </div>

      <div class="product-meta">
        <div>
          <div class="product-name">${product.name}</div>
          <div class="product-type">${product.category}</div>
          <div class="product-rating">
            ⭐ ${product.rating || "4.5"}
          </div>
        </div>

        <div class="product-price">
          ${money(product.price)}
          <span class="old-price">
            ${money(product.oldPrice)}
          </span>
        </div>
      </div>

    </article>
  `).join("") || `
    <div class="empty">
      No styles found. Try another search.
    </div>
  `;

  if ($("#pageInfo")) {
    $("#pageInfo").textContent = `PAGE ${currentPage} / ${pages}`;
  }

  if ($("#prevPage")) {
    $("#prevPage").disabled = currentPage === 1;
  }

  if ($("#nextPage")) {
    $("#nextPage").disabled = currentPage === pages;
  }
}

function setFilter(filter) {
  activeFilter = filter;
  currentPage = 1;

  document.querySelectorAll(".filter-tab").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.filter === filter
    );
  });

  renderProducts();
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();

  const savedTheme = localStorage.getItem("ecoTheme");

  if (savedTheme === "light") {
    document.body.classList.add("light");
  }

  $("#themeToggle")?.addEventListener("click", () => {
    document.body.classList.toggle("light");

    const theme = document.body.classList.contains("light")
      ? "light"
      : "dark";

    localStorage.setItem("ecoTheme", theme);
  });

  $("#menuToggle")?.addEventListener("click", () => {
    $(".main-nav")?.classList.toggle("open");
  });

  document.querySelectorAll(".filter-tab").forEach((button) => {
    button.addEventListener("click", () => {
      setFilter(button.dataset.filter);
    });
  });

  document.querySelectorAll("[data-filter-link]").forEach((link) => {
    link.addEventListener("click", () => {
      localStorage.setItem("ecoFilter", link.dataset.filterLink);
    });
  });

  $("#searchInput")?.addEventListener("input", (event) => {
    searchTerm = event.target.value.toLowerCase();
    currentPage = 1;
    renderProducts();
  });

  $("#sortSelect")?.addEventListener("change", (event) => {
    sortMode = event.target.value;
    renderProducts();
  });

  $("#prevPage")?.addEventListener("click", () => {
    if (currentPage > 1) currentPage--;
    renderProducts();
    $("#shop")?.scrollIntoView({ behavior: "smooth" });
  });

  $("#nextPage")?.addEventListener("click", () => {
    currentPage++;
    renderProducts();
    $("#shop")?.scrollIntoView({ behavior: "smooth" });
  });

  if ($("#productGrid")) {
    const savedFilter = localStorage.getItem("ecoFilter");

    if (savedFilter) {
      localStorage.removeItem("ecoFilter");
      activeFilter = savedFilter;
    }

    renderProducts();
  }

  $("#newsletterForm")?.addEventListener("submit", (event) => {
    event.preventDefault();

    if ($("#newsletterMsg")) {
      $("#newsletterMsg").textContent =
        "Thanks for joining the ECO FASHION list!";
    }

    event.target.reset();
  });
});
