import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiUrl } from '../config/api';

const Footer = () => {
  const [footerData, setFooterData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchFooterData = async () => {
      try {
        const response = await fetch(apiUrl('/api/footer'));
        if (!response.ok) {
          throw new Error('Failed to fetch footer data');
        }
        const data = await response.json();
        setFooterData(data);
      } catch (error) {
        console.error('Error fetching footer data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFooterData();
  }, []);

  const openExternal = (url) => {
    if (!url || url === '#') return;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (isLoading) {
    return (
      <footer className="bg-amber-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-amber-200 text-sm">
          Loading footer content...
        </div>
      </footer>
    );
  }

  if (!footerData) {
    return (
      <footer className="bg-amber-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-amber-200 text-sm">
          Footer content unavailable
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-amber-900 text-white border-t border-amber-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shrink-0">
                <span className="text-amber-900 font-bold text-lg">
                  {footerData.churchInfo.logo || '✚'}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold leading-snug">
                  {footerData.churchInfo.name || 'St. Francis Catholic Church'}
                </h3>
                <p className="text-xs text-amber-200">
                  {footerData.churchInfo.location || 'Oregun, Ikeja, Lagos'}
                </p>
              </div>
            </div>
            <p className="text-amber-100/90 text-sm leading-relaxed mb-5">
              {footerData.churchInfo.description || ''}
            </p>
            <div className="flex space-x-2.5">
              {footerData.socialMedia?.facebook?.enabled && (
                <button
                  type="button"
                  onClick={() => openExternal(footerData.socialMedia.facebook.url)}
                  aria-label="Facebook"
                  className="w-9 h-9 bg-amber-800/80 border border-amber-700 rounded-full flex items-center justify-center hover:bg-amber-700 transition-colors"
                >
                  <Facebook size={16} />
                </button>
              )}
              {footerData.socialMedia?.instagram?.enabled && (
                <button
                  type="button"
                  onClick={() => openExternal(footerData.socialMedia.instagram.url)}
                  aria-label="Instagram"
                  className="w-9 h-9 bg-amber-800/80 border border-amber-700 rounded-full flex items-center justify-center hover:bg-amber-700 transition-colors"
                >
                  <Instagram size={16} />
                </button>
              )}
              {footerData.socialMedia?.youtube?.enabled && (
                <button
                  type="button"
                  onClick={() => openExternal(footerData.socialMedia.youtube.url)}
                  aria-label="YouTube"
                  className="w-9 h-9 bg-amber-800/80 border border-amber-700 rounded-full flex items-center justify-center hover:bg-amber-700 transition-colors"
                >
                  <Youtube size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={() => openExternal('https://linktr.ee/StFrancisOregun?utm_source=linktree_profile_share&ltsid=ee016b89-af0d-4f15-a8f9-6e1cca54e9b5')}
                aria-label="Parish Links"
                className="w-9 h-9 bg-amber-800/80 border border-amber-700 rounded-full flex items-center justify-center hover:bg-amber-700 transition-colors"
              >
                <LinkIcon size={16} />
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-base font-semibold tracking-wide uppercase text-amber-200 mb-4 font-sans">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              {(footerData.quickLinks || []).map((link, index) => (
                <li key={index}>
                  {link.url && link.url.startsWith('/') ? (
                    <Link
                      to={link.url}
                      className="text-amber-100/90 hover:text-white transition-colors"
                    >
                      {link.name}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openExternal(link.url)}
                      className="text-amber-100/90 hover:text-white transition-colors text-left"
                    >
                      {link.name}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-base font-semibold tracking-wide uppercase text-amber-200 mb-4 font-sans">
              Contact Us
            </h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start space-x-2.5">
                <MapPin size={16} className="text-amber-300 mt-0.5 shrink-0" />
                <div className="text-amber-100/90 leading-relaxed">
                  <p>{footerData.contactInfo?.address?.street}</p>
                  <p>{footerData.contactInfo?.address?.city}</p>
                  <p>{footerData.contactInfo?.address?.country}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2.5">
                <Phone size={16} className="text-amber-300 shrink-0" />
                <span className="text-amber-100/90">{footerData.contactInfo?.phone}</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Mail size={16} className="text-amber-300 shrink-0" />
                <span className="text-amber-100/90">{footerData.contactInfo?.email}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-base font-semibold tracking-wide uppercase text-amber-200 mb-4 font-sans">
              Office Hours
            </h4>
            <div className="p-4 bg-amber-950/50 border border-amber-800/80 rounded-lg text-xs text-amber-100/90 space-y-2.5">
              <div>
                <p className="font-semibold text-amber-200">Parish Office</p>
                <p>Monday – Friday: 9:00 AM – 4:00 PM</p>
              </div>
              <div className="border-t border-amber-800/60 pt-2">
                <p className="font-semibold text-amber-200">Parish Priest</p>
                <p>Tuesday & Friday: 9:00 AM – 1:30 PM</p>
              </div>
              <div className="border-t border-amber-800/60 pt-2">
                <p className="font-semibold text-amber-200">Associate Priest</p>
                <p>Monday & Wednesday: 9:00 AM – 1:30 PM</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-amber-950 py-4 border-t border-amber-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-amber-300">
          <p>
            &copy; {new Date().getFullYear()} {footerData.churchInfo.name || 'St. Francis Catholic Church'}. All rights reserved.
          </p>
          <p className="text-amber-400/80">Archdiocese of Lagos</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;