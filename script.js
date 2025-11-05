const url = "https://6901efc7b208b24affe45551.mockapi.io/flow";

const modal = document.querySelector(".modal");
const addBtn = document.getElementById("addProduct");
const cancelBtn = document.querySelector(".cancel-btn");
const form = document.getElementById("productForm");
const productsDiv = document.querySelector(".products");
const searchInput = document.getElementById("searchInput");

async function getProducts() {
  try {
    const response = await fetch(url);
    const data = await response.json();
    renderProducts(data);
  } catch (error) {
    console.error("Error fetching products:", error);
  }
}

function renderProducts(data) {
  productsDiv.innerHTML = "";
  data.forEach(el => {
    const card = document.createElement("div");
    card.classList.add("product-card");
    card.innerHTML = `
      <img src="${el.image}" alt="${el.name}">
      <div class="product-info">
        <h3>${el.name}</h3>
        <p><b>${el.price}$</b></p>
        <p>${el.description}</p>
      </div>
      <div class="product-actions">
        <button class="edit-btn" data-id="${el.id}">Edit</button>
        <button class="delete-btn" data-id="${el.id}">Delete</button>
      </div>
    `;
    productsDiv.append(card);
  });
}

addBtn.addEventListener("click", () => {
  modal.classList.remove("hidden");
  form.reset();
  editId = null;
});
cancelBtn.addEventListener("click", () => modal.classList.add("hidden"));

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const newProduct = {
    name: document.getElementById("name").value,
    price: document.getElementById("price").value,
    image: document.getElementById("image").value,
    description: document.getElementById("description").value,
  };

  try {
    if (editId) {
      await fetch(`${url}/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
    } else {
      await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
    }
    modal.classList.add("hidden");
    getProducts();
  } catch (err) {
    console.error("Error saving product:", err);
  }
});

document.addEventListener("click", async (e) => {
  if (e.target.classList.contains("delete-btn")) {
    const id = e.target.dataset.id;
    if (confirm("Are you sure you want to delete this product?")) {
      await fetch(`${url}/${id}`, { method: "DELETE" });
      getProducts();
    }
  }

  if (e.target.classList.contains("edit-btn")) {
    const id = e.target.dataset.id;
    const res = await fetch(`${url}/${id}`);
    const product = await res.json();

    document.getElementById("name").value = product.name;
    document.getElementById("price").value = product.price;
    document.getElementById("image").value = product.image;
    document.getElementById("description").value = product.description;

    editId = id;
    modal.classList.remove("hidden");
  }
});

searchInput.addEventListener("input", async (e) => {
  const term = e.target.value.toLowerCase();
  const response = await fetch(url);
  const data = await response.json();

  const filtered = data.filter(el =>
    el.name.toLowerCase().includes(term) ||
    el.description.toLowerCase().includes(term)
  );
  renderProducts(filtered);
});

getProducts();
