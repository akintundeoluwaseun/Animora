// Examples: finished videos Animora has made before. Watch them -- there's nothing to pick here.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib.jsx';
import { PageLoader } from '../components/ui.jsx';
import { ExampleGrid } from './Dashboard.jsx';
import { newPath } from '../components/Shell.jsx';

export default function Examples() {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  useEffect(() => { api('/styles').then((r) => setItems(r.styles)).catch(() => setItems([])); }, []);
  return (
    <div className="mx-auto max-w-[1180px] px-6 py-10 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-[-0.045em]">Examples</h1>
          <p className="mt-2 max-w-[60ch] text-ink-soft">Videos Animora has made before, for other businesses. Tap one to watch it. Yours will be planned fresh, for what you sell.</p>
        </div>
        <button onClick={() => navigate(newPath('video'))} className="press shrink-0 rounded-[10px] bg-danfo px-5 py-3 font-semibold text-white hover:bg-danfo-deep">Make your own video</button>
      </div>
      <div className="mt-8">{items ? <ExampleGrid items={items.slice(0, 5)} /> : <div className="py-8 text-center text-ink-mute"><PageLoader /></div>}</div>
    </div>
  );
}
