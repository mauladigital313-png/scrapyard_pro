window.BikriView = {
  cart: [], meta: null, search: '',
  ensure() {
    if (!this.meta) {
      this.meta = {
        date: window.Utils.todayISO(), dealer_id: '', dealer_name: '', dealer_phone: '',
        vehicle_no: '', kanta_slip_no: '', kanta_gross_wt: '', kanta_tare_wt: '',
        hamali_cost: 0, transport_cost: 0, tolai_cost: 0, brokerage_cost: 0, other_deduction: 0,
        gst_enabled: false, round_enabled: true, received_amount: '', payment_mode: 'cash',
        photo_data: '', photo_link: '', notes: ''
      };
    }
    if (!this.cart.length) {
      const f = window.Store.state.rates.find((r) => r.active !== false);
      if (f) this.cart.push({ item_id: f.id, unit: f.unit, qty: '', rate: f.sell_rate, gst_pct: f.gst_pct || 0 });
    }
  },
  calc() {
    const m = this.meta;
    const kg = Math.max(0, window.Utils.num(m.kanta_gross_wt));
    const kt = Math.max(0, window.Utils.num(m.kanta_tare_wt));
    const kn = kg > 0 ? window.Utils.round2(Math.max(0, kg - kt)) : 0;
    let subtotal = 0, gstAmt = 0;
    const lines = this.cart.map((l) => {
      const it = window.Store.getRate(l.item_id);
      const qty = Math.max(0, window.Utils.num(l.qty));
      const rate = Math.max(0, window.Utils.num(l.rate));
      const amount = window.Utils.round2(qty * rate);
      const gst = m.gst_enabled ? window.Utils.round2(amount * (window.Utils.num(l.gst_pct) / 100)) : 0;
      subtotal += amount; gstAmt += gst;
      return { item_id: l.item_id, name_en: it ? it.name_en : l.item_id, unit: l.unit, qty, rate, amount };
    });
    const ded = window.Utils.round2(window.Utils.num(m.hamali_cost) + window.Utils.num(m.transport_cost) + window.Utils.num(m.tolai_cost) + window.Utils.num(m.brokerage_cost) + window.Utils.num(m.other_deduction));
    const raw = subtotal + gstAmt - ded;
    const netRec = m.round_enabled ? Math.round(raw) : window.Utils.round2(raw);
    const roundOff = window.Utils.round2(netRec - raw);
    const rec = m.received_amount === '' ? (m.payment_mode === 'credit' ? 0 : Math.max(0, netRec)) : Math.max(0, window.Utils.num(m.received_amount));
    const due = window.Utils.round2(Math.max(0, netRec - rec));
    return { lines, kg, kt, kn, subtotal, gstAmt, ded, roundOff, netRec, rec, due };
  },
  render() {
    this.ensure();
    const el = document.getElementById('view-bikri'); if (!el) return;
    const rates = window.Store.state.rates.filter((r) => r.active !== false);
    const c = this.calc(); const m = this.meta;
    el.innerHTML = `
      <div class="grid-split mb-2">
        <div class="card">
          <div class="card-head"><h2 class="panel-title">${window.Icons.truck()} Bikri / Dispatch</h2><button type="button" class="btn btn-sm" id="btnSClear">Reset</button></div>
          <div class="form-grid-3 mb-2">
            <div class="field"><label>Date</label><input type="date" class="input" id="sDate" value="${m.date}" /></div>
            <div class="field"><label>Dealer</label><input class="input" id="sDealerName" value="${window.Utils.esc(m.dealer_name)}" placeholder="Buyer / Mill" /></div>
            <div class="field"><label>Vehicle</label><input class="input" id="sVeh" value="${window.Utils.esc(m.vehicle_no)}" placeholder="MH-12-XX-0000" /></div>
          </div>
          <div class="line-ticket mb-2">
            <div class="line-ticket-top"><span>${window.Icons.scale('ico-sm')} Dharam Kanta</span><button type="button" class="btn btn-sm btn-amber" id="btnUseKanta">Use Net Wt</button></div>
            <div class="form-grid-3">
              <div class="field"><label>${window.t('kanta_gross')}</label><input type="number" class="input" id="sKG" value="${m.kanta_gross_wt}" /></div>
              <div class="field"><label>${window.t('kanta_tare')}</label><input type="number" class="input" id="sKT" value="${m.kanta_tare_wt}" /></div>
              <div class="field"><label>${window.t('kanta_net')}</label><div class="input input-lg flex items-center" style="background:#0f1722;color:#7dd3fc;border-color:#263447;" id="sKN">${c.kn} Kg</div></div>
            </div>
          </div>
          ${this.cart.map((l, i) => `
            <div class="line-ticket" data-sb-i="${i}">
              <div class="form-grid-3">
                <div class="field"><label>Material</label><select class="select" data-sf="item_id">${rates.map((r) => `<option value="${r.id}" ${l.item_id === r.id ? 'selected' : ''}>${window.Utils.esc(window.itemName(r))}</option>`).join('')}</select></div>
                <div class="field"><label>Qty</label><input type="number" class="input" data-sf="qty" value="${l.qty}" /></div>
                <div class="field"><label>Rate</label><input type="number" class="input" data-sf="rate" value="${l.rate}" /></div>
              </div>
            </div>
          `).join('')}
          <button type="button" class="btn w-full mb-2" id="btnSAdd">${window.Icons.plus('ico-sm')} ${window.t('add_line')}</button>
          <div class="form-grid-4 mb-2">
            <div class="field"><label>${window.t('hamali')}</label><input type="number" class="input" id="sHam" value="${m.hamali_cost}" /></div>
            <div class="field"><label>${window.t('transport')}</label><input type="number" class="input" id="sTrn" value="${m.transport_cost}" /></div>
            <div class="field"><label>${window.t('tolai')}</label><input type="number" class="input" id="sTol" value="${m.tolai_cost}" /></div>
            <div class="field"><label>${window.t('brokerage')}</label><input type="number" class="input" id="sBrk" value="${m.brokerage_cost}" /></div>
          </div>
          <label class="check-row"><input type="checkbox" id="sGst" ${m.gst_enabled ? 'checked' : ''} /><span>${window.t('gst_toggle')}</span></label>
        </div>
        <div class="ticket-panel">
          <h3 class="panel-title mb-2">Dispatch Summary</h3>
          <div class="sum-row"><span>${window.t('subtotal')}</span><strong id="ssSub">${window.Utils.inr(c.subtotal, true)}</strong></div>
          <div class="sum-row"><span>${window.t('total_ded')}</span><strong id="ssDed">- ${window.Utils.inr(c.ded, true)}</strong></div>
          <div class="sum-row grand"><span>${window.t('net_recv')}</span><span id="ssTot">${window.Utils.inr(c.netRec)}</span></div>
          <div class="field mt-2"><label>${window.t('pay_mode')}</label><select class="select" id="sMode">${window.AppConfig.PAYMENT_MODES.map((p) => `<option value="${p.id}" ${m.payment_mode === p.id ? 'selected' : ''}>${p.en}</option>`).join('')}</select></div>
          <div class="field mt-2"><label>${window.t('recv_now')}</label><input type="number" class="input input-lg" id="sRec" value="${m.received_amount}" /></div>
          <div class="sum-row"><span>${window.t('bal_due')}</span><strong id="ssDue">${window.Utils.inr(c.due)}</strong></div>
          <button type="button" class="btn-primary btn-lg w-full mt-2" id="btnSSave">${window.t('save_sell')}</button>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><h3 class="panel-title">Bikri History (${window.Store.state.bikri.length})</h3><button type="button" class="btn btn-sm" id="btnSCsv">${window.t('export_csv')}</button></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Invoice</th><th>Date</th><th>Dealer</th><th>Items</th><th class="text-right">Net</th></tr></thead><tbody>
          ${window.Store.state.bikri.slice().reverse().map((b) => `<tr class="${b.status === 'cancelled' ? 'cancelled' : ''}"><td>${b.bill_no}</td><td>${window.Utils.fmtDate(b.date)}</td><td>${window.Utils.esc(b.dealer_name)}</td><td>${window.Utils.esc(b.items_summary)}</td><td class="text-right num">${window.Utils.inr(b.net_receivable)}</td></tr>`).join('')}
        </tbody></table></div>
      </div>`;
    this.bind(el);
  },
  liveUpdate(el) {
    const c = this.calc();
    const set = (id, v) => { const x = el.querySelector('#' + id); if (x) x.textContent = v; };
    set('sKN', `${c.kn} Kg`); set('ssSub', window.Utils.inr(c.subtotal, true));
    set('ssDed', `- ${window.Utils.inr(c.ded, true)}`); set('ssTot', window.Utils.inr(c.netRec)); set('ssDue', window.Utils.inr(c.due));
  },
  bind(el) {
    const m = this.meta;
    const on = (sel, ev, fn) => { const x = el.querySelector(sel); if (x) x.addEventListener(ev, fn); };
    on('#sDate', 'change', (e) => { m.date = e.target.value; });
    on('#sDealerName', 'input', (e) => { m.dealer_name = e.target.value; });
    on('#sVeh', 'input', (e) => { m.vehicle_no = e.target.value.toUpperCase(); });
    on('#sKG', 'input', (e) => { m.kanta_gross_wt = e.target.value; this.liveUpdate(el); });
    on('#sKT', 'input', (e) => { m.kanta_tare_wt = e.target.value; this.liveUpdate(el); });
    on('#btnUseKanta', 'click', () => { const kn = this.calc().kn; if (kn > 0 && this.cart[0]) { this.cart[0].qty = kn; this.render(); } });
    [['#sHam','hamali_cost'],['#sTrn','transport_cost'],['#sTol','tolai_cost'],['#sBrk','brokerage_cost']].forEach(([s,k]) => on(s,'input',(e)=>{ m[k]=e.target.value; this.liveUpdate(el); }));
    on('#sGst', 'change', (e) => { m.gst_enabled = e.target.checked; this.liveUpdate(el); });
    on('#sMode', 'change', (e) => { m.payment_mode = e.target.value; this.liveUpdate(el); });
    on('#sRec', 'input', (e) => { m.received_amount = e.target.value; this.liveUpdate(el); });
    el.querySelectorAll('[data-sb-i]').forEach((box) => {
      const i = parseInt(box.getAttribute('data-sb-i'), 10);
      box.querySelector('[data-sf="item_id"]').addEventListener('change', (e) => { const it = window.Store.getRate(e.target.value); if (it) { this.cart[i].item_id = it.id; this.cart[i].rate = it.sell_rate; } this.render(); });
      box.querySelector('[data-sf="qty"]').addEventListener('input', (e) => { this.cart[i].qty = e.target.value; this.liveUpdate(el); });
      box.querySelector('[data-sf="rate"]').addEventListener('input', (e) => { this.cart[i].rate = e.target.value; this.liveUpdate(el); });
    });
    on('#btnSAdd', 'click', () => { const f = window.Store.state.rates[0]; if (f) this.cart.push({ item_id: f.id, unit: f.unit, qty: '', rate: f.sell_rate, gst_pct: f.gst_pct || 0 }); this.render(); });
    on('#btnSClear', 'click', () => { this.cart = []; this.meta = null; this.render(); });
    on('#btnSSave', 'click', () => {
      const c = this.calc(); const valid = c.lines.filter((l) => l.qty > 0);
      if (!valid.length) { window.Utils.toast('Qty daalein.', 'warn'); return; }
      window.Store.state.bikri.push({
        bill_no: window.Store.nextBillNo('bikri'), date: m.date, time: window.Utils.nowTime(),
        dealer_name: m.dealer_name || 'Direct Buyer', items: valid,
        items_summary: valid.map((l) => `${l.name_en.split('(')[0].trim()} ${l.qty}kg`).join(', '),
        net_receivable: c.netRec, received_amount: c.rec, due_amount: c.due, payment_mode: m.payment_mode, status: 'active'
      });
      window.Store.save(true); this.cart = []; this.meta = null; this.render(); window.Utils.toast('Bikri bill save ho gaya!', 'ok');
    });
    on('#btnSCsv', 'click', () => window.Utils.exportCSV('bikri.csv', ['Bill','Date','Dealer','Items','Net'], window.Store.state.bikri.map((b) => [b.bill_no, b.date, b.dealer_name, b.items_summary, b.net_receivable])));
  }
};
