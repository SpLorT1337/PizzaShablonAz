window.addEventListener('DOMContentLoaded', () => {
    const user = MockBackend.checkAuth();
    if (!user || user.role !== 'operator') {
        window.location.href = 'index.html';
        return;
    }
    
    showLoading();
    setTimeout(() => { loadOrders(); hideLoading(); }, 400);
});

function showLoading() {
    const loader = document.getElementById('loading-overlay');
    if (loader) loader.classList.remove('hidden');
}

function hideLoading() {
    const loader = document.getElementById('loading-overlay');
    if (loader) loader.classList.add('hidden');
}

async function loadOrders() {
    const container = document.getElementById('callcenter-content');
    const orders = await MockBackend.getAllOrders();
    
    if (orders.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="icon">📦</div><p>Заказов пока нет</p></div>';
        return;
    }
    
    container.innerHTML = orders.map(order => `
        <div class="card order-card ${order.status}" style="margin-bottom: 16px;">
            <div class="status ${order.status}">${getStatusText(order.status)}</div>
            <p><strong>Заказ №${order.id}</strong></p>
            <p>📞 ${order.phone}</p>
            <p>📍 ${order.address}</p>
            ${order.comment ? `<p>💬 ${order.comment}</p>` : ''}
            <p><strong>${order.totalPrice} ₽</strong></p>
            <p style="font-size: 12px; color: #666;">${formatDate(order.createdAt)}</p>
            <div style="margin-top: 12px;">${renderOrderStatusButtons(order)}</div>
        </div>
    `).join('');
}

function renderOrderStatusButtons(order) {
    const statuses = {
        'new': { next: 'confirmed', text: 'Принять' },
        'confirmed': { next: 'cooking', text: 'Готовится' },
        'cooking': { next: 'ready', text: 'Готов' },
        'ready': { next: 'delivered', text: 'Доставлен' },
        'delivered': null
    };
    const status = statuses[order.status];
    if (!status) return '<span style="color: #e53935; font-weight: bold;">✅ Завершен</span>';
    return `<button class="btn-primary" onclick="changeOrderStatus('${order.id}', '${status.next}')">${status.text}</button>`;
}

async function changeOrderStatus(orderId, newStatus) {
    showLoading();
    const result = await MockBackend.updateOrderStatus(orderId, newStatus);
    hideLoading();
    if (result.success) loadOrders();
}

function logout() {
    showLoading();
    setTimeout(() => { MockBackend.logout(); window.location.href = 'index.html'; }, 500);
}

function getStatusText(status) {
    const statuses = { 'new': '🆕 Новый', 'confirmed': '✅ Принят', 'cooking': '👨‍🍳 Готовится', 'ready': ' Готов к доставке', 'delivered': '🎉 Доставлен' };
    return statuses[status] || status;
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}