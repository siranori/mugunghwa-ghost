const CONFIG = {
  loop: { file: "ghost_ambient_loop.mp3", volume: 0.32 },
  categories: {
    raven: { files: ["eleven_raven_caws.mp3"], volume: 0.3, minDelay: 9000, maxDelay: 22000 },
    scream: { files: ["eleven_ghost_scream.mp3"], volume: 0.42, minDelay: 12000, maxDelay: 28000 },
    sobbing: { files: ["eleven_ghost_sobbing.mp3"], volume: 0.28, minDelay: 10000, maxDelay: 25000 },
    laugh: { files: ["eleven_ghost_laugh.mp3"], volume: 0.32, minDelay: 11000, maxDelay: 26000 },
  },
};

const randomBetween = (min, max) => min + Math.random() * (max - min);

export function createGhostBackgroundAudio(audioBasePath = "./audio/") {
  const state = {
    context: null,
    buffers: {},
    loopSource: null,
    timers: {},
    active: {},
    running: false,
    loadPromise: null,
  };

  const getContext = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    state.context ||= new AudioContextClass();
    return state.context;
  };

  const load = () => {
    if (state.loadPromise) return state.loadPromise;
    const context = getContext();
    const files = [CONFIG.loop.file, ...Object.values(CONFIG.categories).flatMap((item) => item.files)];
    state.loadPromise = Promise.all(files.map(async (file) => {
      const response = await fetch(audioBasePath + file);
      if (!response.ok) throw new Error(`Unable to load audio: ${file}`);
      state.buffers[file] = await context.decodeAudioData(await response.arrayBuffer());
    }));
    return state.loadPromise;
  };

  const schedule = (name, initial = false) => {
    if (!state.running) return;
    const category = CONFIG.categories[name];
    const delay = initial
      ? randomBetween(3500, 14000)
      : randomBetween(category.minDelay, category.maxDelay);
    clearTimeout(state.timers[name]);
    state.timers[name] = window.setTimeout(() => playCategory(name), delay);
  };

  const playCategory = (name) => {
    if (!state.running) return;
    if (state.active[name]) {
      schedule(name);
      return;
    }

    const category = CONFIG.categories[name];
    const file = category.files[Math.floor(Math.random() * category.files.length)];
    const source = getContext().createBufferSource();
    const gain = getContext().createGain();
    source.buffer = state.buffers[file];
    gain.gain.value = category.volume;
    source.connect(gain).connect(getContext().destination);
    state.active[name] = source;
    source.onended = () => {
      if (state.active[name] === source) delete state.active[name];
      schedule(name);
    };
    source.start();
  };

  const start = async () => {
    if (state.running) return;
    state.running = true;
    const context = getContext();
    await context.resume();
    await load();
    if (!state.running) return;

    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = state.buffers[CONFIG.loop.file];
    source.loop = true;
    gain.gain.value = CONFIG.loop.volume;
    source.connect(gain).connect(context.destination);
    source.start();
    state.loopSource = source;
    Object.keys(CONFIG.categories).forEach((name) => schedule(name, true));
  };

  const stop = () => {
    state.running = false;
    Object.values(state.timers).forEach(clearTimeout);
    state.timers = {};
    Object.values(state.active).forEach((source) => {
      try { source.stop(); } catch {}
    });
    state.active = {};
    try { state.loopSource?.stop(); } catch {}
    state.loopSource = null;
  };

  return { load, start, stop, config: CONFIG };
}
