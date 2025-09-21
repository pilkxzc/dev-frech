// Marketplace functionality for Dev Frech platform

// Marketplace state
const MarketplaceState = {
    projects: [],
    filteredProjects: [],
    currentPage: 1,
    projectsPerPage: 12,
    currentView: 'grid',
    currentSort: 'popular',
    filters: {
        categories: [],
        price: 'all',
        languages: [],
        rating: 'all',
        search: ''
    },
    isLoading: false
};

// Initialize marketplace when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeMarketplace();
    setupMarketplaceEventListeners();
    loadMarketplaceData();
});

// Initialize marketplace
function initializeMarketplace() {
    console.log('Marketplace initializing...');
    
    // Check URL parameters for initial filters
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    if (category) {
        MarketplaceState.filters.categories = [category];
        updateCategoryFilters();
    }
    
    // Initialize upload functionality if user is seller
    if (AppState.isLoggedIn && 
        (AppState.currentUser.type === 'seller' || AppState.currentUser.type === 'both')) {
        showUploadSection();
    }
}

// Setup marketplace event listeners
function setupMarketplaceEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // Sort functionality
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', handleSortChange);
    }
    
    // Filter functionality
    setupFilterListeners();
    
    // Upload functionality
    setupUploadListeners();
    
    // View toggle
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.dataset.view;
            setGridView(view);
        });
    });
}

// Setup filter event listeners
function setupFilterListeners() {
    // Category filters
    const categoryInputs = document.querySelectorAll('input[name="category"]');
    categoryInputs.forEach(input => {
        input.addEventListener('change', handleCategoryFilter);
    });
    
    // Price filters
    const priceInputs = document.querySelectorAll('input[name="price"]');
    priceInputs.forEach(input => {
        input.addEventListener('change', handlePriceFilter);
    });
    
    // Language filters
    const languageInputs = document.querySelectorAll('input[name="language"]');
    languageInputs.forEach(input => {
        input.addEventListener('change', handleLanguageFilter);
    });
    
    // Rating filters
    const ratingInputs = document.querySelectorAll('input[name="rating"]');
    ratingInputs.forEach(input => {
        input.addEventListener('change', handleRatingFilter);
    });
}

// Setup upload event listeners
function setupUploadListeners() {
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
    
    // Upload form submission
    const uploadForm = document.getElementById('uploadForm');
    if (uploadForm) {
        uploadForm.addEventListener('submit', handleProjectUpload);
    }
}

// Load marketplace data
function loadMarketplaceData() {
    MarketplaceState.isLoading = true;
    showLoadingState();
    
    // Simulate API call
    setTimeout(() => {
        MarketplaceState.projects = generateMockProjects();
        MarketplaceState.filteredProjects = [...MarketplaceState.projects];
        
        MarketplaceState.isLoading = false;
        renderProjects();
        updateResultsCount();
    }, 1000);
}

// Generate mock projects data
function generateMockProjects() {
    const categories = ['web', 'mobile', 'desktop', 'scripts', 'libraries', 'games'];
    const languages = ['JavaScript', 'Python', 'Java', 'C#', 'PHP', 'Go', 'Rust', 'TypeScript'];
    const projectNames = [
        'WebCrawler Pro', 'Mobile UI Kit', 'Database Optimizer', 'API Gateway', 'Chat Bot Framework',
        'E-commerce Template', 'Task Manager', 'File Converter', 'Image Editor', 'Code Generator',
        'Analytics Dashboard', 'Payment Gateway', 'Social Media Tool', 'Email Client', 'Calendar App',
        'Weather Widget', 'Music Player', 'Video Processor', 'Text Editor', 'Password Manager',
        'Backup Utility', 'Network Monitor', 'Security Scanner', 'Performance Analyzer', 'Log Parser',
        'Data Visualizer', 'Report Builder', 'Form Generator', 'QR Code Scanner', 'PDF Creator'
    ];
    
    return projectNames.map((name, index) => ({
        id: index + 1,
        name: name,
        description: `${name} - потужний інструмент для розробників. Включає всі необхідні функції та можливості для ефективної роботи.`,
        price: Math.random() > 0.2 ? (Math.random() * 100 + 10).toFixed(2) : 0,
        category: categories[Math.floor(Math.random() * categories.length)],
        language: languages[Math.floor(Math.random() * languages.length)],
        author: `Developer${index + 1}`,
        rating: (Math.random() * 2 + 3).toFixed(1),
        downloads: Math.floor(Math.random() * 5000 + 100),
        version: `${Math.floor(Math.random() * 3 + 1)}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 10)}`,
        size: `${(Math.random() * 50 + 1).toFixed(1)} MB`,
        hasDemo: Math.random() > 0.3,
        uploadDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        tags: generateRandomTags()
    }));
}

