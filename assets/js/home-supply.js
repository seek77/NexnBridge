(() => {
  const figure = document.getElementById('supply-transfer');
  if (!figure) return;

  const controls = figure.querySelector('.supply-switch');
  const buttons = controls.querySelectorAll('button');
  const outcomes = figure.querySelectorAll('.supply-outcome');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer;
  let timer;
  let inView = false;

  function selectPlan(plan) {
    figure.dataset.active = plan;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.plan === plan));
    }
    for (const outcome of outcomes) {
      outcome.setAttribute('aria-hidden', String(outcome.dataset.plan !== plan));
    }
  }

  function stopPreview() {
    clearTimeout(timer);
    observer?.disconnect();
    document.removeEventListener('visibilitychange', schedulePreview);
  }

  function schedulePreview() {
    clearTimeout(timer);
    if (inView && !document.hidden) {
      timer = setTimeout(() => {
        stopPreview();
        selectPlan('launch');
      }, 850);
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      stopPreview();
      selectPlan(button.dataset.plan);
    });
  }
  controls.addEventListener('focusin', () => {
    stopPreview();
    figure.querySelector('#supply-outcomes').setAttribute('aria-live', 'polite');
  });
  motion.addEventListener('change', stopPreview);

  selectPlan(motion.matches ? 'launch' : 'base');
  controls.hidden = false;
  figure.querySelector('.supply-timeline').hidden = false;

  if (!motion.matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .55;
      schedulePreview();
    }, { threshold: .55 });
    document.addEventListener('visibilitychange', schedulePreview);
    observer.observe(figure);
  }
})();
