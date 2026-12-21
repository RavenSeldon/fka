// BEN.MD · Resonance v1. Vendored with the player. Only data crosses sites.
function resonanceCatalog() {
  const root =
    location.hostname === 'benamuwo.me'
      ? new URL('/resonance/', location.origin)
      : new URL('https://ravenseldon.github.io/Resonance/');
  const key = 'ben.resonance.catalog.v1';
  const tracks = [];
  const ids = new Set();
  function decode(data) {
    if (
      data?.version !== 1 ||
      !Array.isArray(data.tracks) ||
      !data.tracks.length ||
      data.tracks.length > 2000
    )
      throw Error('Invalid catalog');
    // The four players that bundle this set read only the original tracks field.
    const legacy = data.legacyTracks === undefined ? [] : data.legacyTracks;
    if (!Array.isArray(legacy) || data.tracks.length + legacy.length > 2000)
      throw Error('Invalid legacy list');
    const unique = new Set();
    const files = new Set();
    function song({ id, ext, artist, title, file }, linked) {
      if (
        typeof id !== 'string' ||
        !/^[a-f0-9]{64}$/.test(id) ||
        unique.has(id) ||
        !['mp3', 'm4a'].includes(ext) ||
        [artist, title].some((s) => typeof s !== 'string' || !s.trim() || s.length > 120)
      )
        throw Error('Invalid song');
      unique.add(id);
      let src;
      if (linked) {
        if (
          ext !== 'm4a' ||
          typeof file !== 'string' ||
          !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}[.]m4a$/.test(file) ||
          files.has(file)
        )
          throw Error('Invalid legacy filename');
        files.add(file);
        src = new URL(file, 'https://benamuwo.me/seventh-seat/audio/').href;
      } else {
        src = new URL('audio/' + id + '.' + ext, root).href;
      }
      return { id: 'rs-' + id, artist, title, ext, src };
    }
    const hosted = data.tracks.map((t) => song(t, false));
    hosted.splice(3, 0, ...legacy.map((t) => song(t, true)));
    return hosted;
  }
  // Additions never reorder a running playlist. Retirements take effect next visit.
  function append(list) {
    const added = list.filter((t) => !ids.has(t.id));
    added.forEach((t) => {
      ids.add(t.id);
      tracks.push(t);
    });
    return added;
  }
  try {
    append(decode(JSON.parse(localStorage.getItem(key))));
  } catch {
    /* optional */
  }
  function watch(accept) {
    let busy = false,
      last = 0;
    async function refresh() {
      if (busy || document.hidden || Date.now() - last < 10000) return;
      busy = true;
      last = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const response = await fetch(new URL('library.json', root), {
          signal: controller.signal,
          cache: 'no-cache',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
        });
        if (!response.ok) return;
        const data = await response.json();
        const added = append(decode(data));
        try {
          localStorage.setItem(key, JSON.stringify(data));
        } catch {
          /* optional */
        }
        if (added.length) accept(added);
      } catch {
        /* Local playlist and active audio remain intact. */
      } finally {
        clearTimeout(timer);
        busy = false;
      }
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    window.addEventListener('pageshow', refresh);
    setInterval(refresh, 90000);
  }
  return { tracks, watch };
}