// Generate random tags for projects
function generateRandomTags() {
    const allTags = [
        'web', 'mobile', 'api', 'database', 'ui', 'framework', 'library', 'tool',
        'automation', 'security', 'performance', 'analytics', 'social', 'e-commerce'
    ];
    
    const tagCount = Math.floor(Math.random() * 4) + 1;
    const shuffled = allTags.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, tagCount);
}

// Handle search
function handleSearch(event) {
    MarketplaceState.filters.search = event.target.value.toLowerCase();
    applyFilters();
}

// Perform search
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        MarketplaceState.filters.search = searchInput.value.toLowerCase();
        applyFilters();
    }
}

// Handle sort change
function handleSortChange(event) {
    MarketplaceState.currentSort = event.target.value;
    sortProjects();
    renderProjects();
}

// Handle category filter
function handleCategoryFilter(event) {
    const value = event.target.value;
    
    if (value === 'all') {
        MarketplaceState.filters.categories = [];
        // Uncheck other categories
        const otherInputs = document.querySelectorAll('input[name="category"]:not([value="all"])');
        otherInputs.forEach(input => input.checked = false);
    } else {
        // Uncheck "all" option
        const allInput = document.querySelector('input[name="category"][value="all"]');
        if (allInput) allInput.checked = false;
        
        if (event.target.checked) {
            MarketplaceState.filters.categories.push(value);
        } else {
            MarketplaceState.filters.categories = MarketplaceState.filters.categories.filter(cat => cat !== value);
        }
        
        // If no categories selected, check "all"
        if (MarketplaceState.filters.categories.length === 0 && allInput) {
            allInput.checked = true;
        }
    }
    
    applyFilters();
}

// Handle price filter
function handlePriceFilter(event) {
    MarketplaceState.filters.price = event.target.value;
    applyFilters();
}

// Handle language filter
function handleLanguageFilter(event) {
    const value = event.target.value;
    
    if (event.target.checked) {
        MarketplaceState.filters.languages.push(value);
    } else {
        MarketplaceState.filters.languages = MarketplaceState.filters.languages.filter(lang => lang !== value);
    }
    
    applyFilters();
}

// Handle rating filter
function handleRatingFilter(event) {
    MarketplaceState.filters.rating = event.target.value;
    applyFilters();
}

// Apply all filters
function applyFilters() {
    let filtered = [...MarketplaceState.projects];
    
    // Search filter
    if (MarketplaceState.filters.search) {
        filtered = filtered.filter(project => 
            project.name.toLowerCase().includes(MarketplaceState.filters.search) ||
            project.description.toLowerCase().includes(MarketplaceState.filters.search) ||
            project.author.toLowerCase().includes(MarketplaceState.filters.search) ||
            project.tags.some(tag => tag.toLowerCase().includes(MarketplaceState.filters.search))
        );
    }
    
    // Category filter
    if (MarketplaceState.filters.categories.length > 0) {
        filtered = filtered.filter(project => 
            MarketplaceState.filters.categories.includes(project.category)
        );
    }
    
    // Price filter
    if (MarketplaceState.filters.price !== 'all') {
        filtered = filtered.filter(project => {
            const price = parseFloat(project.price);
            switch (MarketplaceState.filters.price) {
                case 'free':
                    return price === 0;
                case '0-25':
                    return price > 0 && price <= 25;
                case '25-50':
                    return price > 25 && price <= 50;
                case '50-100':
                    return price > 50 && price <= 100;
                case '100+':
                    return price > 100;
                default:
                    return true;
            }
        });
    }
    
    // Language filter
    if (MarketplaceState.filters.languages.length > 0) {
        filtered = filtered.filter(project => 
            MarketplaceState.filters.languages.includes(project.language.toLowerCase())
        );
    }
    
    // Rating filter
    if (MarketplaceState.filters.rating !== 'all') {
        filtered = filtered.filter(project => {
            const rating = parseFloat(project.rating);
            switch (MarketplaceState.filters.rating) {
                case '4+':
                    return rating >= 4;
                case '4.5+':
                    return rating >= 4.5;
                default:
                    return true;
            }
        });
    }
    
    MarketplaceState.filteredProjects = filtered;
    MarketplaceState.currentPage = 1;
    
    sortProjects();
    renderProjects();
    updateResultsCount();
    updatePagination();
}

