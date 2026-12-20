const $ = (id) => document.getElementById(id);
const paths = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  left: 'm14.5 6-6 6 6 6',
  right: 'm9.5 6 6 6-6 6',
  close: 'M6 6l12 12M18 6 6 18',
  up: 'm6 15 6-6 6 6',
  down: 'm6 9 6 6 6-6',
  rain: 'M5 15a4.5 4.5 0 0 1 .8-8.9A6.3 6.3 0 0 1 18 8a3.6 3.6 0 0 1 .5 7M8.5 14l-1 3m6-3-2 6m5.5-3-1 3M6.5 20l-.4 1',
  full: 'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
  exit: 'M8 4v5H3m18 0h-5V4m0 16v-5h5M3 15h5v5',
  settings:
    'M9.5 4 10 2h4l.5 2 2.4 1.4 2.1-.6 2 3.5-1.5 1.6v4.2l1.5 1.6-2 3.5-2.1-.6-2.4 1.4-.5 2h-4l-.5-2-2.4-1.4-2.1.6-2-3.5 1.5-1.6V9.9L3 8.3l2-3.5 2.1.6z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  tea: 'M3 10h14v4q0 5-5 5H8q-5 0-5-5zM17 11h2a2.5 2.5 0 0 1 0 5h-2M2 22h17M6 7c1-2-2-2 0-4M10 7c1-2-2-2 0-5M14 7c1-2-2-2 0-4',
  light: 'M7 3h10l4 11H3zM12 14v7m-5 0h10M17 14v4',
  window: 'M4 20V4h16v16M2 21h20M12 4v16M4 11h16M7 9l2-2m6 10 2-2',
  letter: 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2zM3 7l9 6 9-6',
  heart: 'M12 21C9 18 2 14 2 8.5 2 2 10 2 12 7c2-5 10-5 10 1.5C22 14 15 18 12 21Z',
  shuffle: 'M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3',
  repeat: 'M3 11V9q0-4 4-4h12m-3-3 3 3-3 3M21 13v2q0 4-4 4H5m3-3-3 3 3 3',
  prev: 'M5 5v14H3V5zM20 5 8 12l12 7z',
  next: 'M19 5v14h2V5zM4 5l12 7-12 7z',
  play: 'M7 4 20 12 7 20z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  volume: 'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  muted: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  queue: 'M3 5h18M3 11h12M3 17h9m5-3 5 3-5 3z',
  sliders:
    'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
};
function icon(node, name) {
  const fill = ['play', 'pause', 'next', 'prev'].includes(name);
  node.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach((node) => icon(node, node.dataset.icon));
