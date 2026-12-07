(function() {
  const button = document.getElementById('back-to-top');
  if (!button) return;

  const THRESHOLD = 300;
  let framePending = false;

  function update() {
    button.classList.toggle('is-visible', window.scrollY > THRESHOLD);
  }

  window.addEventListener('scroll', function() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(function() {
      update();
      framePending = false;
    });
  }, { passive: true });

  button.addEventListener('click', function() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    document.querySelector('.nav-logo')?.focus({ preventScroll: true });
  });

  update();
})();
