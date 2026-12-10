/* ==========================================================================
   app.js — общие утилиты «Точка Кипения» (чистый JS-вариант)
   ========================================================================== */
'use strict';

const App = (() => {

  function toast(message, type = 'success') {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.toggle('toast-error', type === 'error');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatPrice(v) {
    return new Intl.NumberFormat('ru-RU').format(v) + ' ₽';
  }

  function formatDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    const months = ['января','февраля','марта','апреля','мая','июня',
                    'июля','августа','сентября','октября','ноября','декабря'];
    return `${Number(d)} ${months[Number(m) - 1]} ${y}`;
  }

  function plural(n, one, few, many) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }

  async function loadJson(path) {
    const r = await fetch(path);
    if (!r.ok) throw new Error('Не удалось загрузить ' + path);
    return r.json();
  }

  const storage = {
    get(key, fallback = []) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { console.error(e); return false; }
    }
  };

  /* Бургер-меню */
  function initBurger() {
    const btn = document.getElementById('burgerBtn');
    const nav = document.getElementById('mainNav');
    if (!btn || !nav) return;
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      nav.classList.toggle('mobile-open');
      document.body.classList.toggle('menu-open');
    });
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        btn.classList.remove('active');
        nav.classList.remove('mobile-open');
        document.body.classList.remove('menu-open');
      });
    });
  }

  /* Появление элементов при скролле */
  let fadeObserver = null;

  function initFadeIn() {
    if (!fadeObserver) {
      fadeObserver = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            fadeObserver.unobserve(e.target);
          }
        });
      }, { threshold: 0.12 });
    }
    document.querySelectorAll('.fade-in:not(.visible)').forEach(el => fadeObserver.observe(el));
  }

  /* Повторная инициализация после динамической вставки */
  function refreshFadeIn() { initFadeIn(); }

  /* Счётчики статистики */
  function initCounters() {
    const nums = document.querySelectorAll('.stat-number[data-target]');
    if (!nums.length) return;
    const animate = el => {
      const target = Number(el.dataset.target);
      const dur = 1600;
      const start = performance.now();
      const step = now => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    nums.forEach(n => io.observe(n));
  }

  /* Подсветка активного пункта меню (с учётом якорей) */
  function navLinks() {
    const nav = document.getElementById('mainNav') || document.querySelector('.nav');
    return nav ? [...nav.querySelectorAll('a')] : [];
  }

  function highlightNav() {
    const path = location.pathname.split('/').pop() || 'index.html';
    const hash = location.hash || '';
    const links = navLinks();
    links.forEach(l => l.classList.remove('active'));
    if (!links.length) return;

    /* 1. Якорь на текущей странице */
    if (hash) {
      const byAnchor = links.find(a => {
        const href = a.getAttribute('href') || '';
        const [file, frag] = href.split('#');
        const target = file || 'index.html';
        return target === path && ('#' + (frag || '')) === hash;
      });
      if (byAnchor) { byAnchor.classList.add('active'); return; }
    }

    /* 2. Обычная страница */
    const byPage = links.find(a => (a.getAttribute('href') || '') === path);
    if (byPage) byPage.classList.add('active');
  }

  /* Пересчёт при смене якоря */
  window.addEventListener('hashchange', highlightNav);

  /* Клик по якорной ссылке на той же странице */
  function initAnchorNav() {
    navLinks().forEach(link => {
      if ((link.getAttribute('href') || '').includes('#')) {
        link.addEventListener('click', () => setTimeout(highlightNav, 10));
      }
    });
  }

  function init() {
    highlightNav();
    initAnchorNav();
    initBurger();
    initFadeIn();
    initCounters();
  }

  document.addEventListener('DOMContentLoaded', init);

  return { toast, escapeHtml, formatPrice, formatDate, plural, loadJson, storage, refreshFadeIn };
})();
