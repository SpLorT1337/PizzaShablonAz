let currentAdminTab = 'menu';
let uploadedImages = {};

window.addEventListener('DOMContentLoaded', () => {
    const user = MockBackend.checkAuth();
    if (!user || user.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }
    showLoading();
    setTimeout(() => { showAdminTab('menu'); hideLoading(); }, 400);
});

function showLoading() {
    const loader = document.getElementById('loading-overlay');
    if (loader) loader.classList.remove('hidden');
}

function hideLoading() {
    const loader = document.getElementById('loading-overlay');
    if (loader) loader.classList.add('hidden');
}

function switchAdminTab(tabName) {
    currentAdminTab = tabName;
    showLoading();
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('onclick').includes(tabName)) item.classList.add('active');
    });
    setTimeout(() => { showAdminTab(tabName); hideLoading(); }, 300);
}

function showAdminTab(tabName) {
    const content = document.getElementById('admin-content');
    if (tabName === 'menu') renderAdminMenu(content);
    else if (tabName === 'promotions') renderAdminPromotions(content);
}

async function renderAdminMenu(container) {
    const pizzas = await MockBackend.getPizzas();
    if (pizzas.length === 0) {
        container.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><div class="icon">🍕</div><p><strong>Меню пустое</strong></p><p>Нажмите + чтобы добавить пиццу</p></div>`;
        return;
    }
    container.innerHTML = `<div class="cards-list">${pizzas.map(pizza => `
        <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div style="flex: 1; display: flex; gap: 12px;">
                    ${pizza.imageUrl ? `<img src="${pizza.imageUrl}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;">` : ''}
                    <div><h3>${pizza.name}</h3><p>${pizza.price} ₽ | ${pizza.weight}г | ${pizza.calories} ккал</p>${pizza.isPromo ? '<span style="color: #e53935; font-weight: bold; font-size: 12px;">АКЦИЯ</span>' : ''}</div>
                </div>
                <div style="display: flex; gap: 4px;">
                    <button class="icon-btn" onclick="openEditPizza('${pizza.id}')" title="Редактировать" style="color: #2196f3;"><span class="material-icons" style="font-size: 20px;">edit</span></button>
                    <button class="icon-btn" onclick="deletePizza('${pizza.id}')" title="Удалить" style="color: #e53935;"><span class="material-icons" style="font-size: 20px;">delete</span></button>
                </div>
            </div>
        </div>
    `).join('')}</div>`;
}

async function renderAdminPromotions(container) {
    const promotions = await MockBackend.getPromotions();
    if (promotions.length === 0) {
        container.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><div class="icon">📰</div><p><strong>Нет новостей/акций</strong></p><p>Нажмите + чтобы добавить</p></div>`;
        return;
    }
    container.innerHTML = `<div class="cards-list">${promotions.map(promo => `
        <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div style="flex: 1; display: flex; gap: 12px;">
                    ${promo.imageUrl ? `<img src="${promo.imageUrl}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;">` : ''}
                    <div><h3>${promo.type === 'NEWS' ? '📰' : ''} ${promo.title}</h3>${promo.type === 'PROMO' ? `<p style="font-size: 13px;">Код: ${promo.code} | Скидка: ${promo.discountPercent}%</p>` : ''}</div>
                </div>
                <div style="display: flex; gap: 4px;">
                    <button class="icon-btn" onclick="openEditPromotion('${promo.id}')" title="Редактировать" style="color: #2196f3;"><span class="material-icons" style="font-size: 20px;">edit</span></button>
                    <button class="icon-btn" onclick="deletePromotion('${promo.id}')" title="Удалить" style="color: #e53935;"><span class="material-icons" style="font-size: 20px;">delete</span></button>
                </div>
            </div>
        </div>
    `).join('')}</div>`;
}