// Sort projects
function sortProjects() {
    MarketplaceState.filteredProjects.sort((a, b) => {
        switch (MarketplaceState.currentSort) {
            case 'newest':
                return new Date(b.uploadDate) - new Date(a.uploadDate);
            case 'price-low':
                return parseFloat(a.price) - parseFloat(b.price);
            case 'price-high':
                return parseFloat(b.price) - parseFloat(a.price);
            case 'rating':
                return parseFloat(b.rating) - parseFloat(a.rating);
            case 'downloads':
                return b.downloads - a.downloads;
            case 'popular':
            default:
                return (b.downloads * parseFloat(b.rating)) - (a.downloads * parseFloat(a.rating));
        }
    });
}

// Render projects
function renderProjects() {
    const container = document.getElementById('projectsContainer');
    if (!container) return;
    
    if (MarketplaceState.isLoading) {
        showLoadingState();
        return;
    }
    
    const startIndex = (MarketplaceState.currentPage - 1) * MarketplaceState.projectsPerPage;
    const endIndex = startIndex + MarketplaceState.projectsPerPage;
    const projectsToShow = MarketplaceState.filteredProjects.slice(startIndex, endIndex);
    
    if (projectsToShow.length === 0) {
        container.innerHTML = `
            <div class="no-results glass-card" style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
                <h3>Проекти не знайдено</h3>
                <p>Спробуйте змінити фільтри або пошуковий запит</p>
                <button class="btn btn-secondary" onclick="resetFilters()">Очистити фільтри</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = projectsToShow.map(project => createProjectCard(project)).join('');
    
    // Update container class for view type
    container.className = `projects-container ${MarketplaceState.currentView === 'list' ? 'list-view' : ''}`;
}

// Create project card HTML
function createProjectCard(project) {
    const price = parseFloat(project.price) === 0 ? 'Безкоштовно' : `$${project.price}`;
    const stars = '★'.repeat(Math.floor(parseFloat(project.rating))) + '☆'.repeat(5 - Math.floor(parseFloat(project.rating)));
    const viewClass = MarketplaceState.currentView === 'list' ? 'list-view' : '';
    
    return `
        <div class="project-card glass-card ${viewClass}" onclick="openProjectDetails(${project.id})">
            <div class="project-thumbnail">
                <span>Прев'ю проекту</span>
            </div>
            
            <div class="project-info">
                <div class="project-header">
                    <h3 class="project-title">${project.name}</h3>
                    <div class="project-price">${price}</div>
                </div>
                
                <div class="project-author">від ${project.author}</div>
                
                <div class="project-description">${project.description}</div>
                
                <div class="project-meta">
                    <div class="project-stats">
                        <div class="project-rating">
                            <span class="stars">${stars}</span>
                            <span>${project.rating}</span>
                        </div>
                        <div class="project-downloads">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-15"></path>
                                <polyline points="7,10 12,15 17,10"></polyline>
                                <line x1="12" y1="6" x2="12" y2="15"></line>
                            </svg>
                            ${project.downloads}
                        </div>
                    </div>
                    <div class="project-language">${project.language}</div>
                </div>
                
                <div class="project-actions" onclick="event.stopPropagation()">
                    <button class="btn btn-primary" onclick="buyProject(${project.id}, '${price}')">
                        ${parseFloat(project.price) === 0 ? 'Завантажити' : 'Купити'}
                    </button>
                    ${project.hasDemo ? `<button class="btn btn-secondary" onclick="tryDemo(${project.id})">Демо</button>` : ''}
                </div>
            </div>
        </div>
    `;
}

// Show loading state
function showLoadingState() {
    const container = document.getElementById('projectsContainer');
    if (container) {
        container.innerHTML = `
            <div class="loading-state" style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
                <div class="spinner"></div>
                <p style="margin-top: 1rem; color: #cccccc;">Завантаження проектів...</p>
            </div>
        `;
    }
}

// Update results count
function updateResultsCount() {
    const resultsCount = document.getElementById('resultsCount');
    if (resultsCount) {
        const count = MarketplaceState.filteredProjects.length;
        resultsCount.textContent = `Знайдено ${count} проект${count === 1 ? '' : count < 5 ? 'и' : 'ів'}`;
    }
}

// Update pagination
function updatePagination() {
    const totalPages = Math.ceil(MarketplaceState.filteredProjects.length / MarketplaceState.projectsPerPage);
    const pagination = document.querySelector('.pagination-numbers');
    
    if (!pagination) return;
    
    let paginationHTML = '';
    
    // Always show first page
    if (MarketplaceState.currentPage === 1) {
        paginationHTML += '<button class="pagination-number active">1</button>';
    } else {
        paginationHTML += '<button class="pagination-number" onclick="goToPage(1)">1</button>';
    }
    
    // Show dots if needed
    if (MarketplaceState.currentPage > 3) {
        paginationHTML += '<span class="pagination-dots">...</span>';
    }
    
    // Show pages around current page
    for (let i = Math.max(2, MarketplaceState.currentPage - 1); 
         i <= Math.min(totalPages - 1, MarketplaceState.currentPage + 1); 
         i++) {
        if (i === MarketplaceState.currentPage) {
            paginationHTML += `<button class="pagination-number active">${i}</button>`;
        } else {
            paginationHTML += `<button class="pagination-number" onclick="goToPage(${i})">${i}</button>`;
        }
    }
    
    // Show dots if needed
    if (MarketplaceState.currentPage < totalPages - 2) {
        paginationHTML += '<span class="pagination-dots">...</span>';
    }
    
    // Show last page
    if (totalPages > 1) {
        if (MarketplaceState.currentPage === totalPages) {
            paginationHTML += `<button class="pagination-number active">${totalPages}</button>`;
        } else {
            paginationHTML += `<button class="pagination-number" onclick="goToPage(${totalPages})">${totalPages}</button>`;
        }
    }
    
    pagination.innerHTML = paginationHTML;
    
    // Update prev/next buttons
    const prevBtn = document.querySelector('.pagination-btn[onclick*="prev"]');
    const nextBtn = document.querySelector('.pagination-btn[onclick*="next"]');
    
    if (prevBtn) {
        prevBtn.disabled = MarketplaceState.currentPage === 1;
    }
    
    if (nextBtn) {
        nextBtn.disabled = MarketplaceState.currentPage === totalPages;
    }
}

// Navigation functions
function goToPage(page) {
    MarketplaceState.currentPage = page;
    renderProjects();
    updatePagination();
    
    // Scroll to top of projects
    const projectsContainer = document.getElementById('projectsContainer');
    if (projectsContainer) {
        projectsContainer.scrollIntoView({ behavior: 'smooth' });
    }
}

function changePage(direction) {
    const totalPages = Math.ceil(MarketplaceState.filteredProjects.length / MarketplaceState.projectsPerPage);
    
    if (direction === 'prev' && MarketplaceState.currentPage > 1) {
        goToPage(MarketplaceState.currentPage - 1);
    } else if (direction === 'next' && MarketplaceState.currentPage < totalPages) {
        goToPage(MarketplaceState.currentPage + 1);
    }
}

// Set grid view
function setGridView(view) {
    MarketplaceState.currentView = view;
    
    // Update button states
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });
    
    renderProjects();
}

// Reset filters
function resetFilters() {
    MarketplaceState.filters = {
        categories: [],
        price: 'all',
        languages: [],
        rating: 'all',
        search: ''
    };
    
    // Reset UI
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('input[type="checkbox"]').forEach(input => {
        input.checked = input.value === 'all';
    });
    document.querySelectorAll('input[type="radio"]').forEach(input => {
        input.checked = input.value === 'all';
    });
    
    applyFilters();
}

// Update category filters based on URL
function updateCategoryFilters() {
    const categoryInputs = document.querySelectorAll('input[name="category"]');
    categoryInputs.forEach(input => {
        if (MarketplaceState.filters.categories.includes(input.value)) {
            input.checked = true;
        } else if (input.value === 'all') {
            input.checked = MarketplaceState.filters.categories.length === 0;
        }
    });
}

// Show upload section for sellers
function showUploadSection() {
    const uploadSection = document.getElementById('uploadSection');
    if (uploadSection) {
        uploadSection.style.display = 'block';
    }
}

// Upload functionality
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

// File drag and drop handlers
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
    const maxSize = 500 * 1024 * 1024; // 500 MB
    const maxCodeSize = 20 * 1024 * 1024; // 20 MB
    
    files.forEach(file => {
        const isCodeFile = file.name.match(/\.(js|py|java|cs|php|go|rs|ts|html|css)$/i);
        const sizeLimit = isCodeFile ? maxCodeSize : maxSize;
        
        if (file.size > sizeLimit) {
            showNotification(`Файл ${file.name} перевищує ліміт розміру (${isCodeFile ? '20' : '500'} МБ)`, 'error');
            return;
        }
        
        // Mock file processing
        showNotification(`Файл ${file.name} завантажено успішно`, 'success');
    });
}

// Handle project upload
function handleProjectUpload(event) {
    event.preventDefault();
    
    if (!AppState.isLoggedIn) {
        showNotification('Увійдіть для завантаження проектів', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    const projectData = {
        name: formData.get('projectName'),
        price: formData.get('projectPrice'),
        description: formData.get('projectDescription'),
        category: formData.get('projectCategory'),
        language: formData.get('projectLanguage'),
        uploadType: formData.get('uploadType'),
        gitUrl: formData.get('gitUrl'),
        gitBranch: formData.get('gitBranch'),
        hasDemo: formData.get('hasDemo') === 'on'
    };
    
    // Validation
    if (!projectData.name || !projectData.description || !projectData.category || !projectData.language) {
        showNotification('Заповніть всі обов\'язкові поля', 'error');
        return;
    }
    
    // Mock upload process
    showNotification('Завантаження проекту...', 'info');
    
    setTimeout(() => {
        showNotification('Проект успішно завантажено! Він буде доступний після модерації.', 'success');
        closeModal('uploadModal');
        event.target.reset();
        
        // Add to projects list (mock)
        const newProject = {
            id: MarketplaceState.projects.length + 1,
            ...projectData,
            author: AppState.currentUser.name,
            rating: '0.0',
            downloads: 0,
            version: '1.0.0',
            size: '0 MB',
            uploadDate: new Date().toISOString(),
            tags: []
        };
        
        MarketplaceState.projects.unshift(newProject);
        applyFilters();
    }, 2000);
}

// Open project details (placeholder)
function openProjectDetails(projectId) {
    const project = MarketplaceState.projects.find(p => p.id === projectId);
    if (project) {
        // In a real app, this would navigate to project detail page
        showNotification(`Відкриття деталей проекту: ${project.name}`, 'info');
        console.log('Opening project details:', project);
    }
}

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export functions for global access
window.performSearch = performSearch;
window.setGridView = setGridView;
window.resetFilters = resetFilters;
window.goToPage = goToPage;
window.changePage = changePage;
window.openProjectDetails = openProjectDetails;
