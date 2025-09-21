# MongoDB Atlas Setup Instructions

## 🔗 Підключення до MongoDB Atlas

### 1. Отримайте connection string
Використовуйте цей connection string для підключення:
```
mongodb+srv://<db_username>:<db_password>@dew.0qc2oh2.mongodb.net/devfrech?retryWrites=true&w=majority&appName=dew
```

### 2. Замініть credentials
Замініть `<db_username>` та `<db_password>` на ваші реальні облікові дані:
```
mongodb+srv://your_username:your_password@dew.0qc2oh2.mongodb.net/devfrech?retryWrites=true&w=majority&appName=dew
```

### 3. Створіть .env файл
Створіть файл `.env` в кореневій папці проекту:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# Database - MongoDB Atlas
MONGODB_URI=mongodb+srv://your_username:your_password@dew.0qc2oh2.mongodb.net/devfrech?retryWrites=true&w=majority&appName=dew

# JWT
JWT_SECRET=dev-frech-super-secret-jwt-key-2025
JWT_EXPIRE=30d

# File Upload
MAX_FILE_SIZE=524288000
UPLOAD_PATH=./uploads

# Email Configuration (опціонально)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Stripe Configuration (опціонально)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### 4. Встановіть залежності
```bash
npm install
```

### 5. Запустіть сервер
```bash
# Windows
start.bat

# macOS/Linux
./start.sh

# Або вручну
npm start
```

## 🔧 Налаштування MongoDB Atlas

### 1. Створіть користувача бази даних
1. Увійдіть в MongoDB Atlas
2. Перейдіть в "Database Access"
3. Натисніть "Add New Database User"
4. Введіть username та password
5. Виберіть "Read and write to any database"
6. Натисніть "Add User"

### 2. Налаштуйте Network Access
1. Перейдіть в "Network Access"
2. Натисніть "Add IP Address"
3. Виберіть "Allow access from anywhere" (0.0.0.0/0)
4. Натисніть "Confirm"

### 3. Створіть базу даних
1. Перейдіть в "Database"
2. Натисніть "Create"
3. Виберіть "M0 Sandbox" (безкоштовний)
4. Введіть назву кластера: "dew"
5. Натисніть "Create"

## 🚀 Перевірка підключення

### 1. Запустіть сервер
```bash
npm start
```

### 2. Перевірте логи
Ви повинні побачити:
```
MongoDB Connected: dew-shard-00-00.0qc2oh2.mongodb.net
🚀 Server running on port 5000
```

### 3. Перевірте API
Відкрийте в браузері:
```
http://localhost:5000/api/health
```

## 🔍 Структура бази даних

Після першого запуску будуть створені наступні колекції:

- `users` - користувачі платформи
- `projects` - проекти/софт
- `reviews` - відгуки та рейтинги
- `purchases` - покупки
- `categories` - категорії проектів
- `files` - завантажені файли

## 🛠 Troubleshooting

### Помилка підключення
1. Перевірте правильність username/password
2. Перевірте Network Access налаштування
3. Перевірте connection string

### Помилка "MongoServerError: bad auth"
1. Перевірте username та password
2. Переконайтеся, що користувач має права на базу даних

### Помилка "MongoNetworkError"
1. Перевірте інтернет з'єднання
2. Перевірте Network Access налаштування в Atlas

## 📞 Підтримка

Якщо виникли проблеми:
1. Перевірте логи сервера
2. Перевірте налаштування в MongoDB Atlas
3. Створіть issue в GitHub репозиторії

---

**Успішного підключення! 🚀**
