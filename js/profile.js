// Profile page functionality for Dev Frech platform

// Profile state
const ProfileState = {
    currentUser: null,
    userProjects: [],
    userPurchases: [],
    userSales: [],
    userReviews: [],
    analytics: {
        views: [],
        downloads: [],
        revenue: []
    },
    currentTab: 'overview'
};

// Initialize profile page
document.addEventListener('DOMContentLoaded', function() {
    initializeProfile();
    setupProfileEventListeners();
    loadProfileData();
});

// Initialize profile
function initializeProfile() {
    console.log('Profile page initializing...');
    
    // Check if user is logged in
    if (!AppState.isLoggedIn) {
        showNotification('Увійдіть для перегляду профілю', 'error');
        setTimeout(() => {
            window.location.href = '../index.html';
        }, 2000);
        return;
    }
    
    ProfileState.currentUser = AppState.currentUser;
    updateProfileUI();
}

// Setup profile event listeners
function setupProfileEventListeners() {
    // Tab navigation
    const tabLinks = document.querySelectorAll('.profile-nav-link');
    tabLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const tabId = this.dataset.tab;
            switchTab(tabId);
        });
    });
    
    // Edit profile form
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
        editProfileForm.addEventListener('submit', handleProfileEdit);
    }
    
    // Upload form
    const uploadForm = document.getElementById('uploadForm');
    if (uploadForm) {
        uploadForm.addEventListener('submit', handleProjectUpload);
    }
    
    // Upload type toggle
    const uploadTypeInputs = document.querySelectorAll('input[name="uploadType"]');
    uploadTypeInputs.forEach(input => {
        input.addEventListener('change', handleUploadTypeChange);
    });
    
    // File upload
    const fileInput = document.getElementById('fileInput');
    const dropzone = document.getElementById('dropzone');
    
    if (fileInput && dropzone) {
        dropzone.addEventListener('click', () => fileInput.click());
        dropzone.addEventListener('dragover', handleDragOver);
        dropzone.addEventListener('dragleave', handleDragLeave);
        dropzone.addEventListener('drop', handleFileDrop);
        fileInput.addEventListener('change', handleFileSelect);
    }
    
    // Avatar upload
    const avatarUpload = document.getElementById('avatarUpload');
    if (avatarUpload) {
        avatarUpload.addEventListener('change', handleAvatarUpload);
    }
    
    // Analytics period change
    const analyticsPeriod = document.getElementById('analyticsPeriod');
    if (analyticsPeriod) {
        analyticsPeriod.addEventListener('change', handleAnalyticsPeriodChange);
    }
    
    // Purchase filter
    const purchaseFilter = document.getElementById('purchaseFilter');
    if (purchaseFilter) {
        purchaseFilter.addEventListener('change', handlePurchaseFilterChange);
    }
}

// Update profile UI
function updateProfileUI() {
    if (!ProfileState.currentUser) return;
    
    const user = ProfileState.currentUser;
    
    // Update profile header
    document.getElementById('profileName').textContent = user.name || 'Користувач';
    document.getElementById('profileEmail').textContent = user.email || 'user@example.com';
    
    // Update user type badge
    const userTypeBadge = document.getElementById('userTypeBadge');
    const typeLabels = {
        'buyer': 'Покупець',
        'seller': 'Продавець',
        'both': 'Покупець та продавець'
    };
    userTypeBadge.textContent = typeLabels[user.type] || 'Користувач';
    
    // Update join date
    const joinDate = document.getElementById('joinDate');
    if (user.joinDate) {
        const date = new Date(user.joinDate);
        joinDate.textContent = `Приєднався: ${date.getFullYear()}`;
    }
    
    // Update avatar
    updateAvatar(user);
    
    // Update stats
    updateProfileStats();
    
    // Update navigation auth
    updateUIForLoggedInUser();
}

// Update avatar
function updateAvatar(user) {
    const avatarElement = document.getElementById('avatarInitials');
    if (user.avatar && user.avatar.initials) {
        avatarElement.textContent = user.avatar.initials;
        if (user.avatar.color) {
            avatarElement.parentElement.style.background = `#${user.avatar.color}`;
        }
    } else {
        const initials = user.name ? user.name.split(' ').map(word => word[0]).join('').toUpperCase() : 'U';
        avatarElement.textContent = initials;
    }
}

