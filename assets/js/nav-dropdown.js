(function() {
    (function() {
      const dropdown = document.querySelector('.nav-dropdown');
      const trigger = document.querySelector('.nav-dropdown-trigger');
      const menu = document.querySelector('.nav-dropdown-menu');
      const modToggles = document.querySelectorAll('.dropdown-mod-toggle');
      let isDesktop = window.innerWidth >= 768;
      let isOpen = false;
      let wasOpenedByClick = false;
      let closeDropdownTimeout = null;

      function updateMediaQuery() {
        isDesktop = window.innerWidth >= 768;
      }

      function openDropdown() {
        // Cancel any pending close
        if (closeDropdownTimeout) {
          clearTimeout(closeDropdownTimeout);
          closeDropdownTimeout = null;
        }
        if (!isOpen) {
          isOpen = true;
          menu.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      }

      function closeSubmenu(toggle, delay = 0) {
        const performClose = () => {
          const submenu = toggle.nextElementSibling;
          if (submenu) {
            submenu.classList.remove('open');
            submenu.setAttribute('inert', '');
            toggle.setAttribute('aria-expanded', 'false');
          }
        };

        if (delay > 0) {
          setTimeout(performClose, delay);
        } else {
          performClose();
        }
      }

      function closeDropdown(delay = 0) {
        if (closeDropdownTimeout) {
          clearTimeout(closeDropdownTimeout);
          closeDropdownTimeout = null;
        }

        const performClose = () => {
          if (isOpen) {
            isOpen = false;
            menu.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
            wasOpenedByClick = false;
            // Close all submenus
            modToggles.forEach(toggle => {
              closeSubmenu(toggle);
            });
          }
        };

        if (delay > 0) {
          closeDropdownTimeout = setTimeout(performClose, delay);
        } else {
          performClose();
        }
      }

      function toggleDropdown() {
        if (isOpen) {
          // Only close if it was opened by a click, otherwise mark it as clicked-open
          if (wasOpenedByClick) {
            closeDropdown();
          } else {
            wasOpenedByClick = true;
          }
        } else {
          openDropdown();
          wasOpenedByClick = true;
        }
      }

      // Click handler for main trigger button
      trigger.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleDropdown();
      });

      // Hover handlers (desktop only)
      dropdown.addEventListener('mouseenter', function() {
        if (isDesktop && !wasOpenedByClick) {
          openDropdown();
        }
      });

      dropdown.addEventListener('mouseleave', function() {
        if (isDesktop && !wasOpenedByClick) {
          closeDropdown(150);
        }
      });

      // Mod submenu toggles
      modToggles.forEach(toggle => {
        // Initialize submenu as inert (not in tab order)
        const submenu = toggle.nextElementSibling;
        if (submenu) {
          submenu.setAttribute('inert', '');
        }

        toggle.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          const submenu = this.nextElementSibling;
          const isExpanded = this.getAttribute('aria-expanded') === 'true';

          if (isExpanded) {
            closeSubmenu(this);
          } else {
            // Close all other submenus first (accordion behavior)
            modToggles.forEach(otherToggle => {
              if (otherToggle !== this) {
                closeSubmenu(otherToggle);
              }
            });
            submenu.classList.add('open');
            submenu.removeAttribute('inert');
            this.setAttribute('aria-expanded', 'true');
          }
        });
      });

      // Close on click outside
      document.addEventListener('click', function(e) {
        if (!dropdown.contains(e.target)) {
          closeDropdown();
        }
      });

      // Keyboard navigation
      trigger.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleDropdown();
        } else if (e.key === 'Escape') {
          closeDropdown();
          trigger.focus();
        } else if (e.key === 'ArrowDown' && isOpen) {
          e.preventDefault();
          const firstToggle = menu.querySelector('.dropdown-mod-toggle');
          if (firstToggle) firstToggle.focus();
        }
      });

      // Handle Escape key in menu
      menu.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeDropdown();
          trigger.focus();
        }
      });

      // Close on window resize to reset state
      window.addEventListener('resize', updateMediaQuery);

      // Prevent dropdown from closing when tabbing within it
      menu.addEventListener('focusout', function(e) {
        if (!dropdown.contains(e.relatedTarget) && !trigger.contains(e.relatedTarget)) {
          closeDropdown();
        }
      });
    })();
})();
