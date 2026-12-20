import introReveal from './intro-reveal.js';
import introBadge from './intro-badge.js';
import introStacked from './intro-stacked.js';
import introOfferFirst from './intro-offer-first.js';
import productShowcase from './product-showcase.js';
import productShowcaseFrame from './product-showcase-frame.js';
import productShowcaseSplit from './product-showcase-split.js';
import featuresList from './features-list.js';
import commercialCtaStrong from './commercial-cta-strong.js';
import commercialCountUp from './commercial-count-up.js';
import outroCta from './outro-cta.js';
import outroCard from './outro-card.js';
import outroRibbon from './outro-ribbon.js';

// The whole library, in one place, so adding a block later is "add one file + one line
// here" — never scattered logic for the director to special-case.
export const BLOCKS = Object.freeze({
  [introReveal.id]: introReveal,
  [introBadge.id]: introBadge,
  [introStacked.id]: introStacked,
  [introOfferFirst.id]: introOfferFirst,
  [productShowcase.id]: productShowcase,
  [productShowcaseFrame.id]: productShowcaseFrame,
  [productShowcaseSplit.id]: productShowcaseSplit,
  [featuresList.id]: featuresList,
  [commercialCtaStrong.id]: commercialCtaStrong,
  [commercialCountUp.id]: commercialCountUp,
  [outroCta.id]: outroCta,
  [outroCard.id]: outroCard,
  [outroRibbon.id]: outroRibbon,
});

export const BY_CATEGORY = Object.freeze({
  intro: [introReveal, introBadge, introStacked, introOfferFirst],
  showcase: [productShowcase, productShowcaseFrame, productShowcaseSplit],
  features: [featuresList],
  commercial: [commercialCtaStrong],
  outro: [outroCta, outroCard, outroRibbon],
});
