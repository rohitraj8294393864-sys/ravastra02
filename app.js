
const products = [
  {id:1,name:'Everyday Recrafted Tote',category:'Bags',price:499,tag:'BESTSELLER',sold:24,materials:'Recovered cotton fabric, reclaimed textile offcuts, reusable thread',description:'A roomy everyday carry-all designed to give selected textile leftovers a useful new life.',image:'https://images.unsplash.com/photo-1590879572153-7f5e5f7f7f4f?auto=format&fit=crop&w=900&q=85'},
  {id:2,name:'Woven Utility Pouch',category:'Bags',price:299,tag:'MADE TO REUSE',sold:18,materials:'Upcycled fabric pieces, recycled zipper, cotton lining',description:'A compact pouch for small essentials, made with carefully selected recovered fabrics.',image:'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=85'},
  {id:3,name:'Second-Life Desk Organiser',category:'Home',price:399,tag:'THOUGHTFUL PICK',sold:12,materials:'Reclaimed cardboard, recovered paper, water-based adhesive',description:'A simple organiser to keep your workspace tidy while making use of recovered paper materials.',image:'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85'},
  {id:4,name:'Recrafted Planter Cover',category:'Home',price:349,tag:'EARTH FRIENDLY',sold:9,materials:'Recovered textile rope, fabric remnants',description:'A decorative cover that gives selected textile remnants a fresh place in your home.',image:'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=900&q=85'},
  {id:5,name:'Reusable Market Carry Bag',category:'Lifestyle',price:249,tag:'EVERYDAY ESSENTIAL',sold:31,materials:'Recovered cotton blend fabric, reinforced reclaimed stitching',description:'A foldable reusable bag for daily errands and market visits.',image:'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85'},
  {id:6,name:'Recycled Paper Journal',category:'Lifestyle',price:199,tag:'LOW-WASTE LIVING',sold:15,materials:'Recycled paper sheets, reclaimed paperboard cover, cotton thread binding',description:'A handy journal for notes, sketches and everyday ideas, using recycled paper materials.',image:'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=85'}
];

let cart = JSON.parse(localStorage.getItem('ravastraCart') || '[]');
let activeProduct = null;

const $ = (id) => document.getElementById(id);
const money = (n) => '₹' + n.toLocaleString('en-IN');

function saveCart() {
  localStorage.setItem('ravastraCart', JSON.stringify(cart));
  renderCart();
}

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2200);
}

function renderProducts(filter = 'All') {
  const list = filter === 'All'
    ? products
    : products.filter(p => p.category === filter);

  $('productGrid').innerHTML = list.map(p => `
    <article class="product-card" data-id="${p.id}">
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <span class="product-tag">${p.tag}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-bottom">
          <span class="price">${money(p.price)}</span>
          <button class="add-button" data-add="${p.id}">ADD TO BAG +</button>
        </div>
      </div>
    </article>
  `).join('');
}

function openProduct(id) {
  activeProduct = products.find(p => p.id === id);
  if (!activeProduct) return;

  $('productDetail').innerHTML = `
    <div class="detail-layout">
      <img src="${activeProduct.image}" alt="${activeProduct.name}">
      <div>
        <p class="eyebrow">${activeProduct.category.toUpperCase()} · ${activeProduct.tag}</p>
        <h2>${activeProduct.name}</h2>
        <div class="detail-price">${money(activeProduct.price)}</div>
        <p>${activeProduct.description}</p>
        <div class="detail-meta">
          <b>Materials used</b><br>
          ${activeProduct.materials}<br>
          <b>Sample sold count:</b> ${activeProduct.sold}
          <small>(demo figure, not actual sales)</small>
        </div>
        <div class="quantity-control">
          <span>Quantity</span>
          <button id="detailMinus">−</button>
          <b id="detailQty">1</b>
          <button id="detailPlus">+</button>
        </div>
        <button class="button button-dark" id="detailAdd">Add to bag</button>
      </div>
    </div>
  `;

  $('productModal').classList.add('open');
  $('productModal').setAttribute('aria-hidden', 'false');

  let qty = 1;

  $('detailMinus').onclick = () => {
    qty = Math.max(1, qty - 1);
    $('detailQty').textContent = qty;
  };

  $('detailPlus').onclick = () => {
    qty = Math.min(20, qty + 1);
    $('detailQty').textContent = qty;
  };

  $('detailAdd').onclick = () => {
    addToCart(activeProduct.id, qty);
    closeModal('productModal');
  };
}

