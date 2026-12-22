window.DashboardView = {
  render() {
    const el = document.getElementById('view-dashboard');
    if (!el) return;
    const today = window.Utils.todayISO();
    const tp = window.Store.getPeriodTotals(today, today);
    const mp = window.Store.getPeriodTotals(window.Utils.monthStartISO(), today);
    const party = window.Store.getTotalPartySummary();
    const cb = window.Store.getCashBookForDate(today);
    const stockMap = {};
    window.Store.getStockSummary().forEach((s) => { stockMap[s.item.id] = s; });
    const focusRates = window.Store.state.rates.filter((r) => r.focus).slice(0, 4);
    const negStock = Object.values(stockMap).filter((s) => s.closing < 0);

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const baseSeries = [
      { b: 120, s: 85 }, { b: 105, s: 130 }, { b: 155, s: 160 },
      { b: 120, s: 140 }, { b: 165, s: 135 }, { b: 95, s: 150 }, { b: 110, s: 115 }
    ];
    const useSample = Boolean(window.Store.state.settings.samplePreview);
    const series = days.map((lbl, i) => {
      const dt = window.Utils.daysAgoISO(6 - i);
      const pt = window.Store.getPeriodTotals(dt, dt);
      return { lbl, buy: useSample ? Math.max(baseSeries[i].b, pt.buyTotal / 140) : pt.buyTotal, sell: useSample ? Math.max(baseSeries[i].s, pt.sellNet / 150) : pt.sellNet };
    });
    const maxVal = Math.max(100, ...series.map((x) => Math.max(x.buy, x.sell)));

    const recent = [
      ...window.Store.state.khareed.map((b) => ({ kind: 'BUY', no: b.bill_no, date: b.date, time: b.time || '', party: b.party_name, items: b.items_summary, amt: b.total_amount, status: b.status })),
      ...window.Store.state.bikri.map((b) => ({ kind: 'SELL', no: b.bill_no, date: b.date, time: b.time || '', party: b.dealer_name, items: b.items_summary, amt: b.net_receivable, status: b.status }))
    ].sort((a, b) => (b.date + b.time + b.no).localeCompare(a.date + a.time + a.no)).slice(0, 6);

    el.innerHTML = `
      ${negStock.length ? `<div class="notice rose">${window.Icons.alert('ico-sm')}<span><strong>Negative Stock:</strong> ${negStock.map((x) => `${window.Utils.esc(window.itemName(x.item))} (${x.closing})`).join(', ')}</span></div>` : ''}

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-lbl">${window.t('kpi_buy_today')}</span>${window.Icons.orb(window.Icons.buy('ico-sm'))}</div><div class="kpi-val">${window.Utils.inr(tp.buyTotal)}</div><div class="kpi-meta">${tp.buyBills} bills • Month: ${window.Utils.inr(mp.buyTotal)}</div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-lbl">${window.t('kpi_sell_today')}</span>${window.Icons.orb(window.Icons.truck('ico-sm'))}</div><div class="kpi-val">${window.Utils.inr(tp.sellNet)}</div><div class="kpi-meta">${tp.sellBills} dispatches • Month: ${window.Utils.inr(mp.sellNet)}</div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-lbl">${window.t('kpi_exp_today')}</span>${window.Icons.orb(window.Icons.receipt('ico-sm'))}</div><div class="kpi-val">${window.Utils.inr(tp.expenses)}</div><div class="kpi-meta">Expected Galla: ${window.Utils.inr(cb.expected)}</div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-lbl">${window.t('kpi_stock_val')}</span>${window.Icons.orb(window.Icons.box('ico-sm'))}</div><div class="kpi-val">${window.Utils.inr(tp.totalStockValue)}</div><div class="kpi-meta">18+ items active • Due: ${window.Utils.inr(party.receivable)}</div></div>
      </div>

      <div class="grid-split mb-2">
        <div class="card">
          <div class="card-head">
            <div class="card-title">${window.Icons.orb(window.Icons.chart('ico-sm'))} 7-Day Khareed vs Bikri</div>
            <div class="flex gap-2" style="font-size:12px;font-weight:700;">
              <span><i style="display:inline-block;width:9px;height:9px;background:var(--amber);border-radius:2px;margin-right:4px;"></i>Buy</span>
              <span><i style="display:inline-block;width:9px;height:9px;background:var(--accent);border-radius:2px;margin-right:4px;"></i>Sell</span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end;height:185px;padding-top:12px;">
            ${series.map((s) => {
              const bh = Math.max(8, Math.round((s.buy / maxVal) * 140));
              const sh = Math.max(8, Math.round((s.sell / maxVal) * 140));
              return `<div style="display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end;gap:6px;"><div style="display:flex;align-items:flex-end;gap:3px;height:148px;"><div style="width:9px;height:${bh}px;background:var(--amber);border-radius:4px 4px 0 0;"></div><div style="width:9px;height:${sh}px;background:var(--accent);border-radius:4px 4px 0 0;"></div></div><div style="font-size:11px;color:var(--muted);font-weight:700;">${s.lbl}</div></div>`;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div class="card-title">${window.Icons.orb(window.Icons.book('ico-sm'))} Recent Bills</div>
            <button type="button" class="btn btn-sm btn-amber" onclick="window.App.go('bikri')">${window.t('btn_new_bikri')}</button>
          </div>
          ${recent.length ? recent.map((r) => `
            <div class="line-ticket" style="display:flex;justify-content:space-between;align-items:center;">
              <div><div class="fw-heavy">${r.no} · ${window.Utils.esc(r.party)}</div><div class="text-soft" style="font-size:12px;">${window.Utils.esc(r.items || '')}</div></div>
              <div class="text-right"><div class="fw-heavy num">${window.Utils.inr(r.amt)}</div><div class="${r.kind === 'BUY' ? 'text-amber' : 'text-sky'}" style="font-size:11px;font-weight:800;">${r.kind}</div></div>
            </div>
          `).join('') : `<div class="empty">${window.t('no_records')}</div>`}
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div class="card-title">${window.Icons.orb(window.Icons.tag('ico-sm'))} Core Focus Stock &amp; Rates</div>
          <button type="button" class="btn btn-sm" onclick="window.App.go('rates')">All 31 Items</button>
        </div>
        <div class="rate-grid">
          ${focusRates.map((r) => {
            const st = stockMap[r.id] || { closing: 0 };
            return `<div class="rate-card"><div class="flex justify-between items-center"><strong>${window.Utils.esc(window.itemName(r))}</strong><span class="pill pill-sky">${st.closing} Kg</span></div><div class="rate-pair"><div class="rate-box"><small>Buy</small><strong>₹${r.buy_rate}</strong></div><div class="rate-box"><small>Sell</small><strong>₹${r.sell_rate}</strong></div></div></div>`;
          }).join('')}
        </div>
      </div>
    `;
  }
};
