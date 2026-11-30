import { ArrowUp } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import './Footer.css';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-shell">
        <div className="footer-content">
          <div className="footer-identity">
            <div className="footer-logo"><BrandLogo /></div>
            <p>Family-owned spray foam equipment &amp; repair</p>
          </div>
          <nav className="footer-nav" aria-label="Footer">
            <a href="#equipment">Equipment</a>
            <a href="#compare">Compare</a>
            <a href="#our-story">Our story</a>
            <a href="#service">Service &amp; repair</a>
            <a href="#quote-form">Request a quote</a>
          </nav>
          <a href="#top" className="footer-top">
            Back to top
            <span className="footer-top-icon" aria-hidden="true"><ArrowUp size={16} /></span>
          </a>
        </div>
        <div className="footer-end">
          <small>© {new Date().getFullYear()} RFE Foam Equipment</small>
          <span className="footer-domain">www.rfefoamequipment.com</span>
        </div>
      </div>
    </footer>
  );
}
