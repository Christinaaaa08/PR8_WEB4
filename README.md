# Практична робота №8 — TypeORM зв’язки, CRUD і міграції в NestJS

## Мета
Закріпити роботу з TypeORM у NestJS: створити сутності, налаштувати зв’язки між таблицями, зробити CRUD і використовувати міграції замість `synchronize`.

## Варіант
**Варіант 6: Будівельні матеріали.**

Сутності:
- `BuildingMaterialEntity` (`building_materials`) — основна сутність (матеріал).
- `WarehouseEntity` (`warehouses`) — склад, де лежить матеріал.
- `StandardEntity` (`standards`) — стандарти якості (ДСТУ/EN).
- `SafetySheetEntity` (`safety_sheets`) — паспорт безпеки матеріалу.

Зв’язки:
- `Warehouse 1:M BuildingMaterial` — один склад має багато матеріалів (`ON DELETE SET NULL`).
- `BuildingMaterial M:N Standard` — матеріал може відповідати кільком стандартам, стандарт може стосуватись кількох матеріалів (таблиця `material_standards`, `cascade: true`).
- `BuildingMaterial 1:1 SafetySheet` — у матеріалу один паспорт безпеки (`ON DELETE CASCADE`).

## Як запустити

1. Встановити залежності:

```bash
npm install
```

2. Створити `.env` з `.env.example` (якщо файлу ще немає).

3. Підняти PostgreSQL:

```bash
docker compose up -d
```

4. Зібрати проєкт і виконати міграції:

```bash
npm run migration:run
```

5. Запустити сервер:

```bash
npm run start:dev
```

Сервер запускається на `http://localhost:3000`.

Під час першого запуску, якщо таблиця матеріалів порожня, сервіс додає тестові склади, стандарти та матеріали.

## Міграції

У проєкті використовується міграція `CreateMaterialsCatalog1794933709513`, яка створює таблиці `warehouses`, `standards`, `building_materials`, `safety_sheets`, зв’язувальну таблицю `material_standards`, enum для одиниць виміру та зовнішні ключі.

Команди:

```bash
npm run migration:run
npm run migration:show
npm run migration:revert
```

## Що перевірялось

### 1. Запуск PostgreSQL у Docker
База піднялась у контейнері `building_materials_pr8_db`, порт `5432` відкритий.

![Docker + PostgreSQL](screenshots/docker-db.png)

### 2. Виконання міграції
Міграція створила таблиці та зв’язки в базі даних.

![Міграція](screenshots/migration-run.png)

### 3. Запуск NestJS
Сервер стартував, маршрути для `materials`, `warehouses`, `standards` зареєструвались. Також додались тестові дані.

![Запуск сервера](screenshots/startup.png)

### 4. Створення матеріалу та перегляд зв’язків
`POST /materials` створює матеріал і одразу прив’язує його до складу та стандартів (M:N). `GET /materials/:id` повертає матеріал разом зі складом, стандартами і паспортом безпеки.

![Створення і зв’язки](screenshots/create-relations.png)

### 5. Запити зі зв’язками
`GET /materials?standard=EN 520:2004` фільтрує матеріали по стандарту (M:N). `GET /warehouses/:id` повертає склад разом із його матеріалами (1:M).

![Запити зі зв’язками](screenshots/queries.png)

## Основні ендпоінти

- `GET /materials` — список матеріалів (пагінація, фільтри, пошук)
- `GET /materials/:id` — матеріал з усіма зв’язками
- `POST /materials` — створення матеріалу
- `PATCH /materials/:id` — оновлення
- `DELETE /materials/:id` — soft delete
- `PUT /materials/:id/safety-sheet` — створити/оновити паспорт безпеки (1:1)
- `GET /warehouses` / `GET /warehouses/:id` — склади та склад з матеріалами
- `GET /standards` — стандарти

## Висновок
У роботі зроблено NestJS API з PostgreSQL і TypeORM. Налаштовані зв’язки 1:M, M:N та 1:1, реалізовано CRUD і міграцію для створення структури БД. Запити повертають сутності разом з пов’язаними даними.