function showAddDialog() {
    if (currentAdminTab === 'menu') {
        document.getElementById('add-pizza-form').reset();
        document.getElementById('pizza-preview').classList.add('hidden');
        delete uploadedImages['pizza-preview'];
        showModal('add-pizza-modal');
    } else {
        document.getElementById('add-promotion-form').reset();
        document.getElementById('promo-preview').classList.add('hidden');
        document.getElementById('promo-code-fields').classList.add('hidden');
        delete uploadedImages['promo-preview'];
        showModal('add-promotion-modal');
    }
}

async function openEditPizza(pizzaId) {
    const pizzas = await MockBackend.getPizzas();
    const pizza = pizzas.find(p => p.id === pizzaId);
    if (!pizza) return;
    
    document.getElementById('edit-pizza-id').value = pizza.id;
    document.getElementById('edit-pizza-name').value = pizza.name;
    document.getElementById('edit-pizza-description').value = pizza.description;
    document.getElementById('edit-pizza-price').value = pizza.price;
    document.getElementById('edit-pizza-weight').value = pizza.weight;
    document.getElementById('edit-pizza-ingredients').value = pizza.ingredients;
    document.getElementById('edit-pizza-calories').value = pizza.calories;
    document.getElementById('edit-pizza-is-promo').checked = pizza.isPromo;
    
    if (pizza.imageUrl) {
        const preview = document.getElementById('edit-pizza-preview');
        preview.src = pizza.imageUrl;
        preview.classList.remove('hidden');
    } else {
        document.getElementById('edit-pizza-preview').classList.add('hidden');
    }
    showModal('edit-pizza-modal');
}

async function handleEditPizza(event) {
    event.preventDefault();
    const pizzaId = document.getElementById('edit-pizza-id').value;
    const pizzas = await MockBackend.getPizzas();
    const existingPizza = pizzas.find(p => p.id === pizzaId);
    
    const updatedPizza = {
        id: pizzaId,
        name: document.getElementById('edit-pizza-name').value,
        description: document.getElementById('edit-pizza-description').value,
        price: parseFloat(document.getElementById('edit-pizza-price').value),
        weight: parseInt(document.getElementById('edit-pizza-weight').value),
        ingredients: document.getElementById('edit-pizza-ingredients').value,
        calories: parseInt(document.getElementById('edit-pizza-calories').value),
        imageUrl: uploadedImages['edit-pizza-preview'] || existingPizza.imageUrl,
        isPromo: document.getElementById('edit-pizza-is-promo').checked
    };
    
    showLoading();
    const result = await MockBackend.updatePizza(pizzaId, updatedPizza);
    hideLoading();
    
    if (result.success) {
        closeModal('edit-pizza-modal');
        document.getElementById('edit-pizza-form').reset();
        document.getElementById('edit-pizza-preview').classList.add('hidden');
        delete uploadedImages['edit-pizza-preview'];
        showAdminTab('menu');
    }
}

async function openEditPromotion(promoId) {
    const promotions = await MockBackend.getPromotions();
    const promo = promotions.find(p => p.id === promoId);
    if (!promo) return;
    
    document.getElementById('edit-promotion-id').value = promo.id;
    document.getElementById('edit-promotion-type').value = promo.type;
    document.getElementById('edit-promotion-title').value = promo.title;
    document.getElementById('edit-promotion-description').value = promo.description;
    document.getElementById('edit-promotion-code').value = promo.code || '';
    document.getElementById('edit-promotion-discount').value = promo.discountPercent || 0;
    
    if (promo.type === 'PROMO') document.getElementById('edit-promo-code-fields').classList.remove('hidden');
    else document.getElementById('edit-promo-code-fields').classList.add('hidden');
    
    if (promo.imageUrl) {
        const preview = document.getElementById('edit-promo-preview');
        preview.src = promo.imageUrl;
        preview.classList.remove('hidden');
    } else {
        document.getElementById('edit-promo-preview').classList.add('hidden');
    }
    showModal('edit-promotion-modal');
}

function toggleEditPromoFields() {
    const type = document.getElementById('edit-promotion-type').value;
    const codeFields = document.getElementById('edit-promo-code-fields');
    if (type === 'PROMO') codeFields.classList.remove('hidden');
    else codeFields.classList.add('hidden');
}

