// Styles: every look, two to a row. Tap one to see it play, then start a video in it.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib.jsx';
import { Alert } from '../components/ui.jsx';
import { StylePicker } from '../components/styleParts.jsx';
import { Button, Screen, Sheet } from '../ui/index.js';

export default function Styles() {
  const navigate = useNavigate();
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const start = async () => {
    setBusy(true); setError('');
    try { const { project } = await api('/projects', { method: 'POST', body: { styleId: picked.id, title: 'New video' } }); navigate(`/p/${project.id}/plan`); }
    catch (e) { setError(e.message); setBusy(false); }
  };
  return (
    <Screen title="Styles" sub="Pick a look. Every shot is still planned new for your video." tabs>
      <Alert>{error}</Alert>
      <StylePicker onPick={setPicked} />
      <Sheet open={!!picked} onClose={() => !busy && setPicked(null)} title={picked?.name}>
        {picked && (
          <>
            <div className="mx-auto aspect-[9/14] max-h-[46dvh] overflow-hidden rounded-3xl" style={{ background: picked.palette?.background || '#1B1446' }}>
              {picked.preview_url
                ? <video src={picked.preview_url} poster={picked.poster_url || undefined} className="size-full object-cover" autoPlay muted loop playsInline />
                : picked.poster_url && <img src={picked.poster_url} alt="" className="size-full object-cover" />}
            </div>
            <p className="mt-3 text-ink-soft">{picked.description}</p>
            <div className="mt-4 grid gap-2">
              <Button size="lg" onClick={start} loading={busy}>Make a video in this style</Button>
              <Button variant="ghost" onClick={() => setPicked(null)} disabled={busy}>Keep looking</Button>
            </div>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
