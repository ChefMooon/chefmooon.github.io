(function() {
(function() {
      const hamburger = document.getElementById('mobile-menu-trigger');
      const mobileMenu = document.getElementById('mobile-menu');
      const modsToggle = document.getElementById('mobile-mods-toggle');
      const modsList = document.getElementById('mobile-mods-list');
      const modToggles = document.querySelectorAll('.mobile-mod-toggle');
      const mobileMenuLinks = document.querySelectorAll('.mobile-menu-link');

      // Hamburger toggle
      hamburger.addEventListener('click', function() {
        const isOpen = mobileMenu.classList.toggle('open');
        hamburger.classList.toggle('open', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
      });

      // Mods dropdown toggle in mobile menu
      modsToggle.addEventListener('click', function() {
        const isOpen = modsList.classList.contains('open');
        modsList.classList.toggle('open', !isOpen);
        modsToggle.setAttribute('aria-expanded', !isOpen);
      });

      // Individual mod submenu toggles
      modToggles.forEach(toggle => {
        toggle.addEventListener('click', function(e) {
          e.preventDefault();
          const submenu = this.nextElementSibling;
          const isOpen = submenu.classList.contains('open');

          // Close all other submenus
          document.querySelectorAll('.mobile-mod-submenu').forEach(menu => {
            if (menu !== submenu) {
              menu.classList.remove('open');
            }
          });

          // Toggle current submenu
          submenu.classList.toggle('open', !isOpen);
          this.setAttribute('aria-expanded', !isOpen);
        });
      });

      // Close mobile menu when clicking a link
      mobileMenuLinks.forEach(link => {
        link.addEventListener('click', function() {
          mobileMenu.classList.remove('open');
          hamburger.classList.remove('open');
          hamburger.setAttribute('aria-expanded', false);
        });
      });

      // Close mobile menu when clicking outside
      document.addEventListener('click', function(e) {
        if (!document.querySelector('nav').contains(e.target)) {
          mobileMenu.classList.remove('open');
          hamburger.classList.remove('open');
          hamburger.setAttribute('aria-expanded', false);
        }
      });

      // Close mobile menu on Escape key
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
          mobileMenu.classList.remove('open');
          hamburger.classList.remove('open');
          hamburger.setAttribute('aria-expanded', false);
        }
      });
    })();
})();
