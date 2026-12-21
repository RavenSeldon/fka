const scenes = [
  {
    key: 'walk',
    name: 'The Walk',
    focus: 71,
    alt: 'A woman under a clear umbrella walks past record shops and pink neon reflected in the rain.',
  },
  {
    key: 'room',
    name: 'The Listening Room',
    focus: 83,
    cup: [0.473, 0.642],
    alt: 'A woman in headphones listens beside a turntable and a rain-streaked window overlooking Vancouver.',
  },
  {
    key: 'water',
    name: 'The Waterfront',
    focus: 66,
    alt: 'An empty bench beneath a streetlamp faces the harbour and mountains at dusk.',
  },
  {
    key: 'home',
    name: 'Home',
    focus: 45,
    cup: [0.18, 0.677],
    alt: 'A black cat sleeps in a warm loft under sloping windows full of city lights.',
  },
  {
    key: 'tides',
    name: 'Astral Tides',
    focus: 52,
    sky: 'stars',
    verse: 'Even in sleep, I reach for your hand.',
    alt: 'Ben and Ari sleep beneath a woven quilt while two luminous whales breach a tide of stars.',
  },
  {
    key: 'tower',
    name: 'The Glass Tower',
    focus: 60,
    sky: 'stars',
    verse: 'He crossed the sky. At her door, he waits.',
    alt: 'A genie of light and shadow waits for a princess to invite him inside. Their palms meet across the glass.',
  },
  {
    key: 'dune',
    name: 'Shai-Hulud',
    focus: 37,
    sky: 'sand',
    verse: 'Two Fremen. One very long ride home.',
    alt: 'Two Fremen ride a sandworm in a lantern-lit carriage beneath two moons.',
  },
  {
    key: 'run',
    name: 'Ben & Ari',
    focus: 43,
    sky: 'rain',
    verse: 'We stole the night. You picked the music.',
    alt: 'Ben and Ari laugh as they race across a neon bridge in an open-top car.',
  },
  {
    key: 'keeper',
    name: 'Keeper of Valhalla',
    focus: 51,
    sky: 'still',
    verse: 'FKA twigs holds the key.',
    alt: 'A bronze Valkyrie statue of FKA twigs holds a golden key before the gates of Valhalla.',
  },
  {
    key: 'vision',
    name: 'Vision Kid',
    focus: 54,
    sky: 'embers',
    verse: 'Even here in hell, she looks up.',
    alt: 'A solitary woman looks up at Vision Kid, a colossal horned demon with a crown of serpents chained between the mountains of hell.',
  },
];
const sceneNumber = n => String(n).padStart(2, '0');
const dialog = $('panel');
const panelNames = {
  chooser: 'Scenes',
  preferences: 'Settings',
  notes: 'A love letter',
  library: 'Playlist',
  info: 'A Little Love',
};
function openPanel(id) {
  for (const name in panelNames) $(name).hidden = name !== id;
  $('title').textContent = panelNames[id];
  $('notice').textContent = '';
  if (id === 'notes') {
    try {
      document.querySelector('textarea').value = localStorage.getItem('little-love.letter') || '';
    } catch {
      tell('Letter storage is unavailable here.');
    }
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('close').focus();
  if (id === 'chooser') scenes[state.scene].button.scrollIntoView({ block: 'nearest' });
}
for (const [button, panel] of Object.entries({
  scenes: 'chooser',
  brand: 'info',
  about: 'info',
  settings: 'preferences',
  mix: 'preferences',
  letter: 'notes',
  queue: 'library',
  track: 'library',
})) {
  $(button).onclick = () => openPanel(panel);
}
$('close').onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  }
};
$('save').onclick = () => {
  try {
    localStorage.setItem('little-love.letter', document.querySelector('textarea').value);
    dialog.close();
    tell('Letter saved on this device.');
  } catch {
    tell('Unable to save here. Copy your letter before closing.');
  }
};
$('erase').onclick = () => {
  if (!confirm('Erase this letter from this browser?')) return;
  try {
    localStorage.removeItem('little-love.letter');
    document.querySelector('textarea').value = '';
    tell('Letter erased.');
  } catch {
    tell('Storage unavailable.');
  }
};
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Vancouver',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
function tick() {
  document.querySelector('time').textContent = clock.format(new Date());
}
tick();
setInterval(tick, 1000);
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = async () => {
  try {
    await (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen());
  } catch {
    tell('Fullscreen isn’t available in this window.');
  }
};
document.onfullscreenchange = () => {
  icon($('full'), document.fullscreenElement ? 'exit' : 'full');
  label($('full'), document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen');
};

const media = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => state.still || media.matches;
const canvas = $('weather'),
  ctx = canvas.getContext('2d');
const drops = Array.from({ length: 250 }, () => [Math.random(), Math.random(), Math.random()]);
let frame = 0,
  previous = 0,
  offsetX = 0,
  offsetY = 0,
  targetX = 0,
  targetY = 0;
function sizeCanvas() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
sizeCanvas();
window.addEventListener('resize', sizeCanvas);
window.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || still()) return;
  targetX = 6 * (0.5 - e.clientX / innerWidth);
  targetY = 5 * (0.5 - e.clientY / innerHeight);
});
function drawSky(sky, t, w, h) {
  const stars = sky === 'stars';
  const sand = sky === 'sand';
  ctx.fillStyle = stars ? '#ffe4f2' : sand ? '#ffcf83' : '#ff8956';
  for (const [a, b, c] of drops) {
    const phase = (b + t * (0.000025 + c * 0.000035)) % 1;
    ctx.globalAlpha = (0.18 + c * 0.58) * Math.sin(phase * Math.PI) ** 2;
    const radius = 0.4 + c * 1.1;
    const x = sand ? w * phase : w * a + Math.sin(t * 0.0007 + b * 16) * (stars ? 2 : 14);
    const y = stars ? b * h : h * (sand ? 0.4 + a * 0.45 : 1 - phase * 0.85);
    ctx.fillRect(x, y, sand ? radius * 3 : radius, radius);
  }
  ctx.globalAlpha = 1;
}
function draw(t) {
  frame = requestAnimationFrame(draw);
  if (t - previous < 33) return;
  previous = t;
  const scene = scenes[state.scene],
    img = scene.img;
  if (!img.naturalWidth) return;
  const w = canvas.width,
    h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  if (scene.sky && scene.sky !== 'rain') {
    if (scene.sky !== 'still') drawSky(scene.sky, t, w, h);
    return;
  }
  offsetX += (targetX - offsetX) * 0.045;
  offsetY += (targetY - offsetY) * 0.045;
  // Dream panels keep their full framing in Sit together, even when it rains.
  if (!scene.sky)
    $('backdrops').style.transform = 'translate(' + offsetX + 'px,' + offsetY + 'px) scale(1.018)';
  const factor = 1.018 * Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * factor,
    ih = img.naturalHeight * factor;
  const focus = scene.panning ? parseFloat(getComputedStyle(img).objectPosition) : scene.view;
  const x = ((w * 1.018 - iw) * focus) / 100 - w * 0.009 + offsetX,
    y = (h - ih) * 0.5 + offsetY;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(iw, ih);
  ctx.beginPath();
  if (scene.key === 'room') {
    ctx.moveTo(0.21, 0.15);
    ctx.lineTo(0.76, 0.04);
    ctx.lineTo(0.72, 0.52);
    ctx.lineTo(0.56, 0.66);
    ctx.lineTo(0.21, 0.66);
  } else if (scene.key === 'home') {
    ctx.moveTo(0.16, 0.65);
    ctx.lineTo(0.32, 0);
    ctx.lineTo(0.81, 0);
    ctx.lineTo(0.64, 0.58);
  } else ctx.rect(0, 0, 1, 1);
  ctx.closePath();
  ctx.clip();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const [a, b, c] of drops) {
    const outside = !indoor();
    const speed = (0.05 + c * 0.24) * (outside ? 2.7 : 1);
    const yy = ((b + t * 0.001 * speed) % 1) * (h + 40);
    const len = (outside ? 14 : 8) * c + 3;
    ctx.strokeStyle = 'rgba(228,224,255,' + (0.08 + c * 0.22) + ')';
    ctx.lineWidth = 0.5 + c * 0.85;
    ctx.beginPath();
    ctx.moveTo(a * w, yy);
    ctx.lineTo(a * w + (outside ? 3 : 1) * c, yy - len);
    ctx.stroke();
  }
  ctx.restore();
  if (indoor()?.tea) {
    const base = x + iw * scene.cup[0],
      height = y + ih * scene.cup[1];
    ctx.save();
    ctx.filter = 'blur(3px)';
    for (let i = 0; i < 4; i++) {
      const age = (t / 3700 + i * 0.25) % 1;
      const d = age * ih * 0.132;
      ctx.strokeStyle = 'rgba(255,237,213,' + Math.sin(age * Math.PI) * 0.67 + ')';
      ctx.lineWidth = 3 + age * 7;
      ctx.beginPath();
      for (let j = 0; j <= 26; j++) {
        const dy = d + j;
        ctx.lineTo(base + Math.sin(dy * 0.072 + t * 0.0017 + i) * dy * 0.13 + (i - 2) * 4, height - dy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}
function motion() {
  document.body.classList.toggle('still', still());
  $('still').checked = still();
  $('still').disabled = media.matches;
  $('motionNote').textContent = media.matches
    ? 'Reduced motion is on in your system settings.'
    : 'Pause weather, stars, steam and camera movement.';
  cancelAnimationFrame(frame);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  $('backdrops').style.transform = '';
  if (!still() && !document.hidden && scenes[state.scene].sky !== 'still')
    frame = requestAnimationFrame(draw);
}
$('still').onchange = () => {
  state.still = $('still').checked;
  motion();
  remember();
};
media.addEventListener('change', motion);
document.addEventListener('visibilitychange', motion);
// On narrow screens bring the cup into frame while making tea.
function compose() {
  const scene = scenes[state.scene];
  const ratio = scene.img.naturalWidth / scene.img.naturalHeight;
  const closeUp = indoor()?.tea && innerWidth / innerHeight < ratio * 0.78;
  const fraction = innerWidth / (innerHeight * ratio);
  scene.view = closeUp
    ? Math.max(0, (scene.cup[0] - fraction * 0.69) / (1 - fraction)) * 100
    : scene.focus;
  scene.img.style.setProperty('--pos', scene.view + '%');
}
window.addEventListener('resize', compose);
function roomState() {
  compose();
  const room = indoor();
  for (const id of ['tea', 'light', 'window']) $(id).hidden = !room;
  $('world').classList.toggle('dim', room?.light === 1);
  $('world').classList.toggle('rose', room?.light === 2);
  press('tea', !!room?.tea);
  press('light', !!room?.light);
  press('window', !!room?.open);
  label($('tea'), room?.tea ? 'Finish tea' : 'Make tea');
  label($('window'), room?.open ? 'Close window' : 'Open window');
  label($('light'), 'Lights · ' + ['warm', 'dim', 'rose'][room?.light || 0]);
  mixLevels();
  remember();
}
function go(i) {
  $('toast').classList.remove('show');
  if (i !== state.scene && !still()) {
    document.querySelector('.rule').animate(
      [
        { transform: 'translateX(-6px)', opacity: 0.6 },
        { transform: 'translateX(8px)', filter: 'brightness(1.9)', offset: 0.23 },
        { transform: 'translateX(0)', filter: 'brightness(1)' },
      ],
      { duration: 410, easing: 'ease-out' },
    );
  }
  state.scene = (i + scenes.length) % scenes.length;
  const scene = scenes[state.scene];
  scene.img.fetchPriority = 'high';
  if (!scene.img.src) scene.img.src = scene.src;
  scenes.forEach((s) => {
    s.img.classList.toggle('show', s === scene);
    s.button.setAttribute('aria-current', s === scene);
  });
  $('world').setAttribute('aria-label', scene.alt);
  $('world').dataset.scene = scene.key;
  $('world').style.setProperty('--preview', 'url(' + scene.preview + ')');
  $('world').style.setProperty('--focus', scene.focus + '%');
  $('world').classList.toggle('loading', !scene.img.naturalWidth);
  $('world').style.setProperty('--wash', scene.sky ? 'url(' + scene.preview + ')' : 'none');
  $('number').textContent = sceneNumber(state.scene + 1) + ' / ' + sceneNumber(scenes.length);
  $('verse').hidden = !scene.verse;
  $('verse').textContent = scene.verse || '';
  const heading = document.querySelector('h1');
  heading.textContent = scene.name;
  if (scene.key === 'room') heading.innerHTML = 'The Listening <i>Room</i>';
  roomState();
  motion();
  if (scene.img.naturalWidth) warmNeighbours(state.scene);
  if (dialog.open) dialog.close();
}
function warmNeighbours(i) {
  for (const step of [-1, 1]) {
    const next = scenes[(i + step + scenes.length) % scenes.length];
    if (!next.img.src) {
      next.img.fetchPriority = 'low';
      next.img.src = next.src;
    }
  }
}
scenes.forEach((s, i) => {
  s.src = 'assets/scenes/' + s.key + '.webp';
  s.preview = new URL('assets/scenes/previews/' + s.key + '.webp', document.baseURI).href;
  s.img = new Image();
  s.img.alt = '';
  if (s.sky) s.img.className = 'dream';
  s.img.decoding = 'async';
  s.img.ontransitionstart = (e) => {
    if (e.propertyName === 'object-position') s.panning = true;
  };
  s.img.ontransitionend = s.img.ontransitioncancel = (e) => {
    if (e.propertyName === 'object-position') s.panning = false;
  };
  s.img.onload = () => {
    if (i !== state.scene) return;
    $('world').classList.remove('loading');
    compose();
    warmNeighbours(i);
  };
  s.img.onerror = () => {
    if (s.img.getAttribute('src') === s.src) s.img.src = s.preview;
    else if (i === state.scene) tell('Scene unavailable.');
  };
  s.img.style.setProperty('--pos', s.focus + '%');
  $('backdrops').append(s.img);
  s.button = document.createElement('button');
  const index = document.createElement('span');
  index.setAttribute('aria-hidden', 'true');
  index.textContent = sceneNumber(i + 1);
  s.button.append(index, s.name);
  s.button.style.backgroundImage = 'linear-gradient(transparent 32%,#090412eb),url(' + s.preview + ')';
  s.button.style.backgroundPosition = s.focus + '% center';
  s.button.onclick = () => go(i);
  $('chooser').append(s.button);
});
$('back').onclick = () => go(state.scene - 1);
$('forward').onclick = () => go(state.scene + 1);
$('tea').onclick = () => {
  const room = indoor();
  room.tea = !room.tea;
  roomState();
  tell(room.tea ? 'Hot leaf water. Peak technology.' : 'The last sip.');
};
$('light').onclick = () => {
  const room = indoor();
  room.light = (room.light + 1) % 3;
  roomState();
  tell(
    [
      'Warm light',
      state.scene === 3 ? 'Lights dimmed. The cat approves.' : 'Lights dimmed',
      'Rose light',
    ][room.light],
  );
};
$('window').onclick = () => {
  const room = indoor();
  room.open = !room.open;
  if (room.open) {
    state.rainOn = true;
    state.rain = state.rain || 32;
  }
  roomState();
  startRain();
  tell(room.open ? 'Vancouver has entered the room.' : 'Window closed');
};
function quiet(on) {
  document.body.classList.toggle('quiet', on);
  document.querySelector('main').inert = on;
  document.querySelector('header').inert = on;
  $('leave').hidden = !on;
  $(on ? 'leave' : 'sit').focus({ preventScroll: true });
}
$('sit').onclick = () => quiet(true);
$('leave').onclick = () => quiet(false);
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (!$('leave').hidden) {
    if (e.key === 'Escape') quiet(false);
    return;
  }
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowLeft') go(state.scene - 1);
  if (e.key === 'ArrowRight') go(state.scene + 1);
  if (e.code === 'Space' && e.target === document.body) {
    e.preventDefault();
    $('play').click();
  }
});
go(Number.isInteger(state.scene) && scenes[state.scene] ? state.scene : defaults.scene);
if (volatile) tell('Preferences will last only for this visit.');
