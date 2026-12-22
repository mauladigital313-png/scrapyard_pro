window.I18N = {
  en: {
    nav_dashboard: 'Dashboard', nav_rates: 'Daily Rates', nav_khareed: 'Khareed',
    nav_bikri: 'Bikri', nav_khata: 'Khata', nav_kharch: 'Kharch',
    nav_stock: 'Stock', nav_reports: 'Reports', nav_cash: 'Galla', nav_settings: 'Settings',
    bnav_home: 'Home', bnav_buy: 'Khareed', bnav_sell: 'Bikri', bnav_khata: 'Khata', bnav_stock: 'Stock',
    lang_btn: 'हिंदी', pin_locked: 'PIN Locked', pin_unlocked: 'Unlocked',
    sync_local: 'Local', sync_synced: 'Synced', sync_pending: 'Pending',
    no_records: 'Koi record nahi mila.', export_csv: 'CSV Export',
    yard_title: 'Midnight Trading Cockpit', btn_new_khareed: '+ Khareed', btn_new_bikri: 'New Bikri',
    kpi_buy_today: 'Aaj Ki Khareed', kpi_sell_today: 'Aaj Ki Bikri',
    kpi_exp_today: 'Aaj Ke Kharch', kpi_stock_val: 'Godown Stock',
    add_line: 'Add Item Row', subtotal: 'Subtotal', gst_toggle: 'GST Bill Lagao',
    round_toggle: 'Round Off (₹1)', gst_amt: 'GST Amount', round_off: 'Round Off',
    net_recv: 'Net Receivable', pay_mode: 'Payment Mode', recv_now: 'Abhi Mila',
    bal_due: 'Baaki (Due)', save_sell: 'Save Bikri Dispatch',
    hamali: 'Hamali (₹)', transport: 'Bhada (₹)', tolai: 'Tolai (₹)',
    brokerage: 'Brokerage (₹)', other_ded: 'Other (₹)', total_ded: 'Total Dispatch Kharch',
    kanta_gross: 'Gross (Kg)', kanta_tare: 'Tare (Kg)', kanta_net: 'Net (Kg)'
  },
  hi: {
    nav_dashboard: 'डैशबोर्ड', nav_rates: 'भाव', nav_khareed: 'ख़रीद',
    nav_bikri: 'बिक्री', nav_khata: 'खाता', nav_kharch: 'ख़र्च',
    nav_stock: 'स्टॉक', nav_reports: 'रिपोर्ट', nav_cash: 'गल्ला', nav_settings: 'सेटिंग्स',
    bnav_home: 'होम', bnav_buy: 'ख़रीद', bnav_sell: 'बिक्री', bnav_khata: 'खाता', bnav_stock: 'स्टॉक',
    lang_btn: 'Roman', pin_locked: 'पिन लॉक', pin_unlocked: 'अनलॉक',
    sync_local: 'लोकल', sync_synced: 'सिंक', sync_pending: 'पेंडिंग',
    no_records: 'कोई रिकॉर्ड नहीं मिला।', export_csv: 'CSV डाउनलोड',
    yard_title: 'मिडनाइट ट्रेडिंग कॉकपिट', btn_new_khareed: '+ ख़रीद', btn_new_bikri: 'नई बिक्री',
    kpi_buy_today: 'आज की ख़रीद', kpi_sell_today: 'आज की बिक्री',
    kpi_exp_today: 'आज के ख़र्च', kpi_stock_val: 'गोदाम स्टॉक',
    add_line: 'आइटम जोड़ें', subtotal: 'सबटोटल', gst_toggle: 'GST लगाएँ',
    round_toggle: 'राउंड ऑफ़', gst_amt: 'GST रक़म', round_off: 'राउंड ऑफ़',
    net_recv: 'शुद्ध मिलना है', pay_mode: 'भुगतान तरीका', recv_now: 'अभी प्राप्त',
    bal_due: 'बाक़ी रक़म', save_sell: 'बिल सेव करें',
    hamali: 'हमाली (₹)', transport: 'भाड़ा (₹)', tolai: 'तुलाई (₹)',
    brokerage: 'दलाली (₹)', other_ded: 'अन्य (₹)', total_ded: 'कुल खर्च',
    kanta_gross: 'ग्रॉस (Kg)', kanta_tare: 'खाली (Kg)', kanta_net: 'नेट (Kg)'
  }
};
window.t = (k) => {
  const lang = (window.Store && window.Store.state && window.Store.state.settings.language) || 'en';
  return (window.I18N[lang] && window.I18N[lang][k]) || window.I18N.en[k] || k;
};
window.itemName = (item) => {
  if (!item) return '';
  const lang = (window.Store && window.Store.state && window.Store.state.settings.language) || 'en';
  return lang === 'hi' ? (item.name_hi || item.name_en) : (item.name_en || item.name_hi);
};
