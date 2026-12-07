// Make overflowing tables keyboard-reachable even in browsers that do not
// automatically focus scroll containers. Preserve any author-supplied tabindex.
(() => {
  const tables = document.querySelectorAll('.post-content table');
  const managed = new WeakSet();
  const update = () => {
    tables.forEach(table => {
      const scrollable = getComputedStyle(table).overflowX === 'auto' && table.scrollWidth > table.clientWidth;
      if (scrollable && !table.hasAttribute('tabindex')) {
        table.setAttribute('tabindex', '0');
        managed.add(table);
      } else if (!scrollable && managed.has(table)) {
        table.removeAttribute('tabindex');
        managed.delete(table);
      }
    });
  };
  update();
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
})();
