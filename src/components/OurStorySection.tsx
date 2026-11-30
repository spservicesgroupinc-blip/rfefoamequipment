import { useLayoutEffect, useRef } from 'react';
import { MessagesSquare, Tag, Wrench } from 'lucide-react';
import { useInView } from 'motion/react';
import type { EquipmentItem } from '../data/equipment';
import { useMotionPreferences } from '../motion/SiteMotion';
import { gsap, ScrollTrigger } from '../motion/scroll';
import './OurStorySection.css';

const shopBenefits = [
  {
    title: 'Know the price up front',
    description: 'Get a price straight from the shop and compare the cost before you commit your crew’s money.',
    icon: Tag,
  },
  {
    title: 'Talk to a technician',
    description: 'Get help choosing equipment, matching parts, or diagnosing a problem from people who work on spray rigs.',
    icon: MessagesSquare,
  },
  {
    title: 'Get parts and repairs direct',
    description: 'Get stocked wear parts and send your equipment to the same shop for repairs or rebuilds.',
    icon: Wrench,
  },
];

function StoryBenefit({ benefit }: { benefit: typeof shopBenefits[number] }) {
  const { title, description, icon: Icon } = benefit;
  const { desktop, reduced } = useMotionPreferences();
  const ref = useRef<HTMLLIElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.25 });

  return (
    <li ref={ref} className="story-benefit" data-reveal={!desktop && !reduced && !visible}>
      <span className="story-benefit-light" aria-hidden="true" />
      <span className="story-benefit-icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </li>
  );
}

export function OurStorySection({ equipment }: { equipment: EquipmentItem }) {
  const { desktop, reduced } = useMotionPreferences();
  const showcase = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLElement>(null);
  const photoVisible = useInView(photo, { once: true, amount: 0.25 });

  useLayoutEffect(() => {
    const panel = showcase.current;
    const header = document.querySelector<HTMLElement>('.site-header');
    if (!desktop || !panel || !header) return;

    let sequence: gsap.Context | undefined;
    const pinInset = () => header.offsetHeight + 24;
    const syncShowcase = () => {
      const fits = panel.offsetHeight + pinInset() + 24 <= window.innerHeight;
      if (fits === Boolean(sequence)) return;
      if (!fits) {
        sequence?.revert();
        sequence = undefined;
      } else {
        sequence = gsap.context(() => {
          const benefits = gsap.utils.toArray<HTMLElement>('.story-benefit-light', panel);
          const timeline = gsap.timeline({
            defaults: { ease: 'sine.inOut' },
            scrollTrigger: {
              id: 'rh500-showcase',
              trigger: panel,
              pin: true,
              start: () => `top ${pinInset()}px`,
              end: () => `+=${Math.min(window.innerHeight * 0.72, 680)}`,
              scrub: 0.4,
              anticipatePin: 1,
            },
          });

          benefits.forEach((benefit, index) => {
            timeline.to(benefit, { opacity: 1, duration: 0.5 }, index);
            if (index > 0) timeline.to(benefits[index - 1], { opacity: 0, duration: 0.5 }, index);
          });
          timeline
            .to('.story-photo-product', { scale: 1.1, x: 9, y: -6, ease: 'none', duration: 3 }, 0)
            .to('.story-photo-progress', { scaleX: 1, ease: 'none', duration: 3 }, 0);
        }, panel);
      }
      ScrollTrigger.refresh();
    };

    syncShowcase();
    const sizeObserver = new ResizeObserver(syncShowcase);
    sizeObserver.observe(panel);
    sizeObserver.observe(header);
    window.addEventListener('resize', syncShowcase);

    return () => {
      sizeObserver.disconnect();
      window.removeEventListener('resize', syncShowcase);
      if (sequence) {
        sequence.revert();
        ScrollTrigger.refresh();
      }
    };
  }, [desktop]);

  return (
    <section id="our-story" className="story-section section-space" aria-labelledby="story-title">
      <div className="page-shell" ref={showcase}>
        <div className="story-layout">
          <div className="story-copy">
            <p className="section-kicker">Our story</p>
            <h2 id="story-title" className="section-title">Built for independent contractors.</h2>
            <p className="section-intro">
              When a handful of big brands set the terms, independent spray foam insulation contractors get
              fewer choices about what they pay, where they buy parts, and who can help when a rig goes down.
            </p>
            <p className="section-intro">
              RFE gives you another way to buy. Deal directly with our family-owned shop for straightforward
              pricing, help choosing equipment, and people who can keep it running after the sale.
            </p>
          </div>

          <figure className="story-photo" ref={photo} data-reveal={!desktop && !reduced && !photoVisible}>
            <div className="story-photo-product">
              <img src={equipment.image} alt={equipment.imageAlt} width={491} height={532} loading="lazy" decoding="async" />
            </div>
            <figcaption className="story-photo-caption">
              <p>{equipment.name}</p>
              <strong>Your uptime is <span>our reputation.</span></strong>
            </figcaption>
            <span className="story-photo-progress" aria-hidden="true" />
          </figure>
        </div>

        <ul className="story-benefits" role="list">
          {shopBenefits.map((benefit) => <StoryBenefit key={benefit.title} benefit={benefit} />)}
        </ul>
      </div>
    </section>
  );
}
