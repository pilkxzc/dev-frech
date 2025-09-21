module.exports = {
    // Server Configuration
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: process.env.PORT || 5000,
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',

    // Database
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb+srv://<db_username>:<db_password>@dew.0qc2oh2.mongodb.net/devfrech?retryWrites=true&w=majority&appName=dew',

    // JWT
    JWT_SECRET: process.env.JWT_SECRET || 'dev-frech-super-secret-jwt-key-2025',
    JWT_EXPIRE: process.env.JWT_EXPIRE || '30d',

    // File Upload
    MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE) || 524288000, // 500MB
    UPLOAD_PATH: process.env.UPLOAD_PATH || './uploads',

    // Email Configuration
    EMAIL: {
        HOST: process.env.EMAIL_HOST || 'smtp.gmail.com',
        PORT: parseInt(process.env.EMAIL_PORT) || 587,
        USER: process.env.EMAIL_USER || '',
        PASS: process.env.EMAIL_PASS || '',
        FROM: process.env.EMAIL_FROM || 'Dev Frech <noreply@devfrech.com>'
    },

    // Payment Configuration
    STRIPE: {
        SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
        PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY || '',
        WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || ''
    },

    // Rate Limiting
    RATE_LIMIT: {
        WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
        MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
    },

    // Security
    BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS) || 12,
    SESSION_SECRET: process.env.SESSION_SECRET || 'dev-frech-session-secret-2025',

    // Git Integration
    GIT: {
        GITHUB: {
            CLIENT_ID: process.env.GITHUB_CLIENT_ID || '',
            CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET || ''
        },
        GITLAB: {
            CLIENT_ID: process.env.GITLAB_CLIENT_ID || '',
            CLIENT_SECRET: process.env.GITLAB_CLIENT_SECRET || ''
        }
    }
};
