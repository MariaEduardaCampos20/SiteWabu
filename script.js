// ============================================
// CONFIGURAÇÕES E CONSTANTES
// ============================================

const CONFIG = {
    animationDuration: 600,
    scrollOffset: 80,
    counterAnimationDuration: 2000,
    debounceDelay: 150
};

// ============================================
// UTILITÁRIOS
// ============================================

const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

const throttle = (func, limit) => {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// ============================================
// NAVEGAÇÃO RESPONSIVA
// ============================================

class Navigation {
    constructor() {
        this.hamburger = document.getElementById('hamburger');
        this.navbarMenu = document.getElementById('navbarMenu');
        this.navbar = document.getElementById('navbar');
        this.navbarLinks = document.querySelectorAll('.navbar-link');
        
        this.init();
    }
    
    init() {
        this.hamburger?.addEventListener('click', () => this.toggleMenu());
        this.navbarLinks.forEach(link => {
            link.addEventListener('click', () => this.closeMenu());
        });
        
        // Fechar menu ao clicar fora
        document.addEventListener('click', (e) => {
            if (!this.navbar?.contains(e.target) && this.navbarMenu?.classList.contains('active')) {
                this.closeMenu();
            }
        });
        
        // Navbar sticky com shadow
        window.addEventListener('scroll', throttle(() => this.handleScroll(), 100));
    }
    
    toggleMenu() {
        this.navbarMenu?.classList.toggle('active');
        this.hamburger?.classList.toggle('active');
        document.body.style.overflow = this.navbarMenu?.classList.contains('active') ? 'hidden' : '';
    }
    
    closeMenu() {
        this.navbarMenu?.classList.remove('active');
        this.hamburger?.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    handleScroll() {
        if (window.scrollY > 10) {
            this.navbar?.classList.add('scrolled');
        } else {
            this.navbar?.classList.remove('scrolled');
        }
    }
}

// ============================================
// SMOOTH SCROLL
// ============================================

class SmoothScroll {
    constructor() {
        this.init();
    }
    
    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (href === '#') return;
                
                e.preventDefault();
                const target = document.querySelector(href);
                
                if (target) {
                    const offsetTop = target.offsetTop - CONFIG.scrollOffset;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// ============================================
// ANIMAÇÕES DE SCROLL
// ============================================

class ScrollAnimations {
    constructor() {
        this.observerOptions = {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        };
        
        this.init();
    }
    
    init() {
        if (!('IntersectionObserver' in window)) {
            // Fallback para navegadores antigos
            document.querySelectorAll('[data-aos]').forEach(el => {
                el.classList.add('aos-animate');
            });
            return;
        }
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('aos-animate');
                    observer.unobserve(entry.target);
                }
            });
        }, this.observerOptions);
        
        document.querySelectorAll('[data-aos]').forEach(el => {
            observer.observe(el);
        });
    }
}

// ============================================
// CONTADOR ANIMADO
// ============================================

class AnimatedCounter {
    constructor(element, target, duration = CONFIG.counterAnimationDuration) {
        this.element = element;
        this.target = target;
        this.duration = duration;
        this.hasAnimated = false;
    }
    
    animate() {
        if (this.hasAnimated) return;
        this.hasAnimated = true;
        
        const startTime = performance.now();
        const startValue = 0;
        
        const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / this.duration, 1);
            
            // Easing function (easeOutExpo)
            const easeOutExpo = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            const currentValue = Math.floor(startValue + (this.target - startValue) * easeOutExpo);
            
            this.element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                this.element.textContent = this.target;
            }
        };
        
        requestAnimationFrame(updateCounter);
    }
}

// Inicializar contadores
function initCounters() {
    const counterElement = document.querySelector('[data-count]');
    if (!counterElement) return;
    
    const target = parseInt(counterElement.dataset.count, 10);
    const counter = new AnimatedCounter(counterElement, target);
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                counter.animate();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    observer.observe(counterElement);
}

// ============================================
// SCROLL TO TOP BUTTON
// ============================================

class ScrollToTop {
    constructor() {
        this.button = document.getElementById('scrollToTop');
        this.init();
    }
    
    init() {
        if (!this.button) return;
        
        window.addEventListener('scroll', throttle(() => this.handleScroll(), 100));
        this.button.addEventListener('click', () => this.scrollToTop());
    }
    
