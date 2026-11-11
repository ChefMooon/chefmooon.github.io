(function() {
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }

  const analyticsId = document.querySelector('meta[name="analytics-id"]')?.content || '';
  const analyticsEnabled = document.querySelector('meta[name="analytics-env"]')?.content === 'production' && analyticsId !== '';

  window.__analyticsConsent = window.__analyticsConsent || {
    STORAGE_KEY: 'chefmooon-analytics-consent-v1',
    ENABLED: analyticsEnabled,
    GA_ID: analyticsId,
    shouldShowModal: function() {
      const saved = this.getChoice();
      if (saved) return false;

      const gpcEnabled = typeof navigator !== 'undefined' && navigator.globalPrivacyControl === true;
      if (gpcEnabled) {
        this.saveChoice('declined');
        gtag('consent', 'update', {
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied'
        });
        return false;
      }

      return true;
    },
    getChoice: function() {
      try {
        return JSON.parse(window.localStorage.getItem(this.STORAGE_KEY));
      } catch (e) {
        return null;
      }
    },
    saveChoice: function(choice) {
      const value = {
        choice: choice,
        timestamp: Date.now(),
        version: 'v1'
      };

      try {
        window.localStorage.setItem(this.STORAGE_KEY, JSON.stringify(value));
      } catch (e) {}

      gtag('consent', 'update', {
        analytics_storage: choice === 'accepted' ? 'granted' : 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    },
    loadAnalytics: function() {
      if (!this.ENABLED || !this.GA_ID || window.__analyticsLoaded) return;

      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + this.GA_ID;
      script.onload = function() {
        window.__analyticsLoaded = true;
        gtag('js', new Date());
        gtag('config', window.__analyticsConsent.GA_ID, { anonymize_ip: true });
      };
      document.head.appendChild(script);
    }
  };

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  const savedConsent = window.__analyticsConsent.getChoice();
  if (savedConsent && savedConsent.choice === 'accepted') {
    window.__analyticsConsent.loadAnalytics();
  }
})();