function addToCart(id, qty = 1) {
  const found = cart.find(x => x.id === id);

  if (found) {
    found.qty = Math.min(20, found.qty + qty);
  } else {
    cart.push({ id, qty });
  }

  saveCart();
  toast('Added to your bag');
}

function renderCart() {
  const count = cart.reduce((s, x) => s + x.qty, 0);

  $('cartCount').textContent = count;
  $('drawerCount').textContent = `(${count})`;

  $('cartSubtotal').textContent = money(
    cart.reduce((s, x) => {
      const product = products.find(p => p.id === x.id);
      return s + (product ? product.price * x.qty : 0);
    }, 0)
  );

  if (!cart.length) {
    $('cartItems').innerHTML = `
      <div class="empty-cart">
        <p>Your bag is waiting for something thoughtful.</p>
        <a class="text-link" href="#shop" id="emptyShop">Explore products ↗</a>
      </div>
    `;
    return;
  }

  $('cartItems').innerHTML = cart.map(item => {
    const p = products.find(x => x.id === item.id);
    if (!p) return '';

    return `
      <div class="cart-line">
        <img src="${p.image}" alt="${p.name}">
        <div>
          <h3>${p.name}</h3>
          <small>${money(p.price)} each</small>
          <div class="qty-row">
            <button class="qty-button" data-change="${p.id}" data-delta="-1">−</button>
            <b>${item.qty}</b>
            <button class="qty-button" data-change="${p.id}" data-delta="1">+</button>
            <button class="remove-button" data-remove="${p.id}">Remove</button>
          </div>
        </div>
        <span class="line-price">${money(p.price * item.qty)}</span>
      </div>
    `;
  }).join('');
}

function openCart() {
  $('cartDrawer').classList.add('open');
  $('cartDrawer').setAttribute('aria-hidden', 'false');
}

function closeModal(id) {
  $(id).classList.remove('open');
  $(id).setAttribute('aria-hidden', 'true');
}

document.addEventListener('click', e => {
  const card = e.target.closest('.product-card');

  if (card && !e.target.closest('[data-add]')) {
    openProduct(Number(card.dataset.id));
  }

  const add = e.target.closest('[data-add]');
  if (add) {
    e.stopPropagation();
    addToCart(Number(add.dataset.add));
  }

  const change = e.target.closest('[data-change]');
  if (change) {
    const item = cart.find(x => x.id === Number(change.dataset.change));

    if (item) {
      item.qty += Number(change.dataset.delta);

      if (item.qty <= 0) {
        cart = cart.filter(x => x !== item);
      }

      saveCart();
    }
  }

  const remove = e.target.closest('[data-remove]');
  if (remove) {
    cart = cart.filter(x => x.id !== Number(remove.dataset.remove));
    saveCart();
  }

  const close = e.target.closest('[data-close]');
  if (close) closeModal(close.dataset.close);

  if (e.target.classList.contains('modal-backdrop')) {
    closeModal('productModal');
  }

  if (e.target.classList.contains('drawer-backdrop')) {
    closeModal('cartDrawer');
  }
});

document.querySelectorAll('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(x => x.classList.remove('active'));
    btn.classList.add('active');
    renderProducts(btn.dataset.filter);
  });
});

$('cartOpen').addEventListener('click', openCart);

$('menuToggle').addEventListener('click', () => {
  $('mainNav')?.classList.toggle('show');
});

$('checkoutButton').addEventListener('click', () => {
  toast('Checkout is not connected yet. No payment has been taken.');
});

$('collectionForm').addEventListener('submit', e => {
  e.preventDefault();

  $('collectionMessage').textContent =
    'Demo only: request has not been sent or saved. Connect a secure backend to receive real collection requests.';

  toast('Demo form — request not submitted');
});

$('year').textContent = new Date().getFullYear();

renderProducts();
renderCart();