// The original songs are already bundled. Keep legacy export IDs.
const catalog = resonanceCatalog();
const builtInIds = [
  'rs-fb17ce15782034fba6bf2b286fa535dd49fa0b723b23bc3a5749a53510ae817b',
  'rs-21de5d923189594006f671b9f3f3a5506a019e1a9687b9c6142157be22319913',
  'rs-6ece560b911061cdeab46ebea5f28f41b6f240e17a7f03944011f1666f14930c',
];
function sharedTrack(id) {
  const i = builtInIds.indexOf(id);
  return i >= 0 ? originals[i] : catalog.tracks.find((t) => t.id === id);
}
// Resolve by recording so custom order, saved queues and renamed tracks keep their art.
const sleeves = new Map([
  ['afterglow', ['tides', 50]],
  ['low-tide', ['water', 85]],
  ['night-bus', ['walk', 82]],
  ['rs-a4454a8281aa3de19087d3497af298c9c12eb05930829d11b2418ee36bcf9bdd', ['dune', 37]], // Fission
  ['rs-ea3b564fffbb1be444346880e1636b8650da1a8ce1bf0b21e65d05ba16eb9625', ['vision', 54]], // Sirens
  ['rs-d6748119e5e3d5abab5a9d6b992a958b9de4eb2a0c13fce5b655666fbd929cb8', ['run', 43]], // Mercury
  ['rs-a9d3ad81235bd2e07d7278d3d51bb9963344ff03158cd43760d1db75c9208ca9', ['tower', 65]], // Lament
  ['rs-23cef1cb58735a74934a28a4785a8f068a97be1f444d936cf0b4f029b2b471d3', ['home', 48]], // Good
  ['rs-6eaa26000397fce714f3b09ab1c8d799893d6f6bc1b696759230b6168633c1ed', ['gaze', 50]], // Mind Loaded
  ['rs-b03a10da890ea4d3a699a6574ae3eb09e0a9fde6e31c4614e80f2022d25584ca', ['keeper', 51]], // Requiem
  ['rs-a5c0e805b68f52ad9d8368cc577035266b6282ffade0dff189b8d98b454be004', ['room', 99]], // Listen
]);
function sleeve(track, img = new Image()) {
  const [key, focus] = sleeves.get(track?.id) || ['lagoon', 72];
  img.alt = '';
  img.style.objectPosition = focus + '% center';
  img.src = key === 'lagoon' || key === 'gaze'
    ? 'assets/sleeves/' + key + '-900.webp'
    : 'assets/scenes/previews/' + key + '.webp';
  return img;
}
function renderShelf() {
  const shelf = $('sharedSongs');
  if (!shelf) return;
  shelf.replaceChildren();
  $('shelf').hidden = !catalog.tracks.length;
  for (const song of catalog.tracks) {
    const track = sharedTrack(song.id);
    const row = document.createElement('button');
    const queued = state.queue.some((t) => t.id === track.id);
    row.textContent = (queued ? '✓ ' : '+ ') + song.title + ' · ' + song.artist;
    row.prepend(sleeve(track));
    row.disabled = queued;
    row.onclick = () => {
      state.customQueue = true;
      state.queue.push(track);
      updatedQueue();
      tell(song.title + ' added.');
    };
    shelf.append(row);
  }
}
function discoverSongs(additions) {
  if (!state.customQueue) {
    for (const song of additions) {
      const track = sharedTrack(song.id);
      if (!state.queue.some((t) => t.id === track.id)) state.queue.push(track);
    }
    remember();
    renderQueue();
  } else renderShelf();
}
state.customQueue ??= state.queue.map((t) => t.id).join() !== originals.map((t) => t.id).join();

const music = $('music'),
  rain = $('drizzle');
let objectURL,
  loadNumber = 0,
  resumeAt = state.position,
  seeking = false;
let historyIds = [],
  shuffled = [],
  rainStarted = false;
