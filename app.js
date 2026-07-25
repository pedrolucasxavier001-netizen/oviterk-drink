// Catálogo atualizado com preços fornecidos
const products = [
  { id: 1, name: 'Cavalo Branco', desc: 'White Horse - Blended Scotch', price: 100.0, image: 'assets/whitehorse.png' },
  { id: 2, name: 'Red Label', desc: "Johnnie Walker Red Label", price: 120.0, image: 'assets/johnnie-red.png' },
  { id: 3, name: 'Jack Mel', desc: "Jack Daniel's Tennessee Honey", price: 125.0, image: 'assets/jack-honey.png' },
  { id: 4, name: 'Jack Maçã', desc: "Jack Daniel's Tennessee Apple", price: 125.0, image: 'assets/jack-apple.png' },
  { id: 5, name: 'Jack Tradicional', desc: "Jack Daniel's Original", price: 125.0, image: 'assets/jack-traditional.png' },
  { id: 6, name: 'Black Label', desc: 'Johnnie Walker Black Label', price: 130.0, image: 'assets/johnnie-black.png' },
  { id: 7, name: 'Buchanas', desc: "Buchanan's Deluxe", price: 130.0, image: 'assets/buchanan.png' },
  { id: 8, name: 'Gold Label', desc: 'Johnnie Walker Gold Label Reserve', price: 140.0, image: 'assets/johnnie-gold.png' },
  { id: 9, name: 'Licor 43 Chocolate', desc: 'Licor 43 sabor chocolate 700ml', price: 140.0, image: 'assets/licor43-chocolate.png' },
  { id: 10, name: 'Licor tradicional', desc: 'Licor 43 Original 700ml', price: 130.0, image: 'assets/licor43.png' },
  { id: 11, name: 'Gin Tanqueray', desc: 'Tanqueray London Dry 750ml', price: 90.0, image: 'assets/tanqueray.png' },
  {
    id: 12,
    name: 'Beefeater',
    desc: 'Beefeater - escolha a versão',
    image: 'assets/beefeater-traditional.png',
    variants: [
      { sku: 'BEE-TRAD', name: 'Tradicional', price: 90.0, image: 'assets/beefeater-traditional.png' },
      { sku: 'BEE-PINK', name: 'Pink Strawberry', price: 90.0, image: 'assets/beefeater-strawberry.png' }
    ]
  }
];

let cart = [];
const WA_LINK = 'https://wa.me/message/KQ6PK4HJSFHYD1';
let discountEnabled = false;

function formatBRL(v){
  return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v);
}

