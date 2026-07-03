let currentTab = 'menu';
let cart = [];

window.addEventListener('DOMContentLoaded', () => {
    const user = MockBackend.checkAuth();
    if (!user || user.role !== 'client') {
        window.location.href = 'index.html';
        return;
    }
    
    showLoading();
    setTimeout(() => {
        renderMenu();
        hideLoading();
    }, 400);

    document.getElementById('modal-overlay').addEventListener('click', closeAllModals);
});

function switchTab(tabName) {
    currentTab = tabName;
    showLoading();

    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('onclick').includes(tabName)) {
            item.classList.add('active');
        }
    });

    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`tab-${tabName}`).classList.add('active');

    setTimeout(async () => {
        if (tabName === 'news') await renderPromotions();
        if (tabName === 'menu') await renderMenu();
        if (tabName === 'orders') await renderOrders();
        if (tabName === 'profile') renderProfile();
        hideLoading();
    }, 300);
}

async function renderMenu() {
    const container = document.getElementById('menu-list');
    const pizzas = await MockBackend.getPizzas();

    if (pizzas.length === 0) {
        container.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><div class="icon">🍕</div><p><strong>Меню пустое</strong></p><p>Администратор еще не добавил пиццы</p></div>`;
        return;
    }

    container.innerHTML = pizzas.map(pizza => `
        <div class="card pizza-card" onclick="showPizzaDetail('${pizza.id}')">
            ${pizza.imageUrl ? `<img src="${pizza.imageUrl}" alt="${pizza.name}">` : ''}
            <h3>${pizza.name}</h3>
            <p>${pizza.description}</p>
            <div class="price">${pizza.price} ₽</div>
            ${pizza.isPromo ? '<div class="promo-badge">АКЦИЯ</div>' : ''}
        </div>
    `).join('');
}

async function renderPromotions() {
    const container = document.getElementById('promotions-list');
    const promotions = await MockBackend.getPromotions();

    if (promotions.length === 0) {
        container.innerHTML = `<div class="empty-state"><div class="icon">📰</div><p><strong>Сейчас нет активных акций</strong></p><p>Администратор еще не добавил акции</p></div>`;
        return;
    }

    container.innerHTML = promotions.map(promo => `
        <div class="card promotion-card">
            ${promo.imageUrl ? `<img src="${promo.imageUrl}" alt="${promo.title}">` : ''}
            <h3>${promo.type === 'NEWS' ? '📰' : '🎁'} ${promo.title}</h3>
            <p>${promo.description}</p>
            ${promo.type === 'PROMO' ? `<div class="chips"><span class="chip">Код: ${promo.code}</span><span class="chip">Скидка: ${promo.discountPercent}%</span></div>` : ''}
        </div>
    `).join('');
}

async function renderOrders() {
    const user = MockBackend.currentUser;
    const container = document.getElementById('orders-list');
    const orders = await MockBackend.getUserOrders(user.id);

    if (orders.length === 0) {
        container.innerHTML = `<div class="empty-state"><div class="icon">📦</div><p><strong>У вас пока нет заказов</strong></p><p>Оформите первый заказ в меню</p></div>`;
        return;
    }

    container.innerHTML = orders.map(order => `
        <div class="card order-card ${order.status}" onclick="showOrderDetail('${order.id}')">
            <div class="status ${order.status}">${getStatusText(order.status)}</div>
            <p><strong>Заказ №${order.id}</strong></p>
            <p>${formatDate(order.createdAt)}</p>
            <p>📍 ${order.address}</p>
            <p><strong>${order.totalPrice} ₽</strong></p>
        </div>
    `).join('');
}

function renderProfile() {
    const user = MockBackend.currentUser;
    const container = document.getElementById('profile-content');

    container.innerHTML = `
        <div class="profile-card">
            <h2>👤 ${user.name}</h2>
            <p>${user.email}</p>
            <p>${user.phone}</p>
        </div>
        <div class="checkout-section">
            <h3>Адреса доставки (${user.addresses.length}/10)</h3>
            <div class="address-list">
                ${user.addresses.length === 0 ? '<p style="text-align:center; padding: 20px;">Нет сохраненных адресов</p>' : 
                    user.addresses.map((addr, idx) => `
                        <div class="address-item">
                            <div style="flex: 1;">
                                <strong>${addr.name || 'Адрес'}</strong>
                                <p>${addr.street}, д. ${addr.building}${addr.apartment ? ', кв. ' + addr.apartment : ''}</p>
                                ${addr.floor ? `<p style="font-size: 12px; color: #666;">Этаж: ${addr.floor}${addr.entrance ? ', Подъезд: ' + addr.entrance : ''}</p>` : ''}
                            </div>
                            <div style="display: flex; gap: 4px;">
                                <button class="icon-btn" style="color: #2196f3;" onclick="openEditAddress(${idx})" title="Редактировать">
                                    <span class="material-icons" style="font-size: 20px;">edit</span>
                                </button>
                                <button class="icon-btn" style="color: #e53935;" onclick="deleteAddress(${idx})" title="Удалить">
                                    <span class="material-icons" style="font-size: 20px;">delete</span>
                                </button>
                            </div>
                        </div>
                    `).join('')
                }
            </div>
            ${user.addresses.length < 10 ? `<button class="btn-primary" style="margin-top: 16px;" onclick="showModal('add-address-modal')">+ Добавить адрес</button>` : '<p style="color: #e53935; margin-top: 12px; text-align: center;">Максимум 10 адресов</p>'}
        </div>
    `;
}

function openEditAddress(index) {
    const user = MockBackend.currentUser;
    const address = user.addresses[index];
    if (!address) return;
    
    document.getElementById('edit-addr-index').value = index;
    document.getElementById('edit-addr-name').value = address.name || '';
    document.getElementById('edit-addr-street').value = address.street || '';
    document.getElementById('edit-addr-building').value = address.building || '';
    document.getElementById('edit-addr-apartment').value = address.apartment || '';
    document.getElementById('edit-addr-floor').value = address.floor || '';
    document.getElementById('edit-addr-entrance').value = address.entrance || '';
    
    showModal('edit-address-modal');
}

async function handleEditAddress(event) {
    event.preventDefault();
    const index = parseInt(document.getElementById('edit-addr-index').value);
    const user = MockBackend.currentUser;
    
    const updatedAddress = {
        id: user.addresses[index].id,
        name: document.getElementById('edit-addr-name').value,
        street: document.getElementById('edit-addr-street').value,
        building: document.getElementById('edit-addr-building').value,
        apartment: document.getElementById('edit-addr-apartment').value,
        floor: document.getElementById('edit-addr-floor').value,
        entrance: document.getElementById('edit-addr-entrance').value
    };
    
    user.addresses[index] = updatedAddress;
    await MockBackend.updateUser(user);
    closeModal('edit-address-modal');
    renderProfile();
}

async function handleAddAddress(event) {
    event.preventDefault();
    const newAddress = {
        id: 'addr_' + Date.now(),
        name: document.getElementById('addr-name').value,
        street: document.getElementById('addr-street').value,
        building: document.getElementById('addr-building').value,
        apartment: document.getElementById('addr-apartment').value,
        floor: document.getElementById('addr-floor').value,
        entrance: document.getElementById('addr-entrance').value
    };
    
    MockBackend.currentUser.addresses.push(newAddress);
    await MockBackend.updateUser(MockBackend.currentUser);
    closeModal('add-address-modal');
    renderProfile();
    event.target.reset();
}

function deleteAddress(index) {
    MockBackend.currentUser.addresses.splice(index, 1);
    MockBackend.updateUser(MockBackend.currentUser);
    renderProfile();
}

async function showPizzaDetail(pizzaId) {
    const pizzas = await MockBackend.getPizzas();
    const pizza = pizzas.find(p => p.id === pizzaId);
    if (!pizza) return;

    const content = document.getElementById('pizza-detail-content');
    content.innerHTML = `
        ${pizza.imageUrl ? `<img src="${pizza.imageUrl}" alt="${pizza.name}" style="width: 100%; border-radius: 8px; margin-bottom: 16px;">` : ''}
        <h2>${pizza.name}</h2>
        <p>${pizza.description}</p>
        <div style="margin: 16px 0; padding: 16px; background: #f5f5f5; border-radius: 8px; border: 1px solid #e0e0e0;">
            <p><strong>Вес:</strong> ${pizza.weight} г</p>
            <p><strong>Калории:</strong> ${pizza.calories} ккал</p>
            <p><strong>Состав:</strong> ${pizza.ingredients}</p>
        </div>
        <div style="font-size: 24px; font-weight: bold; color: #e53935; margin-bottom: 16px;">${pizza.price} ₽</div>
        <button class="btn-primary" onclick="addToCart('${pizza.id}')">Добавить в корзину</button>
    `;
    showModal('pizza-detail-modal');
}

async function showOrderDetail(orderId) {
    const orders = await MockBackend.getUserOrders(MockBackend.currentUser.id);
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const content = document.getElementById('order-detail-content');
    content.innerHTML = `
        <h2>${order.id}</h2>
        <p><strong>Статус:</strong> ${getStatusText(order.status)}</p>
        <p><strong>Дата:</strong> ${formatDate(order.createdAt)}</p>
        <p><strong>Адрес:</strong> ${order.address}</p>
        ${order.comment ? `<p><strong>Комментарий:</strong> ${order.comment}</p>` : ''}
        <p><strong>Способ оплаты:</strong> ${order.paymentMethod}</p>
        <h3 style="margin-top: 16px;">Товары:</h3>
        ${order.pizzas.map(item => `<div style="display: flex; justify-content: space-between; margin: 8px 0;"><span>${item.name} x${item.quantity}</span><span>${item.price * item.quantity} ₽</span></div>`).join('')}
        <div style="border-top: 2px solid #000000; margin-top: 16px; padding-top: 16px;">
            <div style="display: flex; justify-content: space-between; font-size: 20px; font-weight: bold;"><span>Итого:</span><span style="color: #e53935;">${order.totalPrice} ₽</span></div>
        </div>
    `;
    showModal('order-detail-modal');
}

async function addToCart(pizzaId) {
    const pizzas = await MockBackend.getPizzas();
    const pizza = pizzas.find(p => p.id === pizzaId);
    const existingItem = cart.find(item => item.id === pizzaId);
    if (existingItem) { existingItem.quantity++; } 
    else { cart.push({ id: pizza.id, name: pizza.name, price: pizza.price, quantity: 1, imageUrl: pizza.imageUrl }); }
    closeModal('pizza-detail-modal');
}

function showCart() {
    const content = document.getElementById('cart-content');
    if (cart.length === 0) {
        content.innerHTML = '<div class="empty-state"><p>Корзина пуста</p></div>';
    } else {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        content.innerHTML = `
            <div style="margin-bottom: 16px;">
                ${cart.map(item => `
                    <div class="cart-item">
                        ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.name}">` : ''}
                        <div class="cart-item-info"><h4>${item.name}</h4><p>${item.price} ₽</p></div>
                        <div class="cart-item-controls">
                            <button class="qty-btn" onclick="updateCartQuantity('${item.id}', -1)">➖</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn" onclick="updateCartQuantity('${item.id}', 1)">➕</button>
                            <button class="icon-btn" onclick="removeFromCart('${item.id}')"><span class="material-icons">delete</span></button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="border-top: 2px solid #000000; padding-top: 12px; margin-bottom: 16px;">
                <div style="display: flex; justify-content: space-between; font-size: 20px; font-weight: bold;"><span>Итого:</span><span style="color: #e53935;">${total} ₽</span></div>
            </div>
            <button class="btn-primary" onclick="showCheckout()">Оформить заказ</button>
        `;
    }
    showModal('cart-modal');
}

function updateCartQuantity(itemId, delta) {
    const item = cart.find(i => i.id === itemId);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) cart = cart.filter(i => i.id !== itemId);
    showCart();
}

function removeFromCart(itemId) {
    cart = cart.filter(i => i.id !== itemId);
    showCart();
}

function showCheckout() {
    closeModal('cart-modal');
    showModal('checkout-modal');
    const user = MockBackend.currentUser;
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const content = document.getElementById('checkout-content');
    
    content.innerHTML = `
        <div class="checkout-section">
            <h3>Адрес доставки</h3>
            ${user.addresses.length === 0 ? `<div class="card" style="background: #ffebee; color: #e53935; padding: 16px; border: 2px solid #e53935;"><p>Нет адресов доставки</p><button class="btn-primary" onclick="closeModal('checkout-modal'); showModal('add-address-modal')" style="margin-top: 12px;">Добавить адрес</button></div>` : `<select id="checkout-address" style="width: 100%; padding: 12px; border-radius: 8px; border: 2px solid #000000;">${user.addresses.map((addr, idx) => `<option value="${idx}">${addr.name || 'Адрес'}: ${addr.street}, д. ${addr.building}</option>`).join('')}</select>`}
        </div>
        <div class="checkout-section">
            <h3>Способ оплаты</h3>
            <div class="payment-option selected" onclick="selectPayment(this)"><input type="radio" name="payment" checked><span>💳 Картой при получении</span></div>
            <div class="payment-option" onclick="selectPayment(this)"><input type="radio" name="payment"><span>💵 Наличные</span></div>
            <div class="payment-option" onclick="selectPayment(this)"><input type="radio" name="payment"><span>📱 СБП</span></div>
        </div>
        <div class="checkout-section">
            <h3>Комментарий</h3>
            <textarea id="checkout-comment" placeholder="Комментарий к заказу" style="width: 100%; min-height: 80px; padding: 12px; border-radius: 8px; border: 2px solid #000000;"></textarea>
        </div>
        <div class="checkout-section">
            <h3>Ваш заказ</h3>
            ${cart.map(item => `<div style="display: flex; justify-content: space-between; margin-bottom: 8px;"><span>${item.name} x${item.quantity}</span><span>${item.price * item.quantity} ₽</span></div>`).join('')}
            <div style="border-top: 2px solid #000000; margin-top: 12px; padding-top: 12px;"><div style="display: flex; justify-content: space-between; font-size: 20px; font-weight: bold;"><span>Итого:</span><span style="color: #e53935;">${total} ₽</span></div></div>
        </div>
        <button class="btn-primary" onclick="placeOrder()">Подтвердить заказ</button>
    `;
}

async function placeOrder() {
    const addressSelect = document.getElementById('checkout-address');
    const comment = document.getElementById('checkout-comment')?.value || '';
    const paymentMethod = document.querySelector('input[name="payment"]:checked')?.parentElement.textContent.trim() || 'CARD_ON_DELIVERY';
    
    if (!addressSelect && MockBackend.currentUser.addresses.length === 0) return;
    
    const addressIdx = addressSelect ? parseInt(addressSelect.value) : 0;
    const address = MockBackend.currentUser.addresses[addressIdx];
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const order = {
        userId: MockBackend.currentUser.id,
        pizzas: cart,
        totalPrice: total,
        phone: MockBackend.currentUser.phone,
        address: address ? `${address.name}: ${address.street}, д. ${address.building}` : 'Не указан',
        addressId: addressIdx.toString(),
        comment,
        deliveryDateTime: Date.now() + 3600000,
        paymentMethod
    };
    
    showLoading();
    const result = await MockBackend.createOrder(order);
    hideLoading();
    
    if (result.success) {
        cart = [];
        closeModal('checkout-modal');
        switchTab('orders');
    }
}

function selectPayment(element) {
    document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
    element.querySelector('input').checked = true;
}

function showModal(modalId) {
    document.getElementById('modal-overlay').classList.remove('hidden');
    document.getElementById(modalId).classList.remove('hidden');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
    const anyOpen = document.querySelector('.modal:not(.hidden)');
    if (!anyOpen) document.getElementById('modal-overlay').classList.add('hidden');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.classList.add('hidden'));
    document.getElementById('modal-overlay').classList.add('hidden');
}

function showLoading() {
    const loader = document.getElementById('loading-overlay');
    if (loader) loader.classList.remove('hidden');
}

function hideLoading() {
    const loader = document.getElementById('loading-overlay');
    if (loader) loader.classList.add('hidden');
}

function logout() {
    showLoading();
    setTimeout(() => { MockBackend.logout(); window.location.href = 'index.html'; }, 500);
}

function getStatusText(status) {
    const statuses = { 'new': '🆕 Новый', 'confirmed': '✅ Принят', 'cooking': '👨‍🍳 Готовится', 'ready': '🚴 Готов к доставке', 'delivered': '🎉 Доставлен' };
    return statuses[status] || status;
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}