const indoor = () => (state.scene === 1 ? state.room : state.scene === 3 ? state.home : null);
const currentTrack = () => state.queue.find((track) => track.id === state.current);
const seconds = (n) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
const fill = (range) => range.style.setProperty('--fill', (range.value / (range.max || 100)) * 100 + '%');
const press = (id, on) => $(id).setAttribute('aria-pressed', String(on));
function label(node, text) {
  node.setAttribute('aria-label', text);
  node.title = text;
}
function playerDisplay() {
  const paused = music.paused;
  const track = currentTrack();
  icon($('play'), paused ? 'play' : 'pause');
  const resume = paused && resumeAt >= 1;
  label($('play'), paused ? (resume ? 'Resume at ' + seconds(resumeAt) : 'Play') : 'Pause');
  $('artist').textContent = !track
    ? 'Add music'
    : resume
      ? 'Resume · ' + seconds(resumeAt)
      : track.local
        ? 'Local music'
        : track.artist || 'A Little Love';
  press('shuffle', state.shuffle);
  press('repeat', state.repeat !== 'off');
  $('repeat').dataset.mode = state.repeat;
  label($('repeat'), 'Repeat · ' + state.repeat);
  $('prev').disabled = $('next').disabled = !track;
}
function timeDisplay() {
  const length = Number.isFinite(music.duration) ? music.duration : 0;
  const pos = resumeAt || music.currentTime || 0;
  $('seek').disabled = !length;
  $('seek').max = length || 1;
  $('seek').value = pos;
  $('seek').setAttribute('aria-valuetext', seconds(pos) + ' of ' + seconds(length));
  fill($('seek'));
  $('now').textContent = seconds(pos);
  $('total').textContent = seconds(length);
}
function savePosition() {
  state.position = resumeAt || music.currentTime || 0;
  remember();
}
function mixLevels() {
  music.volume = state.volume / 100;
  rain.volume = state.rainOn ? (state.rain / 100) * (indoor() && !indoor().open ? 0.36 : 1) : 0;
  if (!rain.volume) rain.pause();
  icon($('mute'), state.volume ? 'volume' : 'muted');
  label($('mute'), state.volume ? 'Mute music' : 'Unmute music');
  press('rain', state.rainOn && !rain.paused);
  label($('rain'), rain.paused ? 'Play rain' : 'Pause rain');
  for (const [id, prop] of [
    ['volume', 'volume'],
    ['rainLevel', 'rain'],
    ['musicSlider', 'volume'],
    ['rainSlider', 'rain'],
  ]) {
    $(id).value = prop === 'rain' && !state.rainOn ? 0 : state[prop];
    fill($(id));
  }
}
function startRain() {
  mixLevels();
  if (rain.volume && rain.paused) {
    rainStarted = true;
    rain
      .play()
      .then(mixLevels)
      .catch((e) => {
        if (e.name !== 'AbortError') tell('Tap the rain control to try again.');
      });
  }
}
function toggleRain() {
  state.rainOn = rain.paused;
  if (!state.rain) state.rain = 32;
  startRain();
  remember();
}
$('rain').onclick = toggleRain;
let lastVolume = 65;
$('mute').onclick = () => {
  if (state.volume) {
    lastVolume = state.volume;
    state.volume = 0;
  } else state.volume = lastVolume;
  mixLevels();
  remember();
};
for (const [id, main, name, prop] of [
  ['musicSlider', 'volume', 'Music', 'volume'],
  ['rainSlider', 'rainLevel', 'Rain', 'rain'],
]) {
  const row = document.createElement('label');
  row.className = 'row';
  row.textContent = name;
  const range = document.createElement('input');
  range.type = 'range';
  range.id = id;
  row.append(range);
  $('levels').append(row);
  for (const slider of [range, $(main)])
    slider.oninput = () => {
      state[prop] = Number(slider.value);
      if (prop === 'rain') {
        state.rainOn = !!state.rain;
        startRain();
      } else mixLevels();
      remember();
    };
}
async function playMusic() {
  if (!currentTrack()) return openPanel('library');
  if (!music.getAttribute('src')) {
    tell('Add the matching audio file to play this track.');
    return;
  }
  if (!rainStarted) startRain();
  try {
    await music.play();
  } catch (e) {
    if (e.name !== 'AbortError') tell('Couldn’t play this track. Try another audio file.');
  }
}
async function loadTrack(id, play = false, start = 0) {
  const revision = ++loadNumber;
  seeking = false;
  music.pause();
  if (objectURL) URL.revokeObjectURL(objectURL);
  objectURL = null;
  state.current = id;
  const track = currentTrack();
  state.position = resumeAt = start;
  remember();
  $('song').textContent = track?.title || 'Your playlist';
  sleeve(track, $('cover'));
  music.removeAttribute('src');
  music.load();
  playerDisplay();
  timeDisplay();
  renderQueue();
  if (!track) return;
  if (track.local) {
    const file = await fetchFile(id);
    if (revision !== loadNumber) return;
    if (!file) {
      $('artist').textContent = 'Add file again';
      if (play) tell('Add the matching audio file to play this track.');
      return;
    }
    music.src = objectURL = URL.createObjectURL(file);
  } else if (id.startsWith('rs-')) {
    const shared = sharedTrack(id);
    if (!shared) {
      $('artist').textContent = 'Unavailable · try Next';
      return;
    }
    music.src = shared.src;
  } else music.src = 'assets/music/' + id + '.mp3';
  if (play) playMusic();
}
music.onloadedmetadata = () => {
  if (resumeAt && Number.isFinite(music.duration)) {
    resumeAt = resumeAt < music.duration - 0.2 ? resumeAt : 0;
    music.currentTime = resumeAt;
    playerDisplay();
  }
  timeDisplay();
};
let lastSaved = 0;
music.ontimeupdate = () => {
  if (seeking) return;
  timeDisplay();
  if (!music.paused && Date.now() - lastSaved > 1500) {
    savePosition();
    lastSaved = Date.now();
  }
};
music.onplay = playerDisplay;
music.onplaying = () => {
  // An automatic handoff can fire play before metadata and the initial seek.
  resumeAt = 0;
  playerDisplay();
};
music.onpause = () => {
  playerDisplay();
  savePosition();
};
music.onerror = () => {
  if (music.getAttribute('src')) tell('Audio unavailable. Try another track.');
};
window.addEventListener('pagehide', savePosition);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) savePosition();
});
$('play').onclick = () => (music.paused ? playMusic() : music.pause());
$('seek').oninput = () => {
  seeking = true;
  resumeAt = 0;
  music.currentTime = +$('seek').value;
  timeDisplay();
};
$('seek').onchange = () => {
  seeking = false;
  savePosition();
  playerDisplay();
};
$('seek').onpointercancel = () => {
  seeking = false;
};
function resetOrder() {
  historyIds = [];
  shuffled = [];
}
function step(direction, automatic = false) {
  const { queue, current, shuffle, repeat } = state;
  if (!queue.length) return;
  if (automatic && repeat === 'one') {
    music.currentTime = 0;
    playMusic();
    return;
  }
  const index = queue.findIndex((t) => t.id === current);
  let next;
  if (shuffle) {
    if (direction < 0) {
      next = historyIds.pop() || queue[(index + queue.length - 1) % queue.length].id;
      shuffled.push(current);
    } else {
      if (!shuffled.length) {
        if (automatic && repeat === 'off' && historyIds.length >= queue.length - 1) {
          resetOrder();
          return loadTrack(queue[0].id);
        }
        shuffled = queue.map((t) => t.id).filter((id) => id !== current);
        historyIds = [];
      }
      historyIds.push(current);
      next = shuffled.splice(Math.floor(Math.random() * shuffled.length), 1)[0] || current;
    }
  } else {
    if (automatic && index === queue.length - 1 && repeat === 'off') return loadTrack(queue[0].id);
    next = queue[(index + queue.length + direction) % queue.length].id;
  }
  loadTrack(next, automatic || !music.paused);
}
music.onended = () => step(1, true);
$('next').onclick = () => step(1);
$('prev').onclick = () => step(-1);
$('shuffle').onclick = () => {
  state.shuffle = !state.shuffle;
  resetOrder();
  playerDisplay();
  remember();
  tell(state.shuffle ? 'Shuffle on' : 'Shuffle off');
};
$('repeat').onclick = () => {
  state.repeat = { off: 'all', all: 'one', one: 'off' }[state.repeat];
  playerDisplay();
  remember();
  tell('Repeat ' + state.repeat);
};

