(function () {
  'use strict';

  // Portal tab switcher
  document.querySelectorAll('[data-ua-tabs]').forEach(function (tabGroup) {
    var tabs = tabGroup.querySelectorAll('[data-ua-tab]');
    var container = tabGroup.parentElement || document;
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-ua-tab');
        tabs.forEach(function (t) { t.classList.remove('is-active'); });
        btn.classList.add('is-active');
        container.querySelectorAll('[data-ua-pane]').forEach(function (pane) {
          pane.style.display = pane.getAttribute('data-ua-pane') === target ? '' : 'none';
        });
      });
    });
  });

  // Security Store basket
  var cart = {};
  var countEl = document.getElementById('ua-cart-count');
  var summaryEl = document.getElementById('ua-cart-summary');
  var orderForm = document.getElementById('ua-order-form');
  var statusEl = document.getElementById('ua-order-status');
  var config = window.UmbraAcademyConfig || { products: [], restUrl: '' };

  function renderCart() {
    if (!countEl || !summaryEl) return;
    var items = [];
    var totalQty = 0;
    var totalNaira = 0;
    Object.keys(cart).forEach(function (sku) {
      var prod = (config.products || []).find(function (p) { return p.sku === sku; });
      if (!prod) return;
      var qty = cart[sku];
      totalQty += qty;
      totalNaira += qty * Number(prod.price_naira || 0);
      items.push(prod.name + ' × ' + qty);
    });
    countEl.textContent = String(totalQty);
    summaryEl.textContent = totalQty === 0
      ? 'No items added yet.'
      : items.join(' · ') + ' — Estimated Total: ₦' + totalNaira.toLocaleString('en-NG');
  }

  document.querySelectorAll('.ua-add-cart').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var sku = btn.getAttribute('data-sku');
      if (!sku) return;
      cart[sku] = (cart[sku] || 0) + 1;
      renderCart();
    });
  });

  if (orderForm && statusEl) {
    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var itemsPayload = Object.keys(cart).map(function (sku) {
        return { sku: sku, quantity: cart[sku] };
      });
      if (!itemsPayload.length) {
        statusEl.innerHTML = '<div class="ua-error">Add at least one security item to your order basket first.</div>';
        return;
      }
      var fd = new FormData(orderForm);
      statusEl.innerHTML = '<p>Submitting order...</p>';
      fetch(config.restUrl + '/store/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fd.get('full_name'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          buyer_type: fd.get('buyer_type'),
          delivery_method: fd.get('delivery_method'),
          delivery_address: fd.get('delivery_address'),
          items: itemsPayload
        })
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data && data.success) {
            cart = {};
            renderCart();
            orderForm.reset();
            statusEl.innerHTML = '<div class="ua-success">Order logged! Reference: <strong>' + data.orderRef + '</strong> · Total: ₦' + Number(data.totalNaira).toLocaleString('en-NG') + '</div>';
          } else {
            statusEl.innerHTML = '<div class="ua-error">' + ((data && data.error) || 'Could not submit order.') + '</div>';
          }
        })
        .catch(function () {
          statusEl.innerHTML = '<div class="ua-error">Network error submitting order. Please try again.</div>';
        });
    });
  }
})();
