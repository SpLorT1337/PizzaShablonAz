let selectedRole = 'client';
let isSignUp = false;

function selectRole(role) {
    selectedRole = role;
    document.querySelectorAll('.role-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.role === role) {
            btn.classList.add('active');
        }
    });
}

function toggleAuthMode() {
    isSignUp = !isSignUp;
    const signupFields = document.getElementById('signup-fields');
    const loginBtn = document.getElementById('login-btn');
    const toggleBtn = event.target;
    
    if (isSignUp) {
        signupFields.classList.remove('hidden');
        loginBtn.textContent = 'Зарегистрироваться';
        toggleBtn.textContent = 'Уже есть аккаунт? Войти';
    } else {
        signupFields.classList.add('hidden');
        loginBtn.textContent = 'Войти';
        toggleBtn.textContent = 'Нет аккаунта? Зарегистрироваться';
    }
}

async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const errorMsg = document.getElementById('error-message');
    const loginBtn = document.getElementById('login-btn');
    
    errorMsg.classList.add('hidden');
    loginBtn.disabled = true;
    loginBtn.textContent = 'Загрузка...';
    
    if (isSignUp) {
        const name = document.getElementById('signup-name').value;
        const phone = document.getElementById('signup-phone').value;
        const result = await MockBackend.register(email, password, name, phone);
        
        if (result.success) {
            isSignUp = false;
            toggleAuthMode();
            document.getElementById('login-password').value = '';
            document.getElementById('login-email').value = '';
            errorMsg.textContent = 'Регистрация успешна! Теперь войдите в аккаунт';
            errorMsg.style.color = 'green';
            errorMsg.style.borderColor = 'green';
            errorMsg.classList.remove('hidden');
        } else {
            errorMsg.textContent = result.error;
            errorMsg.style.color = '#e53935';
            errorMsg.style.borderColor = '#e53935';
            errorMsg.classList.remove('hidden');
        }
    } else {
        const result = await MockBackend.login(email, password, selectedRole);
        
        if (result.success) {
            document.body.style.opacity = '0';
            setTimeout(() => {
                switch(result.user.role) {
                    case 'client': window.location.href = 'client.html'; break;
                    case 'operator': window.location.href = 'operator.html'; break;
                    case 'admin': window.location.href = 'admin.html'; break;
                }
            }, 300);
        } else {
            errorMsg.textContent = result.error;
            errorMsg.style.color = '#e53935';
            errorMsg.style.borderColor = '#e53935';
            errorMsg.classList.remove('hidden');
        }
    }
    
    loginBtn.disabled = false;
    loginBtn.textContent = isSignUp ? 'Зарегистрироваться' : 'Войти';
}

window.addEventListener('DOMContentLoaded', () => {
    const user = MockBackend.checkAuth();
    if (user) {
        document.body.style.opacity = '0';
        setTimeout(() => {
            switch(user.role) {
                case 'client': window.location.href = 'client.html'; break;
                case 'operator': window.location.href = 'operator.html'; break;
                case 'admin': window.location.href = 'admin.html'; break;
            }
        }, 300);
    } else {
        document.body.style.opacity = '1';
    }
});