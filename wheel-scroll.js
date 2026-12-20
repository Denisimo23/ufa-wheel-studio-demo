(() => {
  const section = document.querySelector('.wheel-scene');
  const media = section?.querySelector('.wheel-scene__frame');
  if (!section || !media) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const phase = (progress, from, to) => ease(clamp((progress - from) / (to - from)));
  const properties = ['--wheel-angle', '--camera-zoom', '--camera-track', '--scene-dark', '--copy-opacity'];
  let frame = 0;
  let start = 0;
  let distance = 1;
  let lastProgress;

  function update() {
    frame = 0;
    if (reducedMotion.matches) return;
    const progress = clamp((window.scrollY - start) / distance);
    if (progress === lastProgress) return;
    lastProgress = progress;

    // First turn on the spot, then approach the hub, then hold black briefly.
    const copy = 1 - phase(progress, .09, .39);
    const values = [
      (progress * 480).toFixed(2) + 'deg',
      (1 + 2.45 * phase(progress, .11, .77)).toFixed(4),
      phase(progress, .17, .72).toFixed(4),
      phase(progress, .55, .91).toFixed(4),
      copy.toFixed(4)
    ];
    properties.forEach((property, i) => section.style.setProperty(property, values[i]));
    section.classList.toggle('copy-off', copy === 0);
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
      properties.forEach(property => section.style.removeProperty(property));
      section.classList.remove('copy-off');
      lastProgress = undefined;
    } else {
      window.addEventListener('scroll', requestUpdate, { passive: true });
      measure();
    }
  }

  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('pageshow', measure);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', applyPreference);
  else reducedMotion.addListener(applyPreference);
  applyPreference();
})();
