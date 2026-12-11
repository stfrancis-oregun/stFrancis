import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin , Users } from 'lucide-react';
import { apiUrl } from '../config/api';

const EventsSection = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch(apiUrl('/api/events'));
        if (!response.ok) throw new Error('Failed to fetch events');
        
        const data = await response.json();
        setEvents(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-700">Loading events...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-lg text-red-600 mb-2">Error Loading Events</p>
          <p className="text-gray-700 mb-4">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-gray-50 border-t border-gray-200/70">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-red-800 mb-2">
            Parish Life
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-red-900 mb-3">Church Events</h2>
          <p className="text-gray-600 text-base">
            Upcoming gatherings, feasts, and community activities in our parish.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {events.length > 0 ? (
            events.map((event, index) => (
              <div
                key={event._id || index}
                className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="inline-flex items-center px-3 py-1 rounded-full bg-red-50 text-red-900 text-xs font-semibold mb-4 border border-red-100">
                    <Calendar className="h-3.5 w-3.5 mr-1.5" />
                    <span>{formatDate(event.date)}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-5">{event.description}</p>
                </div>

                <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-gray-600">
                  {event.time && (
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-red-800 mr-2 shrink-0" />
                      <span>{event.time}</span>
                    </div>
                  )}
                  {event.location && (
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 text-red-800 mr-2 shrink-0" />
                      <span>{event.location}</span>
                    </div>
                  )}
                  {event.coordinator && (
                    <div className="flex items-center sm:col-span-2">
                      <Users className="h-4 w-4 text-red-800 mr-2 shrink-0" />
                      <span>Coordinator: {event.coordinator}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-10 bg-white rounded-xl border border-gray-200">
              <Calendar className="h-10 w-10 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No events scheduled</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default EventsSection;