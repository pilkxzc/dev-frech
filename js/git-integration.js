// Git integration functionality for Dev Frech platform

// Git integration state
const GitState = {
    supportedProviders: ['github', 'gitlab', 'bitbucket'],
    currentProvider: null,
    repositories: [],
    isCloning: false
};

// Initialize Git integration
function initializeGitIntegration() {
    console.log('Git integration initializing...');
    setupGitEventListeners();
}

// Setup Git event listeners
function setupGitEventListeners() {
    // Git URL input validation
    const gitUrlInput = document.getElementById('gitUrl');
    if (gitUrlInput) {
        gitUrlInput.addEventListener('input', handleGitUrlInput);
        gitUrlInput.addEventListener('blur', validateGitUrl);
    }
    
    // Git branch input
    const gitBranchInput = document.getElementById('gitBranch');
    if (gitBranchInput) {
        gitBranchInput.addEventListener('input', handleGitBranchInput);
    }
    
    // Clone button
    const cloneButton = document.querySelector('[onclick*="cloneRepository"]');
    if (cloneButton) {
        cloneButton.addEventListener('click', handleCloneRepository);
    }
}

// Handle Git URL input
function handleGitUrlInput(event) {
    const url = event.target.value;
    const provider = detectGitProvider(url);
    
    if (provider) {
        ProjectState.currentProvider = provider;
        updateGitProviderUI(provider);
        validateGitUrl(event);
    } else {
        ProjectState.currentProvider = null;
        clearGitProviderUI();
    }
}

// Detect Git provider from URL
function detectGitProvider(url) {
    if (!url) return null;
    
    const patterns = {
        github: /github\.com/i,
        gitlab: /gitlab\.com/i,
        bitbucket: /bitbucket\.org/i
    };
    
    for (const [provider, pattern] of Object.entries(patterns)) {
        if (pattern.test(url)) {
            return provider;
        }
    }
    
    return null;
}

// Update Git provider UI
function updateGitProviderUI(provider) {
    const providerIcon = document.getElementById('gitProviderIcon');
    const providerName = document.getElementById('gitProviderName');
    
    if (providerIcon && providerName) {
        const providerInfo = getProviderInfo(provider);
        providerIcon.innerHTML = providerInfo.icon;
        providerName.textContent = providerInfo.name;
        providerIcon.parentElement.style.display = 'flex';
    }
}

// Clear Git provider UI
function clearGitProviderUI() {
    const providerIcon = document.getElementById('gitProviderIcon');
    const providerName = document.getElementById('gitProviderName');
    
    if (providerIcon && providerName) {
        providerIcon.parentElement.style.display = 'none';
    }
}

// Get provider information
function getProviderInfo(provider) {
    const providers = {
        github: {
            name: 'GitHub',
            icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>',
            color: '#333'
        },
        gitlab: {
            name: 'GitLab',
            icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M23.6 9.5l-1.1-3.4-2.2-6.8c-.1-.3-.4-.5-.7-.5s-.6.2-.7.5L16.5 6.1l-1.1 3.4c-.1.3 0 .7.2.9l5.5 4.1c.2.2.5.2.7 0l5.5-4.1c.2-.2.3-.6.2-.9z"/></svg>',
            color: '#FC6D26'
        },
        bitbucket: {
            name: 'Bitbucket',
            icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M.778 1.213a.768.768 0 00-.768.892l3.263 19.81c.084.5.515.868 1.022.873H19.95a.772.772 0 00.77-.646l3.27-20.03a.768.768 0 00-.768-.89L.778 1.213zM14.52 15.53H9.522L8.17 8.466h7.561l-1.211 7.064z"/></svg>',
            color: '#0052CC'
        }
    };
    
    return providers[provider] || { name: 'Unknown', icon: '', color: '#666' };
}

// Validate Git URL
function validateGitUrl(event) {
    const url = event.target.value;
    const isValid = isValidGitUrl(url);
    
    // Update input styling
    event.target.style.borderColor = isValid ? 'rgba(0, 255, 0, 0.5)' : 'rgba(255, 0, 0, 0.5)';
    
    // Show validation message
    showGitValidationMessage(isValid, url);
    
    return isValid;
}

