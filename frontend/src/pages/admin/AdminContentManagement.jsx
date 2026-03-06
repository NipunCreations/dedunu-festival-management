import React, { useState, useEffect } from 'react';

const AdminContentManagement = () => {
  const [activeTab, setActiveTab] = useState('popular-items');
  const [loading, setLoading] = useState(false);

  // Popular Items State
  const [popularItems, setPopularItems] = useState([
    {
      id: 1,
      name: 'Tiffany Chairs',
      price: 250,
      priceType: 'per day',
      image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&q=80',
      description: 'Elegant crystal-clear chairs',
      order: 1
    },
    {
      id: 2,
      name: 'Marquees',
      price: 50,
      priceType: 'per sq ft',
      image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&q=80',
      description: 'Professional event tents',
      order: 2
    },
    {
      id: 3,
      name: 'Premium Glassware',
      price: 35,
      priceType: 'per day',
      image: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&q=80',
      description: 'Crystal wine & champagne glasses',
      order: 3
    },
    {
      id: 4,
      name: 'Wooden Tables',
      price: 550,
      priceType: 'per day',
      image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=400&q=80',
      description: 'Rustic & elegant dining tables',
      order: 4
    }
  ]);

  // Testimonials State
  const [testimonials, setTestimonials] = useState([
    {
      id: 1,
      clientName: 'Priya Silva',
      initials: 'PS',
      rating: 5,
      comment: 'Exceptional service! The AI quotation system made planning our wedding so much easier. The quality of the Tiffany chairs and glassware was outstanding.',
      event: 'Wedding Reception',
      date: '2025-12-15',
      order: 1
    },
    {
      id: 2,
      clientName: 'Rajesh Thambiah',
      initials: 'RT',
      rating: 5,
      comment: 'Professional and reliable. We\'ve used Dedunu Festival for multiple corporate events. The delivery and setup team is always on time and very careful.',
      event: 'Corporate Gala',
      date: '2026-01-20',
      order: 2
    },
    {
      id: 3,
      clientName: 'Nimal Fernando',
      initials: 'NF',
      rating: 5,
      comment: 'Affordable prices, premium quality! The marquee was perfect for our outdoor birthday party. Highly recommend for any celebration.',
      event: 'Birthday Party',
      date: '2026-02-10',
      order: 3
    }
  ]);

  // Events Gallery State
  const [events, setEvents] = useState([
    {
      id: 1,
      title: "Elegant Wedding Reception at Mount Lavinia Hotel",
      date: "2026-02-14",
      category: "Wedding",
      location: "Mount Lavinia Hotel, Colombo",
      thumbnail: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=80",
        "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=80",
        "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80"
      ],
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "A spectacular wedding reception featuring over 300 guests. We provided complete event management including Tiffany chairs in gold and white, elegant table settings with premium glassware, and a stunning marquee setup.",
      highlights: [
        "250 Tiffany Chairs (Gold & White)",
        "30 Round Tables with premium linen",
        "Complete glassware and cutlery set",
        "20x40 Transparent Marquee",
        "Professional lighting and decoration support"
      ],
      testimonial: "Dedunu Festival made our special day absolutely perfect! The quality of equipment and their attention to detail was outstanding.",
      clientName: "Priya & Rohan",
      published: true,
      order: 1
    }
  ]);

  // Modal States
  const [showPopularItemModal, setShowPopularItemModal] = useState(false);
  const [showTestimonialModal, setShowTestimonialModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form States
  const [itemForm, setItemForm] = useState({
    name: '',
    price: '',
    priceType: 'per day',
    image: '',
    description: '',
    order: 1
  });

  const [testimonialForm, setTestimonialForm] = useState({
    clientName: '',
    initials: '',
    rating: 5,
    comment: '',
    event: '',
    date: '',
    order: 1
  });

  const [eventForm, setEventForm] = useState({
    title: '',
    date: '',
    category: 'Wedding',
    location: '',
    thumbnail: '',
    images: ['', '', ''],
    videoUrl: '',
    description: '',
    highlights: ['', '', '', '', ''],
    testimonial: '',
    clientName: '',
    published: true,
    order: 1
  });

  // Google Reviews Settings
  const [googleReviewsLink, setGoogleReviewsLink] = useState('https://www.google.com/maps/place/Dedunu+Festival+Goods+Suppliers/@7.2478975,79.8484799');

  // Popular Items Functions
  const handleAddPopularItem = () => {
    setEditingItem(null);
    setItemForm({
      name: '',
      price: '',
      priceType: 'per day',
      image: '',
      description: '',
      order: popularItems.length + 1
    });
    setShowPopularItemModal(true);
  };

  const handleEditPopularItem = (item) => {
    setEditingItem(item);
    setItemForm(item);
    setShowPopularItemModal(true);
  };

  const handleSavePopularItem = () => {
    if (editingItem) {
      setPopularItems(popularItems.map(item => 
        item.id === editingItem.id ? { ...itemForm, id: item.id } : item
      ));
    } else {
      setPopularItems([...popularItems, { ...itemForm, id: Date.now() }]);
    }
    setShowPopularItemModal(false);
  };

  const handleDeletePopularItem = (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      setPopularItems(popularItems.filter(item => item.id !== id));
    }
  };

  // Testimonials Functions
  const handleAddTestimonial = () => {
    setEditingItem(null);
    setTestimonialForm({
      clientName: '',
      initials: '',
      rating: 5,
      comment: '',
      event: '',
      date: '',
      order: testimonials.length + 1
    });
    setShowTestimonialModal(true);
  };

  const handleEditTestimonial = (testimonial) => {
    setEditingItem(testimonial);
    setTestimonialForm(testimonial);
    setShowTestimonialModal(true);
  };

  const handleSaveTestimonial = () => {
    if (editingItem) {
      setTestimonials(testimonials.map(t => 
        t.id === editingItem.id ? { ...testimonialForm, id: t.id } : t
      ));
    } else {
      setTestimonials([...testimonials, { ...testimonialForm, id: Date.now() }]);
    }
    setShowTestimonialModal(false);
  };

  const handleDeleteTestimonial = (id) => {
    if (window.confirm('Are you sure you want to delete this testimonial?')) {
      setTestimonials(testimonials.filter(t => t.id !== id));
    }
  };

  // Events Functions
  const handleAddEvent = () => {
    setEditingItem(null);
    setEventForm({
      title: '',
      date: '',
      category: 'Wedding',
      location: '',
      thumbnail: '',
      images: ['', '', ''],
      videoUrl: '',
      description: '',
      highlights: ['', '', '', '', ''],
      testimonial: '',
      clientName: '',
      published: true,
      order: events.length + 1
    });
    setShowEventModal(true);
  };

  const handleEditEvent = (event) => {
    setEditingItem(event);
    setEventForm(event);
    setShowEventModal(true);
  };

  const handleSaveEvent = () => {
    if (editingItem) {
      setEvents(events.map(e => 
        e.id === editingItem.id ? { ...eventForm, id: e.id } : e
      ));
    } else {
      setEvents([...events, { ...eventForm, id: Date.now() }]);
    }
    setShowEventModal(false);
  };

  const handleDeleteEvent = (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      setEvents(events.filter(e => e.id !== id));
    }
  };

  const handleUpdateImageArray = (index, value) => {
    const newImages = [...eventForm.images];
    newImages[index] = value;
    setEventForm({ ...eventForm, images: newImages });
  };

  const handleUpdateHighlightArray = (index, value) => {
    const newHighlights = [...eventForm.highlights];
    newHighlights[index] = value;
    setEventForm({ ...eventForm, highlights: newHighlights });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Content Management</h1>
        <div className="text-sm text-gray-600">
          Manage homepage and events page content
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('popular-items')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'popular-items'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Popular Items (Home)
          </button>
          <button
            onClick={() => setActiveTab('testimonials')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'testimonials'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Testimonials (Home)
          </button>
          <button
            onClick={() => setActiveTab('events-gallery')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'events-gallery'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Events Gallery
          </button>
        </div>

        <div className="p-6">
          {/* Popular Items Tab */}
          {activeTab === 'popular-items' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-gray-600">Manage the "Most Popular Items" section on the homepage</p>
                <button onClick={handleAddPopularItem} className="btn-primary">
                  + Add Item
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {popularItems.sort((a, b) => a.order - b.order).map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex gap-4">
                      <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-lg" />
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{item.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                        <p className="text-primary-600 font-semibold">Rs. {item.price} {item.priceType}</p>
                        <p className="text-xs text-gray-500">Order: {item.order}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => handleEditPopularItem(item)} className="btn-secondary flex-1">
                        Edit
                      </button>
                      <button onClick={() => handleDeletePopularItem(item.id)} className="btn-secondary text-red-600 border-red-200 hover:bg-red-50">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Testimonials Tab */}
          {activeTab === 'testimonials' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-600 mb-2">Manage the "What Our Clients Say" section on the homepage</p>
                  <div className="flex items-center gap-3">
                    <label className="text-sm font-medium text-gray-700">Google Reviews Link:</label>
                    <input
                      type="url"
                      value={googleReviewsLink}
                      onChange={(e) => setGoogleReviewsLink(e.target.value)}
                      className="input-field flex-1 max-w-md text-sm"
                      placeholder="https://www.google.com/maps/..."
                    />
                    <button className="btn-secondary text-sm">Save Link</button>
                  </div>
                </div>
                <button onClick={handleAddTestimonial} className="btn-primary">
                  + Add Testimonial
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {testimonials.sort((a, b) => a.order - b.order).map((testimonial) => (
                  <div key={testimonial.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white font-bold">
                        {testimonial.initials}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold">{testimonial.clientName}</h3>
                        <p className="text-sm text-gray-600">{testimonial.event}</p>
                        <div className="flex text-yellow-400 text-sm">
                          {'★'.repeat(testimonial.rating)}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 italic mb-2">"{testimonial.comment}"</p>
                    <p className="text-xs text-gray-500">Order: {testimonial.order} | Date: {testimonial.date}</p>
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => handleEditTestimonial(testimonial)} className="btn-secondary flex-1">
                        Edit
                      </button>
                      <button onClick={() => handleDeleteTestimonial(testimonial.id)} className="btn-secondary text-red-600 border-red-200 hover:bg-red-50">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Events Gallery Tab */}
          {activeTab === 'events-gallery' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-gray-600">Manage the Events Gallery page content</p>
                <button onClick={handleAddEvent} className="btn-primary">
                  + Add Event
                </button>
              </div>

              <div className="space-y-4">
                {events.sort((a, b) => a.order - b.order).map((event) => (
                  <div key={event.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex gap-4">
                      <img src={event.thumbnail} alt={event.title} className="w-32 h-32 object-cover rounded-lg" />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-bold text-lg">{event.title}</h3>
                            <div className="flex gap-3 text-sm text-gray-600 mt-1">
                              <span className="badge-info">{event.category}</span>
                              <span>📅 {event.date}</span>
                              <span>📍 {event.location}</span>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${event.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                            {event.published ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 line-clamp-2 mb-2">{event.description}</p>
                        <div className="flex gap-2 text-xs text-gray-500">
                          <span>🖼️ {event.images.filter(img => img).length} images</span>
                          <span>🎥 {event.videoUrl ? 'Video included' : 'No video'}</span>
                          <span>Order: {event.order}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => handleEditEvent(event)} className="btn-secondary flex-1">
                        Edit
                      </button>
                      <button onClick={() => handleDeleteEvent(event.id)} className="btn-secondary text-red-600 border-red-200 hover:bg-red-50">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Popular Item Modal */}
      {showPopularItemModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold">{editingItem ? 'Edit' : 'Add'} Popular Item</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="input-label">Item Name</label>
                <input
                  type="text"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Tiffany Chairs"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Price</label>
                  <input
                    type="number"
                    value={itemForm.price}
                    onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                    className="input-field"
                    placeholder="250"
                  />
                </div>
                <div>
                  <label className="input-label">Price Type</label>
                  <select
                    value={itemForm.priceType}
                    onChange={(e) => setItemForm({ ...itemForm, priceType: e.target.value })}
                    className="input-field"
                  >
                    <option value="per day">per day</option>
                    <option value="per sq ft">per sq ft</option>
                    <option value="per set">per set</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="input-label">Image URL</label>
                <input
                  type="url"
                  value={itemForm.image}
                  onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })}
                  className="input-field"
                  placeholder="https://images.unsplash.com/..."
                />
                {itemForm.image && (
                  <img src={itemForm.image} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-lg" />
                )}
              </div>
              <div>
                <label className="input-label">Description</label>
                <textarea
                  value={itemForm.description}
                  onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                  className="input-field"
                  rows="2"
                  placeholder="Brief description"
                />
              </div>
              <div>
                <label className="input-label">Display Order</label>
                <input
                  type="number"
                  value={itemForm.order}
                  onChange={(e) => setItemForm({ ...itemForm, order: parseInt(e.target.value) })}
                  className="input-field"
                  min="1"
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button onClick={() => setShowPopularItemModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleSavePopularItem} className="btn-primary flex-1">
                Save Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Testimonial Modal */}
      {showTestimonialModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold">{editingItem ? 'Edit' : 'Add'} Testimonial</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Client Name</label>
                  <input
                    type="text"
                    value={testimonialForm.clientName}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, clientName: e.target.value })}
                    className="input-field"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="input-label">Initials</label>
                  <input
                    type="text"
                    value={testimonialForm.initials}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, initials: e.target.value.toUpperCase() })}
                    className="input-field"
                    placeholder="JD"
                    maxLength="2"
                  />
                </div>
              </div>
              <div>
                <label className="input-label">Rating</label>
                <select
                  value={testimonialForm.rating}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, rating: parseInt(e.target.value) })}
                  className="input-field"
                >
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                </select>
              </div>
              <div>
                <label className="input-label">Comment</label>
                <textarea
                  value={testimonialForm.comment}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, comment: e.target.value })}
                  className="input-field"
                  rows="4"
                  placeholder="Write the testimonial comment..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Event Type</label>
                  <input
                    type="text"
                    value={testimonialForm.event}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, event: e.target.value })}
                    className="input-field"
                    placeholder="Wedding Reception"
                  />
                </div>
                <div>
                  <label className="input-label">Date</label>
                  <input
                    type="date"
                    value={testimonialForm.date}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, date: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="input-label">Display Order</label>
                <input
                  type="number"
                  value={testimonialForm.order}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, order: parseInt(e.target.value) })}
                  className="input-field"
                  min="1"
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button onClick={() => setShowTestimonialModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleSaveTestimonial} className="btn-primary flex-1">
                Save Testimonial
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Event Modal */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold">{editingItem ? 'Edit' : 'Add'} Event</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="input-label">Event Title</label>
                <input
                  type="text"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Elegant Wedding Reception at..."
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="input-label">Date</label>
                  <input
                    type="date"
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="input-label">Category</label>
                  <select
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Cultural">Cultural</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Location</label>
                  <input
                    type="text"
                    value={eventForm.location}
                    onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                    className="input-field"
                    placeholder="Colombo"
                  />
                </div>
              </div>
              <div>
                <label className="input-label">Thumbnail Image URL</label>
                <input
                  type="url"
                  value={eventForm.thumbnail}
                  onChange={(e) => setEventForm({ ...eventForm, thumbnail: e.target.value })}
                  className="input-field"
                  placeholder="https://images.unsplash.com/..."
                />
                {eventForm.thumbnail && (
                  <img src={eventForm.thumbnail} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-lg" />
                )}
              </div>
              <div>
                <label className="input-label">Gallery Images (3 URLs)</label>
                {[0, 1, 2].map((index) => (
                  <input
                    key={index}
                    type="url"
                    value={eventForm.images[index]}
                    onChange={(e) => handleUpdateImageArray(index, e.target.value)}
                    className="input-field mb-2"
                    placeholder={`Image ${index + 1} URL`}
                  />
                ))}
              </div>
              <div>
                <label className="input-label">Video URL (YouTube Embed)</label>
                <input
                  type="url"
                  value={eventForm.videoUrl}
                  onChange={(e) => setEventForm({ ...eventForm, videoUrl: e.target.value })}
                  className="input-field"
                  placeholder="https://www.youtube.com/embed/..."
                />
              </div>
              <div>
                <label className="input-label">Description</label>
                <textarea
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  className="input-field"
                  rows="4"
                  placeholder="Detailed event description (100-150 words)"
                />
              </div>
              <div>
                <label className="input-label">Equipment Highlights (5 items)</label>
                {[0, 1, 2, 3, 4].map((index) => (
                  <input
                    key={index}
                    type="text"
                    value={eventForm.highlights[index]}
                    onChange={(e) => handleUpdateHighlightArray(index, e.target.value)}
                    className="input-field mb-2"
                    placeholder={`Highlight ${index + 1}`}
                  />
                ))}
              </div>
              <div>
                <label className="input-label">Client Testimonial</label>
                <textarea
                  value={eventForm.testimonial}
                  onChange={(e) => setEventForm({ ...eventForm, testimonial: e.target.value })}
                  className="input-field"
                  rows="2"
                  placeholder="Client's testimonial quote"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="input-label">Client Name</label>
                  <input
                    type="text"
                    value={eventForm.clientName}
                    onChange={(e) => setEventForm({ ...eventForm, clientName: e.target.value })}
                    className="input-field"
                    placeholder="John & Jane"
                  />
                </div>
                <div>
                  <label className="input-label">Display Order</label>
                  <input
                    type="number"
                    value={eventForm.order}
                    onChange={(e) => setEventForm({ ...eventForm, order: parseInt(e.target.value) })}
                    className="input-field"
                    min="1"
                  />
                </div>
                <div>
                  <label className="input-label">Status</label>
                  <select
                    value={eventForm.published}
                    onChange={(e) => setEventForm({ ...eventForm, published: e.target.value === 'true' })}
                    className="input-field"
                  >
                    <option value="true">Published</option>
                    <option value="false">Draft</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button onClick={() => setShowEventModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleSaveEvent} className="btn-primary flex-1">
                Save Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContentManagement;