    handleScroll() {
        if (window.scrollY > 500) {
            this.button.classList.add('visible');
        } else {
            this.button.classList.remove('visible');
        }
    }
    
    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

// ============================================
// BOTÕES INTERATIVOS COM AÇÕES
// ============================================

class InteractiveButtons {
    constructor(formValidator) {
        this.buttons = document.querySelectorAll('.btn');
        this.formValidator = formValidator;
        this.init();
    }
    
    init() {
        this.buttons.forEach(button => {
            // Efeito ripple
            button.addEventListener('click', (e) => this.createRipple(e));
            
            // Ações específicas dos botões
            const action = button.getAttribute('data-action');
            if (action) {
                button.addEventListener('click', () => this.handleAction(action, button));
            }
        });
    }
    
    createRipple(event) {
        const button = event.currentTarget;
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.classList.add('ripple');
        
        // Remove ripples antigos
        const oldRipple = button.querySelector('.ripple');
        if (oldRipple) {
            oldRipple.remove();
        }
        
        button.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
    
    handleAction(action, button) {
        console.log(`🎯 Ação do botão: ${action}`);
        
        // Feedback visual
        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = '';
        }, 150);
        
        switch(action) {
            case 'signup':
                this.handleSignup();
                break;
            case 'demo':
                this.handleDemo();
                break;
            case 'schedule':
                this.handleSchedule();
                break;
            case 'contact':
                this.handleContact();
                break;
            default:
                console.log('Ação não definida');
        }
    }
    
    handleSignup() {
        // Redirecionar para página de cadastro
        this.showNotification('🎉 Redirecionando para o cadastro...', 'success');
        setTimeout(() => {
            window.location.href = 'cadastro.html';
        }, 1000);
    }
    
    handleDemo() {
        // Abrir modal de demonstração
        this.showNotification('📹 Preparando demonstração...', 'info');
        setTimeout(() => {
            this.openDemoModal();
        }, 800);
    }
    
    handleSchedule() {
        // Abrir modal de agendamento
        this.showNotification('📅 Abrindo formulário de agendamento...', 'info');
        setTimeout(() => {
            this.openScheduleModal();
        }, 800);
    }
    
    // ============================================
    // MODAL DE DEMONSTRAÇÃO
    // ============================================
    
    openDemoModal() {
        const modal = this.createModal('demo');
        modal.innerHTML = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <button class="modal-close" type="button" aria-label="Fechar">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                    <div class="modal-header">
                        <h2>🎥 Demonstração Nexa</h2>
                        <p>Veja como nossas soluções podem transformar seu negócio</p>
                    </div>
                    <div class="modal-body">
                        <div class="video-wrapper">
                            <iframe 
                                width="100%" 
                                height="400" 
                                src="https://www.youtube.com/embed/dQw4w9WgXcQ" 
                                title="Demonstração Nexa" 
                                frameborder="0" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                allowfullscreen>
                            </iframe>
                        </div>
                        <div class="demo-features">
                            <h3>O que você verá:</h3>
                            <ul>
                                <li>✨ Automação de processos em ação</li>
                                <li>🤖 Wabu respondendo clientes em tempo real</li>
                                <li>📊 Dashboard de resultados</li>
                                <li>⚡ Integração com suas ferramentas</li>
                            </ul>
                        </div>
                        <div class="modal-actions">
                            <button class="btn btn-outline" type="button" data-modal-close>
                                Fechar
                            </button>
                            <button class="btn btn-primary" type="button" data-action="signup">
                                Começar Agora
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="5" y1="12" x2="19" y2="12"></line>
                                    <polyline points="12 5 19 12 12 19"></polyline>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.attachModalHandlers(modal);
        setTimeout(() => modal.classList.add('active'), 10);
    }
    
    // ============================================
    // MODAL DE AGENDAMENTO
    // ============================================
    
