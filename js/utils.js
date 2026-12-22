window.Utils = {
  num(v) { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; },
  round2(v) { return Math.round((this.num(v) + Number.EPSILON) * 100) / 100; },
  inr(v, dec = false) {
    const n = this.num(v);
    return (n < 0 ? '-' : '') + '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: dec ? 2 : 0 });
  },
  esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  },
  uid(p = 'ID') { return `${p}-${Date.now().toString(36).toUpperCase()}`; },
  todayISO() { return new Date().toISOString().slice(0, 10); },
  monthStartISO() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; },
  daysAgoISO(n) { const d = new Date(Date.now() - n * 86400000); return d.toISOString().slice(0, 10); },
  nowTime() { return new Date().toTimeString().slice(0, 5); },
  fmtDate(iso) { if (!iso) return '-'; const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; },
  simpleHash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return String(h); },
  modeLabel(m) { return (window.AppConfig.PAYMENT_MODES.find((x) => x.id === m) || {}).en || m || 'Cash'; },
  expCatLabel(c) { return (window.AppConfig.EXPENSE_CATEGORIES.find((x) => x.id === c) || {}).en || c || 'Other'; },
  toast(msg, type = 'info') {
    const root = document.getElementById('toastRoot'); if (!root) return;
    const el = document.createElement('div'); el.className = `toast ${type}`; el.textContent = msg;
    root.appendChild(el); setTimeout(() => el.remove(), 2800);
  },
  exportCSV(filename, headers, rows) {
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = filename; a.click();
  },
  openWhatsApp(phone, text) {
    const clean = String(phone || '').replace(/\D/g, '');
    const url = clean ? `https://wa.me/91${clean.slice(-10)}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  },
  printHeader(title) {
    const s = window.Store.state.settings;
    return `<div style="text-align:center;margin-bottom:12px;"><h2>${this.esc(s.shopName)}</h2><div>${this.esc(title)}</div></div>`;
  },
  printHtml(html) {
    const w = window.open('', '_blank', 'width=800,height=600');
    if (!w) return;
    w.document.write(`<html><head><title>Print</title><style>body{font-family:sans-serif;padding:24px;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #ccc;padding:6px;}.pr-r{text-align:right;}.pr-meta,.pr-trow,.pr-sign{display:flex;justify-content:space-between;margin:8px 0;}.big{font-size:18px;font-weight:bold;}</style></head><body>${html}<script>window.print();</script></body></html>`);
    w.document.close();
  },
  compressImage(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result || ''));
      r.onerror = () => rej(new Error('Read failed'));
      r.readAsDataURL(file);
    });
  }
};
