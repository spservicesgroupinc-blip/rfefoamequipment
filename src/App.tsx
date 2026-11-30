import { useRef, useState } from 'react';
import { EQUIPMENT_CATALOG, EquipmentItem, QUOTE_EQUIPMENT_OPTIONS } from './data/equipment';
import { Header } from './components/Header';
import { HeroSection, SubmittedQuote } from './components/HeroSection';
import { EquipmentShowcase } from './components/EquipmentShowcase';
import { DurabilitySection } from './components/DurabilitySection';
import { ServiceRequestSection, SubmittedServiceTicket } from './components/ServiceRequestSection';
import { EquipmentSpecModal } from './components/EquipmentSpecModal';
import { Footer } from './components/Footer';

export default function App() {
  const [selectedQuoteEquipment, setSelectedQuoteEquipment] = useState<string>(QUOTE_EQUIPMENT_OPTIONS[0]);
  const [quoteSelectionNotice, setQuoteSelectionNotice] = useState<string | null>(null);
  const [inspectedItem, setInspectedItem] = useState<EquipmentItem | null>(null);
  const [prefilledServiceModel, setPrefilledServiceModel] = useState<string>('');
  const [submittedQuotes, setSubmittedQuotes] = useState<SubmittedQuote[]>([]);
  const [submittedTickets, setSubmittedTickets] = useState<SubmittedServiceTicket[]>([]);

  const quoteNameInputRef = useRef<HTMLInputElement | null>(null);
  const serviceNameInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToQuoteForm = () => {
    const el = document.getElementById('quote-form');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      quoteNameInputRef.current?.focus();
    }, 350);
  };

  const scrollToServiceForm = () => {
    const el = document.getElementById('service-form');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      serviceNameInputRef.current?.focus();
    }, 350);
  };

  const handleSelectEquipmentForQuote = (item: EquipmentItem) => {
    setSelectedQuoteEquipment(item.quoteOption);
    setQuoteSelectionNotice(`Selected ${item.name} (${item.modelCode}) for your quote.`);
    setInspectedItem(null);
    scrollToQuoteForm();
  };

  const handleBookServiceForModel = (item: EquipmentItem) => {
    setPrefilledServiceModel(`${item.name} (${item.modelCode})`);
    setInspectedItem(null);
    scrollToServiceForm();
  };

  const handleInspectRh500 = () => {
    const rh500 = EQUIPMENT_CATALOG.find((item) => item.id === 'rh500') ?? EQUIPMENT_CATALOG[0];
    setInspectedItem(rh500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E] text-white">
      <Header onQuoteClick={scrollToQuoteForm} />

      <main className="flex-1">
        <HeroSection
          selectedEquipment={selectedQuoteEquipment}
          selectionNotice={quoteSelectionNotice}
          onInspectRh500={handleInspectRh500}
          onQuoteSubmitted={(quote) => {
            setSubmittedQuotes((prev) => [quote, ...prev]);
            setQuoteSelectionNotice(null);
          }}
          quoteSequence={submittedQuotes.length + 1}
          nameInputRef={quoteNameInputRef}
        />

        <EquipmentShowcase
          onSelectForQuote={handleSelectEquipmentForQuote}
          onInspectSpecs={(item) => setInspectedItem(item)}
        />

        <DurabilitySection onBookServiceClick={scrollToServiceForm} />

        <ServiceRequestSection
          prefilledModel={prefilledServiceModel}
          serviceSequence={submittedTickets.length + 1}
          onServiceSubmitted={(ticket) => setSubmittedTickets((prev) => [ticket, ...prev])}
          submittedTickets={submittedTickets}
          serviceNameInputRef={serviceNameInputRef}
        />
      </main>

      <Footer />

      <EquipmentSpecModal
        item={inspectedItem}
        onClose={() => setInspectedItem(null)}
        onQuoteItem={handleSelectEquipmentForQuote}
        onServiceItem={handleBookServiceForModel}
      />
    </div>
  );
}