// Update profile stats
function updateProfileStats() {
    const projectsCount = ProfileState.userProjects.length;
    const salesCount = ProfileState.userSales.length;
    const purchasesCount = ProfileState.userPurchases.length;
    
    // Calculate average rating
    const ratings = ProfileState.userReviews.map(review => review.rating);
    const averageRating = ratings.length > 0 ? 
        (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1) : '0.0';
    
    document.getElementById('projectsCount').textContent = projectsCount;
    document.getElementById('salesCount').textContent = salesCount;
    document.getElementById('purchasesCount').textContent = purchasesCount;
    document.getElementById('ratingCount').textContent = averageRating;
}

// Switch tab
function switchTab(tabId) {
    // Update active tab link
    const tabLinks = document.querySelectorAll('.profile-nav-link');
    tabLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.tab === tabId);
    });
    
    // Update active tab content
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        content.classList.toggle('active', content.id === tabId);
    });
    
    ProfileState.currentTab = tabId;
    
    // Load tab-specific data
    switch (tabId) {
        case 'overview':
            loadOverviewData();
            break;
        case 'projects':
            loadUserProjects();
            break;
        case 'purchases':
            loadUserPurchases();
            break;
        case 'sales':
            loadUserSales();
            break;
        case 'reviews':
            loadUserReviews();
            break;
        case 'analytics':
            loadAnalytics();
            break;
    }
}

// Load profile data
function loadProfileData() {
    // Load user projects
    loadUserProjects();
    
    // Load user purchases
    loadUserPurchases();
    
    // Load user sales
    loadUserSales();
    
    // Load user reviews
    loadUserReviews();
    
    // Load analytics
    loadAnalytics();
    
    // Load overview data
    loadOverviewData();
}

