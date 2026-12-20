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
        : 'A Little Love';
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
  $('cover').src = 'assets/sleeves/' + (track?.art || 'lagoon') + '-900.webp';
  $('cover').style.objectPosition = track?.art === 'lagoon' ? '72% center' : 'center';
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
music.onplay = () => {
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
  $('tracks').replaceChildren();
  if (!state.queue.length) $('tracks').textContent = 'No tracks yet.';
  $('restore').hidden = originals.every((t) => state.queue.some((s) => s.id === t.id));
  state.queue.forEach((track, index) => {
    const row = document.createElement('div');
    row.className = 'songRow';
    const select = document.createElement('button');
    select.className = 'trackName';
    select.textContent = track.title;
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
loadTrack(state.current, false, state.position);