function renderQueue() {
  renderShelf();
  $('tracks').replaceChildren();
  if (!state.queue.length) $('tracks').textContent = 'No tracks yet.';
  $('restore').hidden = originals.every((t) => state.queue.some((s) => s.id === t.id));
  state.queue.forEach((track, index) => {
    const row = document.createElement('div');
    row.className = 'songRow';
    const select = document.createElement('button');
    select.className = 'trackName';
    select.textContent = track.title;
    select.prepend(sleeve(track));
    select.title = track.title;
    select.setAttribute('aria-current', track.id === state.current);
    select.onclick = () => {
      resetOrder();
      if (track.id === state.current && music.src) playMusic();
      else loadTrack(track.id, true);
    };
    row.append(select);
    for (const [symbol, name, dir] of [
      ['up', 'Move up', -1],
      ['down', 'Move down', 1],
      ['close', 'Remove', 0],
    ]) {
      const button = document.createElement('button');
      icon(button, symbol);
      label(button, name + ' ' + track.title);
      button.disabled = !state.queue[index + dir];
      button.onclick = () => {
        state.customQueue = true;
        const q = state.queue;
        q.splice(index, 1);
        resetOrder();
        if (dir) q.splice(index + dir, 0, track);
        else {
          if (track.id === state.current) loadTrack((q[index] || q[0])?.id || null, !music.paused);
          forgetFile(track.id);
        }
        remember();
        renderQueue();
        const target = $('tracks').children[index + dir] || $('tracks').lastElementChild;
        const control = target?.children[dir < 0 ? 1 : dir > 0 ? 2 : 0];
        if (control && !control.disabled) control.focus();
        else (target?.firstChild || $('add')).focus();
      };
      row.append(button);
    }
    $('tracks').append(row);
  });
}
function updatedQueue() {
  resetOrder();
  if (!currentTrack()) loadTrack(state.queue[0]?.id || null);
  remember();
  renderQueue();
}
$('add').onclick = () => $('files').click();
$('files').onchange = async () => {
  const files = Array.from($('files').files);
  if (files.length) state.customQueue = true;
  $('files').value = '';
  for (const file of files) {
    const id = 'file:' + file.size + ':' + file.name;
    const track = { id, title: file.name.replace(/\.[^.]+$/, ''), local: true };
    await storeFile(track, file);
    if (!state.queue.some((t) => t.id === id)) state.queue.push(track);
    if (id === state.current) loadTrack(id, false, state.position);
  }
  updatedQueue();
};
$('restore').onclick = () => {
  state.queue.push(...originals.filter((t) => !state.queue.some((q) => q.id === t.id)));
  updatedQueue();
};
$('export').onclick = () => {
  savePosition();
  const { queue, current, position, volume, shuffle, repeat } = state;
  const file = JSON.stringify(
    { version: 1, tracks: queue.map((t) => t.id), current, position, volume, shuffle, repeat },
    null,
    2,
  );
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([file], { type: 'application/json' }));
  link.download = 'a-little-love.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
};
$('import').onclick = () => $('config').click();
$('config').onchange = async () => {
  const file = $('config').files[0];
  $('config').value = '';
  if (!file) return;
  try {
    if (file.size > 1000000) throw Error();
    const c = JSON.parse(await file.text());
    if (c.version !== 1 || !Array.isArray(c.tracks) || c.tracks.length > 2000) throw Error();
    const queue = [...new Set(c.tracks)].map((id) => {
      const original = originals.find((t) => t.id === id);
      if (original) return original;
      const shared = sharedTrack(id);
      if (shared) return shared;
      if (typeof id !== 'string' || !/^file:\d+:.{1,500}$/.test(id)) throw Error();
      return { id, local: true, title: id.replace(/^file:\d+:/, '').replace(/\.[^.]+$/, '') };
    });
    if (
      !confirm(
        'Replace the current playlist? Saved audio copies outside the new playlist will be removed from this browser.',
      )
    )
      return;
    const old = state.queue;
    state.customQueue = true;
    state.queue = queue;
    state.repeat = ['one', 'all'].includes(c.repeat) ? c.repeat : 'off';
    state.shuffle = c.shuffle === true;
    if (Number.isFinite(c.volume)) state.volume = Math.min(100, Math.max(0, c.volume));
    resetOrder();
    mixLevels();
    loadTrack(
      queue.find((t) => t.id === c.current)?.id || queue[0]?.id || null,
      false,
      Number.isFinite(c.position) ? Math.max(0, c.position) : 0,
    );
    for (const t of old) if (!queue.some((q) => q.id === t.id)) forgetFile(t.id);
    tell('Playlist imported.');
  } catch {
    tell('Choose a valid A Little Love playlist file.');
  }
};
mixLevels();
discoverSongs(catalog.tracks);
loadTrack(state.current, false, state.position);
const travel = resonanceTravel({
  site: 'fka', controls: [$('files'), $('config')],
  audio: () => music,
  current: () => state.current,
  ids: () => state.queue.map(t => t.id),
  private: () => !!currentTrack()?.local,
  position: () => resumeAt || music.currentTime,
  select: (i, time) => {
    resetOrder();
    loadTrack(state.queue[i].id, false, time);
  },
  play: () => music.play().then(() => {
    if (!music.paused && !rainStarted) startRain();
  }).catch(() => playerDisplay()),
  stop: () => {
    music.pause();
    rain.pause();
    rainStarted = false;
    mixLevels();
    savePosition();
  },
  busy: () => !rain.paused,
  mount: menu => $('tracks').after(menu),
});
catalog.watch((added) => {
  discoverSongs(added);
  travel.refresh();
  if (state.current?.startsWith('rs-') && !music.getAttribute('src') && sharedTrack(state.current))
    loadTrack(state.current, false, state.position);
});

