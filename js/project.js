// Project detail page functionality for Dev Frech platform

// Project state
const ProjectState = {
    currentProject: null,
    projectId: null,
    reviews: [],
    relatedProjects: [],
    isFavorite: false,
    currentTab: 'overview'
};

// Initialize project page
document.addEventListener('DOMContentLoaded', function() {
    initializeProject();
    setupProjectEventListeners();
    loadProjectData();
});

// Initialize project
function initializeProject() {
    console.log('Project page initializing...');
    
    // Get project ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    ProjectState.projectId = urlParams.get('id') || '1';
    
    // Check if user is logged in
    if (AppState.isLoggedIn) {
        updateUIForLoggedInUser();
    }
}

// Setup project event listeners
function setupProjectEventListeners() {
    // Tab navigation
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            switchTab(tabId);
        });
    });
    
    // Review form
    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm) {
        reviewForm.addEventListener('submit', handleReviewSubmit);
    }
    
    // Report form
    const reportForm = document.getElementById('reportForm');
    if (reportForm) {
        reportForm.addEventListener('submit', handleReportSubmit);
    }
    
    // Image gallery
    setupImageGallery();
}

// Setup image gallery
function setupImageGallery() {
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.getElementById('mainImage');
    
    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
            // Remove active class from all thumbnails
            thumbnails.forEach(t => t.classList.remove('active'));
            // Add active class to clicked thumbnail
            this.classList.add('active');
            
            // Update main image (in real app, this would change the image source)
            console.log('Switching to image:', this.dataset.image);
        });
    });
}

// Load project data
function loadProjectData() {
    // Mock project data - in real app, this would be an API call
    ProjectState.currentProject = {
        id: ProjectState.projectId,
        name: 'Advanced Web Framework',
        description: 'Потужний веб-фреймворк для створення сучасних додатків з підтримкою TypeScript, React та Node.js. Включає всі необхідні інструменти для розробки, тестування та деплою.',
        price: 79.99,
        category: 'web',
        language: 'TypeScript',
        author: 'TechGuru',
        authorId: 'techguru123',
        downloads: 1247,
        rating: 4.8,
        reviewsCount: 89,
        version: '2.1.0',
        size: '45.2 MB',
        license: 'MIT',
        lastUpdate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        compatibility: 'Всі платформи',
        hasDemo: true,
        screenshots: [
            'screenshot1.jpg',
            'screenshot2.jpg',
            'screenshot3.jpg',
            'screenshot4.jpg'
        ],
        features: [
            {
                title: 'TypeScript підтримка',
                description: 'Повна підтримка TypeScript з автокомпіляцією та type checking'
            },
            {
                title: 'React інтеграція',
                description: 'Готові компоненти та хуки для React додатків'
            },
            {
                title: 'API генератор',
                description: 'Автоматичне створення REST API з OpenAPI документацією'
            },
            {
                title: 'Тестування',
                description: 'Вбудовані інструменти для unit та integration тестів'
            },
            {
                title: 'Деплой',
                description: 'Простий деплой на AWS, Google Cloud та інші платформи'
            },
            {
                title: 'Моніторинг',
                description: 'Вбудований моніторинг продуктивності та помилок'
            }
        ],
        installationSteps: [
            {
                title: 'Встановлення через npm',
                description: 'Встановіть пакет через npm або yarn',
                code: 'npm install @techguru/web-framework'
            },
            {
                title: 'Ініціалізація проекту',
                description: 'Створіть новий проект з базовою конфігурацією',
                code: 'npx web-framework init my-project'
            },
            {
                title: 'Запуск сервера розробки',
                description: 'Запустіть локальний сервер для розробки',
                code: 'npm run dev'
            }
        ],
        documentation: [
            {
                title: 'Офіційна документація',
                description: 'Повна документація з прикладами коду',
                url: 'https://docs.techguru.com/web-framework',
                type: 'docs'
            },
            {
                title: 'API Reference',
                description: 'Детальний опис всіх API методів',
                url: 'https://api.techguru.com/web-framework',
                type: 'api'
            },
            {
                title: 'GitHub репозиторій',
                description: 'Вихідний код та issue tracker',
                url: 'https://github.com/techguru/web-framework',
                type: 'github'
            }
        ],
        changelog: [
            {
                version: '2.1.0',
                date: '2025-01-15',
                changes: [
                    'Додано підтримку React 18',
                    'Покращено TypeScript інтеграцію',
                    'Виправлено помилки з API генератором',
                    'Додано нові тестові утиліти'
                ]
            },
            {
                version: '2.0.0',
                date: '2024-12-01',
                changes: [
                    'Повний рефакторинг архітектури',
                    'Додано підтримку WebAssembly',
                    'Покращено продуктивність на 40%',
                    'Новий UI для адмін панелі'
                ]
            }
        ],
        gitUrl: 'https://github.com/techguru/web-framework',
        gitBranch: 'main',
        lastSync: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    };
    
    loadProjectReviews();
    loadRelatedProjects();
    renderProject();
}

