/* ==========================================================================
   main.js — главная страница «Точка Кипения» (чистый JS)
   ========================================================================== */
'use strict';

(() => {

  let menuData = null;

  /* Карточка блюда */
  function dishCard(d) {
    return `
      <article class="dish-card fade-in" data-id="${d.id}">
        <img class="dish-card-image" src="${App.escapeHtml(d.image)}" alt="${App.escapeHtml(d.name)}" loading="lazy">
        <div class="dish-card-body">
          <h3>${App.escapeHtml(d.name)}</h3>
          <p>${App.escapeHtml(d.description)}</p>
          <div class="dish-card-footer">
            <span class="price">${App.formatPrice(d.price)}</span>
            <span class="weight">${App.escapeHtml(d.weight)}</span>
          </div>
        </div>
      </article>`;
  }

  /* Фирменные блюда */
  function renderSpecials(dishes) {
    const grid = document.getElementById('specialsGrid');
    if (!grid) return;
    const featured = dishes.filter(d => d.featured).slice(0, 3);
    grid.innerHTML = featured.map(dishCard).join('');
  }

  /* Популярные блюда */
  function renderPopular(dishes) {
    const grid = document.getElementById('popularDishes');
    if (!grid) return;
    grid.innerHTML = dishes.slice(0, 6).map(dishCard).join('');
  }

  /* Команда */
  function renderTeam(team) {
    const grid = document.getElementById('teamGrid');
    if (!grid) return;
    grid.innerHTML = team.map(m => {
      const isChef = /шеф/i.test(m.role);
      return `
      <div class="team-card fade-in${isChef ? ' team-card-link' : ''}"
           ${isChef ? 'data-chef="1" title="Открыть страницу шефа"' : ''}>
        <div class="team-photo"><img src="${App.escapeHtml(m.photo)}" alt="${App.escapeHtml(m.name)}" loading="lazy"></div>
        <h3>${App.escapeHtml(m.name)}</h3>
        <p class="team-role">${App.escapeHtml(m.role)}</p>
        <p class="team-exp">${App.escapeHtml(m.experience)}</p>
        ${isChef ? '<span class="team-more">О шефе →</span>' : ''}
      </div>`;
    }).join('');

    /* Клик по шефу — на его страницу */
    grid.querySelectorAll('[data-chef]').forEach(card => {
      card.addEventListener('click', () => {
        location.href = 'about.html#chef';
      });
    });
  }

  /* ---------- Бронирование ---------- */
  const BOOKINGS_KEY = 'tk_bookings';

  function setMinDate() {
    const el = document.getElementById('bookingDate');
    if (!el) return;
    const today = new Date().toISOString().split('T')[0];
    el.min = today;
    if (!el.value) el.value = today;
  }

  function fieldError(input, message) {
    const field = input.closest('.field');
    if (!field) return;
    const err = field.querySelector('.field-error');
    field.classList.toggle('has-error', !!message);
    if (err && message) err.textContent = message;
  }

  function validateBooking() {
    let ok = true;
    const name = document.getElementById('guestName');
    const phone = document.getElementById('guestPhone');
    const date = document.getElementById('bookingDate');
    const time = document.getElementById('bookingTime');
    const guests = document.getElementById('guestCount');

    [name, phone, date, time, guests].forEach(i => fieldError(i, ''));

    if (name.value.trim().length < 2) { fieldError(name, 'Укажите имя'); ok = false; }
    if (phone.value.replace(/\D/g, '').length < 10) { fieldError(phone, 'Не менее 10 цифр'); ok = false; }
    if (!date.value || date.value < new Date().toISOString().split('T')[0]) {
      fieldError(date, 'Дата не может быть в прошлом'); ok = false;
    }
    if (!time.value) { fieldError(time, 'Выберите время'); ok = false; }
    const g = Number(guests.value);
    if (!g || g < 1 || g > 20) { fieldError(guests, 'От 1 до 20 гостей'); ok = false; }
    return ok;
  }

  function renderBookings() {
    const box = document.getElementById('bookingsList');
    if (!box) return;
    const list = App.storage.get(BOOKINGS_KEY, []);
    if (!list.length) { box.innerHTML = ''; return; }

    const zones = { dining: 'Основной зал', terrace: 'Терраса', vip: 'VIP-зона' };
    box.innerHTML = list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map(b => `
      <div class="booking-row" data-id="${b.id}">
        <div>
          <strong>${App.formatDate(b.date)}, ${b.time}</strong>
          <div class="booking-sub">${b.guests} ${App.plural(b.guests,'гость','гостя','гостей')} · ${zones[b.zone] || b.zone} · ${App.escapeHtml(b.name)}</div>
        </div>
        <button type="button" class="btn-remove" data-id="${b.id}">Отменить</button>
      </div>`).join('');

    box.querySelectorAll('.btn-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!confirm('Отменить бронирование?')) return;
        const left = App.storage.get(BOOKINGS_KEY, []).filter(x => x.id !== Number(btn.dataset.id));
        App.storage.set(BOOKINGS_KEY, left);
        renderBookings();
        App.toast('Бронирование отменено');
      });
    });
  }

  function initBooking() {
    const form = document.getElementById('bookingForm');
    if (!form) return;
    setMinDate();

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateBooking()) { App.toast('Проверьте выделенные поля', 'error'); return; }

      const booking = {
        id: Date.now(),
        name: document.getElementById('guestName').value.trim(),
        phone: document.getElementById('guestPhone').value.trim(),
        date: document.getElementById('bookingDate').value,
        time: document.getElementById('bookingTime').value,
        guests: Number(document.getElementById('guestCount').value),
        zone: document.getElementById('zoneSelect').value
      };

      const list = App.storage.get(BOOKINGS_KEY, []);
      App.storage.set(BOOKINGS_KEY, [...list, booking]);
      form.reset();
      setMinDate();
      renderBookings();
      App.toast('Столик забронирован! Ждём вас в «Точке Кипения»');
    });

    form.querySelectorAll('input, select').forEach(i =>
      i.addEventListener('input', () => fieldError(i, '')));

    renderBookings();
  }

  /* ---------- Запуск ---------- */
  async function init() {
    try {
      menuData = await App.loadJson('data/menu.json');
      renderSpecials(menuData.dishes);
      renderPopular(menuData.dishes);
      renderTeam(menuData.team || []);
      App.refreshFadeIn();
      App.bindDishCards(document.getElementById('specialsGrid'), menuData.dishes);
      App.bindDishCards(document.getElementById('popularDishes'), menuData.dishes);
      App.bindTeamCards(document.getElementById('teamGrid'), menuData.team || []);
    } catch (err) {
      console.error('Не удалось загрузить данные:', err);
    }
    initBooking();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