// Load user projects
function loadUserProjects() {
    // Mock data - in real app, this would be an API call
    ProfileState.userProjects = [
        {
            id: 1,
            name: 'My Web App',
            description: 'A modern web application built with React',
            price: 29.99,
            category: 'web',
            language: 'JavaScript',
            downloads: 45,
            rating: 4.5,
            status: 'published',
            uploadDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 2,
            name: 'Mobile UI Kit',
            description: 'Beautiful UI components for mobile apps',
            price: 19.99,
            category: 'mobile',
            language: 'React Native',
            downloads: 23,
            rating: 4.2,
            status: 'published',
            uploadDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 3,
            name: 'Database Tool',
            description: 'Utility for database management',
            price: 49.99,
            category: 'desktop',
            language: 'Python',
            downloads: 12,
            rating: 4.8,
            status: 'draft',
            uploadDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    renderUserProjects();
}

// Render user projects
function renderUserProjects() {
    const container = document.getElementById('userProjectsGrid');
    if (!container) return;
    
    if (ProfileState.userProjects.length === 0) {
        container.innerHTML = `
            <div class="no-projects glass-card" style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
                <h3>У вас поки немає проектів</h3>
                <p>Створіть свій перший проект та почніть заробляти</p>
                <button class="btn btn-primary" onclick="openModal('uploadModal')">Створити проект</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = ProfileState.userProjects.map(project => `
        <div class="user-project-card glass-card">
            <h3>${project.name}</h3>
            <p>${project.description}</p>
            <div class="project-meta">
                <span class="project-language">${project.language}</span>
                <span class="project-price">$${project.price}</span>
            </div>
            <div class="project-stats">
                <span>${project.downloads} завантажень</span>
                <span>★ ${project.rating}</span>
            </div>
            <div class="project-actions">
                <button class="btn btn-primary" onclick="editProject(${project.id})">Редагувати</button>
                <button class="btn btn-secondary" onclick="viewProject(${project.id})">Переглянути</button>
            </div>
        </div>
    `).join('');
}

// Load user purchases
function loadUserPurchases() {
    // Mock data
    ProfileState.userPurchases = [
        {
            id: 1,
            projectId: 10,
            name: 'Advanced Web Framework',
            author: 'TechGuru',
            price: 79.99,
            purchaseDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'completed'
        },
        {
            id: 2,
            projectId: 15,
            name: 'Mobile App Template',
            author: 'DesignPro',
            price: 39.99,
            purchaseDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'completed'
        }
    ];
    
    renderUserPurchases();
}

// Render user purchases
function renderUserPurchases() {
    const container = document.getElementById('purchasesList');
    if (!container) return;
    
    if (ProfileState.userPurchases.length === 0) {
        container.innerHTML = `
            <div class="no-purchases glass-card" style="text-align: center; padding: 3rem;">
                <h3>У вас поки немає покупок</h3>
                <p>Перегляньте маркетплейс та знайдіть цікаві проекти</p>
                <button class="btn btn-primary" onclick="window.location.href='marketplace.html'">Перейти до маркетплейсу</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = ProfileState.userPurchases.map(purchase => `
        <div class="purchase-item glass-card">
            <div class="purchase-thumb">
                <span>Прев'ю</span>
            </div>
            <div class="purchase-info">
                <h4>${purchase.name}</h4>
                <p>від ${purchase.author}</p>
                <div class="purchase-meta">
                    <span>$${purchase.price}</span>
                    <span>${new Date(purchase.purchaseDate).toLocaleDateString()}</span>
                </div>
            </div>
            <div class="purchase-actions">
                <button class="btn btn-primary" onclick="downloadProject(${purchase.projectId})">Завантажити</button>
                <button class="btn btn-secondary" onclick="rateProject(${purchase.projectId})">Оцінити</button>
            </div>
        </div>
    `).join('');
}

// Load user sales
function loadUserSales() {
    // Mock data
    ProfileState.userSales = [
        {
            id: 1,
            projectId: 1,
            name: 'My Web App',
            buyer: 'User123',
            price: 29.99,
            saleDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'completed'
        },
        {
            id: 2,
            projectId: 2,
            name: 'Mobile UI Kit',
            buyer: 'DevMaster',
            price: 19.99,
            saleDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'completed'
        }
    ];
    
    renderUserSales();
    updateSalesStats();
}

// Render user sales
function renderUserSales() {
    const container = document.getElementById('salesList');
    if (!container) return;
    
    if (ProfileState.userSales.length === 0) {
        container.innerHTML = `
            <div class="no-sales glass-card" style="text-align: center; padding: 3rem;">
                <h3>У вас поки немає продажів</h3>
                <p>Створіть якісні проекти та почніть заробляти</p>
                <button class="btn btn-primary" onclick="openModal('uploadModal')">Створити проект</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = ProfileState.userSales.map(sale => `
        <div class="sale-item glass-card">
            <div class="sale-info">
                <h4>${sale.name}</h4>
                <p>Покупець: ${sale.buyer}</p>
                <div class="sale-meta">
                    <span>${new Date(sale.saleDate).toLocaleDateString()}</span>
                </div>
            </div>
            <div class="sale-amount">$${sale.price}</div>
        </div>
    `).join('');
}

// Update sales stats
function updateSalesStats() {
    const totalRevenue = ProfileState.userSales.reduce((sum, sale) => sum + sale.price, 0);
    const monthlyRevenue = ProfileState.userSales
        .filter(sale => {
            const saleDate = new Date(sale.saleDate);
            const now = new Date();
            return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
        })
        .reduce((sum, sale) => sum + sale.price, 0);
    
    document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('monthlyRevenue').textContent = `$${monthlyRevenue.toFixed(2)}`;
}

// Load user reviews
function loadUserReviews() {
    // Mock data
    ProfileState.userReviews = [
        {
            id: 1,
            projectId: 1,
            projectName: 'My Web App',
            author: 'User123',
            rating: 5,
            comment: 'Відмінний проект! Дуже корисний та добре документований.',
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 2,
            projectId: 2,
            projectName: 'Mobile UI Kit',
            author: 'DevMaster',
            rating: 4,
            comment: 'Хороший набір компонентів, але можна було б додати більше варіантів.',
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    renderUserReviews();
    updateReviewsSummary();
}

// Render user reviews
function renderUserReviews() {
    const container = document.getElementById('reviewsList');
    if (!container) return;
    
    if (ProfileState.userReviews.length === 0) {
        container.innerHTML = `
            <div class="no-reviews glass-card" style="text-align: center; padding: 3rem;">
                <h3>Поки немає відгуків</h3>
                <p>Коли користувачі оцінять ваші проекти, відгуки з'являться тут</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = ProfileState.userReviews.map(review => `
        <div class="review-item glass-card">
            <div class="review-header">
                <div class="review-author">
                    <div class="review-avatar">${review.author[0].toUpperCase()}</div>
                    <div class="review-info">
                        <h4>${review.author}</h4>
                        <p>${review.projectName}</p>
                    </div>
                </div>
                <div class="review-rating">
                    <div class="review-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
                    <span>${new Date(review.date).toLocaleDateString()}</span>
                </div>
            </div>
            <div class="review-content">${review.comment}</div>
        </div>
    `).join('');
}

// Update reviews summary
function updateReviewsSummary() {
    if (ProfileState.userReviews.length === 0) {
        document.getElementById('averageRating').textContent = '0.0';
        document.getElementById('ratingStars').textContent = '☆☆☆☆☆';
        document.getElementById('ratingCount').textContent = '0 відгуків';
        return;
    }
    
    const averageRating = (ProfileState.userReviews.reduce((sum, review) => sum + review.rating, 0) / ProfileState.userReviews.length).toFixed(1);
    const stars = '★'.repeat(Math.floor(averageRating)) + '☆'.repeat(5 - Math.floor(averageRating));
    
    document.getElementById('averageRating').textContent = averageRating;
    document.getElementById('ratingStars').textContent = stars;
    document.getElementById('ratingCount').textContent = `${ProfileState.userReviews.length} відгук${ProfileState.userReviews.length === 1 ? '' : 'ів'}`;
}

// Load analytics
function loadAnalytics() {
    // Mock analytics data
    ProfileState.analytics = {
        views: generateMockChartData(30),
        downloads: generateMockChartData(30),
        revenue: generateMockChartData(30)
    };
    
    renderAnalytics();
}

// Generate mock chart data
function generateMockChartData(days) {
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        data.push({
            date: date.toISOString().split('T')[0],
            value: Math.floor(Math.random() * 100) + 10
        });
    }
    return data;
}

// Render analytics
function renderAnalytics() {
    const charts = ['viewsChart', 'downloadsChart', 'revenueChart'];
    const dataKeys = ['views', 'downloads', 'revenue'];
    
    charts.forEach((chartId, index) => {
        const container = document.getElementById(chartId);
        if (container) {
            const data = ProfileState.analytics[dataKeys[index]];
            const total = data.reduce((sum, item) => sum + item.value, 0);
            container.innerHTML = `
                <div style="text-align: center;">
                    <div style="font-size: 2rem; font-weight: bold; color: #ffffff; margin-bottom: 0.5rem;">${total}</div>
                    <div style="color: #cccccc;">Загальна кількість</div>
                    <div style="margin-top: 1rem; color: #888;">Графік буде доступний у повній версії</div>
                </div>
            `;
        }
    });
}

// Load overview data
function loadOverviewData() {
    loadRecentActivities();
    loadPopularProjects();
}

// Load recent activities
function loadRecentActivities() {
    const activities = [
        {
            icon: '📁',
            title: 'Завантажено новий проект',
            time: '2 години тому'
        },
        {
            icon: '💰',
            title: 'Отримано продаж',
            time: '1 день тому'
        },
        {
            icon: '⭐',
            title: 'Отримано відгук',
            time: '3 дні тому'
        },
        {
            icon: '🛒',
            title: 'Зроблено покупку',
            time: '5 днів тому'
        }
    ];
    
    const container = document.getElementById('activityList');
    if (container) {
        container.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">${activity.icon}</div>
                <div class="activity-content">
                    <div class="activity-title">${activity.title}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            </div>
        `).join('');
    }
}

// Load popular projects
function loadPopularProjects() {
    const popularProjects = ProfileState.userProjects
        .sort((a, b) => b.downloads - a.downloads)
        .slice(0, 3);
    
    const container = document.getElementById('popularProjectsList');
    if (container) {
        if (popularProjects.length === 0) {
            container.innerHTML = '<p style="color: #cccccc; text-align: center;">Поки немає проектів</p>';
            return;
        }
        
        container.innerHTML = popularProjects.map(project => `
            <div class="popular-project">
                <div class="project-thumb">Прев'ю</div>
                <div class="project-info">
                    <h4>${project.name}</h4>
                    <p>${project.downloads} завантажень</p>
                </div>
            </div>
        `).join('');
    }
}

// Handle profile edit
function handleProfileEdit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const updatedUser = {
        ...ProfileState.currentUser,
        name: formData.get('name'),
        email: formData.get('email'),
        bio: formData.get('bio'),
        location: formData.get('location'),
        website: formData.get('website'),
        skills: formData.get('skills')
    };
    
    // Update user in localStorage
    localStorage.setItem('devfrech_user', JSON.stringify(updatedUser));
    
    // Update app state
    AppState.currentUser = updatedUser;
    ProfileState.currentUser = updatedUser;
    
    // Update UI
    updateProfileUI();
    
    // Close modal
    closeModal('editProfileModal');
    
    showNotification('Профіль успішно оновлено', 'success');
}

// Handle project upload
function handleProjectUpload(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const projectData = {
        id: Date.now(),
        name: formData.get('projectName'),
        price: parseFloat(formData.get('projectPrice')) || 0,
        description: formData.get('projectDescription'),
        category: formData.get('projectCategory'),
        language: formData.get('projectLanguage'),
        uploadType: formData.get('uploadType'),
        gitUrl: formData.get('gitUrl'),
        gitBranch: formData.get('gitBranch'),
        hasDemo: formData.get('hasDemo') === 'on',
        author: ProfileState.currentUser.name,
        downloads: 0,
        rating: 0,
        status: 'draft',
        uploadDate: new Date().toISOString()
    };
    
    // Add to user projects
    ProfileState.userProjects.unshift(projectData);
    
    // Update UI
    renderUserProjects();
    updateProfileStats();
    
    // Close modal
    closeModal('uploadModal');
    
    showNotification('Проект успішно створено', 'success');
    
    // Reset form
    event.target.reset();
}

// Handle upload type change
function handleUploadTypeChange(event) {
    const fileArea = document.getElementById('fileUploadArea');
    const gitArea = document.getElementById('gitUploadArea');
    
    if (event.target.value === 'files') {
        fileArea.style.display = 'block';
        gitArea.style.display = 'none';
    } else {
        fileArea.style.display = 'none';
        gitArea.style.display = 'block';
    }
}

// File upload handlers
function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('dragover');
}

