// Translation system for Dev Frech platform

const translations = {
    en: {
        // Navigation
        'nav.home': 'Home',
        'nav.marketplace': 'Marketplace',
        'nav.profile': 'Profile',
        'nav.login': 'Login',
        'nav.register': 'Register',
        'nav.logout': 'Logout',
        'nav.admin': 'Admin',
        'nav.dashboard': 'Dashboard',
        'nav.projects': 'Projects',
        'nav.purchases': 'Purchases',
        'nav.sales': 'Sales',
        'nav.settings': 'Settings',

        // Hero Section
        'hero.title': 'Sell & Buy Software',
        'hero.subtitle': 'The ultimate platform for software developers and buyers',
        'hero.description': 'Discover amazing projects, sell your creations, and build the future of software together.',
        'hero.cta.primary': 'Start Selling',
        'hero.cta.secondary': 'Browse Projects',
        'hero.stats.projects': 'Projects',
        'hero.stats.developers': 'Developers',
        'hero.stats.downloads': 'Downloads',
        'hero.stats.revenue': 'Revenue',

        // Features
        'features.title': 'Why Choose Dev Frech?',
        'features.subtitle': 'Everything you need to succeed in software development',
        'features.glassmorphism.title': 'Modern Design',
        'features.glassmorphism.description': 'Beautiful glassmorphism UI with sharp corners and elegant animations',
        'features.marketplace.title': 'Global Marketplace',
        'features.marketplace.description': 'Reach millions of potential buyers worldwide',
        'features.git.title': 'Git Integration',
        'features.git.description': 'Seamlessly sync with GitHub, GitLab, and Bitbucket',
        'features.secure.title': 'Secure Payments',
        'features.secure.description': 'Safe and reliable payment processing with Stripe',
        'features.reviews.title': 'Review System',
        'features.reviews.description': 'Build trust with comprehensive rating and review system',
        'features.support.title': '24/7 Support',
        'features.support.description': 'Get help whenever you need it with our dedicated support team',

        // Categories
        'categories.title': 'Browse by Category',
        'categories.web': 'Web Development',
        'categories.mobile': 'Mobile Apps',
        'categories.desktop': 'Desktop Software',
        'categories.scripts': 'Scripts & Utilities',
        'categories.libraries': 'Libraries',
        'categories.games': 'Games',

        // Project Cards
        'project.price': 'Price',
        'project.free': 'Free',
        'project.downloads': 'Downloads',
        'project.rating': 'Rating',
        'project.reviews': 'Reviews',
        'project.view': 'View Details',
        'project.buy': 'Buy Now',
        'project.download': 'Download',
        'project.edit': 'Edit',
        'project.delete': 'Delete',
        'project.publish': 'Publish',
        'project.unpublish': 'Unpublish',

        // Project Details
        'project.details.title': 'Project Details',
        'project.details.description': 'Description',
        'project.details.features': 'Features',
        'project.details.installation': 'Installation',
        'project.details.documentation': 'Documentation',
        'project.details.changelog': 'Changelog',
        'project.details.screenshots': 'Screenshots',
        'project.details.reviews': 'Reviews',
        'project.details.related': 'Related Projects',
        'project.details.author': 'Author',
        'project.details.category': 'Category',
        'project.details.language': 'Language',
        'project.details.version': 'Version',
        'project.details.license': 'License',
        'project.details.size': 'Size',
        'project.details.compatibility': 'Compatibility',
        'project.details.lastUpdated': 'Last Updated',
        'project.details.created': 'Created',

        // Git Integration
        'git.title': 'Git Integration',
        'git.repository': 'Repository',
        'git.branch': 'Branch',
        'git.lastSync': 'Last Sync',
        'git.sync': 'Sync',
        'git.view': 'View Repository',
        'git.clone': 'Clone Repository',
        'git.notConfigured': 'Not configured',
        'git.never': 'Never',

        // Forms
        'form.name': 'Name',
        'form.email': 'Email',
        'form.password': 'Password',
        'form.confirmPassword': 'Confirm Password',
        'form.bio': 'Bio',
        'form.location': 'Location',
        'form.website': 'Website',
        'form.skills': 'Skills',
        'form.userType': 'User Type',
        'form.buyer': 'Buyer',
        'form.seller': 'Seller',
        'form.both': 'Both',
        'form.submit': 'Submit',
        'form.cancel': 'Cancel',
        'form.save': 'Save',
        'form.edit': 'Edit',
        'form.delete': 'Delete',
        'form.close': 'Close',
        'form.upload': 'Upload',
        'form.chooseFile': 'Choose File',
        'form.noFileChosen': 'No file chosen',

        // Project Form
        'project.form.title': 'Create Project',
        'project.form.editTitle': 'Edit Project',
        'project.form.name': 'Project Name',
        'project.form.description': 'Description',
        'project.form.shortDescription': 'Short Description',
        'project.form.price': 'Price (USD)',
        'project.form.category': 'Category',
        'project.form.language': 'Programming Language',
        'project.form.tags': 'Tags',
        'project.form.version': 'Version',
        'project.form.license': 'License',
        'project.form.compatibility': 'Compatibility',
        'project.form.features': 'Features',
        'project.form.installation': 'Installation Steps',
        'project.form.documentation': 'Documentation',
        'project.form.changelog': 'Changelog',
        'project.form.screenshots': 'Screenshots',
        'project.form.mainFile': 'Main File',
        'project.form.demoFile': 'Demo File',
        'project.form.docsFile': 'Documentation File',

        // Reviews
        'reviews.title': 'Reviews',
        'reviews.write': 'Write Review',
        'reviews.rating': 'Rating',
        'reviews.comment': 'Comment',
        'reviews.helpful': 'Helpful',
        'reviews.report': 'Report',
        'reviews.noReviews': 'No reviews yet',
        'reviews.beFirst': 'Be the first to review this project',
        'reviews.verified': 'Verified Purchase',

        // Profile
        'profile.title': 'Profile',
        'profile.edit': 'Edit Profile',
        'profile.stats': 'Statistics',
        'profile.projects': 'My Projects',
        'profile.purchases': 'My Purchases',
        'profile.sales': 'My Sales',
        'profile.earnings': 'Total Earnings',
        'profile.spent': 'Total Spent',
        'profile.rating': 'Average Rating',
        'profile.followers': 'Followers',
        'profile.following': 'Following',

        // Admin
        'admin.title': 'Admin Dashboard',
        'admin.users': 'Users',
        'admin.projects': 'Projects',
        'admin.categories': 'Categories',
        'admin.reports': 'Reports',
        'admin.settings': 'Settings',
        'admin.statistics': 'Statistics',
        'admin.totalUsers': 'Total Users',
        'admin.totalProjects': 'Total Projects',
        'admin.totalRevenue': 'Total Revenue',
        'admin.pendingProjects': 'Pending Projects',

        // Messages
        'message.success': 'Success',
        'message.error': 'Error',
        'message.warning': 'Warning',
        'message.info': 'Info',
        'message.loading': 'Loading...',
        'message.noData': 'No data available',
        'message.tryAgain': 'Try Again',
        'message.refresh': 'Refresh',

        // Auth Messages
        'auth.loginSuccess': 'Successfully logged in',
        'auth.logoutSuccess': 'Successfully logged out',
        'auth.registerSuccess': 'Account created successfully',
        'auth.loginError': 'Invalid email or password',
        'auth.registerError': 'Registration failed',
        'auth.sessionExpired': 'Session expired, please login again',
        'auth.permissionDenied': 'Permission denied',

        // Project Messages
        'project.createSuccess': 'Project created successfully',
        'project.updateSuccess': 'Project updated successfully',
        'project.deleteSuccess': 'Project deleted successfully',
        'project.publishSuccess': 'Project published successfully',
        'project.unpublishSuccess': 'Project unpublished successfully',
        'project.downloadSuccess': 'Download started',
        'project.purchaseSuccess': 'Purchase completed successfully',

        // Validation Messages
        'validation.required': 'This field is required',
        'validation.email': 'Please enter a valid email',
        'validation.password': 'Password must be at least 6 characters',
        'validation.confirmPassword': 'Passwords do not match',
        'validation.minLength': 'Must be at least {min} characters',
        'validation.maxLength': 'Must be no more than {max} characters',
        'validation.numeric': 'Must be a number',
        'validation.url': 'Please enter a valid URL',

        // Common
        'common.yes': 'Yes',
        'common.no': 'No',
        'common.ok': 'OK',
        'common.cancel': 'Cancel',
        'common.confirm': 'Confirm',
        'common.back': 'Back',
        'common.next': 'Next',
        'common.previous': 'Previous',
        'common.search': 'Search',
        'common.filter': 'Filter',
        'common.sort': 'Sort',
        'common.clear': 'Clear',
        'common.reset': 'Reset',
        'common.apply': 'Apply',
        'common.done': 'Done',
        'common.loading': 'Loading...',
        'common.error': 'Error',
        'common.success': 'Success',
        'common.warning': 'Warning',
        'common.info': 'Info',
        'common.help': 'Help',
        'common.about': 'About',
        'common.contact': 'Contact',
        'common.privacy': 'Privacy Policy',
        'common.terms': 'Terms of Service',
        'common.cookies': 'Cookie Policy',

        // Language
        'language.english': 'English',
        'language.ukrainian': 'Українська',
        'language.select': 'Select Language',

        // Additional keys
        'nav.categories': 'Categories',
        'nav.about': 'About',
        'popular.title': 'Popular Projects',
        'auth.noAccount': 'Don\'t have an account?',
        'auth.haveAccount': 'Already have an account?',
        'form.selectType': 'Select type',
        'hero.stats.rating': 'Average Rating'
    },

    uk: {
        // Navigation
        'nav.home': 'Головна',
        'nav.marketplace': 'Маркетплейс',
        'nav.profile': 'Профіль',
        'nav.login': 'Увійти',
        'nav.register': 'Реєстрація',
        'nav.logout': 'Вийти',
        'nav.admin': 'Адмін',
        'nav.dashboard': 'Панель',
        'nav.projects': 'Проекти',
        'nav.purchases': 'Покупки',
        'nav.sales': 'Продажі',
        'nav.settings': 'Налаштування',

        // Hero Section
        'hero.title': 'Продавай та купуй софт',
        'hero.subtitle': 'Платформа для розробників та покупців програмного забезпечення',
        'hero.description': 'Відкривай чудові проекти, продавай свої творіння та будуй майбутнє софту разом.',
        'hero.cta.primary': 'Почати продавати',
        'hero.cta.secondary': 'Переглянути проекти',
        'hero.stats.projects': 'Проектів',
        'hero.stats.developers': 'Розробників',
        'hero.stats.downloads': 'Завантажень',
        'hero.stats.revenue': 'Доходів',

        // Features
        'features.title': 'Чому Dev Frech?',
        'features.subtitle': 'Все необхідне для успіху в розробці софту',
        'features.glassmorphism.title': 'Сучасний дизайн',
        'features.glassmorphism.description': 'Красивий glassmorphism UI з гострими кутами та елегантними анімаціями',
        'features.marketplace.title': 'Глобальний маркетплейс',
        'features.marketplace.description': 'Досягай мільйонів потенційних покупців по всьому світу',
        'features.git.title': 'Git інтеграція',
        'features.git.description': 'Безшовна синхронізація з GitHub, GitLab та Bitbucket',
        'features.secure.title': 'Безпечні платежі',
        'features.secure.description': 'Надійна обробка платежів з Stripe',
        'features.reviews.title': 'Система відгуків',
        'features.reviews.description': 'Будуй довіру з комплексною системою оцінок та відгуків',
        'features.support.title': 'Підтримка 24/7',
        'features.support.description': 'Отримуй допомогу коли потрібно з нашою командою підтримки',

        // Categories
        'categories.title': 'Переглядай за категоріями',
        'categories.web': 'Веб-розробка',
        'categories.mobile': 'Мобільні додатки',
        'categories.desktop': 'Десктопні програми',
        'categories.scripts': 'Скрипти та утиліти',
        'categories.libraries': 'Бібліотеки',
        'categories.games': 'Ігри',

        // Project Cards
        'project.price': 'Ціна',
        'project.free': 'Безкоштовно',
        'project.downloads': 'Завантажень',
        'project.rating': 'Рейтинг',
        'project.reviews': 'Відгуків',
        'project.view': 'Переглянути',
        'project.buy': 'Купити',
        'project.download': 'Завантажити',
        'project.edit': 'Редагувати',
        'project.delete': 'Видалити',
        'project.publish': 'Опублікувати',
        'project.unpublish': 'Зняти з публікації',

        // Project Details
        'project.details.title': 'Деталі проекту',
        'project.details.description': 'Опис',
        'project.details.features': 'Функції',
        'project.details.installation': 'Встановлення',
        'project.details.documentation': 'Документація',
        'project.details.changelog': 'Журнал змін',
        'project.details.screenshots': 'Скріншоти',
        'project.details.reviews': 'Відгуки',
        'project.details.related': 'Схожі проекти',
        'project.details.author': 'Автор',
        'project.details.category': 'Категорія',
        'project.details.language': 'Мова програмування',
        'project.details.version': 'Версія',
        'project.details.license': 'Ліцензія',
        'project.details.size': 'Розмір',
        'project.details.compatibility': 'Сумісність',
        'project.details.lastUpdated': 'Останнє оновлення',
        'project.details.created': 'Створено',

        // Git Integration
        'git.title': 'Git інтеграція',
        'git.repository': 'Репозиторій',
        'git.branch': 'Гілка',
        'git.lastSync': 'Остання синхронізація',
        'git.sync': 'Синхронізувати',
        'git.view': 'Переглянути репозиторій',
        'git.clone': 'Клонувати репозиторій',
        'git.notConfigured': 'Не налаштовано',
        'git.never': 'Ніколи',

        // Forms
        'form.name': 'Ім\'я',
        'form.email': 'Email',
        'form.password': 'Пароль',
        'form.confirmPassword': 'Підтвердження паролю',
        'form.bio': 'Біографія',
        'form.location': 'Місцезнаходження',
        'form.website': 'Веб-сайт',
        'form.skills': 'Навички',
        'form.userType': 'Тип користувача',
        'form.buyer': 'Покупець',
        'form.seller': 'Продавець',
        'form.both': 'Обидва',
        'form.submit': 'Відправити',
        'form.cancel': 'Скасувати',
        'form.save': 'Зберегти',
        'form.edit': 'Редагувати',
        'form.delete': 'Видалити',
        'form.close': 'Закрити',
        'form.upload': 'Завантажити',
        'form.chooseFile': 'Вибрати файл',
        'form.noFileChosen': 'Файл не вибрано',

        // Project Form
        'project.form.title': 'Створити проект',
        'project.form.editTitle': 'Редагувати проект',
        'project.form.name': 'Назва проекту',
        'project.form.description': 'Опис',
        'project.form.shortDescription': 'Короткий опис',
        'project.form.price': 'Ціна (USD)',
        'project.form.category': 'Категорія',
        'project.form.language': 'Мова програмування',
        'project.form.tags': 'Теги',
        'project.form.version': 'Версія',
        'project.form.license': 'Ліцензія',
        'project.form.compatibility': 'Сумісність',
        'project.form.features': 'Функції',
        'project.form.installation': 'Кроки встановлення',
        'project.form.documentation': 'Документація',
        'project.form.changelog': 'Журнал змін',
        'project.form.screenshots': 'Скріншоти',
        'project.form.mainFile': 'Основний файл',
        'project.form.demoFile': 'Демо файл',
        'project.form.docsFile': 'Файл документації',

        // Reviews
        'reviews.title': 'Відгуки',
        'reviews.write': 'Написати відгук',
        'reviews.rating': 'Оцінка',
        'reviews.comment': 'Коментар',
        'reviews.helpful': 'Корисно',
        'reviews.report': 'Поскаржитися',
        'reviews.noReviews': 'Відгуків поки немає',
        'reviews.beFirst': 'Станьте першим, хто залишить відгук',
        'reviews.verified': 'Підтверджена покупка',

        // Profile
        'profile.title': 'Профіль',
        'profile.edit': 'Редагувати профіль',
        'profile.stats': 'Статистика',
        'profile.projects': 'Мої проекти',
        'profile.purchases': 'Мої покупки',
        'profile.sales': 'Мої продажі',
        'profile.earnings': 'Загальний дохід',
        'profile.spent': 'Загальні витрати',
        'profile.rating': 'Середня оцінка',
        'profile.followers': 'Підписники',
        'profile.following': 'Підписки',

        // Admin
        'admin.title': 'Адмін панель',
        'admin.users': 'Користувачі',
        'admin.projects': 'Проекти',
        'admin.categories': 'Категорії',
        'admin.reports': 'Звіти',
        'admin.settings': 'Налаштування',
        'admin.statistics': 'Статистика',
        'admin.totalUsers': 'Всього користувачів',
        'admin.totalProjects': 'Всього проектів',
        'admin.totalRevenue': 'Загальний дохід',
        'admin.pendingProjects': 'Проектів на розгляді',

        // Messages
        'message.success': 'Успішно',
        'message.error': 'Помилка',
        'message.warning': 'Попередження',
        'message.info': 'Інформація',
        'message.loading': 'Завантаження...',
        'message.noData': 'Дані відсутні',
        'message.tryAgain': 'Спробувати знову',
        'message.refresh': 'Оновити',

        // Auth Messages
        'auth.loginSuccess': 'Успішний вхід',
        'auth.logoutSuccess': 'Успішний вихід',
        'auth.registerSuccess': 'Акаунт створено успішно',
        'auth.loginError': 'Невірний email або пароль',
        'auth.registerError': 'Помилка реєстрації',
        'auth.sessionExpired': 'Сесія закінчилася, увійдіть знову',
        'auth.permissionDenied': 'Доступ заборонено',

        // Project Messages
        'project.createSuccess': 'Проект створено успішно',
        'project.updateSuccess': 'Проект оновлено успішно',
        'project.deleteSuccess': 'Проект видалено успішно',
        'project.publishSuccess': 'Проект опубліковано успішно',
        'project.unpublishSuccess': 'Проект знято з публікації успішно',
        'project.downloadSuccess': 'Завантаження розпочато',
        'project.purchaseSuccess': 'Покупка завершена успішно',

        // Validation Messages
        'validation.required': 'Це поле обов\'язкове',
        'validation.email': 'Введіть валідний email',
        'validation.password': 'Пароль повинен містити мінімум 6 символів',
        'validation.confirmPassword': 'Паролі не співпадають',
        'validation.minLength': 'Повинно бути мінімум {min} символів',
        'validation.maxLength': 'Повинно бути не більше {max} символів',
        'validation.numeric': 'Повинно бути числом',
        'validation.url': 'Введіть валідний URL',

        // Common
        'common.yes': 'Так',
        'common.no': 'Ні',
        'common.ok': 'ОК',
        'common.cancel': 'Скасувати',
        'common.confirm': 'Підтвердити',
        'common.back': 'Назад',
        'common.next': 'Далі',
        'common.previous': 'Попередній',
        'common.search': 'Пошук',
        'common.filter': 'Фільтр',
        'common.sort': 'Сортувати',
        'common.clear': 'Очистити',
        'common.reset': 'Скинути',
        'common.apply': 'Застосувати',
        'common.done': 'Готово',
        'common.loading': 'Завантаження...',
        'common.error': 'Помилка',
        'common.success': 'Успішно',
        'common.warning': 'Попередження',
        'common.info': 'Інформація',
        'common.help': 'Допомога',
        'common.about': 'Про нас',
        'common.contact': 'Контакти',
        'common.privacy': 'Політика конфіденційності',
        'common.terms': 'Умови використання',
        'common.cookies': 'Політика cookies',

        // Language
        'language.english': 'English',
        'language.ukrainian': 'Українська',
        'language.select': 'Вибрати мову',

        // Additional keys
        'nav.categories': 'Категорії',
        'nav.about': 'Про нас',
        'popular.title': 'Популярні проекти',
        'auth.noAccount': 'Немає акаунту?',
        'auth.haveAccount': 'Вже є акаунт?',
        'form.selectType': 'Оберіть тип',
        'hero.stats.rating': 'Середній рейтинг'
    }
};

