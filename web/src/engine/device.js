// Make a film on this device. The app downloads nothing at make-time but the plan: the director, the looks and the film's
// runtime are bundled (motion-device.gen.js). Only the AI's thinking goes online, through Animora's own proxy so the key stays secret.
import { api } from '../lib.jsx';

/** On in the Android app; on the website it is opt-in (localStorage animora-device-engine=1) while it is being tried. */
export const deviceEngineOn = () => {
  try { return !!window.Capacitor?.isNativePlatform?.() || localStorage.getItem('animora-device-engine') === '1'; } catch { return false; }
};

export async function generateOnDevice(id, onStatus = () => {}) {
  onStatus('Reading your answers');
  const input = await api(`/projects/${id}/device-input`);
  const eng = await import('./motion-device.gen.js');
  globalThis.__animoraAi = input.ai ? (opts) => api('/ai/gemini', { method: 'POST', body: opts }) : undefined;
  const { plan, brief, assets, style, themeColors, previous, memory } = input;
  eng.qaPlan(brief || {}, plan);
  const thin = eng.isThinBrief(brief || {}) && (!String(plan?.business?.name || '').trim() || /^(your business|someone special)$/i.test(plan.business.name) || eng.isPlaceholder(plan.business.name));
  if (thin && !input.ai) throw eng.busyError();
  onStatus(input.ai ? 'Directing your film' : 'Building animation');
  const prev = eng.readMotion(previous);
  const r = await eng.directMotion({
    plan, brief, assets, themeColors, images: [], useAi: !!input.ai,
    salt: previous ? String(Date.now()) : '', avoid: (prev?.beats || []).map((x) => x.type), style,
    prevAngle: prev?.angle || null, prevConcept: prev?.concept || '', prevLook: prev?.look?.key || null, prevSig: prev?.sig || null, memory,
  });
  if (thin && r.source !== 'gemini') throw eng.busyError();
  let html = r.html;
  if (/<\/?(div|svg|canvas)/i.test(html)) html = eng.qaHtml(brief || {}, html).html;
  onStatus('Saving your film');
  return api(`/projects/${id}/device-code`, { method: 'POST', body: { html, source: r.source === 'gemini' ? 'gemini' : 'template' } });
}
