(function() {
  const versionSelector = document.getElementById('wiki-version-selector');
  if (versionSelector) {
    versionSelector.addEventListener('change', function() {
      window.location.href = this.value;
    });
  }

  document.querySelectorAll('.wiki-version-toggle').forEach(toggle => {
    toggle.addEventListener('click', function(event) {
      event.preventDefault();
      const parentDropdown = this.parentElement;
      parentDropdown.classList.toggle('active');
    });
  });
})();
