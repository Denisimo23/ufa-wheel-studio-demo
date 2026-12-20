(() => {
  const section = document.querySelector('.wheel-scene');
  const media = section?.querySelector('.wheel-scene__frame');
  const wheel = section?.querySelector('.wheel-photo');
  if (!section || !media || !wheel) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let start = 0;
  let distance = 1;
  let lastAngle;

  function update() {
    frame = 0;
    if (reducedMotion.matches) return;
    const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));
    const angle = Math.round(progress * 2700) / 10;
    if (angle === lastAngle) return;
    lastAngle = angle;
    wheel.style.setProperty('--wheel-angle', angle + 'deg');
  }

  function requestUpdate() {
    if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(update);
  }

  function measure() {
    start = section.getBoundingClientRect().top + window.scrollY;
    distance = Math.max(1, section.offsetHeight - media.offsetHeight);
    requestUpdate();
  }

  function applyPreference() {
    section.classList.toggle('scroll-active', !reducedMotion.matches);
    if (reducedMotion.matches) {
      window.removeEventListener('scroll', requestUpdate);
      wheel.style.removeProperty('--wheel-angle');
      lastAngle = undefined;
    } else {
      window.addEventListener('scroll', requestUpdate, { passive: true });
      measure();
    }
  }

  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('pageshow', measure);
  const preferenceChanged = reducedMotion.addEventListener ? 'addEventListener' : 'addListener';
  if (preferenceChanged === 'addEventListener') reducedMotion.addEventListener('change', applyPreference);
  else reducedMotion.addListener(applyPreference);
  applyPreference();
})();
