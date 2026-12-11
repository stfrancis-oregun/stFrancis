import React, { useState, useEffect } from 'react';
import { Church, Clock, Heart, Edit3, Plus, Trash2 } from 'lucide-react';
import { SectionHeader, EditModal } from '../shared/SharedComponents';
import { apiUrl } from '../../config/api';

const MassSchedule = ({ editingItem, setEditingItem, onSaveMassSchedule }) => {
  const [editData, setEditData] = useState({
    sunday: [],
    weekday: [],
    confession: [],
    specialEvents: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [originalData, setOriginalData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(apiUrl('/api/mass-schedule'));
        if (!response.ok) throw new Error('Failed to fetch mass schedule');
        
        const data = await response.json();
        setEditData({
          sunday: data.sunday || [],
          weekday: data.weekday || [],
          confession: data.confession || [],
          specialEvents: data.specialEvents || []
        });
        setOriginalData({
          sunday: [...data.sunday || []],
          weekday: [...data.weekday || []],
          confession: [...data.confession || []],
          specialEvents: [...data.specialEvents || []]
        });
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const addSundayMass = () => {
    setEditData(prev => ({
      ...prev,
      sunday: [...prev.sunday, { time: '', type: '', language: '', special: '' }]
    }));
  };

  const removeSundayMass = (index) => {
    setEditData(prev => ({
      ...prev,
      sunday: prev.sunday.filter((_, i) => i !== index)
    }));
  };

  const updateSundayMass = (index, field, value) => {
    setEditData(prev => ({
      ...prev,
      sunday: prev.sunday.map((mass, i) => 
        i === index ? { ...mass, [field]: value } : mass
      )
    }));
  };

  const addWeekdayMass = () => {
    setEditData(prev => ({
      ...prev,
      weekday: [...prev.weekday, { day: '', time: '', type: '' }]
    }));
  };

  const removeWeekdayMass = (index) => {
    setEditData(prev => ({
      ...prev,
      weekday: prev.weekday.filter((_, i) => i !== index)
    }));
  };

  const updateWeekdayMass = (index, field, value) => {
    setEditData(prev => ({
      ...prev,
      weekday: prev.weekday.map((mass, i) => 
        i === index ? { ...mass, [field]: value } : mass
      )
    }));
  };

  const addConfession = () => {
    setEditData(prev => ({
      ...prev,
      confession: [...prev.confession, { day: '', time: '' }]
    }));
  };

  const removeConfession = (index) => {
    setEditData(prev => ({
      ...prev,
      confession: prev.confession.filter((_, i) => i !== index)
    }));
  };

  const updateConfession = (index, field, value) => {
    setEditData(prev => ({
      ...prev,
      confession: prev.confession.map((conf, i) => 
        i === index ? { ...conf, [field]: value } : conf
      )
    }));
  };

  const addSpecialEvent = () => {
    setEditData(prev => ({
      ...prev,
      specialEvents: [...prev.specialEvents, { name: '', time: '' }]
    }));
  };

  const removeSpecialEvent = (index) => {
    setEditData(prev => ({
      ...prev,
      specialEvents: prev.specialEvents.filter((_, i) => i !== index)
    }));
  };

  const updateSpecialEvent = (index, field, value) => {
    setEditData(prev => ({
      ...prev,
      specialEvents: prev.specialEvents.map((event, i) => 
        i === index ? { ...event, [field]: value } : event
      )
    }));
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(apiUrl('/api/mass-schedule'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(editData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save schedule');
      }

      const savedSchedule = await response.json();
      setEditData({
        sunday: savedSchedule.sunday || [],
        weekday: savedSchedule.weekday || [],
        confession: savedSchedule.confession || [],
        specialEvents: savedSchedule.specialEvents || []
      });
      setOriginalData({
        sunday: [...savedSchedule.sunday || []],
        weekday: [...savedSchedule.weekday || []],
        confession: [...savedSchedule.confession || []],
        specialEvents: [...savedSchedule.specialEvents || []]
      });

      if (typeof onSaveMassSchedule === 'function') {
        onSaveMassSchedule({ massSchedule: savedSchedule });
      }
      setEditingItem(null);
      alert('Mass schedule updated successfully!');
      
    } catch (error) {
      console.error('Save error:', error);
      alert(`Save failed: ${error.message}`);
    }
  };

  const handleCancel = () => {
    if (originalData) {
      setEditData({
        sunday: [...originalData.sunday],
        weekday: [...originalData.weekday],
        confession: [...originalData.confession],
        specialEvents: [...originalData.specialEvents]
      });
    }
    setEditingItem(null);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-700">Loading mass schedule...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <SectionHeader
          title="Mass Schedule"
          icon={Church}
          buttonIcon={Edit3}
          buttonText="Edit Schedule"
          onButtonClick={() => setEditingItem('mass-schedule')}
        />
        <div className="text-center py-10">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-lg text-red-600 mb-2">Error Loading Schedule</p>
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
    <div className="bg-white rounded-xl border border-stone-200/90 shadow-sm p-6">
      <SectionHeader
        title="Mass Schedule"
        subtitle="Manage Sunday Masses, weekday schedule, and Confession times"
        buttonText="Edit Schedule"
        onButtonClick={() => setEditingItem('mass-schedule')}
      />

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-stone-200 bg-stone-50/50 p-5">
          <h3 className="text-base font-bold text-gray-900 flex items-center mb-3 pb-2.5 border-b border-stone-200 font-sans">
            <Clock className="w-4 h-4 mr-2 text-amber-800" />
            Sunday Masses
          </h3>
          <div className="divide-y divide-stone-200/70">
            {editData.sunday.length > 0 ? (
              editData.sunday.map((mass, index) => (
                <div key={index} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-900 w-20">{mass.time}</span>
                    <span className="text-gray-600">{mass.type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {mass.language && (
                      <span className="text-xs bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded font-medium">
                        {mass.language}
                      </span>
                    )}
                    {mass.special && (
                      <span className="text-xs bg-stone-200 text-stone-800 px-2 py-0.5 rounded font-medium">
                        {mass.special}
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic py-2">No Sunday masses scheduled</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-stone-50/50 p-5">
          <h3 className="text-base font-bold text-gray-900 flex items-center mb-3 pb-2.5 border-b border-stone-200 font-sans">
            <Heart className="w-4 h-4 mr-2 text-amber-800" />
            Confession Times
          </h3>
          <div className="divide-y divide-stone-200/70">
            {editData.confession.length > 0 ? (
              editData.confession.map((confession, index) => (
                <div key={index} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="font-semibold text-gray-900">{confession.day}</span>
                  <span className="text-gray-600">{confession.time}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic py-2">No confession times scheduled</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-stone-200 bg-stone-50/50 p-5">
          <h3 className="text-base font-bold text-gray-900 flex items-center mb-3 pb-2.5 border-b border-stone-200 font-sans">
            <Clock className="w-4 h-4 mr-2 text-amber-800" />
            Weekday &amp; Saturday Masses
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {editData.weekday.length > 0 ? (
              editData.weekday.map((mass, index) => (
                <div key={index} className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-lg border border-stone-200 text-sm">
                  <div>
                    <p className="font-semibold text-gray-900">{mass.day}</p>
                    <p className="text-xs text-gray-500">{mass.type}</p>
                  </div>
                  <span className="font-semibold text-amber-900">{mass.time}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic">No weekday masses scheduled</p>
            )}
          </div>
        </div>

        {editData.specialEvents.length > 0 && (
          <div className="lg:col-span-2 rounded-xl border border-stone-200 bg-stone-50/50 p-5">
            <h3 className="text-base font-bold text-gray-900 flex items-center mb-3 pb-2.5 border-b border-stone-200 font-sans">
              <Church className="w-4 h-4 mr-2 text-amber-800" />
              Special Events
            </h3>
            <div className="divide-y divide-stone-200/70">
              {editData.specialEvents.map((event, index) => (
                <div key={index} className="flex items-center justify-between py-2 text-sm">
                  <span className="font-medium text-gray-900">{event.name}</span>
                  <span className="text-gray-600">{event.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {editingItem === 'mass-schedule' && (
        <EditModal
          title="Edit Mass Schedule"
          onSave={handleSave}
          onCancel={handleCancel}
        >
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-base font-bold text-gray-900 flex items-center font-sans">
                  <Clock className="w-4 h-4 mr-2 text-amber-800" />
                  Sunday Masses
                </h4>
                <button
                  type="button"
                  onClick={addSundayMass}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 rounded-lg hover:bg-amber-100"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
              <div className="space-y-2">
                {editData.sunday.map((mass, index) => (
                  <div key={index} className="flex flex-wrap gap-2 items-center p-3 bg-stone-50 border border-stone-200 rounded-lg">
                    <input
                      type="text"
                      placeholder="Time (e.g., 6:30 AM)"
                      value={mass.time || ''}
                      onChange={(e) => updateSundayMass(index, 'time', e.target.value)}
                      className="flex-1 min-w-[110px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <input
                      type="text"
                      placeholder="Type (e.g., First Mass)"
                      value={mass.type || ''}
                      onChange={(e) => updateSundayMass(index, 'type', e.target.value)}
                      className="flex-1 min-w-[120px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <input
                      type="text"
                      placeholder="Language"
                      value={mass.language || ''}
                      onChange={(e) => updateSundayMass(index, 'language', e.target.value)}
                      className="flex-1 min-w-[90px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <input
                      type="text"
                      placeholder="Special Notes"
                      value={mass.special || ''}
                      onChange={(e) => updateSundayMass(index, 'special', e.target.value)}
                      className="flex-1 min-w-[110px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <button
                      type="button"
                      onClick={() => removeSundayMass(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-base font-bold text-gray-900 flex items-center font-sans">
                  <Clock className="w-4 h-4 mr-2 text-amber-800" />
                  Weekday Masses
                </h4>
                <button
                  type="button"
                  onClick={addWeekdayMass}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 rounded-lg hover:bg-amber-100"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
              <div className="space-y-2">
                {editData.weekday.map((mass, index) => (
                  <div key={index} className="flex flex-wrap gap-2 items-center p-3 bg-stone-50 border border-stone-200 rounded-lg">
                    <input
                      type="text"
                      placeholder="Day (e.g., Monday)"
                      value={mass.day || ''}
                      onChange={(e) => updateWeekdayMass(index, 'day', e.target.value)}
                      className="flex-1 min-w-[120px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <input
                      type="text"
                      placeholder="Time"
                      value={mass.time || ''}
                      onChange={(e) => updateWeekdayMass(index, 'time', e.target.value)}
                      className="flex-1 min-w-[100px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <input
                      type="text"
                      placeholder="Type"
                      value={mass.type || ''}
                      onChange={(e) => updateWeekdayMass(index, 'type', e.target.value)}
                      className="flex-1 min-w-[120px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <button
                      type="button"
                      onClick={() => removeWeekdayMass(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-base font-bold text-gray-900 flex items-center font-sans">
                  <Heart className="w-4 h-4 mr-2 text-amber-800" />
                  Confession Times
                </h4>
                <button
                  type="button"
                  onClick={addConfession}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 rounded-lg hover:bg-amber-100"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
              <div className="space-y-2">
                {editData.confession.map((confession, index) => (
                  <div key={index} className="flex flex-wrap gap-2 items-center p-3 bg-stone-50 border border-stone-200 rounded-lg">
                    <input
                      type="text"
                      placeholder="Day"
                      value={confession.day || ''}
                      onChange={(e) => updateConfession(index, 'day', e.target.value)}
                      className="flex-1 min-w-[120px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <input
                      type="text"
                      placeholder="Time"
                      value={confession.time || ''}
                      onChange={(e) => updateConfession(index, 'time', e.target.value)}
                      className="flex-1 min-w-[140px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <button
                      type="button"
                      onClick={() => removeConfession(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-base font-bold text-gray-900 flex items-center font-sans">
                  <Church className="w-4 h-4 mr-2 text-amber-800" />
                  Special Events &amp; Holy Days
                </h4>
                <button
                  type="button"
                  onClick={addSpecialEvent}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 rounded-lg hover:bg-amber-100"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
              <div className="space-y-2">
                {editData.specialEvents.map((event, index) => (
                  <div key={index} className="flex flex-wrap gap-2 items-center p-3 bg-stone-50 border border-stone-200 rounded-lg">
                    <input
                      type="text"
                      placeholder="Event Name"
                      value={event.name || ''}
                      onChange={(e) => updateSpecialEvent(index, 'name', e.target.value)}
                      className="flex-1 min-w-[140px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <input
                      type="text"
                      placeholder="Time"
                      value={event.time || ''}
                      onChange={(e) => updateSpecialEvent(index, 'time', e.target.value)}
                      className="flex-1 min-w-[120px] p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <button
                      type="button"
                      onClick={() => removeSpecialEvent(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </EditModal>
      )}
    </div>
  );
};

export default MassSchedule;