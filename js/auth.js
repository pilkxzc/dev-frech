// Authentication system for Dev Frech platform

// Authentication state
const AuthState = {
    isLoading: false,
    loginAttempts: 0,
    maxLoginAttempts: 5,
    lockoutTime: 15 * 60 * 1000 // 15 minutes
};

// Initialize authentication system
document.addEventListener('DOMContentLoaded', function() {
    setupAuthEventListeners();
    checkAuthState();
});

// Setup event listeners for authentication
function setupAuthEventListeners() {
    // Login form submission
    const loginForm = document.querySelector('#loginModal .auth-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }
    
    // Register form submission
    const registerForm = document.querySelector('#registerModal .auth-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }
    
    // Input validation
    setupInputValidation();
}

// Handle login form submission
async function handleLoginSubmit(event) {
    event.preventDefault();
    
    if (AuthState.isLoading) return;
    
    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Validate inputs
    if (!validateLoginInputs(email, password)) {
        return;
    }
    
    // Check for account lockout
    if (isAccountLocked()) {
        showAuthError('Акаунт тимчасово заблоковано. Спробуйте пізніше.');
        return;
    }
    
    AuthState.isLoading = true;
    showAuthLoading('loginModal', true);
    
    try {
        const user = await authenticateUser(email, password);
        
        if (user) {
            await loginUser(user);
            resetLoginAttempts();
            closeModal('loginModal');
            showNotification('Успішний вхід!', 'success');
        } else {
            handleFailedLogin();
        }
    } catch (error) {
        console.error('Login error:', error);
        showAuthError('Помилка входу. Спробуйте ще раз.');
    } finally {
        AuthState.isLoading = false;
        showAuthLoading('loginModal', false);
    }
}

// Handle register form submission
async function handleRegisterSubmit(event) {
    event.preventDefault();
    
    if (AuthState.isLoading) return;
    
    const formData = new FormData(event.target);
    const userData = {
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
        userType: formData.get('userType')
    };
    
    // Validate inputs
    if (!validateRegisterInputs(userData)) {
        return;
    }
    
    AuthState.isLoading = true;
    showAuthLoading('registerModal', true);
    
    try {
        const user = await registerUser(userData);
        
        if (user) {
            await loginUser(user);
            closeModal('registerModal');
            showNotification('Реєстрація успішна! Ласкаво просимо!', 'success');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showAuthError('Помилка реєстрації. Спробуйте ще раз.');
    } finally {
        AuthState.isLoading = false;
        showAuthLoading('registerModal', false);
    }
}

// Validate login inputs
function validateLoginInputs(email, password) {
    if (!email || !password) {
        showAuthError('Будь ласка, заповніть всі поля');
        return false;
    }
    
    if (!isValidEmail(email)) {
        showAuthError('Введіть коректну email адресу');
        return false;
    }
    
    if (password.length < 6) {
        showAuthError('Пароль повинен містити мінімум 6 символів');
        return false;
    }
    
    return true;
}

// Validate register inputs
function validateRegisterInputs(userData) {
    const { name, email, password, userType } = userData;
    
    if (!name || !email || !password || !userType) {
        showAuthError('Будь ласка, заповніть всі поля');
        return false;
    }
    
    if (name.length < 2) {
        showAuthError('Ім\'я повинно містити мінімум 2 символи');
        return false;
    }
    
    if (!isValidEmail(email)) {
        showAuthError('Введіть коректну email адресу');
        return false;
    }
    
    if (password.length < 6) {
        showAuthError('Пароль повинен містити мінімум 6 символів');
        return false;
    }
    
    if (!isStrongPassword(password)) {
        showAuthError('Пароль повинен містити букви та цифри');
        return false;
    }
    
    return true;
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Strong password validation
function isStrongPassword(password) {
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    return hasLetter && hasNumber;
}

// Mock authentication function
async function authenticateUser(email, password) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check in localStorage for existing users
    const existingUsers = JSON.parse(localStorage.getItem('devfrech_users') || '[]');
    const user = existingUsers.find(u => u.email === email);
    
    if (user && user.password === password) {
        // Remove password from returned user object
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    
    return null;
}

// Mock user registration
async function registerUser(userData) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const existingUsers = JSON.parse(localStorage.getItem('devfrech_users') || '[]');
    
    // Check if user already exists
    if (existingUsers.some(u => u.email === userData.email)) {
        throw new Error('Користувач з таким email вже існує');
    }
    
    // Create new user
    const newUser = {
        id: Date.now(),
        name: userData.name,
        email: userData.email,
        password: userData.password, // In real app, this would be hashed
        type: userData.userType,
        joinDate: new Date().toISOString(),
        avatar: generateAvatar(userData.name),
        projects: [],
        purchases: [],
        ratings: []
    };
    
    // Save to localStorage
    existingUsers.push(newUser);
    localStorage.setItem('devfrech_users', JSON.stringify(existingUsers));
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
}

// Login user and update app state
async function loginUser(user) {
    AppState.currentUser = user;
    AppState.isLoggedIn = true;
    
    // Save current session
    localStorage.setItem('devfrech_user', JSON.stringify(user));
    
    // Update UI
    updateUIForLoggedInUser();
    
    // Track login
    trackUserLogin(user.id);
}

// Handle failed login attempt
function handleFailedLogin() {
    AuthState.loginAttempts++;
    
    if (AuthState.loginAttempts >= AuthState.maxLoginAttempts) {
        lockAccount();
        showAuthError(`Забагато невдалих спроб. Акаунт заблоковано на ${AuthState.lockoutTime / 60000} хвилин.`);
    } else {
        const remainingAttempts = AuthState.maxLoginAttempts - AuthState.loginAttempts;
        showAuthError(`Невірний email або пароль. Залишилось спроб: ${remainingAttempts}`);
    }
}

// Check if account is locked
function isAccountLocked() {
    const lockoutEnd = localStorage.getItem('devfrech_lockout');
    if (lockoutEnd && Date.now() < parseInt(lockoutEnd)) {
        return true;
    }
    
    if (lockoutEnd && Date.now() >= parseInt(lockoutEnd)) {
        localStorage.removeItem('devfrech_lockout');
        resetLoginAttempts();
    }
    
    return false;
}

// Lock account
function lockAccount() {
    const lockoutEnd = Date.now() + AuthState.lockoutTime;
    localStorage.setItem('devfrech_lockout', lockoutEnd.toString());
}

// Reset login attempts
function resetLoginAttempts() {
    AuthState.loginAttempts = 0;
}

// Show authentication loading state
function showAuthLoading(modalId, isLoading) {
    const modal = document.getElementById(modalId);
    const submitButton = modal.querySelector('button[type="submit"]');
    
    if (isLoading) {
        submitButton.disabled = true;
        submitButton.innerHTML = '<div class="spinner"></div> Завантаження...';
    } else {
        submitButton.disabled = false;
        submitButton.innerHTML = modalId === 'loginModal' ? 'Увійти' : 'Зареєструватися';
    }
}

// Show authentication error
function showAuthError(message) {
    // Remove existing error messages
    const existingErrors = document.querySelectorAll('.auth-error');
    existingErrors.forEach(error => error.remove());
    
    // Create error element
    const errorElement = document.createElement('div');
    errorElement.className = 'auth-error alert alert-error';
    errorElement.style.cssText = 'margin-bottom: 1rem; font-size: 0.9rem;';
    errorElement.textContent = message;
    
    // Add to both modals
    const modals = ['loginModal', 'registerModal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        const form = modal.querySelector('.auth-form');
        if (form) {
            form.insertBefore(errorElement.cloneNode(true), form.firstChild);
        }
    });
}

// Setup input validation
function setupInputValidation() {
    // Real-time email validation
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value && !isValidEmail(this.value)) {
                this.style.borderColor = 'rgba(255, 0, 0, 0.5)';
                showInputError(this, 'Введіть коректну email адресу');
            } else {
                this.style.borderColor = '';
                hideInputError(this);
            }
        });
    });
    
    // Real-time password validation
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(input => {
        input.addEventListener('input', function() {
            if (this.value.length > 0 && this.value.length < 6) {
                this.style.borderColor = 'rgba(255, 255, 0, 0.5)';
                showInputError(this, 'Мінімум 6 символів');
            } else if (this.value.length >= 6 && !isStrongPassword(this.value)) {
                this.style.borderColor = 'rgba(255, 255, 0, 0.5)';
                showInputError(this, 'Додайте цифри та букви');
            } else if (this.value.length >= 6) {
                this.style.borderColor = 'rgba(0, 255, 0, 0.5)';
                hideInputError(this);
            } else {
                this.style.borderColor = '';
                hideInputError(this);
            }
        });
    });
}

