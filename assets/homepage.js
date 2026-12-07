(function () {
  var filters = document.querySelector('.home-filters');
  var groups = document.querySelectorAll('.home-tool-group');
  var status = document.querySelector('#filter-status');
  if (!filters || !groups.length || !status) return;
  filters.hidden = false;
  filters.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-filter]');
    if (!button || !filters.contains(button)) return;
    var selected = button.dataset.filter;
    filters.querySelectorAll('button[data-filter]').forEach(function (item) {
      item.setAttribute('aria-pressed', String(item === button));
    });
    groups.forEach(function (group) {
      group.hidden = selected !== 'all' && group.dataset.category !== selected;
    });
    status.textContent = selected === 'all' ? 'Showing all 12 platforms.' : 'Showing ' + button.textContent.trim() + '.';
  });
})();
