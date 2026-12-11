import React, { useState, useEffect } from 'react';
import { Info, Edit3, Image } from 'lucide-react';
import { SectionHeader } from '../shared/SharedComponents';
import AboutSectionEditModal from './AboutSectionEditModal';
import { apiUrl } from '../../config/api';

const AboutSectionDashboard = ({ editingItem, setEditingItem }) => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        const response = await fetch(apiUrl('/api/about-section'));
        if (!response.ok) throw new Error('Failed to fetch about section data');
        const data = await response.json();
        setAboutData(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
  }, []);

const handleSaveAboutSection = async (updatedData) => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(apiUrl('/api/about-section'), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(updatedData),
    });

    if (!response.ok) {
      const errorResponse = await response.json();
      const errorMsg = errorResponse.message || `HTTP error! status: ${response.status}`;
      throw new Error(errorMsg);
    }

    const savedData = await response.json();
    setAboutData(savedData);
    setEditingItem(null);
    alert('About section updated successfully!');
  } catch (err) {
    console.error('Save error details:', {
      message: err.message,
      stack: err.stack
    });
    alert(`Save failed: ${err.message}`);
  }
};

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-700">Loading about section...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <SectionHeader
          title="About Our Parish"
          icon={Info}
          buttonIcon={Edit3}
          buttonText="Edit About Section"
          onButtonClick={() => setEditingItem('about-section')}
        />
        <div className="text-center py-10">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-lg text-red-600 mb-2">Error Loading About Section</p>
          <p className="text-gray-700 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-stone-200/90 shadow-sm p-6">
        <SectionHeader
          title="About Our Parish"
          subtitle="Manage the parish story and photo shown on the website"
          buttonText="Edit About Section"
          onButtonClick={() => setEditingItem('about-section')}
        />

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-stone-50/70 border border-stone-200 p-5 rounded-xl">
            <h3 className="text-base font-bold text-gray-900 mb-3 pb-2 border-b border-stone-200 font-sans">
              About Text
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
              {aboutData.mainDescription}
            </p>
          </div>

          <div className="bg-stone-50/70 border border-stone-200 p-5 rounded-xl">
            <h3 className="text-base font-bold text-gray-900 mb-3 pb-2 border-b border-stone-200 flex items-center font-sans">
              <Image className="w-4 h-4 mr-2 text-amber-800" />
              Parish Image
            </h3>
            {aboutData.image ? (
              <div className="relative">
                <img
                  src={aboutData.image}
                  alt="Parish"
                  className="w-full h-56 object-cover rounded-lg border border-stone-200 shadow-sm"
                />
                <div className="absolute top-2.5 right-2.5 bg-white/90 px-2.5 py-1 rounded-md text-xs font-medium text-gray-700 shadow-sm">
                  Current Image
                </div>
              </div>
            ) : (
              <div className="w-full h-56 bg-white border border-dashed border-stone-300 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <Image className="w-10 h-10 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm">No image uploaded</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <AboutSectionEditModal
        isOpen={editingItem === 'about-section'}
        onClose={() => setEditingItem(null)}
        data={aboutData}
        onSave={handleSaveAboutSection}
      />
    </>
  );
};

export default AboutSectionDashboard;