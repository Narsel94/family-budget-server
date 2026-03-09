# Family Budget — Server

Бэкенд для Telegram Mini App учёта семейного бюджета.

## О проекте

Приложение позволяет семье совместно вести учёт доходов и расходов прямо в Telegram. Несколько участников могут добавлять транзакции, следить за бюджетом по категориям и смотреть аналитику.

## Цели

- Получить практический опыт разработки на NestJS
- Реализовать полноценный REST API с JWT-авторизацией через Telegram
- Развернуть продакшен-приложение на Railway + PostgreSQL

## Стек

- **NestJS 11** — фреймворк
- **TypeScript** — язык разработки
- **PostgreSQL** — база данных
- **Prisma 7** — ORM и миграции (с адаптером `@prisma/adapter-pg`)
- **JWT** — авторизация через Telegram initData (HMAC-SHA256)
- **class-validator + class-transformer** — валидация DTO
- **@nestjs/swagger** — документация API (OpenAPI 3)

## Структура модулей

```
src/
  auth/           — POST /auth/telegram → JWT
  family/         — CRUD семьи, invite-коды
  categories/     — категории (дефолтные + кастомные)
  transactions/   — транзакции + summary + isPrivate
  budgets/        — бюджеты по категориям на месяц
  prisma/         — PrismaService (@Global)
  common/
    guards/       — JwtAuthGuard
    decorators/   — @CurrentUser()
```

## API

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/auth/telegram` | Авторизация через Telegram initData |
| GET | `/families/me` | Моя семья и список участников |
| POST | `/families` | Создать семью |
| POST | `/families/join` | Вступить по invite-коду |
| POST | `/families/refresh-invite` | Обновить invite-код |
| GET | `/categories` | Список категорий семьи |
| POST | `/categories` | Создать категорию |
| PATCH | `/categories/:id` | Обновить категорию |
| DELETE | `/categories/:id` | Удалить категорию |
| GET | `/transactions` | Транзакции с пагинацией и фильтрами |
| POST | `/transactions` | Создать транзакцию |
| PATCH | `/transactions/:id` | Обновить транзакцию |
| DELETE | `/transactions/:id` | Удалить транзакцию |
| GET | `/transactions/summary` | Агрегация: доходы, расходы, баланс |
| GET | `/budgets?month=2026-03` | Бюджеты за месяц с суммой потраченного |
| POST | `/budgets` | Создать бюджет для категории |
| PATCH | `/budgets/:id` | Обновить сумму бюджета |
| DELETE | `/budgets/:id` | Удалить бюджет |

## Переменные окружения

```env
DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/budget
BOT_TOKEN=токен_от_BotFather
JWT_SECRET=случайная_строка_64_байта
```

## Скрипты

```bash
npm run start:dev        # разработка с hot-reload
npm run build            # сборка для продакшена
npm run prisma:migrate   # создать и применить миграцию
npm run prisma:generate  # регенерировать Prisma Client
npm run prisma:studio    # визуальный редактор БД
```

## Запуск локально

```bash
npm install
cp .env.example .env        # заполнить DATABASE_URL, BOT_TOKEN, JWT_SECRET
npm run prisma:migrate -- --name init
npm run start:dev
```

## Swagger

- UI: http://localhost:3000/api
- OpenAPI JSON (для генерации типов на фронте): http://localhost:3000/api/json

## Деплой

- Бэкенд: [Railway](https://railway.app)
- Фронт (отдельный репо): `family-budget-client`
