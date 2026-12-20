import introReveal from './intro-reveal.js';
import productShowcase from './product-showcase.js';
import outroCta from './outro-cta.js';

// The whole library, in one place, so adding a block later is "add one file + one line
// here" — never scattered logic for the director to special-case.
export const BLOCKS = Object.freeze({
  [introReveal.id]: introReveal,
  [productShowcase.id]: productShowcase,
  [outroCta.id]: outroCta,
});

export const BY_CATEGORY = Object.freeze({
  intro: [introReveal],
  showcase: [productShowcase],
  outro: [outroCta],
});
