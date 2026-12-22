window.SettingsView = {
  render() {
    const el = document.getElementById('view-settings'); if (!el) return;
    const s = window.Store.state.settings;
    el.innerHTML = `
      <div class="card">
        <h2 class="panel-title mb-2">${window.Icons.settings()} Settings &amp; Sync</h2>
        <div class="form-grid-2">
          <div class="field"><label>Shop Name</label><input class="input" id="setShop" value="${window.Utils.esc(s.shopName)}" /></div>
          <div class="field"><label>Owner Name</label><input class="input" id="setOwner" value="${window.Utils.esc(s.ownerName)}" /></div>
          <div class="field full"><label class="check-row"><input type="checkbox" id="setSample" ${s.samplePreview ? 'checked' : ''} /><span>Sample Preview Numbers</span></label></div>
          <div class="field full"><button type="button" class="btn btn-amber" id="btnSaveSet">Save Settings</button></div>
        </div>
      </div>`;
    const saveBtn = el.querySelector('#btnSaveSet');
    if (saveBtn) saveBtn.addEventListener('click', () => {
      s.shopName = (el.querySelector('#setShop')?.value || s.shopName).trim();
      s.ownerName = (el.querySelector('#setOwner')?.value || s.ownerName).trim();
      s.samplePreview = Boolean(el.querySelector('#setSample')?.checked);
      window.Store.save(false); window.App.updateShopHeader(); window.Utils.toast('Settings saved.', 'ok');
    });
  }
};
