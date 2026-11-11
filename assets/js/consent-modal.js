(function() {
const consentModal = document.getElementById('analytics-consent-modal');
    const consentApi = window.__analyticsConsent;

    function openConsentModal() {
      if (!consentModal) return;
      consentModal.hidden = false;
      consentModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('consent-modal-open');
    }

    function closeConsentModal() {
      if (!consentModal) return;
      consentModal.hidden = true;
      consentModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('consent-modal-open');
    }

    function applyChoice(choice) {
      if (consentApi && typeof consentApi.saveChoice === 'function') {
        consentApi.saveChoice(choice);
      }
      if (choice === 'accepted' && consentApi && typeof consentApi.loadAnalytics === 'function') {
        consentApi.loadAnalytics();
      }
      closeConsentModal();
    }

    document.querySelectorAll('[data-open-consent-modal]').forEach(btn => btn.addEventListener('click', openConsentModal));
    document.querySelectorAll('[data-close-consent-modal]').forEach(btn => btn.addEventListener('click', closeConsentModal));
    document.querySelector('[data-consent-accept]')?.addEventListener('click', function() { applyChoice('accepted'); });
    document.querySelector('[data-consent-decline]')?.addEventListener('click', function() { applyChoice('declined'); });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && !consentModal?.hidden) closeConsentModal();
    });

    if (consentApi && consentApi.shouldShowModal()) {
      openConsentModal();
    }
})();
