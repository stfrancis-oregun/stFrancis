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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 mt-1">Live summary of parish website content</p>
        </div>
        <div className="text-sm text-gray-500">
          Updated: {new Date().toLocaleDateString()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div onClick={() => onNavigate?.('groups')} className="cursor-pointer hover:opacity-90 transition-opacity">
          <StatCard title="Parish Societies" value={stats.societies} icon={Users} color="#3B82F6" />
        </div>
        <div onClick={() => onNavigate?.('events')} className="cursor-pointer hover:opacity-90 transition-opacity">
          <StatCard title="Church Events" value={stats.events} icon={Calendar} color="#10B981" />
        </div>
        <div onClick={() => onNavigate?.('prayer-requests')} className="cursor-pointer hover:opacity-90 transition-opacity">
          <StatCard
            title={`Prayer Requests (${stats.pendingPrayers} pending)`}
            value={stats.prayerRequests}
            icon={Heart}
            color="#F59E0B"
          />
        </div>
        <div onClick={() => onNavigate?.('post')} className="cursor-pointer hover:opacity-90 transition-opacity">
          <StatCard title="Blog Posts" value={stats.blogPosts} icon={FileText} color="#8B5CF6" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div onClick={() => onNavigate?.('gallery')} className="cursor-pointer hover:opacity-90 transition-opacity">
          <StatCard title="Photo Gallery Items" value={stats.galleryImages} icon={Camera} color="#EC4899" />
        </div>
        <div onClick={() => onNavigate?.('liturgical')} className="cursor-pointer hover:opacity-90 transition-opacity">
          <StatCard title="Liturgical Highlights" value={stats.liturgicalEvents} icon={BookOpen} color="#6366F1" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recent Prayer Requests</h3>
            {onNavigate && (
              <button
                onClick={() => onNavigate('prayer-requests')}
                className="text-sm text-amber-700 hover:underline font-medium"
              >
                View All
              </button>
            )}
          </div>
          {recentPrayers.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">No prayer requests submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {recentPrayers.map((request) => (
                <div key={request._id || request.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded">
                  <Heart className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-gray-900">{request.name || 'Anonymous'}</p>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 capitalize">
                        {request.status || 'pending'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{request.prayerRequest}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Church Events</h3>
            {onNavigate && (
              <button
                onClick={() => onNavigate('events')}
                className="text-sm text-amber-700 hover:underline font-medium"
              >
                Manage Events
              </button>
            )}
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">No events scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div key={event._id || event.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded">
                  <Calendar className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{event.title}</p>
                    <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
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
