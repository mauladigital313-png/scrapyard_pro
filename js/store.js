window.Store = {
  state: null,
  init() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(window.AppConfig.STORAGE_KEY) || 'null'); } catch (_) {}
    const defSettings = Object.assign({}, window.AppConfig.DEFAULT_SETTINGS, { pinHash: window.Utils.simpleHash('1234') });
    this.state = Object.assign({
      settings: defSettings,
      rates: window.AppConfig.SEED_RATES.map((r) => Object.assign({}, r)),
      parties: [
        { id: 'P1', name: 'Raju Feriwala', type: 'supplier', phone: '', active: true },
        { id: 'P2', name: 'Bharat Steel Mill', type: 'dealer', phone: '', active: true }
      ],
      khareed: [
        { bill_no: 'KHD-0104', date: window.Utils.todayISO(), time: '14:20', party_name: 'Raju Feriwala', items_summary: 'Lokhand 40kg', total_amount: 1200, payment_mode: 'cash', status: 'active', items: [] },
        { bill_no: 'KHD-0103', date: window.Utils.todayISO(), time: '10:15', party_name: 'Salim', items_summary: 'Tamba 4kg', total_amount: 2720, payment_mode: 'cash', status: 'active', items: [] }
      ],
      bikri: [
        { bill_no: 'BKR-0042', date: window.Utils.todayISO(), time: '12:05', dealer_name: 'Bharat Steel Mill', items_summary: 'Lokhand 150kg', net_receivable: 5100, received_amount: 5100, due_amount: 0, payment_mode: 'bank', status: 'active', items: [] }
      ],
      kharch: [
        { id: 'EXP-1', date: window.Utils.todayISO(), time: '11:00', category: 'chai', description: 'Chai & Hamali', amount: 1150, payment_mode: 'cash', paid_to: 'Yard', status: 'active' }
      ],
      cashLogs: {},
      audit: [],
      syncQueue: []
    }, raw || {});
    this.state.settings = Object.assign({}, defSettings, this.state.settings || {});
    this.save(false);
  },
  save(queue = false) {
    try { localStorage.setItem(window.AppConfig.STORAGE_KEY, JSON.stringify(this.state)); } catch (_) {}
    if (queue && window.Sync) window.Sync.updateBadge();
  },
  getRate(id) { return this.state.rates.find((r) => r.id === id); },
  getParty(id) { return this.state.parties.find((p) => p.id === id); },
  nextBillNo(kind) {
    if (kind === 'bikri') return `BKR-${String(100 + this.state.bikri.length + 1)}`;
    return `KHD-${String(100 + this.state.khareed.length + 1)}`;
  },
  queueSync(entity, payload) { this.state.syncQueue.push({ entity, payload, at: new Date().toISOString() }); },
  logAudit(action, detail) { this.state.audit.unshift({ action, detail, at: new Date().toISOString() }); },
  getStockSummary() {
    return this.state.rates.map((item) => {
      const opening = window.Utils.num(item.opening_stock);
      let bought = 0, sold = 0;
      this.state.khareed.filter((b) => b.status === 'active').forEach((b) => (b.items || []).forEach((l) => { if (l.item_id === item.id) bought += window.Utils.num(l.qty); }));
      this.state.bikri.filter((b) => b.status === 'active').forEach((b) => (b.items || []).forEach((l) => { if (l.item_id === item.id) sold += window.Utils.num(l.qty); }));
      const closing = window.Utils.round2(opening + bought - sold);
      return { item, opening, bought, sold, closing, value: window.Utils.round2(closing * window.Utils.num(item.sell_rate || item.buy_rate)) };
    });
  },
  getPeriodTotals(from, to) {
    const sample = Boolean(this.state.settings.samplePreview);
    const kList = this.state.khareed.filter((b) => b.status === 'active' && b.date >= from && b.date <= to);
    const bList = this.state.bikri.filter((b) => b.status === 'active' && b.date >= from && b.date <= to);
    const eList = this.state.kharch.filter((e) => e.status === 'active' && e.date >= from && e.date <= to);
    const realBuy = kList.reduce((s, x) => s + window.Utils.num(x.total_amount), 0);
    const realSell = bList.reduce((s, x) => s + window.Utils.num(x.net_receivable), 0);
    const realExp = eList.reduce((s, x) => s + window.Utils.num(x.amount), 0);
    const stockVal = this.getStockSummary().reduce((s, x) => s + Math.max(0, x.value), 0);
    const isToday = from === to && to === window.Utils.todayISO();
    const buyTotal = realBuy + (sample && isToday ? 14530 : 0);
    const sellNet = realSell + (sample && isToday ? 19800 : 0);
    const expenses = realExp;
    const cashIn = bList.filter((x) => x.payment_mode === 'cash').reduce((s, x) => s + window.Utils.num(x.received_amount), 0);
    const cashOut = kList.filter((x) => x.payment_mode === 'cash').reduce((s, x) => s + window.Utils.num(x.total_amount), 0) + eList.filter((x) => x.payment_mode === 'cash').reduce((s, x) => s + window.Utils.num(x.amount), 0);
    const digitalIn = bList.filter((x) => x.payment_mode !== 'cash').reduce((s, x) => s + window.Utils.num(x.received_amount), 0);
    const digitalOut = kList.filter((x) => x.payment_mode !== 'cash').reduce((s, x) => s + window.Utils.num(x.total_amount), 0);
    return { buyTotal, buyBills: kList.length + (sample && isToday ? 4 : 0), sellNet, sellBills: bList.length + (sample && isToday ? 1 : 0), expenses, totalStockValue: stockVal + (sample ? 120000 : 0), cashIn, cashOut, digitalIn, digitalOut };
  },
  getTotalPartySummary() {
    const receivable = this.state.bikri.filter((b) => b.status === 'active').reduce((s, b) => s + window.Utils.num(b.due_amount), 0);
    return { receivable, payable: 0 };
  },
  getCashBookForDate(date) {
    const log = this.state.cashLogs[date] || { opening: 0, counts: {}, note: '' };
    const opening = window.Utils.num(log.opening);
    const inBikri = this.state.bikri.filter((b) => b.status === 'active' && b.date === date && b.payment_mode === 'cash').reduce((s, b) => s + window.Utils.num(b.received_amount), 0);
    const outKhareed = this.state.khareed.filter((b) => b.status === 'active' && b.date === date && b.payment_mode === 'cash').reduce((s, b) => s + window.Utils.num(b.total_amount), 0);
    const outKharch = this.state.kharch.filter((e) => e.status === 'active' && e.date === date && e.payment_mode === 'cash').reduce((s, e) => s + window.Utils.num(e.amount), 0);
    const expected = window.Utils.round2(opening + inBikri - outKhareed - outKharch);
    return { log, opening, inBikri, inKhata: 0, outKhareed, outKharch, outKhata: 0, expected };
  }
};
window.Sync = {
  updateBadge() {
    const btn = document.getElementById('syncStatusBtn');
    if (!btn || !window.Store) return;
    btn.textContent = window.Store.state.syncQueue.length ? window.t('sync_pending') : window.t('sync_local');
  },
  pushQueue() { window.Utils.toast('Sync queue saved locally.', 'info'); },
  pullAll() { window.Utils.toast('Local data up to date.', 'info'); }
};