// Load project reviews
function loadProjectReviews() {
    // Mock reviews data
    ProjectState.reviews = [
        {
            id: 1,
            author: 'DevMaster',
            authorAvatar: 'D',
            rating: 5,
            title: 'Відмінний фреймворк!',
            comment: 'Використовую вже рік, дуже задоволений. Швидкий, зручний, добре документований. Рекомендую всім розробникам.',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 2,
            author: 'CodeNinja',
            authorAvatar: 'C',
            rating: 4,
            title: 'Хороший вибір',
            comment: 'Фреймворк справді потужний, але є кілька дрібних недоліків. В цілому рекомендую.',
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 3,
            author: 'WebDev',
            authorAvatar: 'W',
            rating: 5,
            title: 'Найкращий фреймворк',
            comment: 'Працюю з багатьма фреймворками, але цей найкращий. Швидкий старт, потужні можливості.',
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
}

// Load related projects
function loadRelatedProjects() {
    // Mock related projects
    ProjectState.relatedProjects = [
        {
            id: 2,
            name: 'React UI Kit',
            author: 'DesignPro',
            price: 49.99,
            rating: 4.6
        },
        {
            id: 3,
            name: 'Node.js Boilerplate',
            author: 'BackendGuru',
            price: 29.99,
            rating: 4.4
        },
        {
            id: 4,
            name: 'TypeScript Utils',
            author: 'TypeMaster',
            price: 19.99,
            rating: 4.7
        }
    ];
}

// Render project
function renderProject() {
    if (!ProjectState.currentProject) return;
    
    const project = ProjectState.currentProject;
    
    // Update breadcrumb
    document.getElementById('projectName').textContent = project.name;
    document.getElementById('categoryLink').textContent = getCategoryName(project.category);
    
    // Update project info
    document.getElementById('projectTitle').textContent = project.name;
    document.getElementById('projectDescription').innerHTML = `<p>${project.description}</p>`;
    document.getElementById('projectCategory').textContent = getCategoryName(project.category);
    document.getElementById('projectLanguage').textContent = project.language;
    document.getElementById('authorLink').textContent = project.author;
    
    // Update stats
    document.getElementById('downloadsCount').textContent = project.downloads.toLocaleString();
    document.getElementById('ratingValue').textContent = project.rating;
    document.getElementById('reviewsCount').textContent = project.reviewsCount;
    document.getElementById('versionNumber').textContent = project.version;
    
    // Update price
    const priceElement = document.getElementById('projectPrice');
    const priceLabel = document.querySelector('.price-label');
    if (project.price === 0) {
        priceElement.textContent = 'Безкоштовно';
        priceLabel.textContent = '';
    } else {
        priceElement.textContent = `$${project.price}`;
        priceLabel.textContent = 'Одноразова покупка';
    }
    
    // Update buy button
    const buyButton = document.getElementById('buyButton');
    if (project.price === 0) {
        buyButton.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-15"></path>
                <polyline points="17,8 12,3 7,8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            Завантажити
        `;
    }
    
    // Update demo button
    const demoButton = document.getElementById('demoButton');
    if (!project.hasDemo) {
        demoButton.style.display = 'none';
    }
    
    // Update sidebar info
    document.getElementById('projectSize').textContent = project.size;
    document.getElementById('projectLicense').textContent = project.license;
    document.getElementById('lastUpdate').textContent = formatDate(project.lastUpdate);
    document.getElementById('compatibility').textContent = project.compatibility;
    
    // Update author info
    document.getElementById('authorName').textContent = project.author;
    document.getElementById('authorInitials').textContent = project.author[0];
    document.getElementById('authorBio').textContent = 'Досвідчений розробник з 10+ роками досвіду';
    document.getElementById('authorProjects').textContent = '15';
    document.getElementById('authorRating').textContent = '4.9';
    
    // Update Git integration
    updateGitIntegration(project);
    
    // Render tabs content
    renderOverview();
    renderFeatures();
    renderInstallation();
    renderDocumentation();
    renderChangelog();
    renderReviews();
    renderRelatedProjects();
    renderScreenshots();
}

// Render overview tab
function renderOverview() {
    const container = document.getElementById('overviewText');
    if (container) {
        container.innerHTML = `
            <p>${ProjectState.currentProject.description}</p>
            <p>Цей фреймворк створений для сучасних розробників, які хочуть швидко створювати якісні веб-додатки. Він поєднує в собі найкращі практики розробки та сучасні технології.</p>
            <p>Основні переваги:</p>
            <ul>
                <li>Швидкий старт - створіть новий проект за 5 хвилин</li>
                <li>TypeScript з коробки - повна підтримка типів</li>
                <li>Готові компоненти - багато UI компонентів</li>
                <li>API генератор - автоматичне створення REST API</li>
                <li>Тестування - вбудовані інструменти тестування</li>
            </ul>
        `;
    }
}

// Render features tab
function renderFeatures() {
    const container = document.getElementById('featuresList');
    if (container && ProjectState.currentProject.features) {
        container.innerHTML = ProjectState.currentProject.features.map(feature => `
            <div class="feature-item">
                <h4>${feature.title}</h4>
                <p>${feature.description}</p>
            </div>
        `).join('');
    }
}

// Render installation tab
function renderInstallation() {
    const container = document.getElementById('installationSteps');
    if (container && ProjectState.currentProject.installationSteps) {
        container.innerHTML = ProjectState.currentProject.installationSteps.map(step => `
            <div class="installation-step">
                <h4>${step.title}</h4>
                <p>${step.description}</p>
                <code>${step.code}</code>
            </div>
        `).join('');
    }
}

// Render documentation tab
function renderDocumentation() {
    const container = document.getElementById('documentationLinks');
    if (container && ProjectState.currentProject.documentation) {
        container.innerHTML = ProjectState.currentProject.documentation.map(doc => `
            <a href="${doc.url}" class="doc-link" target="_blank">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14,2 14,8 20,8"></polyline>
                </svg>
                <div>
                    <h4>${doc.title}</h4>
                    <p>${doc.description}</p>
                </div>
            </a>
        `).join('');
    }
}

// Render changelog tab
function renderChangelog() {
    const container = document.getElementById('changelogList');
    if (container && ProjectState.currentProject.changelog) {
        container.innerHTML = ProjectState.currentProject.changelog.map(version => `
            <div class="changelog-item">
                <div class="changelog-header">
                    <span class="changelog-version">v${version.version}</span>
                    <span class="changelog-date">${formatDate(version.date)}</span>
                </div>
                <div class="changelog-changes">
                    <ul>
                        ${version.changes.map(change => `<li>${change}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `).join('');
    }
}

// Render reviews
function renderReviews() {
    const container = document.getElementById('reviewsList');
    if (container) {
        if (ProjectState.reviews.length === 0) {
            container.innerHTML = `
                <div class="no-reviews" style="text-align: center; padding: 2rem; color: #cccccc;">
                    <h3>Поки немає відгуків</h3>
                    <p>Станьте першим, хто залишить відгук про цей проект</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = ProjectState.reviews.map(review => `
            <div class="review-item">
                <div class="review-header">
                    <div class="review-author">
                        <div class="review-avatar">${review.authorAvatar}</div>
                        <div class="review-info">
                            <h4>${review.author}</h4>
                            <p>${formatDate(review.date)}</p>
                        </div>
                    </div>
                    <div class="review-rating">
                        <div class="review-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
                    </div>
                </div>
                <div class="review-content">
                    <h5>${review.title}</h5>
                    <p>${review.comment}</p>
                </div>
            </div>
        `).join('');
    }
    
    // Update reviews summary
    updateReviewsSummary();
}

// Update reviews summary
function updateReviewsSummary() {
    if (ProjectState.reviews.length === 0) {
        document.getElementById('averageRating').textContent = '0.0';
        document.getElementById('ratingStars').textContent = '☆☆☆☆☆';
        document.getElementById('totalReviews').textContent = '0 відгуків';
        return;
    }
    
    const averageRating = (ProjectState.reviews.reduce((sum, review) => sum + review.rating, 0) / ProjectState.reviews.length).toFixed(1);
    const stars = '★'.repeat(Math.floor(averageRating)) + '☆'.repeat(5 - Math.floor(averageRating));
    
    document.getElementById('averageRating').textContent = averageRating;
    document.getElementById('ratingStars').textContent = stars;
    document.getElementById('totalReviews').textContent = `${ProjectState.reviews.length} відгук${ProjectState.reviews.length === 1 ? '' : 'ів'}`;
    
    // Update rating breakdown
    updateRatingBreakdown();
}

// Update rating breakdown
function updateRatingBreakdown() {
    const container = document.getElementById('ratingBreakdown');
    if (!container) return;
    
    const ratingCounts = [0, 0, 0, 0, 0];
    ProjectState.reviews.forEach(review => {
        ratingCounts[review.rating - 1]++;
    });
    
    const total = ProjectState.reviews.length;
    
    container.innerHTML = ratingCounts.map((count, index) => {
        const percentage = total > 0 ? (count / total) * 100 : 0;
        return `
            <div class="rating-bar">
                <span class="rating-label">${index + 1}</span>
                <div class="rating-progress">
                    <div class="rating-fill" style="width: ${percentage}%"></div>
                </div>
                <span class="rating-count">${count}</span>
            </div>
        `;
    }).reverse().join('');
}

// Render related projects
function renderRelatedProjects() {
    const container = document.getElementById('relatedProjects');
    if (container) {
        container.innerHTML = ProjectState.relatedProjects.map(project => `
            <a href="project.html?id=${project.id}" class="related-item">
                <div class="related-thumb">Прев'ю</div>
                <div class="related-info">
                    <h4>${project.name}</h4>
                    <p>від ${project.author} • $${project.price} • ★ ${project.rating}</p>
                </div>
            </a>
        `).join('');
    }
}

// Render screenshots
function renderScreenshots() {
    const container = document.getElementById('screenshotsGrid');
    if (container && ProjectState.currentProject.screenshots) {
        container.innerHTML = ProjectState.currentProject.screenshots.map((screenshot, index) => `
            <div class="screenshot-item" onclick="openScreenshot(${index})">
                <span>Скріншот ${index + 1}</span>
            </div>
        `).join('');
    }
    
    // Render thumbnails
    const thumbnailsContainer = document.getElementById('imageThumbnails');
    if (thumbnailsContainer && ProjectState.currentProject.screenshots) {
        thumbnailsContainer.innerHTML = ProjectState.currentProject.screenshots.map((screenshot, index) => `
            <div class="thumbnail ${index === 0 ? 'active' : ''}" data-image="${screenshot}">
                <span>${index + 1}</span>
            </div>
        `).join('');
    }
}

// Switch tab
function switchTab(tabId) {
    // Update active tab button
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    
    // Update active tab content
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        content.classList.toggle('active', content.id === tabId);
    });
    
    ProjectState.currentTab = tabId;
}

// Buy project
function buyProject() {
    if (!AppState.isLoggedIn) {
        showNotification('Увійдіть для покупки проекту', 'error');
        openModal('loginModal');
        return;
    }
    
    if (ProjectState.currentProject.price === 0) {
        // Free download
        downloadProject();
    } else {
        // Paid purchase
        openModal('buyModal');
    }
}

// Download project
function downloadProject() {
    showNotification('Завантаження проекту...', 'info');
    
    // Mock download
    setTimeout(() => {
        showNotification('Проект успішно завантажено!', 'success');
        
        // Add to user's purchases
        if (AppState.currentUser) {
            if (!AppState.currentUser.purchases) {
                AppState.currentUser.purchases = [];
            }
            AppState.currentUser.purchases.push({
                projectId: ProjectState.currentProject.id,
                name: ProjectState.currentProject.name,
                price: ProjectState.currentProject.price,
                downloadDate: new Date().toISOString()
            });
            
            localStorage.setItem('devfrech_user', JSON.stringify(AppState.currentUser));
        }
    }, 2000);
}

// Try demo
function tryDemo() {
    openModal('demoModal');
    
    // Mock demo loading
    setTimeout(() => {
        const demoIframe = document.getElementById('demoIframe');
        if (demoIframe) {
            demoIframe.innerHTML = `
                <div style="padding: 2rem; text-align: center; color: #cccccc;">
                    <h3>Демо-версія</h3>
                    <p>Тут буде інтерактивна демо-версія проекту</p>
                    <div style="margin-top: 1rem; padding: 1rem; background: rgba(255,255,255,0.05); border-radius: 0;">
                        <p>Демо-версія завантажується...</p>
                    </div>
                </div>
            `;
        }
    }, 1000);
}

// Toggle favorite
function toggleFavorite() {
    if (!AppState.isLoggedIn) {
        showNotification('Увійдіть для додавання в улюблені', 'error');
        return;
    }
    
    ProjectState.isFavorite = !ProjectState.isFavorite;
    
    const button = document.getElementById('favoriteButton');
    if (ProjectState.isFavorite) {
        button.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            Улюблене
        `;
        showNotification('Додано в улюблені', 'success');
    } else {
        button.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            Улюблене
        `;
        showNotification('Видалено з улюблених', 'success');
    }
}

// Confirm purchase
function confirmPurchase() {
    if (!AppState.isLoggedIn) {
        showNotification('Увійдіть для покупки', 'error');
        return;
    }
    
    showNotification('Обробка платежу...', 'info');
    
    // Mock payment processing
    setTimeout(() => {
        showNotification('Покупка успішно завершена!', 'success');
        closeModal('buyModal');
        downloadProject();
    }, 2000);
}

// Handle review submit
function handleReviewSubmit(event) {
    event.preventDefault();
    
    if (!AppState.isLoggedIn) {
        showNotification('Увійдіть для залишення відгуку', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    const review = {
        id: Date.now(),
        author: AppState.currentUser.name,
        authorAvatar: AppState.currentUser.name[0].toUpperCase(),
        rating: parseInt(formData.get('rating')),
        title: formData.get('title'),
        comment: formData.get('comment'),
        date: new Date().toISOString()
    };
    
    // Add review
    ProjectState.reviews.unshift(review);
    
    // Update UI
    renderReviews();
    
    // Close modal
    closeModal('reviewModal');
    
    // Reset form
    event.target.reset();
    
    showNotification('Відгук успішно опубліковано', 'success');
}

// Handle report submit
function handleReportSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const report = {
        projectId: ProjectState.projectId,
        type: formData.get('type'),
        description: formData.get('description'),
        reporter: AppState.currentUser ? AppState.currentUser.name : 'Anonymous',
        date: new Date().toISOString()
    };
    
    // Mock report submission
    console.log('Report submitted:', report);
    
    // Close modal
    closeModal('reportModal');
    
    // Reset form
    event.target.reset();
    
    showNotification('Звіт успішно відправлено', 'success');
}

// View author profile
function viewAuthorProfile() {
    if (ProjectState.currentProject) {
        showNotification(`Перехід до профілю ${ProjectState.currentProject.author}`, 'info');
        // In a real app, navigate to author profile
    }
}

// Report project
function reportProject() {
    openModal('reportModal');
}

// Load more reviews
function loadMoreReviews() {
    showNotification('Завантаження додаткових відгуків...', 'info');
    // In a real app, load more reviews from API
}

// Open screenshot
function openScreenshot(index) {
    showNotification(`Відкриття скріншота ${index + 1}`, 'info');
    // In a real app, open lightbox with screenshot
}

// Utility functions
function getCategoryName(category) {
    const categories = {
        'web': 'Веб-розробка',
        'mobile': 'Мобільні додатки',
        'desktop': 'Десктопні програми',
        'scripts': 'Скрипти та утиліти',
        'libraries': 'Бібліотеки',
        'games': 'Ігри'
    };
    return categories[category] || category;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uk-UA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Update Git integration
function updateGitIntegration(project) {
    const gitCard = document.getElementById('gitIntegrationCard');
    const repoUrl = document.getElementById('repoUrl');
    const repoBranch = document.getElementById('repoBranch');
    const lastSync = document.getElementById('lastSync');
    
    if (project.gitUrl) {
        // Show Git integration card
        gitCard.style.display = 'block';
        
        // Update repository info
        repoUrl.textContent = project.gitUrl;
        repoBranch.textContent = project.gitBranch || 'main';
        lastSync.textContent = project.lastSync ? formatDate(project.lastSync) : 'Ніколи';
        
        // Update provider info
        const provider = detectGitProvider(project.gitUrl);
        if (provider) {
            const providerInfo = getProviderInfo(provider);
            document.getElementById('gitProviderIcon').innerHTML = providerInfo.icon;
            document.getElementById('gitProviderName').textContent = providerInfo.name;
            document.getElementById('gitProviderInfo').style.display = 'flex';
        }
    } else {
        // Hide Git integration card
        gitCard.style.display = 'none';
    }
}

// Sync repository
function syncRepository() {
    if (!ProjectState.currentProject || !ProjectState.currentProject.gitUrl) {
        showNotification('Git репозиторій не налаштовано', 'error');
        return;
    }
    
    if (!AppState.isLoggedIn) {
        showNotification('Увійдіть для синхронізації', 'error');
        return;
    }
    
    // Call Git integration sync function
    window.syncRepository(ProjectState.currentProject.id).then(success => {
        if (success) {
            // Update last sync time
            ProjectState.currentProject.lastSync = new Date().toISOString();
            updateGitIntegration(ProjectState.currentProject);
        }
    });
}

// View repository
function viewRepository() {
    if (ProjectState.currentProject && ProjectState.currentProject.gitUrl) {
        window.open(ProjectState.currentProject.gitUrl, '_blank');
    } else {
        showNotification('Git URL не налаштовано', 'error');
    }
}

// Export functions for global access
window.buyProject = buyProject;
window.tryDemo = tryDemo;
window.toggleFavorite = toggleFavorite;
window.confirmPurchase = confirmPurchase;
window.viewAuthorProfile = viewAuthorProfile;
window.reportProject = reportProject;
window.loadMoreReviews = loadMoreReviews;
window.openScreenshot = openScreenshot;
window.syncRepository = syncRepository;
window.viewRepository = viewRepository;
