// Progreso local, sin datos personales. Clave versionada.
const KEY = 'ciberapp:v1';
const empty = () => ({ steps: {}, best: {}, prefs: { cc: true, mute: false, reduced: null, audio: { voice: true, music: true, sfx: true } } });

export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && typeof d === 'object') return { ...empty(), ...d, prefs: { ...empty().prefs, ...(d.prefs || {}) } };
  } catch { /* almacenamiento no disponible */ }
  return empty();
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* modo privado */ }
}

export function clear() {
  try { localStorage.removeItem(KEY); } catch { /* nada */ }
  return empty();
}
