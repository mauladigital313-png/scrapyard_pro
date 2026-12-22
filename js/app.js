(function() {
  window.addEventListener('error', function(ev) {
    var stage = document.querySelector('.stage');
    if (stage && !stage.dataset.hasError) {
      stage.dataset.hasError = '1';
      var box = document.createElement('div');
      box.className = 'notice rose';
      box.innerHTML = '<strong>Runtime Error:</strong> ' + (ev.message || 'Script error');
      stage.prepend(box);
    }
  });
})();

window.App = {
  active: 'dashboard',
  navItems: [
    { id: 'dashboard', key: 'nav_dashboard', icon: 'dashboard' },
    { id: 'bikri', key: 'nav_bikri', icon: 'truck' },
    { id: 'kharch', key: 'nav_kharch', icon: 'receipt' },
    { id: 'cash', key: 'nav_cash', icon: 'cash' },
    { id: 'settings', key: 'nav_settings', icon: 'settings' }
  ],
  bottomItems: [
    { id: 'dashboard', key: 'bnav_home', icon: 'dashboard' },
    { id: 'bikri', key: 'bnav_sell', icon: 'truck' },
    { id: 'kharch', key: 'nav_kharch', icon: 'receipt' },
    { id: 'cash', key: 'nav_cash', icon: 'cash' },
    { id: 'settings', key: 'nav_settings', icon: 'settings' }
  ],
  init() {
    window.Store.init();
    this.buildNav();
    this.applyFont();
    this.updateShopHeader();
    window.Auth.updateUI();
    window.Sync.updateBadge();
    this.bindGlobals();
    this.go('dashboard');
  },
  buildNav() {
    const rail = document.getElementById('railNav');
    const bbar = document.getElementById('bottomBar');
    const mBtn = document.getElementById('menuBtn');
    const langBtn = document.getElementById('langToggleBtn');
    if (mBtn && window.Icons?.menu) mBtn.innerHTML = window.Icons.menu();
    if (langBtn) langBtn.textContent = window.t('lang_btn');
    if (rail) rail.innerHTML = this.navItems.map((n) => `<button type="button" class="rail-btn ${this.active === n.id ? 'active' : ''}" data-go="${n.id}">${window.Icons[n.icon]('ico-sm')}<span>${window.t(n.key)}</span></button>`).join('');
    if (bbar) bbar.innerHTML = this.bottomItems.map((n) => `<button type="button" class="b-btn ${this.active === n.id ? 'active' : ''}" data-go="${n.id}">${window.Icons[n.icon]('ico-sm')}<span>${window.t(n.key)}</span></button>`).join('');
    document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { this.go(b.getAttribute('data-go')); this.closeRail(); }));
  },
  bindGlobals() {
    const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); };
    on('menuBtn', 'click', () => { document.getElementById('rail')?.classList.add('open'); document.getElementById('railOverlay')?.classList.add('open'); });
    on('railOverlay', 'click', () => this.closeRail());
    on('samplePreviewBtn', 'click', (e) => {
      window.Store.state.settings.samplePreview = !window.Store.state.settings.samplePreview;
      e.currentTarget.classList.toggle('active', window.Store.state.settings.samplePreview);
      window.Store.save(false); this.renderActive();
    });
    on('quickKhareedBtn', 'click', () => {
      const modal = this.openModal(`
        <div class="modal-card">
          <div class="modal-head"><h3 class="panel-title">+ Naya Khareed Bill</h3><button type="button" class="btn btn-sm" data-close-modal>✕</button></div>
          <form id="quickBuyForm">
            <div class="field mb-2"><label>Party Name</label><input class="input" name="party" required placeholder="Raju Feriwala" /></div>
            <div class="field mb-2"><label>Item &amp; Qty</label><input class="input" name="item" required placeholder="Lokhand 40kg" /></div>
            <div class="field mb-2"><label>Amount (₹)</label><input type="number" class="input" name="amt" min="1" required /></div>
            <button type="submit" class="btn-primary w-full">Save Bill</button>
          </form>
        </div>`);
      modal.querySelector('#quickBuyForm')?.addEventListener('submit', (ev) => {
        ev.preventDefault(); const fd = new FormData(ev.target);
        window.Store.state.khareed.push({ bill_no: window.Store.nextBillNo('khareed'), date: window.Utils.todayISO(), time: window.Utils.nowTime(), party_name: fd.get('party'), items_summary: fd.get('item'), total_amount: window.Utils.num(fd.get('amt')), payment_mode: 'cash', status: 'active' });
        window.Store.save(true); this.closeModal(); this.renderActive(); window.Utils.toast('Khareed bill save ho gaya!', 'ok');
      });
    });
    on('langToggleBtn', 'click', () => {
      window.Store.state.settings.language = window.Store.state.settings.language === 'hi' ? 'en' : 'hi';
      window.Store.save(false); this.buildNav(); this.updateShopHeader(); window.Auth.updateUI(); window.Sync.updateBadge(); this.renderActive();
    });
    on('fontSizeBtn', 'click', () => {
      const ord = ['normal', 'large', 'xl'];
      const cur = window.Store.state.settings.fontSize || 'normal';
      window.Store.state.settings.fontSize = ord[(ord.indexOf(cur) + 1) % ord.length];
      window.Store.save(false); this.applyFont();
    });
    on('pinStatusBtn', 'click', () => {
      if (window.Auth.isUnlocked()) window.Auth.lock();
      else window.Auth.requirePin(() => window.Utils.toast('Owner PIN unlocked.', 'info'), 'Unlock Owner Controls');
    });
    on('drawerPinBtn', 'click', () => {
      if (window.Auth.isUnlocked()) window.Auth.lock();
      else window.Auth.requirePin(() => window.Utils.toast('Owner PIN unlocked.', 'info'), 'Unlock Owner Controls');
    });
    on('syncStatusBtn', 'click', () => this.go('settings'));
    setInterval(() => window.Auth?.updateUI?.(), 15000);
  },
  closeRail() { document.getElementById('rail')?.classList.remove('open'); document.getElementById('railOverlay')?.classList.remove('open'); },
  applyFont() {
    document.body.classList.remove('font-large', 'font-xl');
    const fs = window.Store.state.settings.fontSize || 'normal';
    if (fs === 'large') document.body.classList.add('font-large');
    if (fs === 'xl') document.body.classList.add('font-xl');
    const b = document.getElementById('fontSizeBtn');
    if (b) b.textContent = fs === 'xl' ? 'A++' : fs === 'large' ? 'A+' : 'A';
  },
  updateShopHeader() {
    const sh = document.getElementById('headerShopName');
    if (sh) sh.textContent = window.Store.state.settings.shopName || 'ScrapYard Pro';
    const pt = document.getElementById('pageTitle');
    if (pt) pt.textContent = this.active === 'dashboard' ? window.t('yard_title') : window.t('nav_' + this.active);
  },
  go(id) {
    this.active = id;
    document.querySelectorAll('.view-screen').forEach((s) => s.classList.add('hidden'));
    const t = document.getElementById(`view-${id}`); if (t) t.classList.remove('hidden');
    document.querySelectorAll('[data-go]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-go') === id));
    this.updateShopHeader(); this.renderActive();
  },
  renderActive() {
    const map = { dashboard: 'DashboardView', bikri: 'BikriView', kharch: 'KharchView', cash: 'CashView', settings: 'SettingsView' };
    window[map[this.active]]?.render?.();
  },
  openModal(html) {
    const root = document.getElementById('modalRoot');
    root.innerHTML = html; root.classList.remove('hidden');
    root.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', () => this.closeModal()));
    root.onclick = (e) => { if (e.target === root) this.closeModal(); };
    return root;
  },
  closeModal() { const root = document.getElementById('modalRoot'); root.classList.add('hidden'); root.innerHTML = ''; }
};
document.addEventListener('DOMContentLoaded', () => window.App.init());
