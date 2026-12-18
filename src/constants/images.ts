// All imagery lives in /public/images. Stock photos (Unsplash) are placeholders —
// swap in real project photos with the same file names and nothing else needs to change.
const dir = "/images";

export const images = {
  heroSkyline: `${dir}/skyline.jpg`, // home.jpg has an iStock watermark — license it before using

  tiles: `${dir}/prod-tiles-flooring.jpg`,
  sanitary: `${dir}/prod-sanitary.jpg`,
  lighting: `${dir}/prod-lighting.jpg`,
  paints: `${dir}/prod-paints.jpg`,
  smartHome: `${dir}/prod-smart-home.jpg`,
  structural: `${dir}/prod-structural.jpg`,
  mosquitoNet: `${dir}/prod-mosquito-net.jpg`,
  kitchenAccessories: `${dir}/prod-kitchen-accessories.jpg`,
  bathroomAccessories: `${dir}/prod-bathroom-accessories.jpg`,
  basinArea: `${dir}/prod-basin-area.jpg`,
  wcArea: `${dir}/prod-wc-area.jpg`,
  showerArea: `${dir}/prod-shower-area.jpg`,
  solar: `${dir}/prod-solar.jpg`,

  partnership: `${dir}/partnership-handshake.jpg`,
  villa: `${dir}/project-villa.jpg`,
  siteAerial: `${dir}/site-aerial.jpg`,

  digitalWeb: `${dir}/digital-web.jpg`,
  digitalWebMobile: `${dir}/digital-web-mobile.jpg`,
  digitalMarketing: `${dir}/digital-marketing.jpg`,
  digitalMarketingMobile: `${dir}/digital-marketing-mobile.jpg`,
  digitalContentMobile: `${dir}/digital-content-mobile.jpg`,


  testimonialSolar: `${dir}/testimonial-solar.jpg`,
  testimonialVinodKumar: `${dir}/testimonial-vinod-kumar.jpg`,
  testimonialNistyMathew: `${dir}/testimonial-nisty-mathew.jpg`,
} as const;
