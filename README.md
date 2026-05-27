# Система календаря мероприятий и онлайн-бронирования

Полноценный учебный проект для малого бизнеса: барбершопа, салона красоты, автосервиса или другой компании, которая публикует свободные временные слоты для записи клиентов.

## Стек

- Frontend: React, TypeScript, Redux Toolkit, Vite
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Инфраструктура: Docker Compose, pgAdmin

## Быстрый запуск

1. Скопировать переменные окружения:

```bash
cp .env.example apps/server/.env
```

2. Поднять PostgreSQL и pgAdmin:

```bash
docker compose up -d
```

3. Установить зависимости:

```bash
npm install
```

4. Применить миграции и заполнить демо-данные:

```bash
npm run db:generate
npm run db:migrate
```

5. Запустить backend:

```bash
npm run dev --workspace apps/server

```

6. В отдельном терминале запустить frontend:

```bash
npm run dev --workspace apps/client

```



Frontend: http://localhost:5173  
Backend API: http://localhost:4000/api  
pgAdmin: http://localhost:5050

Доступы pgAdmin:

- Email: `admin@booking.local`
- Password: `admin`

Демо-пользователи:

- Администратор: `admin@demo.local` / `password123`
- Клиент: `client@demo.local` / `password123`

## Основные возможности

- регистрация и вход по email/паролю;
- роли `CLIENT` и `ADMIN`;
- админ-панель для управления услугами, мастерами и временными слотами;
- клиентский календарь в режимах день, неделя и месяц;
- автоматическое бронирование свободного слота;
- просмотр активных бронирований.
