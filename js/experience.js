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
];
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
function draw(t) {
  frame = requestAnimationFrame(draw);
  if (t - previous < 33) return;
  previous = t;
  const scene = scenes[state.scene],
    img = scene.img;
  if (!img.naturalWidth) return;
  const w = canvas.width,
    h = canvas.height;
  offsetX += (targetX - offsetX) * 0.045;
  offsetY += (targetY - offsetY) * 0.045;
  $('backdrops').style.transform = 'translate(' + offsetX + 'px,' + offsetY + 'px) scale(1.018)';
  const factor = 1.018 * Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * factor,
    ih = img.naturalHeight * factor;
  const focus = scene.panning ? parseFloat(getComputedStyle(img).objectPosition) : scene.view;
  const x = ((w * 1.018 - iw) * focus) / 100 - w * 0.009 + offsetX,
    y = (h - ih) * 0.5 + offsetY;
  ctx.clearRect(0, 0, w, h);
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
    : 'Pause the rain, steam and camera movement.';
  cancelAnimationFrame(frame);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  $('backdrops').style.transform = '';
  if (!still() && !document.hidden) frame = requestAnimationFrame(draw);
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
  if (!scene.img.src) scene.img.src = scene.src;
  scenes.forEach((s) => {
    s.img.classList.toggle('show', s === scene);
    s.button.setAttribute('aria-current', s === scene);
  });
  $('world').setAttribute('aria-label', scene.alt);
  $('number').textContent = '0' + (state.scene + 1) + ' / 04';
  const heading = document.querySelector('h1');
  heading.textContent = scene.name;
  if (scene.key === 'room') heading.innerHTML = 'The Listening <i>Room</i>';
  roomState();
  if (dialog.open) dialog.close();
}
scenes.forEach((s, i) => {
  s.src = 'assets/scenes/' + s.key + '.webp';
  s.img = new Image();
  s.img.alt = '';
  s.img.ontransitionstart = (e) => {
    if (e.propertyName === 'object-position') s.panning = true;
  };
  s.img.ontransitionend = s.img.ontransitioncancel = (e) => {
    if (e.propertyName === 'object-position') s.panning = false;
  };
  s.img.onload = () => {
    if (i === state.scene) compose();
  };
  s.img.style.setProperty('--pos', s.focus + '%');
  $('backdrops').append(s.img);
  s.button = document.createElement('button');
  s.button.textContent = s.name;
  s.button.style.backgroundImage = 'linear-gradient(transparent,#0b0514cf),url(' + s.src + ')';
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
go(state.scene);
motion();
scenes[state.scene].img
  .decode()
  .catch(() => tell('Scene unavailable.'))
  .then(() => {
    for (const s of scenes)
      if (!s.img.src) {
        s.img.fetchPriority = 'low';
        s.img.src = s.src;
      }
  });
if (volatile) tell('Preferences will last only for this visit.');
