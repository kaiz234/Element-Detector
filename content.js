(() => {
  const ALLOWED_DOMAINS = ['bac.edu.my', 'iact.edu.my', 'www.giveback.my', 'www.hrdacademy.asia', 'www.veritas.edu.my', 'www.reliance.edu.my', 'www.unimy.edu.my', 'www.baccollege.edu.my', 'www.courseadvisor.asia'];
  const host = location.hostname;
  const domain = ALLOWED_DOMAINS.find(d => host.includes(d));
  if (!domain) return;

  if (!document.body) {
    document.addEventListener('DOMContentLoaded', main);
  } else {
    main();
  }

  function main() {
    chrome.storage.local.get('sehlEnabled', ({ sehlEnabled = {} }) => {
      if (sehlEnabled[domain] === false) return;

      /* -----------------------------
        Floating Button
      ----------------------------- */
      const btn = document.createElement('div');
      btn.id = 'sehl-float-btn';
      btn.textContent = '🔍';
      document.body.appendChild(btn);

      /* -----------------------------
        Panel
      ----------------------------- */
      const panel = document.createElement('div');
      panel.id = 'sehl-panel';
      panel.innerHTML = `
        <div class="sehl-header">
          <span>Site Element Helper List</span>
          <div>
            <button id="sehl-close">×</button>
          </div>
        </div>

        <div class="sehl-section" data-open="true">
          <h4>📩 Contact Form 7</h4>
          <div class="sehl-body" id="cf7"></div>
        </div>

        <div class="sehl-section" data-open="true">
          <h4>📄 Page Information</h4>
          <div class="sehl-body" id="pageinfo"></div>
        </div>

        <div class="sehl-section" data-open="true">
          <h4>📌 NCC / Enquire Now</h4>
          <div class="sehl-body" id="enquire"></div>
        </div>
      `;
      document.body.appendChild(panel);

      /* -----------------------------
        Styles
      ----------------------------- */
      const style = document.createElement('style');
      style.textContent = `
        /* Floating button */
        #sehl-float-btn {
          position: fixed;
          top: 120px;
          right: 20px;
          z-index: 9999;
          background: #007bff;
          color: #fff;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 20px;
          cursor: pointer;
          box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        }

        /* Panel */
        #sehl-panel {
          position: fixed;
          top: 70px;
          right: 20px;
          width: 500px;
          max-height: 80vh;
          background: #fff;
          border: 1px solid #ccc;
          box-shadow: 0 2px 15px rgba(0,0,0,0.2);
          z-index: 9999;
          overflow-y: auto;
          font-family: Arial, sans-serif;
          display: none;
        }

        #sehl-panel.open { display: block; margin: 2rem 0 0;}

        .sehl-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #007bff;
          color: #fdb913;
          padding: 5px 10px;
        }

        .sehl-section { border-top: 1px solid #eee; }
        .sehl-section h4 { margin: 0; padding: 5px 10px; cursor: pointer; background: #f4f4f4; }
        .sehl-body { padding: 5px 10px; }

        /* Rows inside our panel only */
        #enquire .row {
          display: flex !important;
          justify-content: space-between !important;
          align-items: center !important;
        }

        /* Remove site CSS interference for children */
        #enquire .row > * {
          flex-shrink: 0 !important;
          width: auto !important;
        }

        .row.clickable { padding: 3px 0; cursor: pointer; border-bottom: 1px dashed #eee; }
        .row.clickable:hover { background: #e0f0ff; }
        .sehl-highlight { outline: 2px solid red; transition: outline 0.3s; }
        .sehl-copy { margin-left: 5px; cursor: pointer; }
      `;
      document.head.appendChild(style);

      /* -----------------------------
        Actions
      ----------------------------- */
      btn.onclick = () => panel.classList.toggle('open');
      panel.querySelector('#sehl-close').onclick = () => panel.classList.remove('open');

      panel.querySelectorAll('.sehl-section h4').forEach(h => {
        h.onclick = () => {
          const s = h.parentElement;
          s.dataset.open = s.dataset.open === 'true' ? 'false' : 'true';
        };
      });

      /* -----------------------------
        Copy Helper
      ----------------------------- */
      const copyBtn = val => `<button class="sehl-copy" data-copy="${val}">📋</button>`;
      panel.addEventListener('click', e => {
        if (e.target.classList.contains('sehl-copy')) {
          navigator.clipboard.writeText(e.target.dataset.copy);
          e.target.textContent = '✓';
          setTimeout(() => (e.target.textContent = '📋'), 800);
        }
      });

      /* -----------------------------
        Scan: CF7
      ----------------------------- */
      function scanCF7() {
        const c = panel.querySelector('#cf7');
        if (c.dataset.scanned) return;

        const form = document.querySelector('form[action*="wpcf7-f"]');
        if (!form) {
          c.textContent = 'N/A';
          c.dataset.scanned = 'true';
          return;
        }

        const id = form.action.match(/wpcf7-f(\d+)/)?.[1];
        if (!id) {
          c.textContent = 'N/A';
          c.dataset.scanned = 'true';
          return;
        }

        c.innerHTML = `
          <div class="row">Form ID: ${id} ${copyBtn(id)}</div>
          <div class="row">
            <a href="${location.origin}/wp-admin/admin.php?page=wpcf7&post=${id}&action=edit" target="_blank">
              Open Admin
            </a>
          </div>
        `;
        c.dataset.scanned = 'true';
      }

      /* -----------------------------
        Scan: Page Info
      ----------------------------- */
      function scanPageInfo() {
        const c = panel.querySelector('#pageinfo');
        if (c.dataset.scanned) return;

        const fields = [
          ['Page Type', '#pageType', 'data-page-type'],
          ['Course', '.is-course-data', 'data-is-course'],
          ['Area', '.is-course-area', 'data-is-area'],
          ['LOS', '.is-course-los', 'data-is-los'],
          ['Entity', '.is-entity-data', 'data-is-entity'],
          ['Event', '.is-event-name', 'data-is-event-name'],
          ['Date', '.is-event-date', 'data-is-event-date'],
          ['Time', '.is-event-time', 'data-is-event-time'],
          ['Location', '.is-event-location', 'data-is-event-location'],
          ['Organisation', '.is-event-organisation', 'data-is-event-organisation'],
          ['Thank You CE Page', '.is-thank-you-page-ce', 'data-is-event-name'],
          ['Thank You Event Page', '.is-thank-you-page-event', 'data-is-event-name']
        ];

        fields.forEach(([label, sel, attr]) => {
          const el = document.querySelector(sel);
          const val = el?.getAttribute(attr) || 'N/A';
          c.innerHTML += `<div class="row">${label}: ${val} ${val !== 'N/A' ? copyBtn(val) : ''}</div>`;
        });

        c.dataset.scanned = 'true';
      }

      /* -----------------------------
        Scan: NCC + Enquire
      ----------------------------- */
      function scanEnquire() {
        const c = panel.querySelector('#enquire');
        if (c.dataset.scanned) return;

        c.innerHTML = ''; // Clear old content

        const items = [
          { cls: 'ncc-enquire-now', label: 'NCC' },
          { cls: 'ncc-book-appointment', label: 'NCC' }
        ];

        items.forEach(({ cls, label }) => {
          const elements = document.querySelectorAll(`.${cls}`);
          if (!elements.length) return;

          elements.forEach((el, idx) => {
            const row = document.createElement('div');
            row.className = 'row sehl-table-row';

            // Left cell: number + class
            const left = document.createElement('div');
            left.className = 'sehl-table-cell left';
            left.textContent = `${idx + 1}. ${cls}`;

            // Right cell: NCC button
            const right = document.createElement('div');
            right.className = 'sehl-table-cell right';
            const btn = document.createElement('button');
            btn.textContent = label;
            btn.className = 'ncc-btn';

            // Click scroll + highlight
            row.onclick = btn.onclick = () => {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              el.classList.add('sehl-highlight');
              setTimeout(() => el.classList.remove('sehl-highlight'), 1500);
            };

            right.appendChild(btn);
            row.appendChild(left);
            row.appendChild(right);
            c.appendChild(row);
          });
        });

        if (!c.children.length) {
          c.textContent = 'No NCC or Enquire sections detected';
        }

        c.dataset.scanned = 'true';
      }

      /* -----------------------------
        Observe
      ----------------------------- */
      const refresh = () => {
        scanCF7();
        scanPageInfo();
        scanEnquire();
      };

      const target = document.querySelector('#content') || document.body;
      new MutationObserver(debounce(refresh, 300))
        .observe(target, { childList: true, subtree: true });

      refresh();
    });
  }

  function debounce(fn, wait) {
    let t;
    return () => {
      clearTimeout(t);
      t = setTimeout(fn, wait);
    };
  }
})();
