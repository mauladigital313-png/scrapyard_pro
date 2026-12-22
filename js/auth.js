window.Auth = {
  unlockedUntil: 0,
  isUnlocked() { return Date.now() < this.unlockedUntil; },
  unlock() { this.unlockedUntil = Date.now() + window.AppConfig.PIN_UNLOCK_MINUTES * 60000; this.updateUI(); },
  lock() { this.unlockedUntil = 0; this.updateUI(); window.Utils.toast('Owner PIN locked.', 'info'); },
  verify(pin) { return window.Utils.simpleHash(pin) === window.Store.state.settings.pinHash; },
  setPin(newPin) {
    window.Store.state.settings.pinHash = window.Utils.simpleHash(newPin);
    window.Store.state.settings.pinIsDefault = false;
    window.Store.logAudit('PIN_CHANGED', 'Owner updated PIN');
    window.Store.save(false);
  },
  updateUI() {
    const unlocked = this.isUnlocked();
    const btn = document.getElementById('pinStatusBtn');
    const slot = document.getElementById('pinIconSlot');
    const txt = document.getElementById('pinStatusText');
    const dBtn = document.getElementById('drawerPinBtn');
    const ico = unlocked ? window.Icons.unlock('ico-sm') : window.Icons.lock('ico-sm');
    const label = window.t(unlocked ? 'pin_unlocked' : 'pin_locked');
    if (btn) btn.classList.toggle('pin-unlocked', unlocked);
    if (slot) slot.innerHTML = ico;
    if (txt) txt.textContent = label;
    if (dBtn) dBtn.textContent = label;
  },
  requirePin(cb, actionName = 'Protected Action') {
    if (this.isUnlocked()) { cb(); return; }
    let entered = '';
    const html = `
      <div class="modal-card" style="max-width:350px;">
        <div class="modal-head">
          <h3 class="panel-title">${window.Icons.lock()} Owner PIN Required</h3>
          <button type="button" class="btn btn-sm" data-close-modal>${window.Icons.close('ico-sm')}</button>
        </div>
        <p class="text-center fw-bold mb-1">${window.Utils.esc(actionName)}</p>
        <p class="text-center text-amber fw-bold" style="font-size:0.78rem;">Default PIN: 1234</p>
        <div class="pin-dots" id="pinDots"><div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div></div>
        <div id="pinMsg" class="text-center text-rose fw-bold mb-2" style="min-height:18px;font-size:0.82rem;"></div>
        <div class="pin-grid">
          ${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" class="pin-btn" data-pk="${n}">${n}</button>`).join('')}
          <button type="button" class="pin-btn" data-pk="clr">CLR</button>
          <button type="button" class="pin-btn" data-pk="0">0</button>
          <button type="button" class="pin-btn" data-pk="del">←</button>
        </div>
      </div>`;
    const modal = window.App.openModal(html);
    const msg = modal.querySelector('#pinMsg');
    const paint = () => modal.querySelectorAll('#pinDots .pin-dot').forEach((d, i) => d.classList.toggle('filled', i < entered.length));
    const check = () => {
      if (entered.length !== 4) return;
      if (this.verify(entered)) { this.unlock(); window.App.closeModal(); cb(); }
      else { msg.textContent = 'Galat PIN.'; entered = ''; paint(); }
    };
    modal.querySelectorAll('[data-pk]').forEach((b) => b.addEventListener('click', () => {
      msg.textContent = '';
      const k = b.getAttribute('data-pk');
      if (k === 'clr') entered = '';
      else if (k === 'del') entered = entered.slice(0, -1);
      else if (entered.length < 4) entered += k;
      paint(); check();
    }));
  }
};