function renderProducts(filter){
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '';
  const q = (filter || '').toString().trim().toLowerCase();
  products.forEach(p => {
    // apply filter
    if(q){
      const inName = (p.name || '').toLowerCase().includes(q);
      const inDesc = (p.desc || '').toLowerCase().includes(q);
      const inVariants = (p.variants || []).some(v=> (v.name||'').toLowerCase().includes(q));
      if(!inName && !inDesc && !inVariants) return; 
    }
    const card = document.createElement('div');
    card.className = 'card';

    const imgTag = `<img src="${p.image || (p.variants && p.variants[0].image) || ''}" alt="${p.name}" style="width:100%;height:140px;object-fit:contain;border-radius:8px;" onerror="this.style.display='none'">`;

    let priceHtml = '';
    if(p.variants){
      priceHtml = `<div class="variant-select"><label>Variante:</label> <select id="sel-${p.id}" onchange="onVariantChange(${p.id})">` +
        p.variants.map((v,i)=>`<option value="${i}">${v.name} — ${formatBRL(v.price)}</option>`).join('') +
        `</select> <span id="price-display-${p.id}" style="margin-left:8px;font-weight:700;color:var(--gold)">${formatBRL(p.variants[0].price)}</span></div>`;
    } else {
      priceHtml = `<div class="price">${formatBRL(p.price)}</div>`;
    }

    card.innerHTML = `
      <div class="thumb">${imgTag}</div>
      <h3>${p.name}</h3>
      <p>${p.desc || ''}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
        ${priceHtml}
        <div class="actions">
          <button class="details-btn" onclick="alert('Detalhes: ${p.name} - ${p.desc || ''}')">Detalhes</button>
          <button class="add-btn" onclick="handleAddFromUI(${p.id})">Adicionar</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function onVariantChange(productId){
  const sel = document.getElementById(`sel-${productId}`);
  const idx = parseInt(sel.value || '0',10);
  const prod = products.find(p=>p.id===productId);
  if(!prod || !prod.variants) return;
  const v = prod.variants[idx];
  const disp = document.getElementById(`price-display-${productId}`);
  if(disp) disp.textContent = formatBRL(v.price);
}

function handleAddFromUI(productId){
  const prod = products.find(p=>p.id===productId);
  if(!prod) return;
  if(prod.variants){
    const sel = document.getElementById(`sel-${productId}`);
    const idx = parseInt(sel.value || '0',10);
    addToCart(productId, idx);
  } else {
    addToCart(productId, null);
  }
}

function addToCart(id, variantIndex){
  const prod = products.find(p => p.id === id);
  if(!prod) return;
  if(prod.variants && variantIndex != null){
    const v = prod.variants[variantIndex];
    const key = `${id}::${variantIndex}`;
    const existing = cart.find(i => i.key === key);
    if(existing) existing.qty++;
    else cart.push({ key, id, productName: prod.name, variant: v.name, price: v.price, img: v.image, qty: 1 });
  } else {
    const key = `${id}::base`;
    const existing = cart.find(i => i.key === key);
    const price = prod.price || 0;
    if(existing) existing.qty++;
    else cart.push({ key, id, productName: prod.name, variant: null, price, img: prod.image, qty: 1 });
  }
  updateCartCount();
}

function updateCartCount(){
  const count = cart.reduce((s,i)=>s+i.qty,0);
  document.getElementById('cartCount').textContent = count;
}

function renderCart(){
  const list = document.getElementById('cartItems');
  list.innerHTML = '';
  if(cart.length === 0){
    list.innerHTML = '<p style="color:var(--muted)">Seu carrinho está vazio.</p>';
  }
  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div style="display:flex;gap:8px;align-items:center;flex:1">
        ${item.img?`<img src="${item.img}" style="width:56px;height:56px;object-fit:contain;border-radius:6px" onerror="this.style.display='none'">`:''}
        <div>
          <div class="name">${item.productName}${item.variant? ' — ' + item.variant : ''}</div>
          <div class="price">${formatBRL((item.price||item.price==0)?item.price:0)}</div>
        </div>
      </div>
      <div class="qty">x${item.qty}</div>
      <div><button onclick="removeFromCart('${item.key}')">Remover</button></div>
    `;
    list.appendChild(el);
  });
  const subtotal = cart.reduce((s,i)=>(s + (i.price||0) * i.qty),0);
  const discount = discountEnabled ? +(subtotal * 0.10).toFixed(2) : 0;
  const total = +(subtotal - discount).toFixed(2);
  const subtotalEl = document.getElementById('cartSubtotal');
  const discountEl = document.getElementById('cartDiscount');
  const totalEl = document.getElementById('cartTotal');
  if(subtotalEl) {
    subtotalEl.textContent = formatBRL(subtotal);
    if(discount>0) subtotalEl.classList.add('strikethrough'); else subtotalEl.classList.remove('strikethrough');
  }
  if(discountEl) discountEl.textContent = formatBRL(discount);
  if(totalEl) {
    totalEl.textContent = formatBRL(total);
    if(discount>0) totalEl.classList.add('highlight-total'); else totalEl.classList.remove('highlight-total');
  }
  // animação suave ao atualizar valores
  animateCartChange();
  // aplicar classe de destaque no resumo quando desconto ativo
  const cartSummaryEl = document.getElementById('cartSummary');
  if(cartSummaryEl){
    if(discount>0) cartSummaryEl.classList.add('discount-applied'); else cartSummaryEl.classList.remove('discount-applied');
  }
}

