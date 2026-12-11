// Short numbers for small screens: 1.2k, 3.4M, ₦1.25M. Pure, no imports (also run by scripts/test-format.js).
const trim = (n, dp) => String(Number(n.toFixed(dp)));
const abbreviate = (n, dpK, dpM) => (n >= 1e6 || Number(trim(n / 1e3, dpK)) >= 1000 ? `${trim(n / 1e6, dpM)}M` : n >= 1e3 ? `${trim(n / 1e3, dpK)}k` : String(Math.round(n)));
const clean = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

export const compact = (v) => abbreviate(clean(v), 1, 1);
export const nairaCompact = (v) => `₦${abbreviate(clean(v), 1, 2)}`;
