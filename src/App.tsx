import { useState } from 'react';
import type { EquipmentItem } from './data/equipment';
import { EQUIPMENT_CATALOG } from './data/equipment';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OurStorySection } from './components/OurStorySection';
import { EquipmentShowcase } from './components/EquipmentShowcase';
import { DurabilitySection } from './components/DurabilitySection';
import { ServiceRequestSection } from './components/ServiceRequestSection';
import { QuoteRequestSection } from './components/QuoteRequestSection';
import { EquipmentSpecModal } from './components/EquipmentSpecModal';
import { Footer } from './components/Footer';

const featuredEquipment = EQUIPMENT_CATALOG.find((item) => item.featured) ?? EQUIPMENT_CATALOG[0];

export default function App() {
  const [quoteSelection, setQuoteSelection] = useState<{ option: string } | null>(null);
  const [serviceSelection, setServiceSelection] = useState<{ model: string } | null>(null);
  const [inspectedItem, setInspectedItem] = useState<EquipmentItem | null>(null);

  function quoteEquipment(item: EquipmentItem) {
    setInspectedItem(null);
    setQuoteSelection({ option: item.quoteOption });
  }

  function serviceEquipment(item: EquipmentItem) {
    setInspectedItem(null);
    setServiceSelection({ model: `${item.name} (${item.modelCode})` });
  }

  return (
    <div id="top">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <HeroSection equipment={featuredEquipment} onInspect={() => setInspectedItem(featuredEquipment)} />
        <OurStorySection equipment={featuredEquipment} />
        <EquipmentShowcase onSelectForQuote={quoteEquipment} onInspectSpecs={setInspectedItem} />
        <DurabilitySection />
        <ServiceRequestSection selection={serviceSelection} />
        <QuoteRequestSection selection={quoteSelection} />
      </main>
      <Footer />
      {inspectedItem && (
        <EquipmentSpecModal
          item={inspectedItem}
          onClose={() => setInspectedItem(null)}
          onQuoteItem={quoteEquipment}
          onServiceItem={serviceEquipment}
        />
      )}
    </div>
  );
}
