const products = [
  {id:1,name:"Wireless Headphones",category:"Electronics",price:1499,emoji:"🎧",description:"Comfortable sound for everyday listening."},
  {id:2,name:"Smart Watch",category:"Electronics",price:2299,emoji:"⌚",description:"Track your day in style."},
  {id:3,name:"Classic Sneakers",category:"Fashion",price:1899,emoji:"👟",description:"A versatile pair for daily wear."},
  {id:4,name:"Everyday Backpack",category:"Fashion",price:999,emoji:"🎒",description:"Room for all your essentials."},
  {id:5,name:"Ceramic Coffee Mug",category:"Home",price:349,emoji:"☕",description:"A simple mug for your coffee break."},
  {id:6,name:"Table Lamp",category:"Home",price:799,emoji:"💡",description:"Warm light for your favourite corner."},
  {id:7,name:"Fitness Bottle",category:"Accessories",price:299,emoji:"🧴",description:"Stay hydrated throughout the day."},
  {id:8,name:"Sunglasses",category:"Accessories",price:649,emoji:"🕶️",description:"A clean look for sunny days."}
];

const $ = (id) => document.getElementById(id);
let cart = JSON.parse(localStorage.getItem("shopease-cart") || "[]");
let activeCategory = "All";
let searchTerm = "";
let toastTimer;

function money(amount) {
  return new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);
}
function saveCart() {
  localStorage.setItem("shopease-cart", JSON.stringify(cart));
  renderCart();
}
function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}
function renderCategories() {
  const categories = ["All", ...new Set(products.map(p => p.category))];
  $("categories").innerHTML = categories.map(c =>
    `<button type="button" class="${c===activeCategory?"active":""}" data-category="${c}">${c}</button>`
  ).join("");
  $("categories").querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderCategories();
      renderProducts();
    });
  });
}
function renderProducts() {
  let visible = products.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    (p.name.toLowerCase().includes(searchTerm) || p.category.toLowerCase().includes(searchTerm))
  );
  const sort = $("sortSelect").value;
  if (sort === "low") visible.sort((a,b)=>a.price-b.price);
  if (sort === "high") visible.sort((a,b)=>b.price-a.price);
  if (sort === "name") visible.sort((a,b)=>a.name.localeCompare(b.name));
  $("resultNote").textContent = `${visible.length} product${visible.length===1?"":"s"} found`;
  $("productGrid").innerHTML = visible.length ? visible.map(p => `
    <article class="product-card">
      <div class="product-image" aria-label="${p.name}">${p.emoji}</div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3>${p.name}</h3>
        <p class="small-note">${p.description}</p>
        <div class="product-bottom">
          <span class="price">${money(p.price)}</span>
          <button class="add-button" type="button" data-add="${p.id}">Add to cart</button>
        </div>
      </div>
    </article>`).join("") : `<p>No products found. Try another search.</p>`;
  $("productGrid").querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => addToCart(Number(button.dataset.add)));
  });
}
function addToCart(id) {
  const found = cart.find(item => item.id === id);
  if (found) found.quantity += 1;
  else cart.push({id,quantity:1});
  saveCart();
  showToast("Added to your cart");
}
function renderCart() {
  const count = cart.reduce((sum,item)=>sum+item.quantity,0);
  const total = cart.reduce((sum,item)=> {
    const p = products.find(product=>product.id===item.id);
    return sum + (p ? p.price*item.quantity : 0);
  },0);
  $("cartCount").textContent = count;
  $("cartTotal").textContent = money(total);
  $("checkoutTotal").textContent = money(total);
  if (!cart.length) {
    $("cartItems").innerHTML = `<p class="empty-cart">Your cart is empty.<br>Find something you love!</p>`;
  } else {
    $("cartItems").innerHTML = cart.map(item => {
      const p = products.find(product=>product.id===item.id);
      if (!p) return "";
      return `<div class="cart-item">
        <div class="cart-emoji">${p.emoji}</div>
        <div><h4>${p.name}</h4><p>${money(p.price)} each</p>
          <div class="quantity">
            <button type="button" data-qty="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-qty="${p.id}" data-change="1" aria-label="Increase quantity">+</button>
            <button type="button" class="remove-button" data-remove="${p.id}">Remove</button>
          </div>
        </div><strong>${money(p.price*item.quantity)}</strong>
      </div>`;
    }).join("");
  }
  $("cartItems").querySelectorAll("[data-qty]").forEach(button => button.addEventListener("click",()=>{
    const item=cart.find(i=>i.id===Number(button.dataset.qty));
    if(item){item.quantity+=Number(button.dataset.change);if(item.quantity<=0)cart=cart.filter(i=>i.id!==item.id);saveCart();}
  }));
  $("cartItems").querySelectorAll("[data-remove]").forEach(button=>button.addEventListener("click",()=>{
    cart=cart.filter(i=>i.id!==Number(button.dataset.remove));saveCart();
  }));
}
function openCart() {
  $("cartDrawer").classList.add("open");
  $("overlay").classList.add("show");
  $("cartDrawer").setAttribute("aria-hidden","false");
}
function closeCart() {
  $("cartDrawer").classList.remove("open");
  $("overlay").classList.remove("show");
  $("cartDrawer").setAttribute("aria-hidden","true");
}

$("searchForm").addEventListener("submit",event=>{
  event.preventDefault();
  searchTerm=$("searchInput").value.trim().toLowerCase();
  renderProducts();
  $("products").scrollIntoView({behavior:"smooth"});
});
$("searchInput").addEventListener("input",()=>{
  searchTerm=$("searchInput").value.trim().toLowerCase();
  renderProducts();
});
$("sortSelect").addEventListener("change",renderProducts);
$("cartToggle").addEventListener("click",openCart);
$("closeCart").addEventListener("click",closeCart);
$("overlay").addEventListener("click",closeCart);
$("checkoutButton").addEventListener("click",()=>{
  if(!cart.length){showToast("Your cart is empty");return;}
  closeCart();
  $("checkoutDialog").showModal();
});
$("closeCheckout").addEventListener("click",()=>$("checkoutDialog").close());
$("checkoutForm").addEventListener("submit",event=>{
  event.preventDefault();
  if(!cart.length){$("checkoutDialog").close();return;}
  const form=new FormData(event.currentTarget);
  const orderId="SE"+Date.now().toString().slice(-7);
  const order={orderId,customer:form.get("name"),email:form.get("email"),address:form.get("address"),payment:form.get("payment"),items:cart,total:cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.quantity,0),createdAt:new Date().toISOString()};
  const orders=JSON.parse(localStorage.getItem("shopease-orders")||"[]");
  orders.push(order);
  localStorage.setItem("shopease-orders",JSON.stringify(orders));
  cart=[];
  saveCart();
  event.currentTarget.reset();
  $("checkoutDialog").close();
  showToast(`Demo order ${orderId} placed!`);
});
renderCategories();
renderProducts();
renderCart();