// Show input error
function showInputError(input, message) {
    hideInputError(input);
    
    const errorElement = document.createElement('div');
    errorElement.className = 'input-error';
    errorElement.style.cssText = 'color: #ff6b6b; font-size: 0.8rem; margin-top: 0.25rem;';
    errorElement.textContent = message;
    
    input.parentNode.appendChild(errorElement);
}

// Hide input error
function hideInputError(input) {
    const existingError = input.parentNode.querySelector('.input-error');
    if (existingError) {
        existingError.remove();
    }
}

// Generate avatar based on name
function generateAvatar(name) {
    const colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57',
        '#FF9FF3', '#54A0FF', '#5F27CD', '#00D2D3', '#FF9F43'
    ];
    
    const initials = name.split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    
    const color = colors[name.length % colors.length];
    
    return {
        initials,
        color,
        url: `data:image/svg+xml,${encodeURIComponent(`
            <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
                <rect width="40" height="40" fill="${color}"/>
                <text x="20" y="25" text-anchor="middle" fill="white" font-family="Arial" font-size="16" font-weight="bold">${initials}</text>
            </svg>
        `)}`
    };
}

// Check authentication state on page load
function checkAuthState() {
    const savedUser = localStorage.getItem('devfrech_user');
    if (savedUser) {
        try {
            const user = JSON.parse(savedUser);
            AppState.currentUser = user;
            AppState.isLoggedIn = true;
            updateUIForLoggedInUser();
        } catch (error) {
            console.error('Error parsing saved user:', error);
            localStorage.removeItem('devfrech_user');
        }
    }
}

// Track user login for analytics
function trackUserLogin(userId) {
    const loginData = {
        userId,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        platform: navigator.platform
    };
    
    // In real app, send to analytics service
    console.log('User login tracked:', loginData);
}

// Social login functions (mock)
function loginWithGoogle() {
    showNotification('Google вхід буде доступний незабаром', 'info');
}

function loginWithGitHub() {
    showNotification('GitHub вхід буде доступний незабаром', 'info');
}

// Password reset function (mock)
function resetPassword(email) {
    if (!email || !isValidEmail(email)) {
        showAuthError('Введіть коректну email адресу');
        return;
    }
    
    showNotification('Інструкції для відновлення паролю надіслано на email', 'success');
}

// Export functions for global access
window.loginWithGoogle = loginWithGoogle;
window.loginWithGitHub = loginWithGitHub;
window.resetPassword = resetPassword;
