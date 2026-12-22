window.KharchView = {
  render() {
    const el = document.getElementById('view-kharch'); if (!el) return;
    const list = window.Store.state.kharch.filter((e) => e.status === 'active');
    const total = list.reduce((s, x) => s + window.Utils.num(x.amount), 0);
    el.innerHTML = `
      <div class="grid-split mb-2">
        <div class="card">
          <h2 class="panel-title mb-2">${window.Icons.receipt()} Naya Kharch</h2>
          <form id="expForm" class="form-grid-2">
            <div class="field"><label>Date</label><input type="date" class="input" name="date" value="${window.Utils.todayISO()}" required /></div>
            <div class="field"><label>Category</label><select class="select" name="category">${window.AppConfig.EXPENSE_CATEGORIES.map((c) => `<option value="${c.id}">${c.en}</option>`).join('')}</select></div>
            <div class="field"><label>Amount (₹)</label><input type="number" class="input" name="amount" min="1" required /></div>
            <div class="field"><label>Mode</label><select class="select" name="payment_mode"><option value="cash">Cash</option><option value="upi">UPI</option></select></div>
            <div class="field full"><label>Description</label><input class="input" name="description" required /></div>
            <div class="field full"><button type="submit" class="btn btn-amber w-full">Save Kharch</button></div>
          </form>
        </div>
        <div class="card"><div class="kpi-lbl">Total Kharch</div><div class="kpi-val">${window.Utils.inr(total)}</div></div>
      </div>
      <div class="card">
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Category</th><th>Description</th><th class="text-right">Amount</th></tr></thead><tbody>
          ${list.slice().reverse().map((e) => `<tr><td>${window.Utils.fmtDate(e.date)}</td><td>${window.Utils.expCatLabel(e.category)}</td><td>${window.Utils.esc(e.description)}</td><td class="text-right num">${window.Utils.inr(e.amount)}</td></tr>`).join('')}
        </tbody></table></div>
      </div>`;
    el.querySelector('#expForm').addEventListener('submit', (ev) => {
      ev.preventDefault(); const fd = new FormData(ev.target);
      window.Store.state.kharch.push({ id: window.Utils.uid('EXP'), date: fd.get('date'), category: fd.get('category'), description: fd.get('description'), amount: window.Utils.num(fd.get('amount')), payment_mode: fd.get('payment_mode'), status: 'active' });
      window.Store.save(true); this.render(); window.Utils.toast('Kharch saved.', 'ok');
    });
  }
};