function handleDragLeave(event) {
    event.currentTarget.classList.remove('dragover');
}

function handleFileDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');
    
    const files = Array.from(event.dataTransfer.files);
    processFiles(files);
}

function handleFileSelect(event) {
    const files = Array.from(event.target.files);
    processFiles(files);
}

function processFiles(files) {
    files.forEach(file => {
        showNotification(`Файл ${file.name} завантажено`, 'success');
    });
}

// Handle avatar upload
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            // In a real app, upload to server and get URL
            showNotification('Аватар успішно оновлено', 'success');
            closeModal('avatarModal');
        };
        reader.readAsDataURL(file);
    }
}

// Generate avatar
function generateAvatar(color) {
    const user = ProfileState.currentUser;
    const initials = user.name ? user.name.split(' ').map(word => word[0]).join('').toUpperCase() : 'U';
    
    // Update user avatar
    user.avatar = {
        initials: initials,
        color: color
    };
    
    // Update localStorage
    localStorage.setItem('devfrech_user', JSON.stringify(user));
    
    // Update UI
    updateAvatar(user);
    
    showNotification('Аватар оновлено', 'success');
    closeModal('avatarModal');
}

// Handle analytics period change
function handleAnalyticsPeriodChange(event) {
    const period = event.target.value;
    console.log('Analytics period changed to:', period);
    // In a real app, reload analytics data for the selected period
    loadAnalytics();
}

