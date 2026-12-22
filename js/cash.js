window.CashView = {
  date: '',
  render() {
    if (!this.date) this.date = window.Utils.todayISO();
    const el = document.getElementById('view-cash'); if (!el) return;
    const cb = window.Store.getCashBookForDate(this.date);
    const counts = cb.log.counts || {};
    let phys = 0;
    window.AppConfig.DENOMINATIONS.forEach((d) => { phys += Math.max(0, Math.floor(window.Utils.num(counts[d.key]))) * d.value; });
    const diff = window.Utils.round2(phys - cb.expected);
    el.innerHTML = `
      <div class="grid-split">
        <div class="card">
          <h2 class="panel-title mb-2">${window.Icons.cash()} Galla Counter</h2>
          ${window.AppConfig.DENOMINATIONS.map((d) => {
            const q = Math.max(0, Math.floor(window.Utils.num(counts[d.key])));
            return `<div class="denom-line"><div class="denom-badge">${d.label}</div><input type="number" min="0" class="input" data-dk="${d.key}" value="${q || ''}" /><div class="text-right num">${window.Utils.inr(q * d.value)}</div></div>`;
          }).join('')}
        </div>
        <div class="ticket-panel">
          <div class="sum-row"><span>Opening</span><strong>${window.Utils.inr(cb.opening)}</strong></div>
          <div class="sum-row"><span>Expected</span><strong>${window.Utils.inr(cb.expected)}</strong></div>
          <div class="sum-row grand"><span>Physical</span><span>${window.Utils.inr(phys)}</span></div>
          <div class="notice ${diff === 0 ? 'steel' : 'amber'} mt-2">${diff === 0 ? 'PERFECT MATCH' : `Diff: ${window.Utils.inr(diff)}`}</div>
        </div>
      </div>`;
    el.querySelectorAll('[data-dk]').forEach((inp) => inp.addEventListener('input', () => {
      if (!window.Store.state.cashLogs[this.date]) window.Store.state.cashLogs[this.date] = { opening: 0, counts: {} };
      window.Store.state.cashLogs[this.date].counts[inp.getAttribute('data-dk')] = Math.max(0, Math.floor(window.Utils.num(inp.value)));
      window.Store.save(false); this.render();
    }));
  }
};
