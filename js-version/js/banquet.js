/* ==========================================================================
   banquet.js — калькулятор стоимости банкета
   ========================================================================== */
'use strict';

(() => {

  const PRICE_PER_PERSON = {
    banquet: 2500,
    buffet: 1800,
    coffee: 900
  };

  const FORMAT_NAMES = {
    banquet: 'Банкет',
    buffet: 'Фуршет',
    coffee: 'Кофе-брейк'
  };

  const HALL_NAMES = {
    main: 'Основной зал',
    terrace: 'Терраса',
    vip: 'VIP-зал'
  };

  /* надбавка за зал, % */
  const HALL_RATE = { main: 0, terrace: 10, vip: 25 };

  /* что входит в каждый формат */
  const COMPOSITION = {
    banquet: {
      title: 'Банкет — что входит',
      note: 'Полноценное застолье за столами, 2–3 часа',
      items: [
        'Салат на выбор (3 варианта)',
        'Суп',
        'Горячее на выбор: мясо, рыба или птица',
        'Гарнир',
        'Десерт',
        'Напиток: морс, лимонад или вода',
        'Хлеб, масло',
        'Обслуживание официантами'
      ]
    },
    buffet: {
      title: 'Фуршет — что входит',
      note: 'Закуски на один укус, гости стоят, 1–1,5 часа',
      items: [
        'Канапе (3 вида)',
        'Тарталетки с начинкой',
        'Профитроли',
        'Сырная тарелка',
        'Фруктовая нарезка',
        'Овощные палочки с соусом',
        'Напитки: вино, вода, морс',
        'Посуда и салфетки'
      ]
    },
    coffee: {
      title: 'Кофе-брейк — что входит',
      note: 'Короткая пауза 15–30 минут',
      items: [
        'Кофе или чай (2 чашки)',
        'Круассан или печенье',
        'Фрукты',
        'Вода',
        'Сахар, сливки'
      ]
    }
  };

  const fmt = n => n.toLocaleString('ru-RU') + ' ₽';

  const $ = id => document.getElementById(id);

  /* ---------- Расчёт ---------- */
  const MAX_GUESTS = 100;
  const MIN_GUESTS = 5;

  function readForm() {
    const el = $('bnGuests');
    let guests = parseInt(el?.value, 10) || 0;

    /* жёстко держим в пределах 5–100 прямо при вводе */
    if (guests > MAX_GUESTS) {
      guests = MAX_GUESTS;
      if (el) el.value = MAX_GUESTS;
    }

    const formatEl = document.querySelector('input[name="bnFormat"]:checked');
    const format = formatEl ? formatEl.value : 'banquet';

    const hall = $('bnHall')?.value || 'main';

    const extras = [];
    document.querySelectorAll('#bnExtras input:checked').forEach(cb => {
      extras.push({
        key: cb.value,
        price: parseInt(cb.dataset.price, 10) || 0
      });
    });

    return { guests, format, hall, extras };
  }

  function calc({ guests, format, hall, extras }) {
    const perPerson = PRICE_PER_PERSON[format] || 0;
    const menuSum = perPerson * guests;
    const hallRate = HALL_RATE[hall] || 0;
    const hallSum = Math.round(menuSum * hallRate / 100);
    const extrasSum = extras.reduce((s, e) => s + e.price, 0);
    const total = menuSum + hallSum + extrasSum;

    return { perPerson, menuSum, hallRate, hallSum, extrasSum, total, guests };
  }

  /* ---------- Состав ---------- */
  function renderComposition(format) {
    const box = $('bnComposition');
    if (!box) return;

    const c = COMPOSITION[format];
    if (!c) { box.innerHTML = ''; return; }

    box.innerHTML = `
      <div class="bn-comp-card">
        <div class="bn-comp-head">
          <strong>${c.title}</strong>
          <span>${c.note}</span>
        </div>
        <ul class="bn-comp-list">
          ${c.items.map(i => `<li>${i}</li>`).join('')}
        </ul>
      </div>`;
  }

  /* ---------- Отрисовка ---------- */
  function render() {
    const form = readForm();
    const r = calc(form);
    const valid = form.guests >= 5;

    $('bnPerPerson').textContent = valid ? fmt(r.perPerson) : '—';
    $('bnGuestCount').textContent = valid ? form.guests + ' чел.' : '—';
    $('bnMenuSum').textContent = valid ? fmt(r.menuSum) : '—';
    $('bnHallSum').textContent = !valid
      ? '—'
      : (r.hallRate > 0 ? fmt(r.hallSum) + ' (' + r.hallRate + '%)' : 'без надбавки');

    const extrasRow = $('bnExtrasRow');
    if (valid && r.extrasSum > 0) {
      extrasRow.style.display = '';
      $('bnExtrasSum').textContent = fmt(r.extrasSum);
    } else {
      extrasRow.style.display = 'none';
    }

    /* состав выбранного формата */
    renderComposition(form.format);

    /* без гостей итог не считаем — показываем прочерк */
    $('bnTotal').textContent = valid ? fmt(r.total) : '—';

    const perPersonTotal = valid
      ? Math.round(r.total / form.guests).toLocaleString('ru-RU') + ' ₽ на человека'
      : '';
    $('bnPerPersonTotal').textContent = perPersonTotal;
  }

  /* ---------- Проверки ---------- */
  function validate() {
    const form = readForm();

    if (!form.guests || form.guests < 5) {
      return { ok: false, msg: 'Укажите количество гостей — от 5 человек' };
    }
    if (form.guests > 100) {
      return { ok: false, msg: 'Больше 100 гостей — позвоните нам напрямую' };
    }

    const dateVal = $('bnDate')?.value;
    if (!dateVal) {
      return { ok: false, msg: 'Выберите дату банкета' };
    }
    const chosen = new Date(dateVal + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (chosen < today) {
      return { ok: false, msg: 'Дата не может быть в прошлом' };
    }

    const name = $('bnName')?.value.trim();
    if (!name) {
      return { ok: false, msg: 'Впишите имя — мы должны знать, к кому обращаться' };
    }

    const phone = $('bnPhone')?.value.trim();
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      return { ok: false, msg: 'Укажите телефон для связи' };
    }

    return { ok: true };
  }

  /* ---------- Отправка заявки ---------- */
  function submit() {
    const check = validate();
    const note = $('bnNote');

    if (!check.ok) {
      note.textContent = check.msg;
      note.className = 'bn-note bn-note-error';
      return;
    }

    const form = readForm();
    const r = calc(form);

    const booking = {
      id: 'bn-' + Date.now().toString(36),
      type: 'banquet',
      name: $('bnName').value.trim(),
      phone: $('bnPhone').value.trim(),
      date: $('bnDate').value,
      guests: form.guests,
      format: FORMAT_NAMES[form.format],
      hall: HALL_NAMES[form.hall],
      extras: form.extras.map(e => e.key),
      total: r.total,
      status: 'Новая',
      created: new Date().toISOString()
    };

    try {
      const list = JSON.parse(localStorage.getItem('tk_bookings') || '[]');
      list.push(booking);
      localStorage.setItem('tk_bookings', JSON.stringify(list));

      note.textContent = 'Заявка отправлена. Итого: ' + fmt(r.total) +
        '. Мы позвоним в течение дня.';
      note.className = 'bn-note bn-note-ok';

      if (typeof App !== 'undefined' && App.toast) {
        App.toast('Заявка на банкет отправлена', 'success');
      }
    } catch (e) {
      note.textContent = 'Не удалось сохранить заявку. Попробуйте ещё раз.';
      note.className = 'bn-note bn-note-error';
    }
  }

  /* ---------- Подстановка из профиля ---------- */
  function fillFromProfile() {
    let session = null;
    try {
      session = JSON.parse(localStorage.getItem('tk_session') || 'null');
    } catch (e) { return; }
    if (!session || !session.login) return;

    let users = [];
    try {
      users = JSON.parse(localStorage.getItem('tk_users') || '[]');
    } catch (e) { return; }

    const me = users.find(u => u.login === session.login);
    if (!me) return;

    const nameEl = $('bnName');
    const phoneEl = $('bnPhone');

    if (nameEl && me.name) {
      nameEl.value = me.name;
      nameEl.readOnly = true;
      nameEl.classList.add('bn-locked');
      const hint = document.createElement('div');
      hint.className = 'banquet-hint';
      hint.textContent = 'Имя из профиля — менять не нужно.';
      nameEl.parentNode.appendChild(hint);
    }

    if (phoneEl && me.phone) {
      phoneEl.value = me.phone;
      phoneEl.readOnly = true;
      phoneEl.classList.add('bn-locked');
      const hint = document.createElement('div');
      hint.className = 'banquet-hint';
      hint.textContent = 'Телефон из профиля. В рабочей версии здесь проверка кодом из СМС.';
      phoneEl.parentNode.appendChild(hint);
    }
  }

  /* ---------- Запуск ---------- */
  function init() {
    if (!$('bnGuests')) return;

    fillFromProfile();

    /* дата — не раньше сегодня */
    const dateEl = $('bnDate');
    if (dateEl) {
      const today = new Date().toISOString().slice(0, 10);
      dateEl.min = today;
      if (!dateEl.value) dateEl.value = today;
    }

    /* считаем сразу и на любое изменение */
    ['bnGuests', 'bnHall', 'bnDate', 'bnName', 'bnPhone'].forEach(id => {
      $(id)?.addEventListener('input', render);
      $(id)?.addEventListener('change', render);
    });

    document.querySelectorAll('input[name="bnFormat"], #bnExtras input').forEach(el => {
      el.addEventListener('change', render);
    });

    $('bnSubmit')?.addEventListener('click', submit);

    render();
  }

  document.addEventListener('DOMContentLoaded', init);

  /* для тестов */
  if (typeof window !== 'undefined') {
    window.BanquetCalc = { calc, readForm, PRICE_PER_PERSON, HALL_RATE };
  }
})();