// Check if Git URL is valid
function isValidGitUrl(url) {
    if (!url) return false;
    
    const gitUrlPattern = /^(https?:\/\/)?(www\.)?(github|gitlab|bitbucket)\.(com|org)\/[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+(\.git)?$/i;
    return gitUrlPattern.test(url);
}

// Show Git validation message
function showGitValidationMessage(isValid, url) {
    // Remove existing validation message
    const existingMessage = document.querySelector('.git-validation-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    if (!url) return;
    
    const message = document.createElement('div');
    message.className = 'git-validation-message';
    message.style.cssText = `
        margin-top: 0.5rem;
        font-size: 0.8rem;
        color: ${isValid ? '#4CAF50' : '#f44336'};
    `;
    
    if (isValid) {
        message.textContent = '✓ Валідний Git репозиторій';
    } else {
        message.textContent = '✗ Невірний формат URL репозиторію';
    }
    
    event.target.parentNode.appendChild(message);
}

// Handle Git branch input
function handleGitBranchInput(event) {
    const branch = event.target.value;
    
    // Validate branch name
    const isValidBranch = isValidBranchName(branch);
    event.target.style.borderColor = isValidBranch ? 'rgba(0, 255, 0, 0.5)' : 'rgba(255, 0, 0, 0.5)';
}

// Check if branch name is valid
function isValidBranchName(branch) {
    if (!branch) return true; // Empty is valid (will use default)
    
    const branchPattern = /^[a-zA-Z0-9._-]+$/;
    return branchPattern.test(branch) && branch.length <= 50;
}

// Clone repository
async function cloneRepository(gitUrl, branch = 'main') {
    if (!isValidGitUrl(gitUrl)) {
        showNotification('Невірний URL репозиторію', 'error');
        return false;
    }
    
    GitState.isCloning = true;
    showNotification('Клонування репозиторію...', 'info');
    
    try {
        // Mock cloning process
        const cloneResult = await mockCloneRepository(gitUrl, branch);
        
        if (cloneResult.success) {
            showNotification('Репозиторій успішно клоновано', 'success');
            return true;
        } else {
            showNotification('Помилка клонування: ' + cloneResult.error, 'error');
            return false;
        }
    } catch (error) {
        console.error('Clone error:', error);
        showNotification('Помилка клонування репозиторію', 'error');
        return false;
    } finally {
        GitState.isCloning = false;
    }
}

// Mock clone repository
async function mockCloneRepository(gitUrl, branch) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock success/failure
    const success = Math.random() > 0.1; // 90% success rate
    
    if (success) {
        return {
            success: true,
            repository: {
                url: gitUrl,
                branch: branch,
                cloneDate: new Date().toISOString(),
                size: Math.floor(Math.random() * 50) + 10 + ' MB',
                files: Math.floor(Math.random() * 100) + 20,
                commits: Math.floor(Math.random() * 500) + 50
            }
        };
    } else {
        return {
            success: false,
            error: 'Репозиторій не знайдено або недоступний'
        };
    }
}

// Get repository information
async function getRepositoryInfo(gitUrl) {
    const provider = detectGitProvider(gitUrl);
    if (!provider) {
        throw new Error('Непідтримуваний Git провайдер');
    }
    
    try {
        // Mock API call to get repository info
        const repoInfo = await mockGetRepositoryInfo(gitUrl, provider);
        return repoInfo;
    } catch (error) {
        console.error('Error getting repository info:', error);
        throw error;
    }
}

// Mock get repository info
async function mockGetRepositoryInfo(gitUrl, provider) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const repoName = extractRepositoryName(gitUrl);
    
    return {
        name: repoName,
        description: 'Опис репозиторію з Git провайдера',
        stars: Math.floor(Math.random() * 1000),
        forks: Math.floor(Math.random() * 100),
        language: ['JavaScript', 'TypeScript', 'Python', 'Java'][Math.floor(Math.random() * 4)],
        lastUpdate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        branches: ['main', 'develop', 'feature/new-feature', 'hotfix/bug-fix'],
        size: Math.floor(Math.random() * 50) + 10 + ' MB',
        license: 'MIT',
        topics: ['web', 'framework', 'typescript', 'react']
    };
}

// Extract repository name from URL
function extractRepositoryName(gitUrl) {
    const match = gitUrl.match(/\/([^\/]+)\/([^\/]+?)(?:\.git)?$/);
    if (match) {
        return `${match[1]}/${match[2]}`;
    }
    return 'Unknown Repository';
}

