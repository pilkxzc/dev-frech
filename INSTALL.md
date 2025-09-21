# Встановлення Dev Frech

## 📋 Передумови

### 1. Встановлення Node.js
1. Перейдіть на [nodejs.org](https://nodejs.org/)
2. Завантажте LTS версію (рекомендовано 18.x або новіша)
3. Встановіть Node.js з налаштуваннями за замовчуванням
4. Перевірте встановлення:
```bash
node --version
npm --version
```

### 2. Встановлення MongoDB
#### Варіант A: MongoDB Community Server (локально)
1. Перейдіть на [mongodb.com](https://www.mongodb.com/try/download/community)
2. Завантажте MongoDB Community Server
3. Встановіть з налаштуваннями за замовчуванням
4. Запустіть MongoDB:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

#### Варіант B: MongoDB Atlas (хмарно)
1. Перейдіть на [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Створіть безкоштовний акаунт
3. Створіть кластер
4. Отримайте connection string

### 3. Встановлення Git
1. Перейдіть на [git-scm.com](https://git-scm.com/)
2. Завантажте та встановіть Git
3. Перевірте встановлення:
```bash
git --version
```

## 🚀 Встановлення проекту

### 1. Клонування репозиторію
```bash
git clone <repository-url>
cd dev-frech
```

### 2. Встановлення залежностей
```bash
npm install
```

### 3. Налаштування змінних середовища
Створіть файл `.env` в кореневій папці:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/devfrech
# Або для MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/devfrech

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

### 4. Запуск сервера
```bash
# Розробка (з auto-reload)
npm run dev

# Продакшн
npm start
```

### 5. Відкриття в браузері
Відкрийте `http://localhost:5000` в браузері

## 🔧 Налаштування для розробки

### 1. Створення адмін користувача
Після запуску сервера, створіть адмін користувача через API:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin",
    "email": "admin@devfrech.com",
    "password": "admin123",
    "userType": "admin"
  }'
```

### 2. Створення категорій
```bash
curl -X POST http://localhost:5000/api/admin/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Веб-розробка",
    "description": "Веб-додатки та сайти",
    "icon": "🌐",
    "color": "#ffffff"
  }'
```

## 🐳 Docker (альтернативний спосіб)

### 1. Створення Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

### 2. Створення docker-compose.yml
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/devfrech
    depends_on:
      - mongo

  mongo:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

### 3. Запуск з Docker
```bash
docker-compose up -d
```

## 🔍 Перевірка встановлення

### 1. Перевірка сервера
```bash
curl http://localhost:5000/api/health
```

Очікувана відповідь:
```json
{
  "status": "OK",
  "timestamp": "2025-01-22T00:00:00.000Z",
  "uptime": 123.456,
  "environment": "development"
}
```

### 2. Перевірка бази даних
```bash
# Підключення до MongoDB
mongo mongodb://localhost:27017/devfrech

# Перевірка колекцій
show collections
```

### 3. Перевірка frontend
Відкрийте `http://localhost:5000` в браузері та перевірте:
- Завантаження головної сторінки
- Роботу навігації
- Реєстрацію/вхід
- Створення проекту

## 🚨 Вирішення проблем

### Помилка "npm не розпізнається"
- Перевірте, чи встановлений Node.js
- Перезапустіть командний рядок
- Додайте Node.js до PATH

### Помилка підключення до MongoDB
- Перевірте, чи запущений MongoDB
- Перевірте connection string
- Перевірте налаштування файрволу

### Помилка "EADDRINUSE"
- Порт 5000 зайнятий
- Змініть PORT в .env файлі
- Або зупиніть процес, що використовує порт

### Помилка "MODULE_NOT_FOUND"
- Видаліть node_modules та package-lock.json
- Запустіть `npm install` знову

## 📞 Підтримка

Якщо у вас виникли проблеми з встановленням:
1. Перевірте версії Node.js та MongoDB
2. Перегляньте логи сервера
3. Створіть issue в GitHub репозиторії

---

**Успішного встановлення! 🚀**
