// One icon set for the whole app -- the nav rail, the phone bottom bar, the Me sheet, the old
// rail in ui.jsx. Pulled from lucide-react (consistent 24px grid, clean joins) instead of the
// hand-drawn one-off paths this used to be, so every screen's icons match and a swap here
// updates everywhere at once.
import {
  Clapperboard, Image, LayoutGrid, Tag, Plus, MoreHorizontal, ArrowLeft,
  CircleUserRound, Home, Info, Download,
} from 'lucide-react';

const GLYPHS = {
  videos: Clapperboard,
  flyers: Image,
  examples: LayoutGrid,
  pricing: Tag,
  plus: Plus,
  more: MoreHorizontal,
  back: ArrowLeft,
  user: CircleUserRound,
  home: Home,
  about: Info,
  download: Download,
};

export function Icon({ k, size = 20, strokeWidth = 1.8, className }) {
  const Glyph = GLYPHS[k];
  if (!Glyph) return null;
  return <Glyph size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
