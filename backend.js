const MockBackend = {
    users: [
        { id: 'u1', email: 'client1', password: 'client123', name: 'Иван Петров', phone: '+79991234567', role: 'client', addresses: [], isFirstLogin: true },
        { id: 'u2', email: 'client2', password: 'client123', name: 'Мария Сидорова', phone: '+79997654321', role: 'client', addresses: [], isFirstLogin: true },
        { id: 'u3', email: 'operator1', password: 'operator123', name: 'Анна Козлова', phone: '+79991112233', role: 'operator', addresses: [], isFirstLogin: true },
        { id: 'u4', email: 'operator2', password: 'operator123', name: 'Дмитрий Волков', phone: '+79994445566', role: 'operator', addresses: [], isFirstLogin: true },
        { id: 'u5', email: 'admin', password: 'admin123', name: 'Александр Админов', phone: '+79990000001', role: 'admin', addresses: [], isFirstLogin: true },
        { id: 'u6', email: 'admin2', password: 'admin123', name: 'Елена Админова', phone: '+79990000002', role: 'admin', addresses: [], isFirstLogin: true }
    ],
    
    pizzas: [],
    promotions: [],
    orders: [],
    currentUser: null,
    
    init() {
        const savedData = localStorage.getItem('pizzaAppData');
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.pizzas = data.pizzas || [];
                this.promotions = data.promotions || [];
                this.orders = data.orders || [];
                if (data.users && data.users.length > 0) {
                    this.users = data.users;
                }
            } catch (e) {
                console.error('Ошибка загрузки данных:', e);
            }
        }
    },
    
    saveData() {
        const data = {
            users: this.users,
            pizzas: this.pizzas,
            promotions: this.promotions,
            orders: this.orders
        };
        localStorage.setItem('pizzaAppData', JSON.stringify(data));
    },
    
    async login(email, password, role) {
        await this.delay(500);
        const user = this.users.find(u => u.email === email && u.password === password && u.role === role);
        if (user) {
            this.currentUser = { ...user };
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            return { success: true, user: this.currentUser };
        }
        return { success: false, error: 'Неверный логин, пароль или роль' };
    },
    
    async register(email, password, name, phone) {
        await this.delay(500);
        if (this.users.find(u => u.email === email)) {
            return { success: false, error: 'Пользователь с таким email уже существует' };
        }
        const newUser = {
            id: 'u' + (this.users.length + 1),
            email, password, name, phone,
            role: 'client',
            addresses: [],
            isFirstLogin: true
        };
        this.users.push(newUser);
        this.saveData();
        return { success: true };
    },
    
    async updateUser(user) {
        await this.delay(300);
        const index = this.users.findIndex(u => u.id === user.id);
        if (index !== -1) {
            this.users[index] = user;
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.saveData();
            return { success: true, user };
        }
        return { success: false, error: 'Пользователь не найден' };
    },
    
    async getPizzas() {
        await this.delay(300);
        return [...this.pizzas];
    },
    
    async addPizza(pizza) {
        await this.delay(300);
        const newPizza = { ...pizza, id: 'p' + (this.pizzas.length + 1) };
        this.pizzas.push(newPizza);
        this.saveData();
        return { success: true, pizza: newPizza };
    },
    
    async updatePizza(id, updates) {
        await this.delay(300);
        const index = this.pizzas.findIndex(p => p.id === id);
        if (index !== -1) {
            this.pizzas[index] = { ...this.pizzas[index], ...updates };
            this.saveData();
            return { success: true, pizza: this.pizzas[index] };
        }
        return { success: false, error: 'Пицца не найдена' };
    },
    
    async deletePizza(id) {
        await this.delay(300);
        this.pizzas = this.pizzas.filter(p => p.id !== id);
        this.saveData();
        return { success: true };
    },
    
    async getPromotions() {
        await this.delay(300);
        return [...this.promotions];
    },
    
    async addPromotion(promo) {
        await this.delay(300);
        const newPromo = { ...promo, id: 'pr' + (this.promotions.length + 1) };
        this.promotions.push(newPromo);
        this.saveData();
        return { success: true, promo: newPromo };
    },
    
    async updatePromotion(id, updates) {
        await this.delay(300);
        const index = this.promotions.findIndex(p => p.id === id);
        if (index !== -1) {
            this.promotions[index] = { ...this.promotions[index], ...updates };
            this.saveData();
            return { success: true, promotion: this.promotions[index] };
        }
        return { success: false, error: 'Акция не найдена' };
    },
    
    async deletePromotion(id) {
        await this.delay(300);
        this.promotions = this.promotions.filter(p => p.id !== id);
        this.saveData();
        return { success: true };
    },
    
    async createOrder(order) {
        await this.delay(500);
        const newOrder = {
            ...order,
            id: 'order_' + (this.orders.length + 1),
            status: 'new',
            createdAt: Date.now()
        };
        this.orders.push(newOrder);
        this.saveData();
        return { success: true, order: newOrder };
    },
    
    async getUserOrders(userId) {
        await this.delay(300);
        return this.orders.filter(o => o.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
    },
    
    async getAllOrders() {
        await this.delay(300);
        return [...this.orders];
    },
    
    async updateOrderStatus(orderId, status) {
        await this.delay(300);
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            order.status = status;
            this.saveData();
            return { success: true, order };
        }
        return { success: false, error: 'Заказ не найден' };
    },
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
    
    checkAuth() {
        const saved = localStorage.getItem('currentUser');
        if (saved) {
            try {
                this.currentUser = JSON.parse(saved);
                return this.currentUser;
            } catch (e) {
                return null;
            }
        }
        return null;
    },
    
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }
};

MockBackend.init();