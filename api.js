// Stockhaven browser API. Talks to the PHP server in api/index.php.
// Every function returns data or throws an Error with a message to show the user.
const NexoraAPI = (() => {
  const BASE = 'api/index.php?action=';

  async function call(action, options = {}) {
    let url = BASE + action;
    if (options.params) url += '&' + new URLSearchParams(options.params).toString();
    let response;
    try {
      response = await fetch(url, {
        method: options.method || 'GET',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
    } catch (e) {
      throw new Error('Cannot reach the Stockhaven server. Check your connection and try again.');
    }
    let data = {};
    try { data = await response.json(); } catch (e) {}
    if (!response.ok) throw new Error(data.error || ('Request failed (' + response.status + ').'));
    return data;
  }

  return {
    // ----- Customer -----
    submitSubscription: (details) =>
      call('submit_subscription', { method: 'POST', body: details }).then(d => d.subscription),

    mySubscriptions: (email) =>
      call('my_subscriptions', { params: { email } }).then(d => d.subscriptions),

    // ----- Accounts -----
    register: (details) =>
      call('register', { method: 'POST', body: details }).then(d => d.user),

    login: (identifier, password) =>
      call('login', { method: 'POST', body: { identifier, password } }).then(d => d.user),

    logout: () =>
      call('logout', { method: 'POST', body: {} }),

    me: () =>
      call('me').then(d => d.user),

    saveAccount: (details) =>
      call('save_account', { method: 'POST', body: details }).then(d => d.user),

    changePassword: (oldPassword, newPassword) =>
      call('change_password', { method: 'POST', body: { old: oldPassword, new: newPassword } }),

    requestDeleteAccount: () =>
      call('request_delete_account', { method: 'POST' }),

    // ----- Stores and products -----
    saveCatalogue: (store, products, baseRev) =>
      call('save_catalogue', { method: 'POST', body: { store, products, baseRev } }),

    // Sends a store logo or background. Returns { url } of the saved picture.
    uploadStoreImage: async (blob, type) => {
      const form = new FormData();
      form.append('image', blob, type === 'image/png' ? 'store.png' : 'store.jpg');
      let response;
      try {
        response = await fetch(BASE + 'upload_store_image', { method: 'POST', credentials: 'same-origin', body: form });
      } catch (e) {
        throw new Error('Cannot reach the Stockhaven server. Check your connection and try again.');
      }
      let data = {};
      try { data = await response.json(); } catch (e) {}
      if (!response.ok) throw new Error(data.error || ('Upload failed (' + response.status + ').'));
      return data;
    },

    // Sends one photo and its small thumbnail. Returns { url } of the saved photo.
    uploadPhoto: async (full, thumb) => {
      const form = new FormData();
      form.append('photo', full, 'photo.jpg');
      form.append('thumb', thumb, 'thumb.jpg');
      let response;
      try {
        response = await fetch(BASE + 'upload_photo', { method: 'POST', credentials: 'same-origin', body: form });
      } catch (e) {
        throw new Error('Cannot reach the Stockhaven server. Check your connection and try again.');
      }
      let data = {};
      try { data = await response.json(); } catch (e) {}
      if (!response.ok) throw new Error(data.error || ('Upload failed (' + response.status + ').'));
      return data;
    },

    syncCheck: () =>
      call('sync_check').then(d => d.v),

    myCatalogue: () =>
      call('my_catalogue'),

    resetPlan: () =>
      call('reset_plan', { method: 'POST', body: {} }),

    requestReview: () =>
      call('request_review', { method: 'POST', body: {} }),
    deleteAlert: (id) =>
      call('delete_alert', { method: 'POST', body: { id } }),

    clearAlerts: () =>
      call('clear_alerts', { method: 'POST', body: {} }),

    publicCatalogue: () =>
      call('public_catalogue').then(d => d.catalogue),

    // ----- Cart, orders and notifications -----
    myUserState: () =>
      call('my_user_state').then(d => d.state),

    saveUserState: (state) =>
      call('save_user_state', { method: 'POST', body: state }),

    myOrders: () =>
      call('my_orders').then(d => d.orders),

    saveOrders: (orders) =>
      call('save_orders', { method: 'POST', body: { orders } }),

    guestOrder: (order) =>
      call('guest_save_order', { method: 'POST', body: order }),

    rejectOrder: (code, reason) =>
      call('seller_reject_order', { method: 'POST', body: { code, reason } }),

    myAlerts: () =>
      call('my_alerts').then(d => d.alerts),

    myStatus: () =>
      call('my_status').then(d => d.store),

    saveAlerts: (alerts) =>
      call('save_alerts', { method: 'POST', body: { alerts } }),

    // Seller's own Stockhaven payout record (Stockhaven-collects stores only)
    myPayouts: () => call('my_payouts'),

    // ----- Admin -----
    adminLogin: (username, password) =>
      call('admin_login', { method: 'POST', body: { username, password } }),

    adminLogout: () =>
      call('admin_logout', { method: 'POST', body: {} }),

    adminMe: () =>
      call('admin_me').then(d => d.ok),

    adminList: () =>
      call('admin_subscriptions').then(d => d.subscriptions),

    adminApprove: (id) =>
      call('admin_approve', { method: 'POST', body: { id } }).then(d => d.subscription),

    adminReject: (id, reason) =>
      call('admin_reject', { method: 'POST', body: { id, reason } }).then(d => d.subscription),
  };
})();
