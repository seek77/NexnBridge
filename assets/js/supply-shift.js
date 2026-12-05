(() => {
  const allocation = document.querySelector('#supply-priority .allocation');
  const launchHours = allocation.querySelector('.launch .hours');
  const replayShift = allocation.querySelector('.replay-shift');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const donorHours = allocation.querySelectorAll('.donor');
  const receiverHours = launchHours.querySelectorAll('.receiver');

  function playTransfer() {
    if (reducedMotion.matches) return;
    receiverHours.forEach((receiver, i) => {
      const from = donorHours[i].getBoundingClientRect();
      const to = receiver.getBoundingClientRect();
      receiver.style.setProperty('--from-x', (from.left - to.left) + 'px');
      receiver.style.setProperty('--from-y', (from.top - to.top) + 'px');
    });
    allocation.classList.add('show-transfer');
    for (const animation of launchHours.getAnimations({ subtree: true })) {
      animation.currentTime = 0;
      animation.play();
    }
  }

  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      playTransfer();
    }
  }, { threshold: .5 });
  observer.observe(launchHours);
  replayShift.hidden = false;
  replayShift.addEventListener('click', () => {
    observer.disconnect();
    playTransfer();
  });
})();
