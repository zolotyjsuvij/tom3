/* ==========================================================================
   Хроніки Золотого Сувою · Том 3 · Модуль наборів зошитів (datasets.js)
   Підтримка всіх 6 робочих зошитів (А1–А3, Б1–Б3) + ?set=A2 з QR-кодів
   ========================================================================== */
(function () {
  'use strict';

  const SET_STORAGE_KEY = 'zs_tom3_active_set';
  const PROGRESS_PREFIX = 'zs_tom3_wb_gears_';

  const DATASETS = {
    A1: {
      id: 'A1',
      label: 'А1 · Пекарня (8–10)',
      title: 'Зошит А1 · Пекарня Борсука Бориса',
      riddle: 'Загадка Трьох Дзеркал',
      gears: [75, 80, 117, 133, 153, 170, 150],
      traces: [12, 8, 9, 7, 9, 8, 6]
    },
    A2: {
      id: 'A2',
      label: 'А2 · Майстерня (8–10)',
      title: 'Зошит А2 · Майстерня Бобра Гната',
      riddle: 'Загадка Мосту Бобра Гната',
      gears: [86, 94, 128, 144, 166, 200, 180],
      traces: [14, 13, 11, 9, 13, 2, 9]
    },
    A3: {
      id: 'A3',
      label: 'А3 · Крамниця (8–10)',
      title: 'Зошит А3 · Ярмаркова крамниця Білочки Асі',
      riddle: 'Загадка Ярмаркового Кошика',
      gears: [97, 107, 143, 163, 185, 235, 210],
      traces: [16, 8, 8, 10, 14, 10, 3]
    },
    B1: {
      id: 'B1',
      label: 'Б1 · Аудит пекарні (11–15+)',
      title: 'Зошит Б1 · Аудит пекарні Борсука',
      riddle: 'Загадка Трьох Дзеркал + Хеш 112',
      gears: [75, 80, 117, 133, 153, 170, 150],
      traces: [12, 8, 9, 7, 9, 8, 6]
    },
    B2: {
      id: 'B2',
      label: 'Б2 · Флот Степана (11–15+)',
      title: 'Зошит Б2 · Флот Кота-капітана Степана',
      riddle: 'Навігаційний Хеш Капітана (231)',
      gears: [139, 152, 234, 258, 298, 330, 300],
      traces: [13, 8, 9, 15, 19, 6, 3]
    },
    B3: {
      id: 'B3',
      label: 'Б3 · Дубовий Банк (11–15+)',
      title: 'Зошит Б3 · Таємні справи Дубового Банку',
      riddle: 'Криптографічний Шифр Сховища (368)',
      gears: [278, 284, 422, 492, 532, 588, 500],
      traces: [17, 14, 8, 15, 10, 21, 5]
    }
  };

  function getCurrentEpisode() {
    const sc = document.querySelector('script[src*="datasets.js"]');
    const ep = sc ? parseInt(sc.getAttribute('data-episode') || '1', 10) : 1;
    return (ep >= 1 && ep <= 7) ? ep : 1;
  }

  function getInitialSet() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qSet = (params.get('set') || '').toUpperCase().trim();
      if (DATASETS[qSet]) {
        localStorage.setItem(SET_STORAGE_KEY, qSet);
        return qSet;
      }
      const saved = (localStorage.getItem(SET_STORAGE_KEY) || '').toUpperCase().trim();
      if (DATASETS[saved]) return saved;
    } catch (e) {}
    return 'A1';
  }

  function loadSetMask(setId) {
    try {
      const v = parseInt(localStorage.getItem(PROGRESS_PREFIX + setId) || '0', 10);
      return isNaN(v) ? 0 : (v & 127);
    } catch (e) { return 0; }
  }

  function saveSetMask(setId, mask) {
    try { localStorage.setItem(PROGRESS_PREFIX + setId, String(mask & 127)); } catch (e) {}
  }

  function digitSum(n) {
    return String(Math.abs(Math.trunc(n))).split('').reduce((a, c) => a + Number(c), 0);
  }

  const EP = getCurrentEpisode();
  let activeSet = getInitialSet();

  function injectStyles() {
    if (document.getElementById('zs-datasets-style')) return;
    const style = document.createElement('style');
    style.id = 'zs-datasets-style';
    style.textContent = `
      .zs-set-bar {
        margin-top: 10px;
        padding: 7px 10px;
        background: rgba(255, 253, 247, 0.14);
        border: 1px solid rgba(232, 201, 135, 0.65);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        flex-wrap: wrap;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12.5px;
        color: #F3E5C3;
      }
      .zs-set-bar select {
        padding: 5px 10px;
        border-radius: 8px;
        border: 1px solid #E8C987;
        background: #FFFDF7;
        color: #1D150A;
        font-weight: 700;
        font-size: 12.5px;
        cursor: pointer;
      }
      .zs-wb-check-card {
        background: linear-gradient(135deg, #FFFDF7 0%, #FAF0D7 100%);
        border: 2px solid #C99A4B;
        border-radius: 13px;
        padding: 14px 15px;
        margin-bottom: 14px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      .zs-wb-check-card h4 {
        margin: 0 0 6px;
        font-size: 15px;
        color: #1E4D3B;
      }
      .zs-wb-check-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
        margin-top: 8px;
      }
      .zs-wb-check-row input {
        width: 145px;
        padding: 8px 10px;
        border-radius: 8px;
        border: 1.5px solid #C99A4B;
        font-size: 14px;
        font-weight: 700;
        background: #fff;
        color: #1D150A;
      }
      .zs-wb-check-row button {
        padding: 8px 14px;
        border-radius: 8px;
        border: none;
        background: #1E4D3B;
        color: #fff;
        font-weight: 700;
        font-size: 13px;
        cursor: pointer;
      }
      .zs-wb-check-row button:hover { filter: brightness(1.1); }
      .zs-wb-fb {
        margin-top: 8px;
        font-size: 13px;
        font-weight: 600;
      }
      .zs-wb-fb.ok { color: #1E6B47; }
      .zs-wb-fb.err { color: #A63A3A; }
      .zs-wb-gears {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 5px;
        margin-top: 10px;
      }
      @media (max-width: 560px) {
        .zs-wb-gears { grid-template-columns: repeat(4, 1fr); }
      }
      .zs-wb-gear {
        background: rgba(255,255,255,0.8);
        border: 1px dashed #C99A4B;
        border-radius: 8px;
        padding: 5px 3px;
        text-align: center;
        font-size: 11px;
        color: #6A5D4D;
      }
      .zs-wb-gear.on {
        background: #E5F6EC;
        border: 1.5px solid #1E6B47;
        color: #1E4D3B;
        font-weight: 800;
      }
      .zs-wb-gear b { display: block; font-size: 14px; margin-top: 1px; }
    `;
    document.head.appendChild(style);
  }

  function renderHeaderBar() {
    const header = document.querySelector('.header, .noble-header');
    if (!header || document.getElementById('zsSetBar')) return;

    const bar = document.createElement('div');
    bar.id = 'zsSetBar';
    bar.className = 'zs-set-bar';
    const opts = Object.values(DATASETS).map(ds =>
      `<option value="${ds.id}" ${ds.id === activeSet ? 'selected' : ''}>${ds.label}</option>`
    ).join('');
    bar.innerHTML = `
      <label for="zsSetSelect" style="font-weight:700;">📘 Мій зошит:</label>
      <select id="zsSetSelect" aria-label="Вибір робочого зошита">${opts}</select>
      <span id="zsSetHint" style="opacity:0.9;font-size:12px;">Перевірка шестерні у вкладці «Режим Зошита»</span>
    `;
    header.appendChild(bar);

    document.getElementById('zsSetSelect').addEventListener('change', function (e) {
      activeSet = e.target.value;
      try { localStorage.setItem(SET_STORAGE_KEY, activeSet); } catch (_) {}
      renderWorkbookVerifier();
    });
  }

  function renderWorkbookVerifier() {
    const wbPanel = document.getElementById('tab-workbook') || document.getElementById('tab2');
    if (!wbPanel) return;

    let box = document.getElementById('zsWbVerifierBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'zsWbVerifierBox';
      box.className = 'zs-wb-check-card';
      wbPanel.insertBefore(box, wbPanel.firstChild);
    }

    const ds = DATASETS[activeSet] || DATASETS.A1;
    const mask = loadSetMask(ds.id);
    const unlocked = Boolean(mask & (1 << (EP - 1)));
    const expectedGear = ds.gears[EP - 1];
    const expectedTrace = ds.traces[EP - 1];

    const gearsHtml = ds.gears.map((g, i) => {
      const on = Boolean(mask & (1 << i));
      return `<div class="zs-wb-gear ${on ? 'on' : ''}">Еп.${i + 1}<b>${on ? g : '🔒'}</b></div>`;
    }).join('');

    box.innerHTML = `
      <h4>🎯 Перевірка шестерні: ${ds.title} (Епізод ${EP})</h4>
      <div style="font-size:12.5px;color:#5A4B38;">
        Введи підсумок своїх Залізних Терезів (Активи = Пасиви) за Епізод ${EP} із твого паперового зошита <strong>${ds.id}</strong> — система миттєво перевірить число без підказок наперед!
      </div>
      <div class="zs-wb-check-row">
        <input type="number" id="zsWbGearInput" placeholder="Твій підсумок..." value="${unlocked ? expectedGear : ''}">
        <button type="button" id="zsWbGearBtn">✅ Перевірити Епізод ${EP}</button>
      </div>
      <div id="zsWbGearFb" class="zs-wb-fb ${unlocked ? 'ok' : ''}">
        ${unlocked ? `✅ Шестерню Епізоду ${EP} для зошита ${ds.id} підтверджено: <strong>${expectedGear}</strong> (Слід цифр: ${expectedTrace})!` : ''}
      </div>
      <div class="zs-wb-gears">${gearsHtml}</div>
      ${EP === 7 ? `<div style="margin-top:8px;font-size:12px;color:#1E4D3B;">🏆 Фінальна перевірка цього зошита на стор. 19: <strong>${ds.riddle}</strong></div>` : ''}
    `;

    document.getElementById('zsWbGearBtn').addEventListener('click', function () {
      const val = parseInt(document.getElementById('zsWbGearInput').value, 10);
      const fb = document.getElementById('zsWbGearFb');
      if (isNaN(val) || val <= 0) {
        fb.className = 'zs-wb-fb err';
        fb.textContent = 'Введи додатне число — підсумок обох шальок із твого зошита.';
        return;
      }
      if (val === expectedGear) {
        const newMask = loadSetMask(ds.id) | (1 << (EP - 1));
        saveSetMask(ds.id, newMask);
        fb.className = 'zs-wb-fb ok';
        fb.innerHTML = `✅ Чудово! Шестерня Епізоду ${EP} (${ds.id}) підтверджена: <strong>${expectedGear}</strong> (Слід цифр: ${expectedTrace}). Запиши в Посвідчення!`;
        renderWorkbookVerifier();
      } else {
        const userTrace = digitSum(val);
        fb.className = 'zs-wb-fb err';
        fb.textContent = `Поки не збігається з набором ${ds.id} (у твого числа ${val} сума цифр = ${userTrace}, а потрібний «Слід цифр» у зошиті — ${expectedTrace}). Перевір рівність обох шальок!`;
      }
    });
  }

  function boot() {
    injectStyles();
    renderHeaderBar();
    renderWorkbookVerifier();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
