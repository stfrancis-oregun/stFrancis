import React, { useState } from 'react';
import { Menu, ExternalLink } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Dashboard from '../components/Dashboard/Dashboard';
import HomepageAdmin from '../components/Homepage/Homepage';
import MassSchedule from '../components/MassSchedule/MassSchedule';
import AboutSection from '../components/AboutSection/AboutSectionDashboard';
import Events from '../components/EventManagement/EventAdmin';
import PrayerRequests from '../components/ContactPrayerManagement/ContactPrayerAdmin';
import Gallery from '../components/GalleryManagement/GalleryManagement';
import { dashboardData } from '../Dashboard/data/dashboardData';
import { menuItems } from '../Dashboard/data/menuItems';
import DonationAdmin from '../components/Dashboard/Post/Post';
import LiturgicalCalendarAdmin from './LiturgicalCalendarAdmin/LiturgicalCalendarAdmin';
import ContactAdmin from '../components/Dashboard/ContactAdmin/ContactAdmin';
import FooterAdmin from '../components/Dashboard/FooterAdmin/FooterAdmin';
import CategoriesAdmin from '../components/Dashboard/DonationAdmin/AdminDashboard';
import ParishSocietiesAdminUI from '../components/Dashboard/ParishSocietiesAdminUI/ParishSocietiesAdminUI';
import SettingsAdmin from '../components/Dashboard/SettingsAdmin';

const ChurchAdminDashboard = ({ data, onSaveMassSchedule, handleLogout }) => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [localData, setLocalData] = useState({ ...dashboardData, ...data });

  const activeLabel = menuItems.find((item) => item.id === activeSection)?.label || 'Dashboard';

  const renderContent = () => {
    const commonProps = {
      data: localData,
      setData: setLocalData,
      editingItem,
      setEditingItem,
    };

    switch (activeSection) {
      case 'dashboard':
        return <Dashboard {...commonProps} onNavigate={setActiveSection} />;
      case 'homepage':
        return <HomepageAdmin {...commonProps} />;
      case 'mass-schedule':
        return <MassSchedule {...commonProps} onSaveMassSchedule={onSaveMassSchedule} />;
      case 'about-us':
        return <AboutSection {...commonProps} />;
      case 'events':
        return <Events {...commonProps} />;
      case 'prayer-requests':
        return <PrayerRequests {...commonProps} />;
      case 'post':
        return <DonationAdmin {...commonProps} />;
      case 'liturgical':
        return <LiturgicalCalendarAdmin {...commonProps} />;
      case 'contact':
        return <ContactAdmin {...commonProps} />;
      case 'gallery':
        return <Gallery {...commonProps} />;
      case 'donation':
        return <CategoriesAdmin {...commonProps} />;
      case 'groups':
        return <ParishSocietiesAdminUI {...commonProps} />;
      case 'footer':
        return <FooterAdmin {...commonProps} />;
      case 'settings':
        return <SettingsAdmin />;
      default:
        return (
          <div className="bg-white rounded-xl border border-stone-200 p-12 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{activeLabel}</h2>
            <p className="text-gray-600 text-sm">This section is under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-81px)] lg:h-[calc(100vh-81px)] lg:overflow-hidden bg-stone-100/80 relative">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        activeSection={activeSection}
        setActiveSection={(section) => {
          setEditingItem(null);
          setActiveSection(section);
          setMobileOpen(false);
        }}
        handleLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="bg-white border-b border-stone-200 px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-amber-50 hover:text-amber-900"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-800">
                Parish Management
              </p>
              <p className="text-sm font-semibold text-gray-900">{activeLabel}</p>
            </div>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <main className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
};

export default ChurchAdminDashboard;