function animateCartChange(){
  const totalEl = document.getElementById('cartTotal');
  const subtotalEl = document.getElementById('cartSubtotal');
  if(totalEl){
    totalEl.classList.add('pulse-total');
    setTimeout(()=> totalEl.classList.remove('pulse-total'), 260);
  }
  if(subtotalEl){
    subtotalEl.classList.add('pulse-total');
    setTimeout(()=> subtotalEl.classList.remove('pulse-total'), 260);
  }
}

function removeFromCart(key){
  cart = cart.filter(i => i.key !== key);
  renderCart();
  updateCartCount();
}

function clearCart(){
  cart = [];
  renderCart();
  updateCartCount();
}

function openCart(){
  document.getElementById('cartModal').setAttribute('aria-hidden','false');
  renderCart();
}
function closeCart(){
  document.getElementById('cartModal').setAttribute('aria-hidden','true');
}

function checkout(){
  if(cart.length === 0){ alert('Carrinho vazio.'); return; }
  const subtotal = cart.reduce((s,i)=>(s + (i.price||0) * i.qty),0);
  const discount = discountEnabled ? +(subtotal * 0.10).toFixed(2) : 0;
  const total = +(subtotal - discount).toFixed(2);
  // montar mensagem
  let lines = ['Novo pedido - Orvitek drink:'];
  cart.forEach(i=>{
    const name = i.productName || products.find(p=>p.id===i.id)?.name || 'Produto';
    const variant = i.variant? ` (${i.variant})` : '';
    lines.push(`${i.qty} x ${name}${variant} — ${formatBRL((i.price||0))}`);
  });
  lines.push('Subtotal: ' + formatBRL(subtotal));
  if(discount>0) lines.push('Desconto 10%: -' + formatBRL(discount));
  lines.push('Total: ' + formatBRL(total));
  const msg = lines.join('\n');
  const url = WA_LINK + '?text=' + encodeURIComponent(msg);
  window.open(url, '_blank');
  // limpar carrinho após abrir WhatsApp
  cart = [];
  closeCart();
  updateCartCount();
}

// event listeners
document.addEventListener('DOMContentLoaded', ()=>{
  renderProducts();
  const search = document.getElementById('searchInput');
  if(search){
    search.addEventListener('input', (e)=>{
      const q = e.target.value;
      renderProducts(q);
      // toggle clear button visibility
      const clearBtn = document.getElementById('clearSearch');
      if(clearBtn) clearBtn.classList.toggle('hidden', !q.trim());
    });
    const clearBtn = document.getElementById('clearSearch');
    if(clearBtn){
      clearBtn.addEventListener('click', ()=>{
        search.value = '';
        clearBtn.classList.add('hidden');
        renderProducts('');
        search.focus();
      });
      clearBtn.classList.add('hidden');
    }
    // support Enter to focus results (no form submit)
    const searchForm = document.getElementById('searchForm');
    if(searchForm){
      searchForm.addEventListener('submit',(e)=>{ e.preventDefault(); renderProducts(search.value); });
    }
  }
  document.getElementById('cartButton').addEventListener('click', openCart);
  document.getElementById('closeCart').addEventListener('click', closeCart);
  document.getElementById('checkoutBtn').addEventListener('click', checkout);
  const discountCheckbox = document.getElementById('discountCheckbox');
  if(discountCheckbox){
    discountCheckbox.addEventListener('change', (e)=>{
      discountEnabled = !!e.target.checked;
      renderCart();
    });
  }
  const clearBtn = document.getElementById('clearCartBtn');
  if(clearBtn) clearBtn.addEventListener('click', clearCart);
  document.getElementById('year').textContent = new Date().getFullYear();
});
