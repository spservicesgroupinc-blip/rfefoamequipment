import { MessagesSquare, Tag, Wrench } from 'lucide-react';
import type { EquipmentItem } from '../data/equipment';
import './OurStorySection.css';

const shopBenefits = [
  {
    title: 'Protect your margin',
    description: 'Get a direct quote for the equipment, hose, and parts your crew needs so you can plan the cost up front.',
    icon: Tag,
  },
  {
    title: 'Work with the shop',
    description: 'Get help choosing equipment, matching parts by model, and troubleshooting from people who work on spray rigs.',
    icon: MessagesSquare,
  },
  {
    title: 'Get support after the sale',
    description: 'We stock OEM wear parts and handle proportioner calibrations, gun rebuilds, and transfer pump repairs.',
    icon: Wrench,
  },
];

export function OurStorySection({ equipment }: { equipment: EquipmentItem }) {
  return (
    <section id="our-story" className="story-section section-space" aria-labelledby="story-title">
      <div className="page-shell">
        <div className="story-layout">
          <div className="story-copy">
            <p className="section-kicker">Our story</p>
            <h2 id="story-title" className="section-title">Our name is on the rig.</h2>
            <p className="section-intro">
              A parked rig still costs you. Payroll, material bills, and the next job don’t pause while
              you wait for a part. We built RFE for independent spray foam contractors who have to make
              every equipment dollar work.
            </p>
            <p className="section-intro">
              We sell commercial hydraulic equipment under the RFE name, directly from our family-owned
              shop. We help you choose a setup and stick around for the parts, repairs, and questions
              that come after the sale.
            </p>
          </div>

          <figure className="story-photo">
            <img src={equipment.image} alt={equipment.imageAlt} width={491} height={532} loading="lazy" decoding="async" />
            <figcaption className="story-photo-caption">
              <p>{equipment.name}</p>
              <strong>Your uptime is <span>our reputation.</span></strong>
            </figcaption>
          </figure>
        </div>

        <ul className="story-benefits" role="list">
          {shopBenefits.map(({ title, description, icon: Icon }) => (
            <li key={title} className="story-benefit">
              <span className="story-benefit-icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
