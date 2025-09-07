const categoryList = document.getElementById("category-list");
const treeContainer = document.getElementById("tree-container");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartCount = document.getElementById("cart-count");

const spinner = document.getElementById("spinner");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");

let total = 0;
let cart = [];

// Spinner control
function showSpinner() { spinner.classList.remove("hidden"); }
function hideSpinner() { spinner.classList.add("hidden"); }

// Save cart
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Load cart
function loadCart() {
  const saved = localStorage.getItem("cart");
  if (saved) {
    cart = JSON.parse(saved);
    cart.forEach(item => renderCartItem(item.name, item.price));
    updateTotal();
  }
}

// Update total and count
function updateTotal() {
  total = cart.reduce((sum, item) => sum + item.price, 0);
  cartTotal.textContent = total;
  cartCount.textContent = cart.length;
}

// Render a single cart item
function renderCartItem(name, price) {
  const li = document.createElement("li");
  li.innerHTML = `${name} - $${price} <button class="remove-btn">❌</button>`;

  // Remove item
  li.querySelector(".remove-btn").onclick = () => {
    cart = cart.filter(item => !(item.name === name && item.price === price));
    li.remove();
    updateTotal();
    saveCart();
  };

  cartItems.appendChild(li);
}

// Add to Cart
function addToCart(name, price) {
  cart.push({ name, price });
  renderCartItem(name, price);
  updateTotal();
  saveCart();
}

// Load Categories
async function loadCategories(){
  showSpinner();
  const res = await fetch("https://openapi.programming-hero.com/api/categories");
  const data = await res.json();
  categoryList.innerHTML = "";

  // FIX: use data.data instead of data.categories
  data.data.forEach(cat => {
    const btn = document.createElement("button");
    btn.textContent = cat.category;

    btn.onclick = () => {
      document.querySelectorAll(".categories button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      loadTrees(cat.category_id);
    };

    categoryList.appendChild(btn);
  });

  hideSpinner();
}

// Load Trees
async function loadTrees(catId){
  showSpinner();
  const res = await fetch(`https://openapi.programming-hero.com/api/category/${catId}`);
  const data = await res.json();
  treeContainer.innerHTML = "";

  data.data.forEach(tree => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <img src="${tree.image}" alt="${tree.name}">
      <h4 class="tree-name" onclick="showDetails(${tree.id})">${tree.name}</h4>
      <p>${tree.short_description}</p>
      <p>Category: ${tree.category}</p>
      <p>Price: $${tree.price}</p>
      <button onclick="addToCart('${tree.name}', ${tree.price})">Add to Cart</button>
    `;
    treeContainer.appendChild(div);
  });

  hideSpinner();
}

// Show Details Modal
async function showDetails(id){
  showSpinner();
  const res = await fetch(`https://openapi.programming-hero.com/api/plant/${id}`);
  const data = await res.json();
  const plant = data.data;
  modalBody.innerHTML = `
    <img src="${plant.image}" alt="${plant.name}" style="max-width:100%;border-radius:8px;">
    <h2>${plant.name}</h2>
    <p><strong>Category:</strong> ${plant.category}</p>
    <p><strong>Price:</strong> $${plant.price}</p>
    <p>${plant.short_description}</p>
    <p><em>${plant.long_description || ""}</em></p>
  `;
  modal.classList.add("show");
  hideSpinner();
}

// Close modal
modalClose.onclick = () => modal.classList.remove("show");
window.onclick = (e) => { if(e.target === modal) modal.classList.remove("show"); };

// Clear Cart
document.getElementById("clear-cart").onclick = () => {
  cart = [];
  cartItems.innerHTML = "";
  updateTotal();
  saveCart();
};

// Init
loadCategories();
loadCart();
