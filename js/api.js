// API client for Dev Frech platform

class APIClient {
    constructor(baseURL = '') {
        this.baseURL = baseURL;
        this.token = localStorage.getItem('devfrech_token');
    }

    // Set authentication token
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('devfrech_token', token);
        } else {
            localStorage.removeItem('devfrech_token');
        }
    }

    // Get headers for requests
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    // Make HTTP request
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.getHeaders(),
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // GET request
    async get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        return this.request(url, { method: 'GET' });
    }

    // POST request
    async post(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // PUT request
    async put(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    // DELETE request
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    // Upload file
    async uploadFile(file, type = 'main') {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', type);

        const headers = {};
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const response = await fetch(`${this.baseURL}/api/upload`, {
            method: 'POST',
            headers,
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Upload failed');
        }

        return data;
    }

    // Auth API
    async register(userData) {
        return this.post('/api/auth/register', userData);
    }

    async login(credentials) {
        return this.post('/api/auth/login', credentials);
    }

    async getMe() {
        return this.get('/api/auth/me');
    }

    async updateProfile(profileData) {
        return this.put('/api/auth/profile', profileData);
    }

    async changePassword(passwordData) {
        return this.put('/api/auth/password', passwordData);
    }

    async logout() {
        const result = await this.post('/api/auth/logout');
        this.setToken(null);
        return result;
    }

    // Projects API
    async getProjects(params = {}) {
        return this.get('/api/projects', params);
    }

    async getProject(id) {
        return this.get(`/api/projects/${id}`);
    }

    async createProject(projectData) {
        return this.post('/api/projects', projectData);
    }

    async updateProject(id, projectData) {
        return this.put(`/api/projects/${id}`, projectData);
    }

    async deleteProject(id) {
        return this.delete(`/api/projects/${id}`);
    }

    async getUserProjects(userId, params = {}) {
        return this.get(`/api/projects/user/${userId}`, params);
    }

    async getPopularProjects(limit = 10) {
        return this.get('/api/projects/popular', { limit });
    }

    async getRecentProjects(limit = 10) {
        return this.get('/api/projects/recent', { limit });
    }

    async getRelatedProjects(id) {
        return this.get(`/api/projects/${id}/related`);
    }

    async downloadProject(id) {
        return this.get(`/api/projects/${id}/download`);
    }

    // Users API
    async getUsers(params = {}) {
        return this.get('/api/users', params);
    }

    async getUser(id) {
        return this.get(`/api/users/${id}`);
    }

    async updateUser(id, userData) {
        return this.put(`/api/users/${id}`, userData);
    }

    async getUserStats(id) {
        return this.get(`/api/users/${id}/stats`);
    }

    async searchUsers(query, limit = 10) {
        return this.get('/api/users/search', { q: query, limit });
    }

    // Reviews API
    async getReviews(params = {}) {
        return this.get('/api/reviews', params);
    }

    async getReview(id) {
        return this.get(`/api/reviews/${id}`);
    }

    async createReview(reviewData) {
        return this.post('/api/reviews', reviewData);
    }

    async updateReview(id, reviewData) {
        return this.put(`/api/reviews/${id}`, reviewData);
    }

    async deleteReview(id) {
        return this.delete(`/api/reviews/${id}`);
    }

    async getProjectReviews(projectId, params = {}) {
        return this.get(`/api/reviews/project/${projectId}`, params);
    }

    async getUserReviews(userId, params = {}) {
        return this.get(`/api/reviews/user/${userId}`, params);
    }

    async markReviewHelpful(id) {
        return this.post(`/api/reviews/${id}/helpful`);
    }

    async addReviewResponse(id, text) {
        return this.post(`/api/reviews/${id}/response`, { text });
    }

    // Purchases API
    async getPurchases(params = {}) {
        return this.get('/api/purchases', params);
    }

    async getPurchase(id) {
        return this.get(`/api/purchases/${id}`);
    }

    async createPurchase(purchaseData) {
        return this.post('/api/purchases', purchaseData);
    }

    async updatePurchase(id, purchaseData) {
        return this.put(`/api/purchases/${id}`, purchaseData);
    }

    async getUserPurchases(params = {}) {
        return this.get('/api/purchases/user', params);
    }

    async getUserSales(params = {}) {
        return this.get('/api/purchases/sales', params);
    }

    async getSalesStats(period = 'month') {
        return this.get('/api/purchases/sales/stats', { period });
    }

    async requestRefund(id, reason) {
        return this.post(`/api/purchases/${id}/refund`, { reason });
    }

    // Categories API
    async getCategories() {
        return this.get('/api/categories');
    }

    async getCategory(slug) {
        return this.get(`/api/categories/${slug}`);
    }

    async createCategory(categoryData) {
        return this.post('/api/categories', categoryData);
    }

    async updateCategory(id, categoryData) {
        return this.put(`/api/categories/${id}`, categoryData);
    }

    async deleteCategory(id) {
        return this.delete(`/api/categories/${id}`);
    }

    async getCategoryStats(slug) {
        return this.get(`/api/categories/${slug}/stats`);
    }

    // Upload API
    async uploadFile(file, type = 'main') {
        return this.uploadFile(file, type);
    }

    async getUploads(type = null) {
        const params = type ? { type } : {};
        return this.get('/api/upload', params);
    }

    async getFile(id) {
        return this.get(`/api/upload/${id}`);
    }

    async deleteFile(id) {
        return this.delete(`/api/upload/${id}`);
    }

    // Git API
    async cloneRepository(repoData) {
        return this.post('/api/git/clone', repoData);
    }

    async syncRepository(projectId) {
        return this.post(`/api/git/sync/${projectId}`);
    }

    async getRepositoryInfo(url) {
        return this.get('/api/git/info', { url });
    }

    async getRepositoryBranches(url) {
        return this.get('/api/git/branches', { url });
    }

    async getRepositoryCommits(url, branch = 'main') {
        return this.get('/api/git/commits', { url, branch });
    }

    async getRepositoryFiles(url, branch = 'main') {
        return this.get('/api/git/files', { url, branch });
    }

    // Admin API
    async getDashboard() {
        return this.get('/api/admin/dashboard');
    }

    async getStatistics() {
        return this.get('/api/admin/statistics');
    }

    async getAdminUsers(params = {}) {
        return this.get('/api/admin/users', params);
    }

    async getAdminUser(id) {
        return this.get(`/api/admin/users/${id}`);
    }

    async updateAdminUser(id, userData) {
        return this.put(`/api/admin/users/${id}`, userData);
    }

    async deleteAdminUser(id) {
        return this.delete(`/api/admin/users/${id}`);
    }

    async getAdminProjects(params = {}) {
        return this.get('/api/admin/projects', params);
    }

    async getAdminProject(id) {
        return this.get(`/api/admin/projects/${id}`);
    }

    async updateAdminProject(id, projectData) {
        return this.put(`/api/admin/projects/${id}`, projectData);
    }

    async deleteAdminProject(id) {
        return this.delete(`/api/admin/projects/${id}`);
    }

    async getAdminCategories() {
        return this.get('/api/admin/categories');
    }

    async getAdminCategory(id) {
        return this.get(`/api/admin/categories/${id}`);
    }

    async createAdminCategory(categoryData) {
        return this.post('/api/admin/categories', categoryData);
    }

    async updateAdminCategory(id, categoryData) {
        return this.put(`/api/admin/categories/${id}`, categoryData);
    }

    async deleteAdminCategory(id) {
        return this.delete(`/api/admin/categories/${id}`);
    }

    async getReports(params = {}) {
        return this.get('/api/admin/reports', params);
    }

    async getReport(id) {
        return this.get(`/api/admin/reports/${id}`);
    }

    async processReport(id, reportData) {
        return this.put(`/api/admin/reports/${id}`, reportData);
    }
}

// Create global API client instance
const api = new APIClient();

// Export for use in other files
window.api = api;
