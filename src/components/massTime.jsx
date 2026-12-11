import React, { useState, useEffect } from 'react';
import { Clock, Calendar, MapPin, CheckCircle2, Church } from 'lucide-react';
import { apiUrl } from '../config/api';

const MassScheduleComponent = () => {
  const [sundaySchedule, setSundaySchedule] = useState({ masses: [], isToday: false });
  const [weekdaySchedule, setWeekdaySchedule] = useState([]);
  const [confessionSchedule, setConfessionSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(apiUrl('/api/mass-schedule'));
        if (!response.ok) throw new Error('Failed to fetch mass schedule');
        const data = await response.json();

        const weekdaysByDay = {};
        (data.weekday || []).forEach((mass) => {
          let dayKey = (mass.day || '').toLowerCase();
          if (dayKey === 'tuedays') dayKey = 'tuesday';

          const dayMap = {
            monday: 'Monday',
            tuesday: 'Tuesday',
            wednesday: 'Wednesday',
            thursday: 'Thursday',
            friday: 'Friday',
            saturday: 'Saturday',
          };

          const properDay = dayMap[dayKey];
          if (properDay) {
            if (!weekdaysByDay[properDay]) weekdaysByDay[properDay] = [];
            weekdaysByDay[properDay].push(mass);
          }
        });

        const today = new Date().getDay();

        setSundaySchedule({
          masses: data.sunday || [],
          isToday: today === 0,
        });

        const orderedDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        setWeekdaySchedule(
          orderedDays.map((day, idx) => ({
            day,
            masses: weekdaysByDay[day] || [],
            isToday: today === idx + 1,
          }))
        );

        setConfessionSchedule(data.confession || []);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <section id="mass-times" className="py-16 px-4 sm:px-6 bg-amber-50/40">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 animate-pulse space-y-3">
            <div className="h-4 w-36 bg-amber-200/70 rounded mx-auto" />
            <div className="h-9 w-64 bg-amber-200/70 rounded mx-auto" />
          </div>
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="h-48 bg-white rounded-2xl border border-amber-100 animate-pulse" />
            <div className="h-48 bg-white rounded-2xl border border-amber-100 animate-pulse" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-36 bg-white rounded-xl border border-amber-100 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="mass-times" className="py-16 px-4 sm:px-6 bg-amber-50/40">
        <div className="max-w-xl mx-auto text-center bg-white rounded-2xl border border-amber-200 p-8 shadow-sm">
          <p className="text-lg font-semibold text-red-700 mb-2">Error Loading Schedule</p>
          <p className="text-sm text-gray-600 mb-5">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="bg-amber-800 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-amber-900 transition-colors"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  const sundayMasses = sundaySchedule.masses || [];

  return (
    <section id="mass-times" className="py-16 sm:py-20 px-4 sm:px-6 bg-amber-50/40 border-b border-amber-100/70">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-amber-800 mb-2">
            Worship &amp; Sacraments
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-amber-950 mb-3">
            Mass &amp; Confession Schedule
          </h2>
          <p className="text-gray-600 text-base">
            Join our parish family for the celebration of the Holy Eucharist and the Sacrament of Reconciliation.
          </p>
        </div>

        {/* Featured row: Sunday Mass & Confession */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl border border-amber-200/80 shadow-sm overflow-hidden flex flex-col">
            <div className="bg-amber-900 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center space-x-2.5">
                <Church className="w-5 h-5 text-amber-200" />
                <h3 className="text-lg font-semibold font-sans">Sunday Masses</h3>
              </div>
              {sundaySchedule.isToday && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-200 text-amber-950">
                  Today
                </span>
              )}
            </div>
            <div className="p-6 divide-y divide-amber-100 flex-1 flex flex-col justify-center">
              {sundayMasses.length > 0 ? (
                sundayMasses.map((mass, idx) => (
                  <div
                    key={idx}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-full bg-amber-50 border border-amber-200/80 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4 text-amber-800" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-gray-900">{mass.time}</p>
                        <p className="text-xs text-gray-500">{mass.type || 'Sunday Mass'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-medium text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-100">
                        {mass.language || 'English'}
                      </span>
                      {mass.special && (
                        <p className="text-xs text-amber-700 mt-1">{mass.special}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No Sunday Masses listed.</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-amber-200/80 shadow-sm overflow-hidden flex flex-col">
            <div className="bg-amber-800 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center space-x-2.5">
                <Calendar className="w-5 h-5 text-amber-200" />
                <h3 className="text-lg font-semibold font-sans">Confession</h3>
              </div>
              <span className="text-xs text-amber-100 font-medium">Reconciliation</span>
            </div>
            <div className="p-6 divide-y divide-amber-100 flex-1 flex flex-col justify-center">
              {confessionSchedule.length > 0 ? (
                confessionSchedule.map((item, idx) => (
                  <div
                    key={idx}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-base font-semibold text-gray-900">{item.day}</p>
                      {item.details && (
                        <p className="text-xs text-gray-500 mt-0.5">{item.details}</p>
                      )}
                    </div>
                    <span className="text-sm font-medium text-amber-900 bg-amber-50 px-3 py-1 rounded-md border border-amber-100 shrink-0">
                      {item.time}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm font-medium text-gray-800">Available immediately after Mass</p>
                  <p className="text-xs text-gray-500 mt-1">Or by appointment at the Parish Office</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Weekday & Saturday Masses */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-amber-950">Weekday &amp; Saturday Masses</h3>
            <span className="text-xs font-medium text-gray-500 hidden sm:inline">
              All times in WAT (Lagos)
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {weekdaySchedule.map((dayItem) => (
              <div
                key={dayItem.day}
                className={`bg-white rounded-xl p-5 transition-shadow ${
                  dayItem.isToday
                    ? 'border-2 border-amber-700 shadow-md'
                    : 'border border-amber-200/70 shadow-sm hover:shadow'
                }`}
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-amber-100">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-base font-bold text-gray-900 font-sans">{dayItem.day}</h4>
                    {dayItem.isToday && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-900 border border-amber-200">
                        Today
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-gray-500">
                    {dayItem.masses.length} Mass{dayItem.masses.length !== 1 ? 'es' : ''}
                  </span>
                </div>

                {dayItem.masses.length > 0 ? (
                  <div className="space-y-2.5">
                    {dayItem.masses.map((mass, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2 text-gray-900 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span>{mass.time}</span>
                        </div>
                        <span className="text-xs text-gray-600">{mass.type || 'Daily Mass'}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">No masses scheduled</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Locations & Quick Info */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-amber-200/70 shadow-sm p-6">
            <div className="flex items-center space-x-2.5 mb-4 pb-3 border-b border-amber-100">
              <MapPin className="w-5 h-5 text-amber-800" />
              <h3 className="text-lg font-bold text-amber-950 font-sans">Our Parish Locations</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-900">St. Francis Catholic Church</p>
                  <p className="text-gray-600 text-xs mt-0.5">Oregun, Ikeja, Lagos</p>
                </div>
                <span className="text-xs font-medium text-amber-800 bg-amber-50 px-2.5 py-1 rounded border border-amber-100 shrink-0">
                  Main Parish
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 pt-3 border-t border-amber-50">
                <div>
                  <p className="font-semibold text-gray-900">Mother of Perpetual Help</p>
                  <p className="text-gray-600 text-xs mt-0.5">Ikosi Ketu, Lagos</p>
                </div>
                <span className="text-xs font-medium text-gray-600 bg-gray-50 px-2.5 py-1 rounded border border-gray-200 shrink-0">
                  Outstation
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-amber-200/70 shadow-sm p-6">
            <div className="flex items-center space-x-2.5 mb-4 pb-3 border-b border-amber-100">
              <Calendar className="w-5 h-5 text-amber-800" />
              <h3 className="text-lg font-bold text-amber-950 font-sans">Quick Info</h3>
            </div>
            <ul className="space-y-2.5 text-sm text-gray-700">
              <li className="flex items-center space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Arrive 10–15 minutes early before Mass begins</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Confession is immediately after Mass</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Special arrangements apply for solemnities and feasts</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Contact the Parish Office for private Mass intentions</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MassScheduleComponent;