async function handleEditPromotion(event) {
    event.preventDefault();
    const promoId = document.getElementById('edit-promotion-id').value;
    const promotions = await MockBackend.getPromotions();
    const existingPromo = promotions.find(p => p.id === promoId);
    const type = document.getElementById('edit-promotion-type').value;
    
    const updatedPromo = {
        id: promoId,
        title: document.getElementById('edit-promotion-title').value,
        description: document.getElementById('edit-promotion-description').value,
        type: type,
        code: type === 'PROMO' ? document.getElementById('edit-promotion-code').value : '',
        discountPercent: type === 'PROMO' ? parseFloat(document.getElementById('edit-promotion-discount').value) || 0 : 0,
        imageUrl: uploadedImages['edit-promo-preview'] || existingPromo.imageUrl
    };
    
    showLoading();
    const result = await MockBackend.updatePromotion(promoId, updatedPromo);
    hideLoading();
    
    if (result.success) {
        closeModal('edit-promotion-modal');
        document.getElementById('edit-promotion-form').reset();
        document.getElementById('edit-promo-preview').classList.add('hidden');
        delete uploadedImages['edit-promo-preview'];
        showAdminTab('promotions');
    }
}

function previewImage(input, previewId) {
    const file = input.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById(previewId);
            preview.src = e.target.result;
            preview.classList.remove('hidden');
            uploadedImages[previewId] = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function togglePromoFields() {
    const type = document.getElementById('promotion-type').value;
    const codeFields = document.getElementById('promo-code-fields');
    if (type === 'PROMO') codeFields.classList.remove('hidden');
    else codeFields.classList.add('hidden');
}

async function handleAddPizza(event) {
    event.preventDefault();
    const pizza = {
        name: document.getElementById('pizza-name').value,
        description: document.getElementById('pizza-description').value,
        price: parseFloat(document.getElementById('pizza-price').value),
        weight: parseInt(document.getElementById('pizza-weight').value),
        ingredients: document.getElementById('pizza-ingredients').value,
        calories: parseInt(document.getElementById('pizza-calories').value),
        imageUrl: uploadedImages['pizza-preview'] || '',
        isPromo: document.getElementById('pizza-is-promo').checked
    };
    showLoading();
    const result = await MockBackend.addPizza(pizza);
    hideLoading();
    if (result.success) {
        closeModal('add-pizza-modal');
        document.getElementById('add-pizza-form').reset();
        document.getElementById('pizza-preview').classList.add('hidden');
        delete uploadedImages['pizza-preview'];
        showAdminTab('menu');
    }
}

async function handleAddPromotion(event) {
    event.preventDefault();
    const type = document.getElementById('promotion-type').value;
    const promo = {
        title: document.getElementById('promotion-title').value,
        description: document.getElementById('promotion-description').value,
        type,
        code: type === 'PROMO' ? document.getElementById('promotion-code').value : '',
        discountPercent: type === 'PROMO' ? parseFloat(document.getElementById('promotion-discount').value) || 0 : 0,
        imageUrl: uploadedImages['promo-preview'] || ''
    };
    showLoading();
    const result = await MockBackend.addPromotion(promo);
    hideLoading();
    if (result.success) {
        closeModal('add-promotion-modal');
        document.getElementById('add-promotion-form').reset();
        document.getElementById('promo-preview').classList.add('hidden');
        delete uploadedImages['promo-preview'];
        showAdminTab('promotions');
    }
}

async function deletePizza(id) {
    showLoading();
    await MockBackend.deletePizza(id);
    hideLoading();
    showAdminTab('menu');
}

async function deletePromotion(id) {
    showLoading();
    await MockBackend.deletePromotion(id);
    hideLoading();
    showAdminTab('promotions');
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

function logout() {
    showLoading();
    setTimeout(() => { MockBackend.logout(); window.location.href = 'index.html'; }, 500);
}