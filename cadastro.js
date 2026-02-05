// ============================================
// VALIDAÇÃO E MANIPULAÇÃO DO FORMULÁRIO
// ============================================

class SignupForm {
    constructor() {
        this.form = document.getElementById('signupForm');
        this.passwordInput = document.getElementById('password');
        this.confirmPasswordInput = document.getElementById('confirmPassword');
        this.togglePasswordBtn = document.getElementById('togglePassword');
        this.phoneInput = document.getElementById('phone');
        
        this.init();
    }
    
    init() {
        // Submissão do formulário
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Validação em tempo real
        this.form.querySelectorAll('input, select, textarea').forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => {
                this.clearError(input);
                if (input === this.passwordInput) {
                    this.updatePasswordStrength();
                }
            });
        });
        
        // Toggle senha
        this.togglePasswordBtn?.addEventListener('click', () => this.togglePassword());
        
        // Máscara de telefone
        this.phoneInput?.addEventListener('input', (e) => this.formatPhone(e));
        
        // Validação de confirmação de senha
        this.confirmPasswordInput?.addEventListener('input', () => {
            this.validatePasswordMatch();
        });
    }
    
    // ============================================
    // SUBMISSÃO DO FORMULÁRIO
    // ============================================
    
    async handleSubmit(event) {
        event.preventDefault();
        
        // Validar todos os campos
        const inputs = this.form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        // Validar senha correspondente
        if (!this.validatePasswordMatch()) {
            isValid = false;
        }
        
        if (!isValid) {
            this.showNotification('Por favor, corrija os erros no formulário', 'error');
            return;
        }
        
        // Processar formulário
        await this.submitForm();
    }
    
    async submitForm() {
        const submitBtn = this.form.querySelector('button[type="submit"]');
        const formData = new FormData(this.form);
        
        // Converter para objeto
        const data = Object.fromEntries(formData.entries());
        
        // Adicionar loading no botão
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        
        try {
            // Enviar para API PHP
            const response = await fetch('/NexaWabuWeb/api/cadastro.php', {

                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
           const text = await response.text();
            console.log("RESPOSTA BRUTA:", text);
                    
            const result = JSON.parse(text);

            if (!response.ok) {
                throw new Error(result.message || 'Erro ao criar conta');
            }
            
            // Sucesso
            this.showNotification('🎉 Conta criada com sucesso! Redirecionando...', 'success');
            
            // Resetar formulário
            this.form.reset();
            
            // Salvar dados no localStorage (opcional)
            localStorage.setItem('usuario', JSON.stringify(result.data));
            
            // Redirecionar após 2 segundos
            setTimeout(() => {
                window.location.href = 'dashboard.html'; // ou index.html
            }, 2000);
            
        } catch (error) {
            this.showNotification(error.message || 'Erro ao criar conta. Tente novamente.', 'error');
            console.error('Erro:', error);
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }
    
    // Remover a função mockAPICall pois agora usamos API real
    
    // ============================================
    // VALIDAÇÃO DE CAMPOS
    // ============================================
    
    validateField(input) {
        const value = input.value.trim();
        const type = input.type;
        const name = input.name;
        
        // Campo obrigatório vazio
        if (!value && input.hasAttribute('required')) {
            this.showError(input, 'Este campo é obrigatório');
            return false;
        }
        
        // Validação de email
        if (type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                this.showError(input, 'Digite um email válido');
                return false;
            }
        }
        
        // Validação de telefone
        if (name === 'phone' && value) {
            const cleanPhone = value.replace(/\D/g, '');
            if (cleanPhone.length < 10) {
                this.showError(input, 'Digite um telefone válido com DDD');
                return false;
            }
        }
        
        // Validação de senha
        if (name === 'password' && value) {
            if (value.length < 8) {
                this.showError(input, 'A senha deve ter no mínimo 8 caracteres');
                return false;
            }
            
            const hasUpperCase = /[A-Z]/.test(value);
            const hasLowerCase = /[a-z]/.test(value);
            const hasNumber = /[0-9]/.test(value);
            
            if (!hasUpperCase || !hasLowerCase || !hasNumber) {
                this.showError(input, 'Use letras maiúsculas, minúsculas e números');
                return false;
            }
        }
        
        // Validação de nome completo
        if (name === 'fullName' && value) {
            const nameParts = value.split(' ').filter(part => part.length > 0);
            if (nameParts.length < 2) {
                this.showError(input, 'Digite seu nome completo');
                return false;
            }
        }
        
        this.clearError(input);
        return true;
    }
    
    validatePasswordMatch() {
        const password = this.passwordInput.value;
        const confirmPassword = this.confirmPasswordInput.value;
        
        if (confirmPassword && password !== confirmPassword) {
            this.showError(this.confirmPasswordInput, 'As senhas não correspondem');
            return false;
        }
        
        if (confirmPassword) {
            this.clearError(this.confirmPasswordInput);
        }
        return true;
    }
    
    // ============================================
    // FORÇA DA SENHA
    // ============================================
    
    updatePasswordStrength() {
        const password = this.passwordInput.value;
        const strengthBar = document.getElementById('passwordStrength');
        
        if (!password) {
            strengthBar.className = 'password-strength';
            return;
        }
        
        let strength = 0;
        
        // Critérios de força
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;
        
        // Definir classe
        if (strength <= 2) {
            strengthBar.className = 'password-strength weak';
        } else if (strength <= 4) {
            strengthBar.className = 'password-strength medium';
        } else {
            strengthBar.className = 'password-strength strong';
        }
    }
    
    // ============================================
    // TOGGLE SENHA
    // ============================================
    
    togglePassword() {
        const type = this.passwordInput.type === 'password' ? 'text' : 'password';
        this.passwordInput.type = type;
        
        // Atualizar ícone
        const icon = this.togglePasswordBtn.querySelector('svg');
        if (type === 'text') {
            icon.innerHTML = `
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
            `;
        } else {
            icon.innerHTML = `
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
            `;
        }
    }
    
    // ============================================
    // FORMATAÇÃO DE TELEFONE
    // ============================================
    
    formatPhone(event) {
        let value = event.target.value.replace(/\D/g, '');
        
        if (value.length <= 11) {
            value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
            value = value.replace(/(\d)(\d{4})$/, '$1-$2');
        }
        
        event.target.value = value;
    }
    
    // ============================================
    // MENSAGENS DE ERRO
    // ============================================
    
    showError(input, message) {
        const formGroup = input.closest('.form-group');
        const errorElement = formGroup.querySelector('.error-message') || document.createElement('div');
        
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        
        input.classList.add('error');
        
        if (!formGroup.querySelector('.error-message')) {
            formGroup.appendChild(errorElement);
        }
    }
    
    clearError(input) {
        const formGroup = input.closest('.form-group');
        const errorElement = formGroup.querySelector('.error-message');
        
        input.classList.remove('error');
        if (errorElement) {
            errorElement.remove();
        }
    }
    
    // ============================================
    // NOTIFICAÇÕES
    // ============================================
    
    showNotification(message, type = 'success') {
        // Remover notificação anterior
        const oldNotification = document.querySelector('.notification');
        if (oldNotification) {
            oldNotification.remove();
        }
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icon = type === 'success' ? '✓' : '✕';
        notification.innerHTML = `
            <span style="font-size: 20px; font-weight: bold;">${icon}</span>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Remover após 4 segundos
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }
}

// ============================================
// EFEITO RIPPLE NOS BOTÕES
// ============================================

class RippleEffect {
    constructor() {
        this.buttons = document.querySelectorAll('.btn');
        this.init();
    }
    
    init() {
        this.buttons.forEach(button => {
            button.addEventListener('click', (e) => this.createRipple(e));
        });
    }
    
    createRipple(event) {
        const button = event.currentTarget;
        
        // Não criar ripple se o botão estiver desabilitado
        if (button.disabled) return;
        
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.classList.add('ripple');
        
        const oldRipple = button.querySelector('.ripple');
        if (oldRipple) {
            oldRipple.remove();
        }
        
        button.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
}

// ============================================
// LOGIN SOCIAL
// ============================================

class SocialLogin {
    constructor() {
        this.buttons = document.querySelectorAll('.btn-social');
        this.init();
    }
    
    init() {
        this.buttons.forEach(button => {
            button.addEventListener('click', (e) => this.handleSocialLogin(e));
        });
    }
    
    handleSocialLogin(event) {
        const button = event.currentTarget;
        const provider = button.textContent.trim();
        
        // Simular login social
        this.showNotification(`🔄 Conectando com ${provider}...`);
        
        setTimeout(() => {
            console.log(`Login social com ${provider}`);
            // Aqui você implementaria a integração real
            // window.location.href = `/auth/${provider.toLowerCase()}`;
        }, 1000);
    }
    
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `<span>${message}</span>`;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

// ============================================
// ANIMAÇÕES DE ENTRADA
// ============================================

class ScrollAnimations {
    constructor() {
        this.elements = document.querySelectorAll('.feature-item');
        this.init();
    }
    
    init() {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.style.opacity = '1';
                            entry.target.style.transform = 'translateY(0)';
                        }, index * 100);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            
            this.elements.forEach(element => {
                element.style.opacity = '0';
                element.style.transform = 'translateY(20px)';
                element.style.transition = 'all 0.5s ease';
                observer.observe(element);
            });
        }
    }
}

// ============================================
// ANALYTICS
// ============================================

class Analytics {
    constructor() {
        this.init();
    }
    
    init() {
        // Rastrear visualização da página
        this.trackPageView();
        
        // Rastrear interações do formulário
        this.trackFormInteractions();
    }
    
    trackPageView() {
        console.log('📊 Analytics: Página de cadastro visualizada', {
            timestamp: new Date().toISOString(),
            page: window.location.pathname,
            referrer: document.referrer
        });
    }
    
    trackFormInteractions() {
        const form = document.getElementById('signupForm');
        
        // Rastrear início de preenchimento
        form.addEventListener('focusin', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
                console.log(`📊 Campo focado: ${e.target.name}`);
            }
        }, { once: true });
        
        // Rastrear tentativa de submissão
        form.addEventListener('submit', () => {
            console.log('📊 Tentativa de submissão do formulário');
        });
    }
}

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Página de cadastro inicializada!');
    
    // Inicializar componentes
    new SignupForm();
    new RippleEffect();
    new SocialLogin();
    new ScrollAnimations();
    new Analytics();
    
    console.log('✅ Todos os componentes carregados!');
});

// ============================================
// PREVENÇÃO DE SPAM
// ============================================

let submitCount = 0;
const MAX_SUBMITS = 3;
const RESET_TIME = 60000; // 1 minuto

window.addEventListener('beforeunload', () => {
    if (submitCount >= MAX_SUBMITS) {
        console.warn('⚠️ Muitas tentativas de submissão');
    }
});