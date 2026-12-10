/* ==========================================================================
   about.js — страница «О нас»: команда и FAQ
   ========================================================================== */
'use strict';

(() => {

  const TEAM = [
    {
      name: 'Антонио Бьянки',
      role: 'Шеф-повар',
      desc: '15 лет опыта в ресторанах Мишлен',
      photo: 'images/team/1-chef.jpg'
    },
    {
      name: 'Анастасия Костюренко',
      role: 'Су-шеф',
      desc: 'Специалист по итальянской кухне',
      photo: 'images/team/2-sous-chef.jpg'
    },
    {
      name: 'Дмитрий Волков',
      role: 'Кондитер',
      desc: 'Автор уникальных десертов',
      photo: 'images/team/3-pastry.jpg'
    },
    {
      name: 'Елена Преображенская',
      role: 'Сомелье',
      desc: 'Эксперт по винным сочетаниям',
      photo: 'images/team/4-sommelier.jpg'
    }
  ];

  function teamCard(m) {
    return `
      <article class="team-card fade-in" ${m.role === 'Шеф-повар' ? 'data-chef="1" style="cursor:pointer"' : ''}>
        <div class="team-photo">
          <img src="${App.escapeHtml(m.photo)}" alt="${App.escapeHtml(m.name)}" loading="lazy">
        </div>
        <div class="team-card-body">
          <h3>${App.escapeHtml(m.name)}</h3>
          <div class="team-role">${App.escapeHtml(m.role)}</div>
          <p>${App.escapeHtml(m.desc)}</p>
        </div>
      </article>`;
  }

  function initFaq() {
    document.querySelectorAll('.faq-question').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
      });
    });
  }

  function init() {
    const grid = document.getElementById('teamGrid');
    if (grid) {
      grid.innerHTML = TEAM.map(teamCard).join('');
      App.refreshFadeIn();

      /* клик по карточке шефа — к его блоку */
      grid.querySelectorAll('[data-chef]').forEach(card => {
        card.addEventListener('click', () => {
          document.getElementById('chef')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }
    initFaq();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
