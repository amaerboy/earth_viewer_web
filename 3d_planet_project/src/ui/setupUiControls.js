export function setupUiControls({ state, clouds, atmosphere, stars, resetView }) {
  const pauseButton = document.querySelector('#pause-button');
  const resetButton = document.querySelector('#reset-button');
  const cloudsButton = document.querySelector('#clouds-button');
  const atmosphereButton = document.querySelector('#atmosphere-button');
  const starsButton = document.querySelector('#stars-button');

  pauseButton.addEventListener('click', () => {
    state.paused = !state.paused;
    pauseButton.setAttribute('aria-pressed', String(state.paused));
    pauseButton.querySelector('span:last-child').textContent = state.paused ? 'Play' : 'Pause';
    pauseButton.querySelector('.button-icon').textContent = state.paused ? '▶' : 'Ⅱ';
  });

  resetButton.addEventListener('click', resetView);

  cloudsButton.addEventListener('click', () => {
    state.cloudsVisible = !state.cloudsVisible;
    clouds.visible = state.cloudsVisible;
    cloudsButton.setAttribute('aria-pressed', String(state.cloudsVisible));
  });

  atmosphereButton.addEventListener('click', () => {
    state.atmosphereVisible = !state.atmosphereVisible;
    atmosphere.visible = state.atmosphereVisible;
    atmosphereButton.setAttribute('aria-pressed', String(state.atmosphereVisible));
  });

  starsButton.addEventListener('click', () => {
    state.starsVisible = !state.starsVisible;
    stars.visible = state.starsVisible;
    starsButton.setAttribute('aria-pressed', String(state.starsVisible));
  });
}
