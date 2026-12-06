const scene = document.querySelector('.scene');
const button = document.querySelector('[data-play]');
const status = document.querySelector('[data-status]');
let frame = null;
let timeout;

function stop(message = '') {
  clearTimeout(timeout);
  frame?.remove();
  frame = null;
  button.textContent = button.dataset.play;
  button.setAttribute('aria-pressed', 'false');
  status.textContent = typeof message === 'string' ? message : '';
}

function start() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl');
  if (!context) {
    stop(button.dataset.unsupported);
    return;
  }
  context.getExtension('WEBGL_lose_context')?.loseContext();
  const effect = document.createElement('iframe');
  frame = effect;
  effect.title = 'Silk Cascade';
  effect.tabIndex = -1;
  effect.setAttribute('aria-hidden', 'true');
  effect.setAttribute('sandbox', 'allow-scripts');
  effect.addEventListener('load', () => {
    if (frame !== effect) return;
    effect.contentWindow.postMessage({type: 'param', name: 'FLOW_SPEED', value: 0.2}, '*');
  }, {once: true});
  effect.src = 'silk-cascade.html';
  scene.append(effect);
  button.textContent = button.dataset.stop;
  button.setAttribute('aria-pressed', 'true');
  status.textContent = '';
  timeout = setTimeout(stop, 8000);
}

button.hidden = false;
button.addEventListener('click', () => frame ? stop() : start());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) stop();
  }).observe(scene);
}
