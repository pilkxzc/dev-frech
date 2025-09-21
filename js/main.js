// Main JavaScript functionality for Dev Frech platform

// Global state management
const AppState = {
    currentUser: null,
    isLoggedIn: false,
    projects: [],
    categories: [
        'Веб-розробка',
        'Мобільні додатки',
        'Десктопні програми',
        'Скрипти та утиліти',
        'Бібліотеки',
        'Ігри'
    ]
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadMockData();
    setupEventListeners();
});

// Initialize API client
let api;

// Initialize translation system
document.addEventListener('DOMContentLoaded', function() {
    if (window.translationSystem) {
        window.translationSystem.init();
    }
});

// App initialization
function initializeApp() {
    console.log('Dev Frech platform initializing...');
    
    // Check for saved user session
    const savedUser = localStorage.getItem('devfrech_user');
    if (savedUser) {
        AppState.currentUser = JSON.parse(savedUser);
        AppState.isLoggedIn = true;
        updateUIForLoggedInUser();
    }
    
    // Initialize glassmorphism effects
    initializeGlassEffects();
}

// Setup event listeners
function setupEventListeners() {
    // Modal close on outside click
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target.id);
        }
    });
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Navigation active state
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Project card interactions
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Category card interactions
    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', function() {
            const category = this.querySelector('h3').textContent;
            navigateToCategory(category);
        });
    });
}

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Add animation class
        const modalContent = modal.querySelector('.modal-content');
        modalContent.style.animation = 'modalSlideIn 0.3s ease-out';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        const modalContent = modal.querySelector('.modal-content');
        modalContent.style.animation = 'modalSlideOut 0.3s ease-out';
        
        setTimeout(() => {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }, 300);
    }
}

function switchModal(currentModalId, newModalId) {
    closeModal(currentModalId);
    setTimeout(() => {
        openModal(newModalId);
    }, 300);
}

// Authentication functions
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showNotification('Будь ласка, заповніть всі поля', 'error');
        return;
    }
    
    // Mock login - in real app, this would be an API call
    const user = {
        id: Date.now(),
        email: email,
        name: email.split('@')[0],
        type: 'buyer',
        joinDate: new Date().toISOString()
    };
    
    AppState.currentUser = user;
    AppState.isLoggedIn = true;
    
    // Save to localStorage
    localStorage.setItem('devfrech_user', JSON.stringify(user));
    
    updateUIForLoggedInUser();
    closeModal('loginModal');
    showNotification('Успішний вхід!', 'success');
}

function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const userType = document.getElementById('userType').value;
    
    if (!name || !email || !password || !userType) {
        showNotification('Будь ласка, заповніть всі поля', 'error');
        return;
    }
    
    // Mock registration
    const user = {
        id: Date.now(),
        name: name,
        email: email,
        type: userType,
        joinDate: new Date().toISOString()
    };
    
    AppState.currentUser = user;
    AppState.isLoggedIn = true;
    
    localStorage.setItem('devfrech_user', JSON.stringify(user));
    
    updateUIForLoggedInUser();
    closeModal('registerModal');
    showNotification('Реєстрація успішна!', 'success');
}

function logout() {
    AppState.currentUser = null;
    AppState.isLoggedIn = false;
    localStorage.removeItem('devfrech_user');
    
    updateUIForLoggedOutUser();
    showNotification('Ви успішно вийшли', 'success');
}

// UI update functions
function updateUIForLoggedInUser() {
    const authSection = document.querySelector('.nav-auth');
    if (authSection) {
        authSection.innerHTML = `
            <div class="user-menu dropdown">
                <button class="btn btn-secondary">${AppState.currentUser.name}</button>
                <div class="dropdown-content">
                    <a href="#" onclick="navigateToProfile()">Профіль</a>
                    <a href="#" onclick="navigateToMyProjects()">Мої проекти</a>
                    <a href="#" onclick="navigateToSettings()">Налаштування</a>
                    <a href="#" onclick="logout()">Вийти</a>
                </div>
            </div>
        `;
    }
}

function updateUIForLoggedOutUser() {
    const authSection = document.querySelector('.nav-auth');
    if (authSection) {
        authSection.innerHTML = `
            <button class="btn btn-secondary" onclick="openModal('loginModal')">Увійти</button>
            <button class="btn btn-primary" onclick="openModal('registerModal')">Реєстрація</button>
        `;
    }
}