// Translation system
class TranslationSystem {
    constructor() {
        this.currentLanguage = localStorage.getItem('devfrech_language') || 'en';
        this.fallbackLanguage = 'en';
    }

    // Set current language
    setLanguage(language) {
        if (translations[language]) {
            this.currentLanguage = language;
            localStorage.setItem('devfrech_language', language);
            this.updateUI();
        }
    }

    // Get translation
    t(key, params = {}) {
        let translation = translations[this.currentLanguage]?.[key] || 
                         translations[this.fallbackLanguage]?.[key] || 
                         key;

        // Replace parameters
        Object.keys(params).forEach(param => {
            translation = translation.replace(`{${param}}`, params[param]);
        });

        return translation;
    }

    // Update UI with current language
    updateUI() {
        // Update all elements with data-translate attribute
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            const text = this.t(key);
            
            if (element.tagName === 'INPUT' && element.type === 'text') {
                element.placeholder = text;
            } else if (element.tagName === 'INPUT' && element.type === 'submit') {
                element.value = text;
            } else {
                element.textContent = text;
            }
        });

        // Update language selector
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.value = this.currentLanguage;
        }

        // Update document direction for RTL languages (if needed)
        document.documentElement.setAttribute('lang', this.currentLanguage);
    }

    // Get available languages
    getAvailableLanguages() {
        return Object.keys(translations).map(code => ({
            code,
            name: this.t(`language.${code}`)
        }));
    }

    // Initialize translation system
    init() {
        this.updateUI();
        
        // Add language selector to navigation
        this.addLanguageSelector();
    }

    // Add language selector to navigation
    addLanguageSelector() {
        const nav = document.querySelector('.nav-links');
        if (nav && !document.getElementById('languageSelect')) {
            const languageContainer = document.createElement('div');
            languageContainer.className = 'language-selector';
            languageContainer.innerHTML = `
                <select id="languageSelect" class="language-select">
                    <option value="en">English</option>
                    <option value="uk">Українська</option>
                </select>
            `;
            
            nav.appendChild(languageContainer);
            
            // Add event listener
            const languageSelect = document.getElementById('languageSelect');
            languageSelect.addEventListener('change', (e) => {
                this.setLanguage(e.target.value);
            });
        }
    }
}

// Create global translation system instance
const translationSystem = new TranslationSystem();

// Export for use in other files
window.translationSystem = translationSystem;
window.t = (key, params) => translationSystem.t(key, params);
