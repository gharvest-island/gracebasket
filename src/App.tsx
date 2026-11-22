import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { ServiceDetailView } from './components/ServiceDetailView';
import { Footer } from './components/Footer';
import { Modal } from './components/Modals';
import { CustomCursor } from './components/CustomCursor';
import { ProgressSection } from './components/ProgressSection';
import { AdminTrackerView } from './components/AdminTrackerView';

const isAdminRoute = () => {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || path === '/tracker-admin' || hash === '#admin';
};

export default function App() {
  const [isAdmin, setIsAdmin] = useState<boolean>(isAdminRoute);
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [showDonationPackages, setShowDonationPackages] = useState(false);

  useEffect(() => {
    const handleLocationChange = () => {
      setIsAdmin(isAdminRoute());
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Payment details are shown in a modal rather than on the page.
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('Sponsor a Food Basket — Payment Details');
  const [modalSelectedAmount, setModalSelectedAmount] = useState<string | undefined>(undefined);

  const openAccountDetailsModal = (title?: string, amount?: string) => {
    setModalTitle(title || 'Sponsor a Food Basket — Payment Details');
    setModalSelectedAmount(amount);
    setModalOpen(true);
  };

  const handleSelectTab = (tab: string) => {
    setCurrentTab(tab);
    if (tab === 'home') {
      setShowDonationPackages(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'mandate') {
      setShowDonationPackages(false);
      document.getElementById('mandate')?.scrollIntoView({ behavior: 'smooth' });
    } else if (tab === 'donation-tiers') {
      setShowDonationPackages(false);
      document.getElementById('donation-tiers')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // If visiting the hidden admin endpoint (/admin or #admin)
  if (isAdmin) {
    return (
      <div className="min-h-screen bg-[#0B192C] text-white font-sans antialiased">
        <CustomCursor />
        <AdminTrackerView
          onBackToHome={() => {
            window.history.pushState(null, '', '/');
            setIsAdmin(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#0B192C] relative selection:bg-[#D4AF37] selection:text-[#0B192C] font-sans antialiased overflow-x-clip">
      {/* Custom Cursor with Grace Basket image that follows the cursor smoothly */}
      <CustomCursor />

      {showDonationPackages ? (
        <ServiceDetailView
          onBackToHome={() => {
            setShowDonationPackages(false);
            setCurrentTab('home');
          }}
        />
      ) : (
        <main className="w-full overflow-x-clip">
          {/* Sticky top navbar with responsive hamburger */}
          <Navbar
            currentTab={currentTab}
            onSelectTab={handleSelectTab}
            onDonateClick={() => openAccountDetailsModal('Sponsor a Food Basket for Christmas 2026', '₦30,000')}
          />

          {/* Hero section with sponsorship and payment-details actions */}
          <Hero
            onDonateClick={() => openAccountDetailsModal('Sponsor a Food Basket for Christmas 2026', '₦30,000')}
            onViewAccountDetails={() => openAccountDetailsModal('Payment Details')}
          />

          {/* Live fundraising progress tracker (values managed in Firebase) */}
          <ProgressSection />

          {/* About section: Christ's mandate and the three guiding principles */}
          <AboutSection
            onDonateClick={() => openAccountDetailsModal('Sponsor a Food Basket', '₦30,000')}
          />

          {/* How Your Donation Helps (Donation Tiers Showcase) */}
          <ServicesSection
            onOpenPackages={() => {
              setShowDonationPackages(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* Simple Footer (Colored Midnight Blue Background) */}
          <Footer
            onSelectTab={handleSelectTab}
            onDonateClick={() => openAccountDetailsModal('Sponsor a Food Basket for Christmas 2026')}
          />
        </main>
      )}

      {/* Payment details dialog */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        selectedAmount={modalSelectedAmount}
      />
    </div>
  );
}