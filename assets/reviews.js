// Stockhaven reviews. Loaded by index.html (product rating on product cards and product screens, store rating on
// the store page) and by reviews.html (the reviews page for one product or for a whole store).
const NexoraReviews = (() => {
  const BASE = 'api/index.php?action=';
  let summary = { products: {}, stores: {} };
  let loading = null;
  const state = { store: '', product: '', name: '', stars: 0, sort: 'helpful', data: null, rateCode: '' };
  const $ = id => document.getElementById(id);

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const keyOf = name => String(name || '').trim().toLowerCase();
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  const starText = avg => { const n = Math.max(0, Math.min(5, Math.round(Number(avg) || 0))); return '★'.repeat(n) + '☆'.repeat(5 - n); };
  // A product's reviews are stored under its permanent ID. Products without one use their name.
  const refOf = p => (p && p.pid) ? 'pid:' + p.pid : 'name:' + keyOf(p && p.name);
  // The server stores store emails in lower case. Match that, so a store with capitals still finds its reviews.
  const storeKey = e => String(e || '').trim().toLowerCase();
  // Older orders may have saved a review under the product name, before the product had an ID. Use whichever key has reviews.
  // Same rule as the server: the product name in lowercase, without a " x2" quantity.
  const refFor = (storeEmail, p) => 'name:' + keyOf(p && p.name).replace(/\s+x\d+$/, '');

  async function api(action, options = {}) {
    let url = BASE + action;
    if (options.params) url += '&' + new URLSearchParams(options.params).toString();
    let response;
    try {
      response = await fetch(url, {
        method: options.method || 'GET',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
    } catch (e) {
      throw new Error('Cannot reach the Stockhaven server. Check your connection and try again.');
    }
    let data = {};
    try { data = await response.json(); } catch (e) {}
    if (!response.ok) throw new Error(data.error || ('Request failed (' + response.status + ').'));
    return data;
  }

  function voterId() {
    let v = null;
    try { v = localStorage.getItem('nexora_voter'); } catch (e) {}
    if (!v) {
      v = Math.random().toString(36).slice(2) + Date.now().toString(36);
      try { localStorage.setItem('nexora_voter', v); } catch (e) {}
    }
    return v;
  }

  function applyTheme() {
    let dark = false;
    try { dark = localStorage.getItem('nexora_theme') === 'dark'; } catch (e) {}
    document.body.classList.toggle('dark', dark);
  }

  function dateText(s) {
    const d = new Date(String(s).replace(' ', 'T') + 'Z');
    return isNaN(d) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function load() {
    if (!loading) {
      loading = api('reviews_summary')
        .then(d => { summary = d || summary; return summary; })
        .catch(() => summary);
    }
    return loading;
  }

  function productUrl(storeEmail, p) {
    return 'reviews.html?store=' + encodeURIComponent(storeKey(storeEmail)) +
      '&product=' + encodeURIComponent(refFor(storeEmail, p)) +
      '&name=' + encodeURIComponent((p && p.name) || '');
  }
  function storeUrl(storeEmail) {
    return 'reviews.html?store=' + encodeURIComponent(storeKey(storeEmail));
  }

  // Product rating: shown on product cards and on the product screen. Only this product's reviews.
  // On a product card the chip is small: stars, average and count. On the product screen it also says "See reviews".
  function badge(storeEmail, p, opts = {}) {
    const s = summary.products[storeKey(storeEmail) + '|' + refFor(storeEmail, p)];
    const href = esc(productUrl(storeEmail, p));
    if (!s) return `<a class="rv-badge rv-none" href="${href}" onclick="event.stopPropagation()">No reviews yet</a>`;
    const more = opts.full ? `<span class="rv-link">See reviews →</span>` : '';
    return `<a class="rv-badge" href="${href}" onclick="event.stopPropagation()"><span class="rv-stars">★</span><b>${s.avg}</b><span class="rv-muted">(${s.count})</span>${more}</a>`;
  }

  // Store rating card: the combined average and total reviews of all the store's products. Shown on the store page.
  function storeBadge(storeEmail) {
    const s = summary.stores[storeKey(storeEmail)];
    const href = esc(storeUrl(storeEmail));
    if (!s) return `<a class="rv-store-card rv-none" href="${href}"><div class="rv-store-avg"><b>–</b><span class="rv-muted">No reviews yet</span></div><div class=\"rv-store-info\"><b>Store rating</b><span class=\"rv-muted\">Customers can rate after an order</span><span class=\"rv-link\">See all reviews →</span></div></a>`;
    return `<a class="rv-store-card" href="${href}">` +
      `<div class="rv-store-avg"><b>${s.avg}</b><span class="rv-stars">${starText(s.avg)}</span><span class="rv-muted">${plural(s.count, 'review')}</span></div>` +
      `<div class="rv-store-info"><b>Store rating</b><span class="rv-muted">Combined from all products</span><span class="rv-link">See all reviews →</span></div>` +
      `</a>`;
  }

  // ----- Reviews page -----
  function init() {
    applyTheme();
    const q = new URLSearchParams(location.search);
    state.store = (q.get('store') || '').toLowerCase();
    state.product = q.get('product') || '';
    state.name = q.get('name') || '';
    state.rateCode = q.get('rate') || '';
    state.focus = q.get('focus') || '';

    $('rvChips').addEventListener('click', e => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      state.stars = Number(b.dataset.filter);
      loadList();
    });
    $('rvSummary').addEventListener('click', e => {
      const b = e.target.closest('[data-stars]');
      if (!b) return;
      const n = Number(b.dataset.stars);
      state.stars = state.stars === n ? 0 : n;
      loadList();
    });
    $('rvList').addEventListener('click', e => {
      const rep = e.target.closest('[data-report]');
      if (rep) { report(Number(rep.dataset.report), rep); return; }
      const b = e.target.closest('[data-vote]');
      if (!b) return;
      vote(Number(b.dataset.id), b.dataset.vote);
    });
    $('rvSort').addEventListener('change', e => { state.sort = e.target.value; loadList(); });

    if (state.rateCode) drawRate(state.rateCode);
    if (state.store) loadList();
    else if (!state.rateCode) $('rvSummary').innerHTML = '<p class="rv-empty">Open a store or product to see its reviews.</p>';
  }

  async function loadList() {
    try {
      const params = { store: state.store, sort: state.sort, stars: String(state.stars), voter: voterId() };
      if (state.product) { params.product = state.product; params.name = state.name; }
      state.data = await api('reviews_list', { params });
    } catch (e) {
      $('rvSummary').innerHTML = `<p class="rv-empty">${esc(e.message)}</p>`;
      return;
    }
    drawHeader();
    drawChips();
    drawList();
  }

  function drawHeader() {
    const d = state.data;
    let head;
    if (d.product) {
      $('rvTitle').textContent = d.product.name;
      head = `<p class="rv-muted rv-small">Product rating from ${esc(d.store.name)}</p>`;
    } else {
      $('rvTitle').textContent = d.store.name;
      const logo = d.store.logo ? `background-image:url('${esc(d.store.logo)}')` : '';
      head = `<div class="rv-storehead"><span class="rv-logo" style="${logo}">${logo ? '' : esc((d.store.name || 'S').charAt(0))}</span>` +
        `<div><b>${esc(d.store.name)}</b><div class="rv-muted rv-small">Combined rating from all products</div></div></div>`;
    }
    const bars = [5, 4, 3, 2, 1].map(n => {
      const c = d.breakdown[n] || 0;
      const pct = d.count ? Math.round(c / d.count * 100) : 0;
      return `<button type="button" class="rv-bar${state.stars === n ? ' on' : ''}" data-stars="${n}" aria-label="${n} stars, ${c} reviews">` +
        `<span>${n}</span><span class="track"><span class="fill" style="width:${pct}%"></span></span><span class="n">${c}</span></button>`;
    }).join('');
    $('rvSummary').innerHTML = head +
      `<div class="rv-summary"><div class="rv-big">` +
      `<div class="avg">${d.count ? d.avg : '–'}</div>` +
      `<div class="rv-stars">${starText(d.avg)}</div>` +
      `<div class="rv-muted rv-small">${plural(d.count, 'review')}</div></div>` +
      `<div class="rv-bars">${bars}</div></div>`;
  }

  function drawChips() {
    const d = state.data;
    const chip = (label, n, val) => `<button type="button" class="rv-chip${state.stars === val ? ' on' : ''}" data-filter="${val}">${label} <small>${n}</small></button>`;
    $('rvChips').innerHTML = chip('All', d.count, 0) +
      [5, 4, 3, 2, 1].filter(n => d.breakdown[n]).map(n => chip(n + ' ★', d.breakdown[n], n)).join('');
  }

  function drawList() {
    const d = state.data;
    $('rvShowing').textContent = state.stars
      ? `${plural(d.reviews.length, 'review')} with ${state.stars} stars`
      : `${plural(d.reviews.length, 'review')} shown`;
    if (!d.reviews.length) {
      $('rvList').innerHTML = '<p class="rv-empty">No reviews for this filter yet.</p>';
      return;
    }
    $('rvList').innerHTML = d.reviews.map(reviewHtml).join('');
    if (state.focus) {
      const el = document.getElementById('rv-' + state.focus);
      state.focus = '';
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function reviewHtml(r) {
    const d = state.data;
    const forProduct = d.product ? '' : `<div class="rv-small"><b>${esc(r.productName)}</b></div>`;
    const yes = `<button type="button" class="rv-vote${r.mine === 'yes' ? ' on' : ''}" data-vote="yes" data-id="${r.id}">Yes</button>`;
    const no = `<button type="button" class="rv-vote${r.mine === 'no' ? ' on' : ''}" data-vote="no" data-id="${r.id}">No</button>`;
    return `<article class="rv-review" id="rv-${r.id}">` +
      `<div class="rv-head"><div class="rv-avatar">${esc((r.name || 'C').charAt(0))}</div>` +
      `<div><b>${esc(r.name)}</b><div class="rv-muted rv-small">${esc(dateText(r.createdAt))}</div></div></div>` +
      forProduct +
      `<div class="rv-stars">${starText(r.stars)}</div>` +
      (r.comment ? `<p class="rv-text">${esc(r.comment)}</p>` : '') +
      `<p class="rv-muted rv-small">${plural(r.yes, 'person')} found this helpful</p>` +
      `<div class="rv-helpful"><span class="rv-muted rv-small">Was this review helpful?</span>${yes}${no}` +
      `<button type="button" class="rv-link rv-small" data-report="${r.id}">Report</button></div>` +
      `</article>`;
  }

  async function report(id, btn) {
    if (!confirm('Report this review as abusive or unfair?')) return;
    try {
      await api('reviews_report', { method: 'POST', body: { reviewId: id, voter: voterId() } });
      btn.textContent = 'Reported';
      btn.disabled = true;
      $('rvNote').textContent = 'Thanks. We will check this review.';
    } catch (e) {
      $('rvNote').textContent = e.message;
    }
  }

  async function vote(id, value) {
    try {
      const res = await api('reviews_helpful', { method: 'POST', body: { reviewId: id, voter: voterId(), helpful: value === 'yes' } });
      const r = state.data.reviews.find(x => x.id === id);
      if (r) { r.yes = res.yes; r.no = res.no; r.mine = res.mine; }
      drawList();
    } catch (e) {
      $('rvNote').textContent = e.message;
    }
  }

  // ----- Rating form, opened from Track my order or from a completed-order notification -----
  async function drawRate(code) {
    const box = $('rvRate');
    box.hidden = false;
    box.classList.add('rv-sheet');
    box.innerHTML =
      `<div class="rv-hero"><span class="rv-orb"><span class="rv-orb-star">★</span></span></div>` +
      `<h2 class="rv-h2 rv-center">Share your feedback</h2>` +
      `<p class="rv-muted rv-center" id="rvInfo">Checking order ${esc(code)}…</p>` +
      `<div class="rv-form" id="rvFormBody" hidden>` +
      `<div class="rv-field" id="rvPhoneBox"><label for="rvPhone"><svg class="rv-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg><span>Phone number used for the order</span> <em class="rv-tag">guests only</em></label><input id="rvPhone" inputmode="tel" autocomplete="tel" placeholder="e.g. 03134785368"></div>` +
      `<div class="rv-field"><span class="rv-lbl"><svg class="rv-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg><span>Your rating</span></span><div class="rv-stars-row"><div class="rv-picker" id="rvStars"></div><span class="rv-score" id="rvScore">0 / 5</span></div></div>` +
      `<div class="rv-field"><label for="rvComment" class="rv-lbl"><svg class="rv-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H9l-5 4z"/></svg><span>Your review</span> <em class="rv-tag rv-opt">optional</em></label><div class="rv-area"><textarea id="rvComment" rows="4" maxlength="600" placeholder="Write your review here…"></textarea><span class="rv-count" id="rvCount">0 / 600</span></div></div>` +
      `<p class="rv-error" id="rvErr" aria-live="polite"></p>` +
      `<button class="rv-btn" id="rvSend" type="button">Submit review</button></div>`;

    let info;
    try {
      info = await api('reviews_order_info', { params: { code } });
    } catch (e) {
      $('rvInfo').textContent = e.message;
      return;
    }
    if (info.reviewed) {
      $('rvInfo').textContent = 'You have already rated this order. Thank you!';
      return;
    }
    $('rvInfo').textContent = `${info.productName} from ${info.storeName}`;
    $('rvFormBody').hidden = false;
    // A guest must give the phone number used on the order. The buyer who is signed in does not need it.
    $('rvPhoneBox').hidden = info.needsPhone === false;
    state.needsPhone = info.needsPhone !== false;
    if (!state.store) {
      state.store = info.storeKey;
      state.product = info.productKey;
      state.name = info.productName;
      loadList();
    }

    let stars = 0;
    picker('rvStars', v => { stars = v; $('rvScore').textContent = v + ' / 5'; });
    $('rvComment').addEventListener('input', e => { $('rvCount').textContent = e.target.value.length + ' / 600'; });
    $('rvSend').onclick = async () => {
      if (!stars) { $('rvErr').textContent = 'Pick a star rating first.'; return; }
      if (state.needsPhone && !$('rvPhone').value.trim()) { $('rvErr').textContent = 'Enter the phone number you used when you placed this order.'; return; }
      $('rvErr').textContent = '';
      try {
        const saved = await api('reviews_submit', {
          method: 'POST',
          body: {
            code,
            phone: $('rvPhone').value.trim(),
            productStars: stars,
            comment: $('rvComment').value.trim(),
          },
        });
        box.innerHTML = `<h2 class="rv-h2">Thank you</h2><p class="rv-muted">Your review is posted.</p>` +
          `<a class="rv-btn" href="${esc('reviews.html?store=' + encodeURIComponent(info.storeKey) + '&product=' + encodeURIComponent(info.productKey) + '&name=' + encodeURIComponent(info.productName) + '&focus=' + encodeURIComponent(saved.id))}">See the reviews</a>`;
        loading = null;
        await load();
        loadList();
      } catch (e) {
        $('rvErr').textContent = e.message;
      }
    };
  }

  function picker(id, onPick) {
    const box = $(id);
    let value = 0;
    box.innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-v="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('');
    box.onclick = e => {
      const b = e.target.closest('[data-v]');
      if (!b) return;
      value = Number(b.dataset.v);
      onPick(value);
      [...box.children].forEach(c => c.classList.toggle('on', Number(c.dataset.v) <= value));
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body && document.body.dataset.page === 'reviews') init();
  });

  return { load, badge, storeBadge, productUrl, storeUrl, voterId, api };
})();
