import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { useMediaQuery } from '../motion/SiteMotion';
import { price, rigPrices } from '../data/byot';
import './Byot.css';

const sessionKey = 'rfe-byot-intro-shown';
let shownOnPage = false;

function ByotOffer({ onExplore }: { onExplore?: () => void }) {
  return (
      <>
        <p className="section-kicker">RFE BYOT program</p>
        <h2 id="byot-intro-title">Your truck. An RFE rig.</h2>
        <p>
          Bring your own truck or trailer for a complete spray foam system from{' '}
          <strong>{price(rigPrices.air.byot)}</strong>. Choose an RFE shop install or a wet-tested drop-in
          skid.
        </p>
        <a className="button button--primary" href="/byot" onClick={onExplore}>
          Explore RFE BYOT <ArrowUpRight size={18} />
        </a>
      </>
  );
}

export function ByotIntro() {
  const mobile = useMediaQuery('(max-width: 767px)');
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!mobile || !dialog || shownOnPage) return;
    try {
      if (sessionStorage.getItem(sessionKey)) return;
    } catch { /* Use the in-memory flag when storage is unavailable. */ }

    let timer: number;
    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden || shownOnPage) return;
      timer = window.setTimeout(() => {
        const hash = window.location.hash;
        if ((hash && hash !== '#top') || document.querySelector('dialog[open], .menu-toggle[aria-expanded="true"]')) return;
        if (document.activeElement?.closest('form, a, button, nav') || document.querySelector('form:focus-within')) return;
        dialog!.showModal();
        shownOnPage = true;
        try { sessionStorage.setItem(sessionKey, '1'); } catch { /* The page flag still applies. */ }
      }, 4000);
    }
    const close = () => dialog.close();
    schedule();
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('pagehide', close);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
      window.removeEventListener('pagehide', close);
      close();
    };
  }, [mobile]);

  if (!mobile) return (
    <section className="byot-intro" aria-labelledby="byot-intro-title">
      <div className="page-shell"><ByotOffer /></div>
    </section>
  );

  return (
    <dialog className="byot-popup" aria-labelledby="byot-intro-title" ref={dialogRef}
      onClick={event => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}>
      <div className="byot-popup-panel">
        <div className="byot-popup-photo" aria-hidden="true" />
        <button className="byot-popup-close" aria-label="Close RFE BYOT offer" type="button" onClick={() => dialogRef.current?.close()}>
          <X size={21} aria-hidden="true" />
        </button>
        <div className="byot-popup-copy"><ByotOffer onExplore={() => dialogRef.current?.close()} /></div>
      </div>
    </dialog>
  );
}
