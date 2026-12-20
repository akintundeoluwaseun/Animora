import introReveal from './intro-reveal.js';
import introBadge from './intro-badge.js';
import introStacked from './intro-stacked.js';
import productShowcase from './product-showcase.js';
import productShowcaseFrame from './product-showcase-frame.js';
import productShowcaseSplit from './product-showcase-split.js';
import featuresList from './features-list.js';
import outroCta from './outro-cta.js';
import outroCard from './outro-card.js';

// The whole library, in one place, so adding a block later is "add one file + one line
// here" — never scattered logic for the director to special-case.
export const BLOCKS = Object.freeze({
  [introReveal.id]: introReveal,
  [introBadge.id]: introBadge,
  [introStacked.id]: introStacked,
  [productShowcase.id]: productShowcase,
  [productShowcaseFrame.id]: productShowcaseFrame,
  [productShowcaseSplit.id]: productShowcaseSplit,
  [featuresList.id]: featuresList,
  [outroCta.id]: outroCta,
  [outroCard.id]: outroCard,
});

export const BY_CATEGORY = Object.freeze({
  intro: [introReveal, introBadge, introStacked],
  showcase: [productShowcase, productShowcaseFrame, productShowcaseSplit],
  features: [featuresList],
  outro: [outroCta, outroCard],
});
