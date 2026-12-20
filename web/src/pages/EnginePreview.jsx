// A minimal, self-contained page for the new video engine: schema -> director -> qa -> render -> exportVideo.
// Deliberately has nothing to do with the old backend-dependent app (no auth, no API calls, no database) —
// everything here runs in the browser. Reachable at /engine-preview even while the rest of the site is
// under maintenance, so the new engine can be tried and shown without reopening the whole app.
import { useRef, useState } from 'react';
import { normalizeBrief, BriefError } from '../../../engine/schema.js';
import { direct } from '../../../engine/director.js';
import { qaPlan } from '../../../engine/qa.js';
import { renderToHtml } from '../../../engine/render.js';
import { canExportVideo, exportVideo, saveBlob, VIDEO_SIZES } from '../lib/exportVideo.js';
import { STYLES, STYLE_KEYS, DEFAULT_STYLE } from '../../../engine/styles.js';

const ASPECTS = ['9:16', '1:1', '16:9', '4:5'];
const MAX_ASSETS = 6;
const MAX_FEATURES = 3;

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink-soft">{label}</span>
      {children}
    </label>
  );
}

const inputCls = 'w-full rounded-[10px] border border-ink/15 px-3 py-2 text-[15px] outline-none focus:border-ink/40';

export default function EnginePreview() {
  const [business, setBusiness] = useState('');
  const [category, setCategory] = useState('');
  const [headline, setHeadline] = useState('');
  const [offer, setOffer] = useState('');
  const [cta, setCta] = useState('');
  const [features, setFeatures] = useState(['']);
  const [vibe, setVibe] = useState('');
  const [visualStyle, setVisualStyle] = useState(DEFAULT_STYLE);
  const [aspect, setAspect] = useState('9:16');
  const [assets, setAssets] = useState([]); // { id, dataUrl, caption }
  const [status, setStatus] = useState('idle'); // idle | building | recording | done | error
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const blobRef = useRef(null);
  const fileInputRef = useRef(null);

  async function addPhotos(fileList) {
    const files = Array.from(fileList || []).slice(0, MAX_ASSETS - assets.length);
    if (!files.length) return;
    const added = await Promise.all(
      files.map(async (f, i) => ({ id: `asset-${Date.now()}-${i}`, dataUrl: await fileToDataUrl(f), caption: '' }))
    );
    setAssets((prev) => [...prev, ...added]);
  }

  function updateCaption(id, caption) {
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, caption } : a)));
  }

  function removeAsset(id) {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  }

  async function generate() {
    setError('');
    setVideoUrl(null);
    blobRef.current = null;
    setStatus('building');
    try {
      const brief = normalizeBrief({
        business: { name: business, category },
        message: { headline, offer, cta, features: features.map((f) => f.trim()).filter(Boolean) },
        style: { vibe, colorSeed: business, visualStyle },
        assets: assets.map((a) => ({ id: a.id, image: a.dataUrl, caption: a.caption })),
      });
      const plan = direct(brief);
      const qa = qaPlan(plan, brief);
      if (!qa.ok) {
        // Should not happen with the current rule-based director (it's deterministic and
        // already structured to satisfy QA) — surfaced plainly instead of a silent retry
        // loop that would just reproduce the same result.
        throw new Error(`The generated video didn't pass its own checks: ${qa.issues.join('; ')}`);
      }
      if (!canExportVideo()) {
        throw new Error("This browser can't make videos. Open this page in Chrome (Android or computer) or Edge.");
      }
      const [width, height] = VIDEO_SIZES[aspect] || VIDEO_SIZES['9:16'];
      const html = renderToHtml(plan, { gsapSrc: '/vendor/gsap/gsap.min.js', width, height, style: plan.style });
      setStatus('recording');
      const blob = await exportVideo({ html, aspect, onProgress: (p) => setProgress(p) });
      blobRef.current = blob;
      setVideoUrl(URL.createObjectURL(blob));
      setStatus('done');
    } catch (e) {
      setError(e instanceof BriefError ? e.message : e?.message || 'Something went wrong making the video.');
      setStatus('error');
    }
  }

  const canGenerate = business.trim().length > 0 && status !== 'building' && status !== 'recording';

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-bold">Make a video (engine preview)</h1>
      <p className="mt-2 text-sm text-ink-soft">
        A direct run of the new video engine — your own photos and captions, rendered and exported to an
        MP4 right here in the browser.
      </p>

      <div className="mt-8 space-y-5">
        <Field label="Business name">
          <input className={inputCls} value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="e.g. Lagos Multi Motors" />
        </Field>
        <Field label="Category (optional)">
          <input className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. car dealer" />
        </Field>
        <Field label="Headline (optional — leave blank to use the business name)">
          <input className={inputCls} value={headline} onChange={(e) => setHeadline(e.target.value)} />
        </Field>
        <Field label="Offer (optional)">
          <input className={inputCls} value={offer} onChange={(e) => setOffer(e.target.value)} placeholder="e.g. 10% off this week" />
        </Field>
        <Field label="Call to action (optional)">
          <input className={inputCls} value={cta} onChange={(e) => setCta(e.target.value)} placeholder="e.g. Visit our showroom" />
        </Field>
        <Field label="Features / reasons to buy (optional — your own words, shown as a bulleted scene)">
          <div className="space-y-2">
            {features.map((f, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className={inputCls}
                  value={f}
                  onChange={(e) => setFeatures((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))}
                  placeholder={`Feature ${i + 1}`}
                />
                {features.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setFeatures((prev) => prev.filter((_, j) => j !== i))}
                    className="px-2 text-sm font-semibold text-ink-soft hover:text-ink"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            {features.length < MAX_FEATURES && (
              <button
                type="button"
                onClick={() => setFeatures((prev) => [...prev, ''])}
                className="rounded-[8px] border border-dashed border-ink/25 px-3 py-1.5 text-sm font-semibold text-ink-soft"
              >
                Add feature
              </button>
            )}
          </div>
        </Field>
        <Field label="Style / vibe (a mood note — never shown as text in the video)">
          <input className={inputCls} value={vibe} onChange={(e) => setVibe(e.target.value)} placeholder="e.g. random video, make it look cool" />
        </Field>
        <Field label="Visual style (creative direction)">
          <select className={inputCls} value={visualStyle} onChange={(e) => setVisualStyle(e.target.value)}>
            {STYLE_KEYS.map((k) => (
              <option key={k} value={k}>{STYLES[k].label}</option>
            ))}
          </select>
        </Field>
        <Field label="Aspect ratio">
          <div className="flex gap-2">
            {ASPECTS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAspect(a)}
                className={`rounded-[8px] border px-3 py-1.5 text-sm font-semibold ${aspect === a ? 'border-ink bg-ink text-white' : 'border-ink/15 text-ink-soft'}`}
              >
                {a}
              </button>
            ))}
          </div>
        </Field>

        <div>
          <span className="mb-1 block text-sm font-semibold text-ink-soft">
            Photos ({assets.length}/{MAX_ASSETS}) — each photo keeps its own caption, always
          </span>
          <div className="space-y-3">
            {assets.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-[10px] border border-ink/10 p-2">
                <img src={a.dataUrl} alt="" className="h-14 w-14 rounded-[6px] object-cover" />
                <input
                  className={`${inputCls} flex-1`}
                  value={a.caption}
                  onChange={(e) => updateCaption(a.id, e.target.value)}
                  placeholder="Caption for this photo"
                />
                <button type="button" onClick={() => removeAsset(a.id)} className="text-sm font-semibold text-ink-soft hover:text-ink">
                  Remove
                </button>
              </div>
            ))}
          </div>
          {assets.length < MAX_ASSETS && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-[10px] border border-dashed border-ink/25 px-4 py-2 text-sm font-semibold text-ink-soft"
            >
              Add photo
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }}
          />
        </div>

        <button
          type="button"
          disabled={!canGenerate}
          onClick={generate}
          className="w-full rounded-[10px] bg-danfo px-5 py-3 font-semibold text-white disabled:opacity-50"
        >
          {status === 'building' ? 'Building…' : status === 'recording' ? 'Recording…' : 'Generate video'}
        </button>

        {status === 'recording' && progress && (
          <p className="text-center text-sm text-ink-soft">
            {progress.stage} {progress.total ? `(${progress.done}/${progress.total})` : ''}
          </p>
        )}
        {error && <p className="rounded-[10px] bg-alert/10 p-3 text-sm text-alert">{error}</p>}

        {videoUrl && (
          <div className="space-y-3">
            <video src={videoUrl} controls className="w-full rounded-[12px] bg-black" />
            <button
              type="button"
              onClick={() => blobRef.current && saveBlob(blobRef.current, `${business || 'animora'}.mp4`)}
              className="w-full rounded-[10px] border border-ink/15 px-5 py-3 font-semibold text-ink"
            >
              Download MP4
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
