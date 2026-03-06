import React, { useEffect, useState } from 'react';
import { eventAPI } from '../../services/api';
import { formatDate } from '../../utils/formatters';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await eventAPI.getPublished();
      setEvents(response.data.events || []);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h1 className="section-title">Our Events Gallery</h1>
          <p className="section-subtitle">
            Showcasing our successful events and celebrations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event) => (
            <div key={event._id} className="card-hover">
              {event.imageUrl && (
                <img
                  src={event.imageUrl}
                  alt={event.eventName}
                  className="w-full h-64 object-cover rounded-lg mb-4"
                />
              )}
              <h3 className="font-bold text-xl mb-2">{event.eventName}</h3>
              <p className="text-sm text-gray-600 mb-3">{formatDate(event.eventDate)}</p>
              <p className="text-gray-700 mb-4">{event.description}</p>
              <div className="flex flex-wrap gap-2">
                <span className="badge-info">{event.eventType}</span>
                <span className="badge-success">{event.guestCount} guests</span>
              </div>
            </div>
          ))}
        </div>

        {events.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No events to display at the moment</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
