import React, { useState, useEffect } from 'react';
import { apiUrl } from '../config/api';

const AboutSection = () => {
  const [aboutData, setAboutData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        setLoading(true);
        const response = await fetch(apiUrl('/api/about-section'));
        console.log('API Response:', response);
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }
        const data = await response.json();
        console.log('API Data:', data);
        setAboutData(data);
        setError(null);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
  }, []);

  if (loading) {
    return (
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center animate-pulse">
          <div className="space-y-4">
            <div className="h-4 w-28 bg-stone-200 rounded" />
            <div className="h-10 w-64 bg-stone-200 rounded" />
            <div className="h-24 w-full bg-stone-100 rounded" />
          </div>
          <div className="h-80 bg-stone-100 rounded-2xl" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-xl mx-auto text-center bg-red-50/50 border border-red-200 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-red-900 mb-2">Unable to load About section</h2>
          <p className="text-sm text-stone-600 mb-5">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 bg-red-900 text-white text-sm font-semibold rounded-lg hover:bg-red-800 transition-colors"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-amber-800 mb-2">
                Our Story
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-red-900 leading-tight">
                About Our Parish
              </h2>
            </div>

            <p className="text-base sm:text-lg text-stone-700 leading-relaxed whitespace-pre-line">
              {aboutData?.mainDescription || 'No description available'}
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-stone-50 rounded-xl p-5 border border-stone-200">
                <h3 className="text-lg font-bold text-red-900 mb-1.5 font-sans">Welcome</h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  All are invited to worship and fellowship in our parish community.
                </p>
              </div>
              <div className="bg-stone-50 rounded-xl p-5 border border-stone-200">
                <h3 className="text-lg font-bold text-red-900 mb-1.5 font-sans">Faith</h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Growing together in prayer, sacraments, and service.
                </p>
              </div>
            </div>
          </div>

          <div>
            {aboutData?.image ? (
              <div className="rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-white">
                <img
                  src={aboutData.image}
                  alt="St. Francis Catholic Church Oregun"
                  className="w-full h-auto max-h-[460px] object-cover"
                />
              </div>
            ) : (
              <div className="bg-stone-50 border border-dashed border-stone-300 rounded-2xl w-full h-80 flex flex-col items-center justify-center space-y-2 text-center px-6">
                <p className="text-stone-600 font-medium">Parish photo coming soon</p>
                <p className="text-stone-400 text-sm">Upload an image from the Admin Dashboard</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;