// Sync repository
async function syncRepository(projectId) {
    if (!AppState.isLoggedIn) {
        showNotification('Увійдіть для синхронізації', 'error');
        return false;
    }
    
    showNotification('Синхронізація репозиторію...', 'info');
    
    try {
        // Mock sync process
        const syncResult = await mockSyncRepository(projectId);
        
        if (syncResult.success) {
            showNotification('Репозиторій успішно синхронізовано', 'success');
            return true;
        } else {
            showNotification('Помилка синхронізації: ' + syncResult.error, 'error');
            return false;
        }
    } catch (error) {
        console.error('Sync error:', error);
        showNotification('Помилка синхронізації репозиторію', 'error');
        return false;
    }
}

// Mock sync repository
async function mockSyncRepository(projectId) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock success/failure
    const success = Math.random() > 0.05; // 95% success rate
    
    if (success) {
        return {
            success: true,
            changes: {
                newCommits: Math.floor(Math.random() * 10),
                updatedFiles: Math.floor(Math.random() * 20),
                lastSync: new Date().toISOString()
            }
        };
    } else {
        return {
            success: false,
            error: 'Репозиторій було видалено або змінено'
        };
    }
}

// Get repository branches
async function getRepositoryBranches(gitUrl) {
    const provider = detectGitProvider(gitUrl);
    if (!provider) {
        throw new Error('Непідтримуваний Git провайдер');
    }
    
    try {
        // Mock API call to get branches
        const branches = await mockGetRepositoryBranches(gitUrl, provider);
        return branches;
    } catch (error) {
        console.error('Error getting branches:', error);
        throw error;
    }
}

// Mock get repository branches
async function mockGetRepositoryBranches(gitUrl, provider) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return [
        { name: 'main', isDefault: true, lastCommit: new Date().toISOString() },
        { name: 'develop', isDefault: false, lastCommit: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
        { name: 'feature/new-feature', isDefault: false, lastCommit: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
        { name: 'hotfix/bug-fix', isDefault: false, lastCommit: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() }
    ];
}

// Create Git integration UI
function createGitIntegrationUI() {
    return `
        <div class="git-integration glass-card">
            <h3>Git інтеграція</h3>
            <div class="git-provider-info" id="gitProviderInfo" style="display: none;">
                <div class="git-provider-icon" id="gitProviderIcon"></div>
                <span class="git-provider-name" id="gitProviderName"></span>
            </div>
            <div class="git-actions">
                <button class="btn btn-primary" onclick="syncRepository('${ProjectState.projectId}')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M23 4v6h-6"></path>
                        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                    </svg>
                    Синхронізувати
                </button>
                <button class="btn btn-secondary" onclick="viewRepository()">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15,3 21,3 21,9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                    </svg>
                    Переглянути
                </button>
            </div>
        </div>
    `;
}

// View repository
function viewRepository() {
    if (ProjectState.currentProject && ProjectState.currentProject.gitUrl) {
        window.open(ProjectState.currentProject.gitUrl, '_blank');
    } else {
        showNotification('Git URL не налаштовано', 'error');
    }
}

// Handle clone repository (from form)
function handleCloneRepository(event) {
    event.preventDefault();
    
    const gitUrl = document.getElementById('gitUrl').value;
    const branch = document.getElementById('gitBranch').value || 'main';
    
    if (!gitUrl) {
        showNotification('Введіть URL репозиторію', 'error');
        return;
    }
    
    cloneRepository(gitUrl, branch).then(success => {
        if (success) {
            // Update project with Git info
            if (ProjectState.currentProject) {
                ProjectState.currentProject.gitUrl = gitUrl;
                ProjectState.currentProject.gitBranch = branch;
                ProjectState.currentProject.lastSync = new Date().toISOString();
            }
            
            // Close modal or redirect
            closeModal('uploadModal');
        }
    });
}

// Initialize Git integration when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeGitIntegration();
});

// Export functions for global access
window.cloneRepository = cloneRepository;
window.syncRepository = syncRepository;
window.getRepositoryInfo = getRepositoryInfo;
window.getRepositoryBranches = getRepositoryBranches;
window.viewRepository = viewRepository;
window.handleCloneRepository = handleCloneRepository;
