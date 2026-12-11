import React, { useEffect, useState } from 'react';
import { Users, Calendar, Heart, FileText, Camera, BookOpen } from 'lucide-react';
import { StatCard } from '../shared/SharedComponents';
import { apiUrl } from '../../config/api';

const Dashboard = ({ onNavigate }) => {
  const [stats, setStats] = useState({
    societies: 0,
    events: 0,
    prayerRequests: 0,
    pendingPrayers: 0,
    blogPosts: 0,
    galleryImages: 0,
    liturgicalEvents: 0,
  });
  const [recentPrayers, setRecentPrayers] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const token = localStorage.getItem('token');
        const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

        const [
          societiesRes,
          eventsRes,
          postsRes,
          prayersRes,
          galleryRes,
          liturgicalRes,
        ] = await Promise.all([
          fetch(apiUrl('/api/parish-societies')),
          fetch(apiUrl('/api/events')),
          fetch(apiUrl('/api/donation-sections')),
          fetch(apiUrl('/api/prayer-requests'), { headers: authHeaders }),
          fetch(apiUrl('/api/gallery')),
          fetch(apiUrl('/api/liturgical-calendar')),
        ]);

        const societies = societiesRes.ok ? await societiesRes.json() : [];
        const events = eventsRes.ok ? await eventsRes.json() : [];
        const posts = postsRes.ok ? await postsRes.json() : [];
        const prayers = prayersRes.ok ? await prayersRes.json() : [];
        const gallery = galleryRes.ok ? await galleryRes.json() : [];
        const liturgical = liturgicalRes.ok ? await liturgicalRes.json() : [];

        setStats({
          societies: Array.isArray(societies) ? societies.length : 0,
          events: Array.isArray(events) ? events.length : 0,
          prayerRequests: Array.isArray(prayers) ? prayers.length : 0,
          pendingPrayers: Array.isArray(prayers)
            ? prayers.filter((p) => p.status === 'pending').length
            : 0,
          blogPosts: Array.isArray(posts) ? posts.length : 0,
          galleryImages: Array.isArray(gallery) ? gallery.length : 0,
          liturgicalEvents: Array.isArray(liturgical) ? liturgical.length : 0,
        });

        setRecentPrayers(Array.isArray(prayers) ? prayers.slice(0, 4) : []);
        setUpcomingEvents(Array.isArray(events) ? events.slice(0, 4) : []);
      } catch (err) {
        console.error('Error loading dashboard overview:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-700" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-stone-200/90 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">
            Dashboard Overview
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-0.5">
            Welcome to Parish Admin
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage Mass times, blog posts, events, societies, and parish updates
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate?.('post')}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-800 text-white hover:bg-amber-900 transition-colors"
          >
            + Blog Post
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('mass-schedule')}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors"
          >
            Edit Mass Schedule
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onNavigate?.('groups')}
          className="text-left focus:outline-none"
        >
          <StatCard title="Parish Societies" value={stats.societies} icon={Users} />
        </button>
        <button
          type="button"
          onClick={() => onNavigate?.('events')}
          className="text-left focus:outline-none"
        >
          <StatCard title="Church Events" value={stats.events} icon={Calendar} />
        </button>
        <button
          type="button"
          onClick={() => onNavigate?.('prayer-requests')}
          className="text-left focus:outline-none"
        >
          <StatCard
            title="Prayer Requests"
            value={stats.prayerRequests}
            subtitle={`${stats.pendingPrayers} pending review`}
            icon={Heart}
          />
        </button>
        <button
          type="button"
          onClick={() => onNavigate?.('post')}
          className="text-left focus:outline-none"
        >
          <StatCard title="Blog Posts" value={stats.blogPosts} icon={FileText} />
        </button>
        <button
          type="button"
          onClick={() => onNavigate?.('gallery')}
          className="text-left focus:outline-none"
        >
          <StatCard title="Photo Gallery Items" value={stats.galleryImages} icon={Camera} />
        </button>
        <button
          type="button"
          onClick={() => onNavigate?.('liturgical')}
          className="text-left focus:outline-none"
        >
          <StatCard title="Liturgical Highlights" value={stats.liturgicalEvents} icon={BookOpen} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-sm p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 font-sans">Recent Prayer Requests</h3>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('prayer-requests')}
                className="text-xs text-amber-800 hover:text-amber-950 font-semibold"
              >
                View All →
              </button>
            )}
          </div>
          {recentPrayers.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">No prayer requests submitted yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentPrayers.map((request) => (
                <div key={request._id || request.id} className="py-3 first:pt-0 last:pb-0 flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Heart className="h-4 w-4 text-amber-800" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-900">{request.name || 'Anonymous'}</p>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 capitalize">
                        {request.status || 'pending'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mt-0.5">{request.prayerRequest}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-stone-200/90 shadow-sm p-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 font-sans">Church Events</h3>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="text-xs text-amber-800 hover:text-amber-950 font-semibold"
              >
                Manage Events →
              </button>
            )}
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">No events scheduled yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {upcomingEvents.map((event) => (
                <div key={event._id || event.id} className="py-3 first:pt-0 last:pb-0 flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Calendar className="h-4 w-4 text-amber-800" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{event.title}</p>
                    <p className="text-sm text-gray-600 line-clamp-2 mt-0.5">{event.description}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {event.date} {event.time ? `• ${event.time}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
