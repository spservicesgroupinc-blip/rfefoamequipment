import { BRAND_ASSETS } from '../data/equipment';

export function BrandLogo() {
  return (
    <picture className="brand-logo">
      <source srcSet="/assets/landing/rfe-logo-banner.webp" type="image/webp" />
      <img
        src={BRAND_ASSETS.logoBanner}
        alt="RFE Foam Equipment. Innovative Equipment Solutions."
        width={3070}
        height={1408}
      />
    </picture>
  );
}