// Resonance travel v1. Source: Resonance/tools/travel.js. Only public track IDs travel.
function resonanceTravel(port) {
  if (window.top !== window) return { refresh() {} };
  const sites = {
    fka: ['A Little Love', 'https://benamuwo.me/fka/'],
    blog: ['Neurascape Music', 'https://benamuwo.me/music'],
    palace: ['Maitrādvaita', 'https://maitradvaita.com/'],
    rushi: ['Maitrism', 'https://maitrism.com/'],
    seat: ['Seventh Seat', 'https://benamuwo.me/seventh-seat/'],
    tale: ['The Tale', 'https://benamuwo.me/schrodingers_civ/tale/epilogue/'],
  };
  const legacy = {
    "01_01-fission": "a4454a8281aa3de19087d3497af298c9c12eb05930829d11b2418ee36bcf9bdd",
    "02_02-sirens": "ea3b564fffbb1be444346880e1636b8650da1a8ce1bf0b21e65d05ba16eb9625",
    "03_03-mercury": "d6748119e5e3d5abab5a9d6b992a958b9de4eb2a0c13fce5b655666fbd929cb8",
    "04_04-lament": "a9d3ad81235bd2e07d7278d3d51bb9963344ff03158cd43760d1db75c9208ca9",
    "04a_04a-good": "23cef1cb58735a74934a28a4785a8f068a97be1f444d936cf0b4f029b2b471d3",
    "05_05-mind_loaded": "6eaa26000397fce714f3b09ab1c8d799893d6f6bc1b696759230b6168633c1ed",
    "05a_05a-requiem": "b03a10da890ea4d3a699a6574ae3eb09e0a9fde6e31c4614e80f2022d25584ca",
    "06_06-listen": "a5c0e805b68f52ad9d8368cc577035266b6282ffade0dff189b8d98b454be004",
    "afterglow": "fb17ce15782034fba6bf2b286fa535dd49fa0b723b23bc3a5749a53510ae817b",
    "low-tide": "21de5d923189594006f671b9f3f3a5506a019e1a9687b9c6142157be22319913",
    "night-bus": "6ece560b911061cdeab46ebea5f28f41b6f240e17a7f03944011f1666f14930c"
  };
  const normalize = value => {
    if (typeof value !== 'string') return '';
    if (/^rs-[a-f0-9]{64}$/.test(value)) return value.slice(3);
    return legacy[value.replace(/[.]m4a$/, '')] || '';
  };
  const key = 'ben.resonance.playback.v1';
  const sessionKey = key + '.depart';
  const owner = Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-');
  const id = () => normalize(port.current());
  const audio = () => port.audio();
  const active = () => !!audio() && !audio().paused && !audio().ended;
  const valid = x => x && typeof x.owner === 'string' && typeof x.playing === 'boolean' &&
    typeof x.id === 'string' && /^(?:[a-f0-9]{64})?$/.test(x.id) &&
    Number.isSafeInteger(x.ms) && x.ms >= 0 && x.ms < 86400000 &&
    Number.isSafeInteger(x.at) && Math.abs(Date.now() - x.at) < 1800000;
  let remote;
  function relay(data) {
    document.dispatchEvent(new CustomEvent(key + '.out', { detail: JSON.stringify(data) }));
  }
  function read(session = false) {
    try {
      const data = JSON.parse(session ? sessionStorage.getItem(sessionKey) : localStorage.getItem(key));
      if (session) sessionStorage.removeItem(sessionKey);
      if (!session && valid(remote) && (!valid(data) || remote.at > data.at)) return remote;
      return valid(data) ? data : null;
    } catch { return null; }
  }
  function snapshot(playing) {
    const track = id();
    return { owner, site: port.site, id: track, playing, at: Date.now(),
      ms: track ? Math.round(1000 * (port.position?.() || audio()?.currentTime || 0)) : 0 };
  }
  let bus;
  try { bus = new BroadcastChannel(key); } catch { /* Storage events also work. */ }
  let mine = false, lastSave = 0, waiting, prepared, gate, lastSeen = 0;
  const write = data => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* optional */ }
    lastSave = lastSeen = data.at;
    relay(data);
  };
  function publish(playing, force = false) {
    if (!mine || gate) return;
    const latest = read();
    if (!force && latest && latest.owner !== owner && latest.at >= lastSave) return;
    const data = snapshot(playing);
    write(data);
    if (force || !playing) bus?.postMessage(data);
  }
  function ungate(final) {
    if (!gate) return;
    const pending = gate;
    gate = null;
    clearTimeout(pending.timer);
    const el = pending.el;
    if (mine && active() && final?.id && final.id === id()) {
      try { el.currentTime = final.ms / 1000; } catch { /* keep prepared position */ }
    }
    el.muted = pending.muted;
    if (mine && active()) publish(true);
    prepared = null;
  }
  function stop() {
    mine = false;
    waiting = null;
    port.stop();
    ungate();
    hidePrompt();
  }
  function receive(data) {
    if (data?.reply === owner && gate && valid(data) && data.owner === gate.from) {
      ungate(data);
      return;
    }
    if (!valid(data) || data.owner === owner || data.reply) return;
    const latest = read();
    if (latest && latest.at >= data.at && (latest.owner !== data.owner || (!latest.playing && data.playing))) return;
    if (data.playing && data.at > lastSeen && waiting?.resume) waiting = null;
    if (data.playing && (mine || active() || port.busy?.())) {
      const final = snapshot(false);
      stop();
      const answer = { ...final, reply: data.owner };
      bus?.postMessage(answer);
      relay(answer);
      return;
    }
    if (!data.playing && !active() && !mine && prepared && data.id === prepared && id() === prepared && data.at > lastSeen) {
      prepare(data, false);
    }
  }
  if (bus) bus.onmessage = e => receive(e.data);
  addEventListener('storage', e => {
    if (e.key === key && e.newValue) {
      try { receive(JSON.parse(e.newValue)); } catch { /* ignore invalid state */ }
    }
  });

  // Listen in capture so lazy players and the browser's own audio controls participate.
  function claim() {
    if (!active()) return;
    const prev = read();
    waiting = null;
    hidePrompt();
    mine = true;
    if (!gate && bus && prev?.playing && prev.owner !== owner && Date.now() - prev.at < 6000) {
      const el = audio();
      gate = { el, from: prev.owner, muted: el.muted, timer: setTimeout(() => ungate(), 1100) };
      el.muted = true;
      const data = snapshot(true);
      write(data);
      bus.postMessage(data);
    } else {
      prepared = null;
      publish(true, true);
    }
  }
  for (const event of ['play', 'pause', 'timeupdate', 'seeked', 'ended', 'error']) {
    document.addEventListener(event, e => {
      if (e.target !== audio()) return;
      if (event === 'seeked' && !active() && id() && !prepared && read()?.owner === owner) {
        write(snapshot(false));
      }
      if (event === 'play') claim();
      else if (event === 'pause' || event === 'ended' || event === 'error') {
        if (!active() && mine) {
          ungate();
          publish(false);
          mine = false;
        }
      } else if (active() && (event === 'seeked' || Date.now() - lastSave > 1000)) publish(true);
    }, true);
  }

  let prompt;
  function hidePrompt() { prompt?.remove(); prompt = null; }
  function resumePrompt(ms) {
    hidePrompt();
    const b = document.createElement('button');
    prompt = b;
    b.type = 'button';
    b.dataset.resonanceResume = '';
    b.textContent = '▷  Resume · ' + Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0');
    Object.assign(b.style, { position:'fixed', bottom:'max(78px,12vh)', left:'50%', transform:'translateX(-50%)',
      zIndex:2147483646, border:'1px solid #e7cb96', background:'#181523', color:'#fff2da', borderRadius:'24px',
      font:'500 15px system-ui', padding:'12px 20px', cursor:'pointer', whiteSpace:'nowrap' });
    b.onclick = () => { hidePrompt(); port.play(); };
    // On the first palace visit the threshold hides all other body children.
    (document.querySelector('.threshold[role=dialog]') || document.body).append(b);
    setTimeout(() => { if (prompt === b) hidePrompt(); }, 15000);
  }
  function refresh() {
    if (!waiting || active() || port.private?.()) return;
    const { data, resume } = waiting;
    if (Date.now() - data.at > (resume ? 60000 : 1800000)) { waiting = null; return; }
    const i = port.ids().findIndex(v => normalize(v) === data.id);
    if (i < 0) return;
    waiting = null;
    lastSeen = data.at;
    prepared = data.id;
    port.select(i, data.ms / 1000);
    if (resume && !audio()?.muted) {
      if (!document.hidden) port.play();
      setTimeout(() => {
        if (prepared === data.id && !active() && id() === data.id) resumePrompt(data.ms);
      }, 450);
    }
  }
  function prepare(data, resume) {
    if (!valid(data) || !data.id || active() || port.private?.()) return;
    waiting = { data, resume };
    refresh();
  }
  function focus() {
    const data = read();
    if (!document.hidden && !active() && data && data.owner !== owner && data.at > lastSeen && !waiting && !prompt)
      prepare(data, false);
  }
  addEventListener('focus', focus);
  document.addEventListener('visibilitychange', focus);
  addEventListener('pageshow', e => { if (e.persisted) arrive(); });
  // WebKit can start the next document before pagehide during a slow load.
  // Save intent early without interrupting playback or prompting on navigation.
  addEventListener('beforeunload', () => {
    if (!mine || !active()) return;
    try { sessionStorage.setItem(sessionKey, JSON.stringify(snapshot(true))); } catch {}
  });
  addEventListener('pagehide', () => {
    if (!mine && !active()) {
      if (port.busy?.()) stop();
      return;
    }
    const data = snapshot(active());
    publish(false);
    try { sessionStorage.setItem(sessionKey, JSON.stringify(data)); } catch { /* optional */ }
    stop();
  });

  // A transfer lives only in the URL fragment and is consumed before normal route handling.
  function arrive() {
    const m = location.hash.match(/^#rs1=([a-f0-9]{64})[.](\d{1,8})[.]([01])[.](\d{13})$/);
    const departed = read(true), latest = read();
    if (m) {
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      const data = { id:m[1], ms:Number(m[2]), playing:m[3]==='1', at:Number(m[4]), owner:'link' };
      if (valid(data) && Math.abs(Date.now() - data.at) < 60000) {
        prepare(data, data.playing);
        return;
      }
    }
    if (departed && (departed.site !== port.site || port.reload) && Date.now()-departed.at < 30000 &&
        (!latest || departed.owner === latest.owner)) {
      prepare(departed, departed.playing);
    } else if (latest && latest.owner !== owner && latest.site !== port.site) prepare(latest, false);
  }
  function send(url) {
    const state = snapshot(active());
    if (!state.id || !valid(state)) return url;
    const other = read();
    if (other?.playing && other.owner !== owner && !active() && Date.now()-other.at<6000)
      return url;
    publish(false);
    stop();
    return url + '#rs1=' + state.id + '.' + state.ms + '.' + Number(state.playing) + '.' + state.at;
  }
  const menu = document.createElement('select');
  menu.dataset.resonanceTravel = '';
  menu.setAttribute('aria-label','Continue listening on another site');
  menu.title = 'Continue listening on another site';
  menu.add(new Option('Continue on…', ''));
  for (const [name, [title]] of Object.entries(sites))
    if (name !== port.site) menu.add(new Option(title, name));
  Object.assign(menu.style, { display:'block', maxWidth:'100%', width:'auto', minHeight:'36px', margin:'10px 0',
    font:'500 14px system-ui', padding:'6px 10px', color:'#f9ecda', backgroundColor:'#1b1726',
    border:'1px solid #aa97b477', borderRadius:'16px', cursor:'pointer', colorScheme:'dark' });
  menu.onchange = () => {
    const dest = sites[menu.value];
    menu.selectedIndex = 0;
    if (dest) location.assign(send(dest[1]));
  };
  port.mount(menu);
  const cancelPending = () => { waiting = null; prepared = null; hidePrompt(); };
  for (const control of port.controls || []) {
    control?.addEventListener('change', cancelPending);
  }
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || a.hasAttribute('download') || a.hash || !active()) return;
    if (!Object.entries(sites).some(([name, [, url]]) => name !== port.site && url === a.href)) return;
    const original = a.getAttribute('href');
    a.href = send(a.href);
    setTimeout(() => a.setAttribute('href', original), 0);
  });
  // The optional browser companion connects tabs opened independently on different origins.
  // Incoming messages may prepare a recording or relinquish ownership, never start audio.
  document.addEventListener(key + '.in', event => {
    let data;
    try { data = JSON.parse(event.detail); } catch { return; }
    if (!valid(data) || data.owner === owner) return;
    if (!data.reply && (!remote || data.at >= remote.at)) remote = data;
    receive(data);
    if (!data.reply && !active() && !waiting && data.at > lastSeen && read()?.owner === data.owner &&
        (lastSeen === 0 || (prepared && !prompt && data.id !== prepared && id() === prepared)))
      prepare(data, false);
  });
  arrive();
  document.dispatchEvent(new Event(key + '.hello'));
  return { refresh };
}
