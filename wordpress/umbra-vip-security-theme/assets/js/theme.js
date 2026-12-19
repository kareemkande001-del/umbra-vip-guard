(function () {
  'use strict';

  // Mobile navigation drawer
  var toggle = document.getElementById('umbra-menu-toggle');
  var drawer = document.getElementById('umbra-mobile-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      var isOpen = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // Interactive Services Overview sector filter
  var filterButtons = document.querySelectorAll('[data-umbra-filter]');
  var sectorCards = document.querySelectorAll('[data-umbra-sector]');
  if (filterButtons.length && sectorCards.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-umbra-filter');
        filterButtons.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        sectorCards.forEach(function (card) {
          var sector = card.getAttribute('data-umbra-sector');
          card.style.display = (filter === 'all' || sector === filter) ? '' : 'none';
        });
      });
    });
  }
})();