    openScheduleModal() {
        const modal = this.createModal('schedule');
        modal.innerHTML = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <button class="modal-close" type="button" aria-label="Fechar">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                    <div class="modal-header">
                        <h2>📅 Agendar Demonstração</h2>
                        <p>Escolha o melhor horário para conversarmos</p>
                    </div>
                    <div class="modal-body">
                        <form id="scheduleForm" class="schedule-form">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                            <circle cx="12" cy="7" r="4"/>
                                        </svg>
                                        Nome Completo
                                    </label>
                                    <input type="text" class="form-input" name="nome" placeholder="Seu nome" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                                            <polyline points="22,6 12,13 2,6"/>
                                        </svg>
                                        Email
                                    </label>
                                    <input type="email" class="form-input" name="email" placeholder="seu@email.com" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                            <line x1="16" y1="2" x2="16" y2="6"/>
                                            <line x1="8" y1="2" x2="8" y2="6"/>
                                            <line x1="3" y1="10" x2="21" y2="10"/>
                                        </svg>
                                        Data Preferida
                                    </label>
                                    <input type="date" class="form-input" name="data" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <circle cx="12" cy="12" r="10"/>
                                            <polyline points="12 6 12 12 16 14"/>
                                        </svg>
                                        Horário
                                    </label>
                                    <select class="form-input" name="horario" required>
                                        <option value="">Selecione</option>
                                        <option value="09:00">09:00 - 10:00</option>
                                        <option value="10:00">10:00 - 11:00</option>
                                        <option value="11:00">11:00 - 12:00</option>
                                        <option value="14:00">14:00 - 15:00</option>
                                        <option value="15:00">15:00 - 16:00</option>
                                        <option value="16:00">16:00 - 17:00</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                                    </svg>
                                    Mensagem (opcional)
                                </label>
                                <textarea class="form-input" name="mensagem" rows="3" placeholder="Conte-nos um pouco sobre seu interesse..."></textarea>
                            </div>
                            <div class="modal-actions">
                                <button type="button" class="btn btn-outline" data-modal-close>
                                    Cancelar
                                </button>
                                <button type="submit" class="btn btn-primary">
                                    Confirmar Agendamento
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="20 6 9 17 4 12"/>
                                    </svg>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        this.attachModalHandlers(modal);
        setTimeout(() => modal.classList.add('active'), 10);
        
        // Adicionar handler do formulário
        const form = modal.querySelector('#scheduleForm');
        if (this.formValidator) {
            this.formValidator.attachForm(form);
        }
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (this.formValidator && !this.formValidator.validateForm(form)) {
                return;
            }
            this.submitScheduleForm(form);
        });
    }
    
    // ============================================
    // ENVIAR FORMULÁRIO DE AGENDAMENTO
    // ============================================
    
    async submitScheduleForm(form) {
        const submitBtn = form.querySelector('button[type="submit"]');
        const formData = new FormData(form);
        const data = {
            nome: formData.get('nome')?.trim(),
            email: formData.get('email')?.trim(),
            data: formData.get('data'),
            horario: formData.get('horario'),
            mensagem: formData.get('mensagem')?.trim()
        };
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Agendando...</span>';
        
        try {
            // Enviar para API PHP
            const response = await fetch('api/agendamento.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Erro ao agendar');
            }
            
            // Fechar modal
            form.closest('.modal').remove();
            
            // Mostrar sucesso
            this.showNotification('✅ Agendamento confirmado! Enviamos um email de confirmação.', 'success');
            
            console.log('📅 Agendamento realizado:', result.data);
            
        } catch (error) {
            this.showNotification(error.message || 'Erro ao agendar. Tente novamente.', 'error');
            console.error('Erro:', error);
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                Confirmar Agendamento
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"/>
                </svg>
            `;
        }
    }
    
    // ============================================
    // CRIAR MODAL BASE
    // ============================================
    
    createModal(id) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = `modal-${id}`;
        return modal;
    }

    attachModalHandlers(modal) {
        const overlay = modal.querySelector('.modal-overlay');
        const content = modal.querySelector('.modal-content');
        const closeButtons = modal.querySelectorAll('[data-modal-close], .modal-close');
        const actionButtons = modal.querySelectorAll('[data-action]');

        if (overlay && content) {
            overlay.addEventListener('click', () => modal.remove());
            content.addEventListener('click', (event) => event.stopPropagation());
        }

        closeButtons.forEach(button => {
            button.addEventListener('click', () => modal.remove());
        });

        actionButtons.forEach(button => {
            const action = button.getAttribute('data-action');
            if (action) {
                button.addEventListener('click', () => this.handleAction(action, button));
            }
        });
    }
    
    handleContact() {
        // Scroll para seção de contato
        const contactSection = document.querySelector('#contact');
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
            this.showNotification('💬 Vamos conversar!', 'success');
        }
    }
    
    showNotification(message, type = 'info') {
        // Remover notificação anterior
        const oldNotification = document.querySelector('.notification');
        if (oldNotification) {
            oldNotification.remove();
        }
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Animar entrada
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Remover após 3 segundos
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// ============================================
// VALIDAÇÃO DE FORMULÁRIOS
// ============================================

class FormValidator {
    constructor() {
        this.forms = document.querySelectorAll('form');
        this.init();
    }
    
    init() {
        this.forms.forEach(form => {
            this.attachForm(form);
        });
    }

    attachForm(form) {
        form.addEventListener('submit', (e) => this.handleSubmit(e, form));

        // Validação em tempo real
        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearError(input));
            input.addEventListener('change', () => this.clearError(input));
        });
    }
    
    handleSubmit(event, form) {
        event.preventDefault();
        
        if (this.validateForm(form)) {
            this.submitForm(form);
        }
    }

    validateForm(form) {
        const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });

        return isValid;
    }
    
    validateField(input) {
        const value = input.value.trim();
        const type = input.type;
        
        if (!value && input.hasAttribute('required')) {
            this.showError(input, 'Este campo é obrigatório');
            return false;
        }
        
        if (type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                this.showError(input, 'Digite um email válido');
                return false;
            }
        }
        
        if (type === 'tel' && value) {
            const phoneRegex = /^[\d\s\-\(\)]+$/;
            if (!phoneRegex.test(value) || value.length < 10) {
                this.showError(input, 'Digite um telefone válido');
                return false;
            }
        }
        
        this.clearError(input);
        return true;
    }
    
    showError(input, message) {
        const formGroup = input.closest('.form-group') || input.parentElement;
        const errorElement = formGroup.querySelector('.error-message') || document.createElement('span');
        
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        
        input.classList.add('error');
        
        if (!formGroup.querySelector('.error-message')) {
            formGroup.appendChild(errorElement);
        }
    }
    
    clearError(input) {
        const formGroup = input.closest('.form-group') || input.parentElement;
        const errorElement = formGroup.querySelector('.error-message');
        
        input.classList.remove('error');
        if (errorElement) {
            errorElement.remove();
        }
    }
    
    submitForm(form) {
        // Simular envio do formulário
        const submitButton = form.querySelector('button[type="submit"]');
        const originalContent = submitButton.innerHTML;
        
        submitButton.disabled = true;
        submitButton.textContent = 'Enviando...';
        
        // Simular requisição
        setTimeout(() => {
            console.log('✅ Formulário enviado com sucesso!');
            
            // Resetar formulário
            form.reset();
            submitButton.disabled = false;
            submitButton.innerHTML = originalContent;
            
            // Mostrar mensagem de sucesso
            this.showSuccessMessage(form);
        }, 2000);
    }
    
    showSuccessMessage(form) {
        const message = document.createElement('div');
        message.className = 'success-message';
        message.innerHTML = '✅ Mensagem enviada com sucesso! Entraremos em contato em breve.';
        
        form.insertAdjacentElement('afterend', message);
        
        setTimeout(() => {
            message.style.opacity = '0';
            setTimeout(() => message.remove(), 300);
        }, 5000);
    }
}

// ============================================
// LAZY LOADING DE IMAGENS
// ============================================

class LazyImageLoader {
    constructor() {
        this.images = document.querySelectorAll('img[data-src]');
        this.init();
    }
    
    init() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.loadImage(entry.target);
                        imageObserver.unobserve(entry.target);
                    }
                });
            });
            
            this.images.forEach(img => imageObserver.observe(img));
        } else {
            // Fallback para navegadores antigos
            this.images.forEach(img => this.loadImage(img));
        }
    }
    
    loadImage(img) {
        const src = img.getAttribute('data-src');
        if (!src) return;
        
        img.src = src;
        img.removeAttribute('data-src');
        img.classList.add('loaded');
    }
}

// ============================================
// PARALLAX EFFECT
// ============================================

class ParallaxEffect {
    constructor() {
        this.elements = document.querySelectorAll('[data-parallax]');
        this.init();
    }
    
    init() {
        if (this.elements.length === 0) return;
        
        window.addEventListener('scroll', throttle(() => this.handleScroll(), 10));
    }
    
    handleScroll() {
        const scrollPosition = window.pageYOffset;
        
        this.elements.forEach((element, index) => {
            const speed = 0.3 + (index * 0.1);
            const yPos = -(scrollPosition * speed);
            element.style.transform = `translateY(${yPos}px)`;
        });
    }
}

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Nexa Landing Page inicializada!');
    
    // Inicializar componentes
    new Navigation();
    new SmoothScroll();
    new ScrollAnimations();
    new ScrollToTop();
    const formValidator = new FormValidator();
    new InteractiveButtons(formValidator);
    new LazyImageLoader();
    new ParallaxEffect();
    
    // Inicializar contadores
    initCounters();
    
    console.log('✅ Todos os componentes carregados com sucesso!');
});
