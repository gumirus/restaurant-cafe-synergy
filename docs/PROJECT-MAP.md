# Карта проекта «Точка Кипения» (restaurant-cafe-synergy)

## Две реализации

| Реализация | Где | Стек | Порт |
|---|---|---|---|
| **PHP** (основная) | `backend/`, `frontend/` | PHP + MySQL | — |
| **JS** (для ПМ.09) | `js-version/` | Чистый JS + localStorage | 8098 |
| **standalone** (забракован) | `standalone/` | JS, ветка pm09-production | 8099 |

## Страницы PHP-версии (образец)

| Файл | Что | Аналог в JS |
|---|---|---|
| `frontend/index.php` | Главная: hero, фирменные, популярные, команда, бронь, отзывы, контакты | `index.html` |
| `frontend/about.php` | История, **шеф-повар**, команда, FAQ | `about.html` |
| `frontend/menu.php` | Меню с фильтрами | `menu.html` |
| `frontend/news.php` | 6 новостей + модалка | `news.html` |
| `frontend/promotions.php` | 6 акций | `promotions.html` |
| `frontend/contact.php` | Контакты + форма брони | `contact.html` |
| `frontend/cart.php` | Корзина (33 КБ) | `cart.html` |
| `frontend/profile.php` | Личный кабинет (37 КБ) | `profile.html` |
| `frontend/login.php` | Вход | `login.html` |
| `frontend/register.php` | Регистрация | модалка в `login.html` |
| `frontend/forgot_password.php` | Восстановление | `forgot.html` |
| `backend/admin/index.php` | **Админ-панель (96 КБ)** | `admin.html` ❗ НЕТ |

## Админ-панель (backend/admin/index.php)

Требует роль `admin` (шеф-повар). Разделы:

1. **Дашборд** — счётчики: clients, dishes, orders, bookings + лента активности
2. **Меню** — CRUD блюд
3. **Заказы** — все заказы, смена статуса
4. **Бронирования** — все брони, смена статуса
5. **Сотрудники** — список команды, добавление/удаление
6. **Клиенты** — зарегистрированные пользователи
7. **Акции** — CRUD акций
8. **Отзывы** — все отзывы, удаление
9. **Профиль админа** — редактирование

## Таблицы MySQL (PHP)

`users` (с полем `role`), `dishes`, `orders`, `order_items`, `bookings`, `reviews`, `team`, `promotions`, `order_feedback`, `booking_feedback`

## Ключи localStorage (JS-версия)

| Ключ | Что |
|---|---|
| `tk_session` | `{name, login}` — текущая сессия |
| `tk_users` | `[{name, login, password, phone, bio, avatar, role, created}]` |
| `tk_bookings` | `[{id, name, phone, date, time, guests, zone, comment}]` |
| `tk_orders` | `[{id, user, created, status, items[], total}]` |
| `tk_reviews` | `[{id, author, text, rating, date, dishId, dishName}]` |
| `tk_cart` | `[{id, name, price, image, qty}]` |

## Данные (JSON, статика)

| Файл | Что |
|---|---|
| `data/menu.json` | 5 категорий, 22 блюда + `team` (4 человека) |
| `data/reviews.json` | базовые отзывы |
| `data/news.json` | 6 новостей |

## Навигация

```
Главная | Меню | Новости | Акции | О нас | Отзывы | Контакты
```
Плюс в шапке: 🛒 корзина, «Войти» / имя пользователя.

## Команда (имена как в оригинале)

- **Антонио Бьянки** — Шеф-повар, 15 лет, Мишлен
- Анастасия Костюренко — Су-шеф, итальянская кухня
- Дмитрий Волков — Кондитер
- Елена Преображенская — Сомелье

## Процессы

| Что | Команда |
|---|---|
| Сервер JS-версии | `python3 -m http.server 8098 --bind 0.0.0.0` (cwd `js-version/`) |
| Проверка | `http://192.168.0.214:8098/` |
| Ветка | `develop-JavaScript` |
| Репозиторий | `github.com/gumirus/restaurant-cafe-synergy` |

## Правило

При любом вопросе о структуре сайта — сначала эта карта, потом код.
Не искать заново то, что здесь уже описано.