// Navigation functions
function navigateToCategory(category) {
    // In a real app, this would navigate to marketplace with category filter
    console.log(`Navigating to category: ${category}`);
    window.location.href = `pages/marketplace.html?category=${encodeURIComponent(category)}`;
}

function navigateToProfile() {
    window.location.href = 'pages/profile.html';
}

function navigateToMyProjects() {
    window.location.href = 'pages/my-projects.html';
}

function navigateToSettings() {
    window.location.href = 'pages/settings.html';
}

// Project functions
function buyProject(projectId, price) {
    if (!AppState.isLoggedIn) {
        showNotification('Увійдіть для покупки', 'error');
        openModal('loginModal');
        return;
    }
    
    // Mock purchase
    showNotification(`Проект куплено за ${price}! (Демо-режим)`, 'success');
    
    // Add to user's purchased projects
    if (!AppState.currentUser.purchasedProjects) {
        AppState.currentUser.purchasedProjects = [];
    }
    AppState.currentUser.purchasedProjects.push(projectId);
    
    localStorage.setItem('devfrech_user', JSON.stringify(AppState.currentUser));
}

function tryDemo(projectId) {
    showNotification('Завантаження демо-версії... (Демо-режим)', 'success');
    
    // Mock demo download
    setTimeout(() => {
        showNotification('Демо-версія готова до використання!', 'success');
    }, 2000);
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification alert alert-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 3000;
        min-width: 300px;
        animation: slideInRight 0.3s ease-out;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// Glassmorphism effects
function initializeGlassEffects() {
    // Add subtle animation to glass cards
    const glassCards = document.querySelectorAll('.glass-card');
    
    glassCards.forEach(card => {
        // Add subtle glow effect on hover
        card.addEventListener('mouseenter', function() {
            this.style.boxShadow = '0 12px 40px rgba(255, 255, 255, 0.1)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.boxShadow = '';
        });
    });
    
    // Parallax effect for hero background
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const heroBackground = document.querySelector('.hero-background');
        
        if (heroBackground) {
            heroBackground.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });
}

// Load mock data
function loadMockData() {
    AppState.projects = [
        {
            id: 1,
            name: 'WebCrawler Pro',
            price: '$49.99',
            description: 'Потужний веб-краулер для збору даних з сайтів',
            language: 'Python',
            downloads: 1234,
            rating: 4.8,
            category: 'Веб-розробка',
            author: 'TechDev',
            version: '2.1.0',
            size: '15.2 MB',
            hasDemo: true
        },
        {
            id: 2,
            name: 'Mobile UI Kit',
            price: '$29.99',
            description: 'Набір UI компонентів для мобільних додатків',
            language: 'React Native',
            downloads: 892,
            rating: 4.6,
            category: 'Мобільні додатки',
            author: 'UIExpert',
            version: '1.5.3',
            size: '8.7 MB',
            hasDemo: true
        },
        {
            id: 3,
            name: 'Database Optimizer',
            price: '$79.99',
            description: 'Інструмент для оптимізації продуктивності баз даних',
            language: 'SQL',
            downloads: 456,
            rating: 4.9,
            category: 'Десктопні програми',
            author: 'DataGuru',
            version: '3.2.1',
            size: '45.8 MB',
            hasDemo: false
        }
    ];
}

// Search functionality
function searchProjects(query) {
    const filteredProjects = AppState.projects.filter(project => 
        project.name.toLowerCase().includes(query.toLowerCase()) ||
        project.description.toLowerCase().includes(query.toLowerCase()) ||
        project.category.toLowerCase().includes(query.toLowerCase())
    );
    
    return filteredProjects;
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes modalSlideOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-50px);
        }
    }
`;
document.head.appendChild(style);

// Export functions for global access
window.openModal = openModal;
window.closeModal = closeModal;
window.switchModal = switchModal;
window.buyProject = buyProject;
window.tryDemo = tryDemo;
window.logout = logout;
window.navigateToProfile = navigateToProfile;
window.navigateToMyProjects = navigateToMyProjects;
window.navigateToSettings = navigateToSettings;
