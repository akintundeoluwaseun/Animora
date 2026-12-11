// Gallery of the mobile kit (web/src/ui). Not linked from the app; removed once every screen uses the kit.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Screen, Card, Button, Sheet, Skeleton } from '../ui/index.js';

export default function Kit() {
  const [open, setOpen] = useState(false);
  return (
    <Screen title="Mobile kit" sub="Every piece is thumb-sized." back="/videos" right={<button type="button" className="m-iconbtn" aria-label="More" onClick={() => setOpen(true)}>⋯</button>}>
      <div className="flex flex-col gap-3">
        <Card tone="video"><b className="block text-[17px]">Videos</b><span className="text-[15px] text-ink-soft">Motion ads, MP4</span></Card>
        <Card as={Link} to="/flyers" tone="flyer"><b className="block text-[17px]">Flyers</b><span className="text-[15px] text-ink-soft">Tap this whole card</span></Card>
        <Button full size="lg">Make a video</Button>
        <div className="flex gap-3"><Button variant="secondary" className="flex-1">Rename</Button><Button variant="danger" className="flex-1">Delete</Button></div>
        <Button variant="ghost" onClick={() => setOpen(true)}>Open a sheet</Button>
        <Skeleton h={72} delay={0} />
        <Skeleton h={16} w="60%" delay={0} />
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="A bottom sheet">
        <p className="text-[16px] text-ink-soft">Tap outside, press Escape or use the button to close.</p>
        <Button full className="mt-4" onClick={() => setOpen(false)}>Done</Button>
      </Sheet>
    </Screen>
  );
}