// Handle purchase filter change
function handlePurchaseFilterChange(event) {
    const filter = event.target.value;
    console.log('Purchase filter changed to:', filter);
    // In a real app, filter purchases based on selection
    renderUserPurchases();
}

// Project actions
function editProject(projectId) {
    const project = ProfileState.userProjects.find(p => p.id === projectId);
    if (project) {
        showNotification(`Редагування проекту: ${project.name}`, 'info');
        // In a real app, open edit modal
    }
}

function viewProject(projectId) {
    const project = ProfileState.userProjects.find(p => p.id === projectId);
    if (project) {
        showNotification(`Перегляд проекту: ${project.name}`, 'info');
        // In a real app, navigate to project page
    }
}

function downloadProject(projectId) {
    showNotification('Завантаження проекту...', 'info');
    // In a real app, initiate download
}

function rateProject(projectId) {
    showNotification('Відкриття форми оцінки...', 'info');
    // In a real app, open rating modal
}

// Change password
function changePassword() {
    showNotification('Функція зміни паролю буде доступна незабаром', 'info');
    // In a real app, open change password modal
}

// Export functions for global access
window.editProject = editProject;
window.viewProject = viewProject;
window.downloadProject = downloadProject;
window.rateProject = rateProject;
window.generateAvatar = generateAvatar;
window.changePassword = changePassword;
