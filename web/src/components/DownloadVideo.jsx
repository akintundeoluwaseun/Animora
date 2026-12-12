// "Download MP4": your phone or computer records the video and saves the file (nothing is stored online).
// The recording itself runs in lib/exportJob.js so it continues while you move around the app.
import { useState } from 'react';
import { Button, Sheet } from '../ui/index.js';
import { minimizeExport, startExport, useExportJob } from '../lib/exportJob.js';

export default function DownloadVideo({ project, size = 'md', className = '' }) {
  const job = useExportJob();
  const [open, setOpen] = useState(false);
  const [quality, setQuality] = useState(() => 'fast');
  const busy = job.status === 'working';
  const start = () => { setOpen(false); startExport({ project, quality }); };
  return (
    <>
      <Button size={size} className={className} onClick={() => (busy ? minimizeExport(false) : setOpen(true))} disabled={!project?.code || (busy && job.projectId !== project.id)}>
        {busy && job.projectId === project.id ? (job.progress?.stage === 'Paused' ? 'Paused · tap to see' : job.progress?.stage === 'Recording' ? `Downloading ${Math.round((job.progress.done / Math.max(1, job.progress.total)) * 100)}%` : 'Getting ready…') : busy ? 'Another download is running' : 'Download MP4'}
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Download your video">
        <p className="text-ink-soft">Your phone makes the MP4 and saves it to your downloads. Keep Animora open on screen until it's done: phones pause the video when you go to the home screen, and it carries on when you come back.</p>
        <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Quality">
          {[['hd', 'HD 1080p', 'Sharpest, slower'], ['fast', 'Quick 720p', 'About 3× faster']].map(([v, l, d]) => (
            <button key={v} type="button" role="radio" aria-checked={quality === v} onClick={() => setQuality(v)}
              className={`min-h-14 rounded-2xl border p-3 text-left ${quality === v ? 'border-ink bg-ink text-paper' : 'border-ink/15'}`}>
              <span className="block font-semibold">{l}</span><span className="block text-xs opacity-70">{d}</span>
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-2">
          <Button size="lg" onClick={start}>Start</Button>
          <Button variant="ghost" onClick={() => setOpen(false)}>Not now</Button>
        </div>
      </Sheet>
    </>
  );
}
