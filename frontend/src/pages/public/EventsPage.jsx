import React, { useState } from 'react';

const EventsPage = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Dummy events data with images and videos
  const events = [
    {
      id: 1,
      title: "Elegant Wedding Reception at Mount Lavinia Hotel",
      date: "February 14, 2026",
      category: "Wedding",
      location: "Mount Lavinia Hotel, Colombo",
      thumbnail: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=80",
        "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=80",
        "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80",
      ],
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "A spectacular wedding reception featuring over 300 guests. We provided complete event management including Tiffany chairs in gold and white, elegant table settings with premium glassware, and a stunning marquee setup. The venue was transformed into a magical space with our luxury-tier equipment and professional service.",
      highlights: [
        "250 Tiffany Chairs (Gold & White)",
        "30 Round Tables with premium linen",
        "Complete glassware and cutlery set",
        "20x40 Transparent Marquee",
        "Professional lighting and decoration support"
      ],
      testimonial: "Dedunu Festival made our special day absolutely perfect! The quality of equipment and their attention to detail was outstanding.",
      clientName: "Priya & Rohan"
    },
    {
      id: 2,
      title: "Corporate Annual Gala - TechCorp 2026",
      date: "January 20, 2026",
      category: "Corporate",
      location: "Shangri-La Hotel, Colombo",
      thumbnail: "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=1200&q=80",
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
        "https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&q=80",
      ],
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "An impressive corporate gala for 500+ employees celebrating TechCorp's 10th anniversary. Our team delivered a sophisticated setup with stage platforms, audio-visual support, and complete dining arrangements. The event featured a modern aesthetic with black and gold themes.",
      highlights: [
        "20x20 Stage with German Marquee roof",
        "500 Premium chairs",
        "Cocktail tables with black cloth",
        "Complete bar setup with glassware",
        "Conference podium and sound system support"
      ],
      testimonial: "Professional service from start to finish. The setup was elegant and everything ran smoothly. Highly recommended!",
      clientName: "Rajesh T., Event Manager"
    },
    {
      id: 3,
      title: "Garden Birthday Celebration",
      date: "March 1, 2026",
      category: "Birthday",
      location: "Private Garden, Kandy",
      thumbnail: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80",
        "https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=1200&q=80",
        "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=80",
      ],
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "A delightful outdoor birthday celebration for 150 guests in a beautiful garden setting. We created a perfect party atmosphere with colorful decorations, comfortable seating arrangements, and complete catering equipment. The weather was perfect, and our transparent marquees provided the ideal shelter.",
      highlights: [
        "10x20 Transparent Canopy Tents",
        "150 Normal plastic chairs",
        "Buffet table setup with chafing dishes",
        "Colorful flags and decoration accessories",
        "Cooling fans for guest comfort"
      ],
      testimonial: "Amazing service! They made my daughter's 21st birthday so special. Everything was perfect and the team was very helpful.",
      clientName: "Nimal & Family"
    },
    {
      id: 4,
      title: "Luxury Outdoor Wedding - Beach Venue",
      date: "December 15, 2025",
      category: "Wedding",
      location: "Bentota Beach Resort",
      thumbnail: "https://images.unsplash.com/photo-1519167758481-83f29da8fd14?w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1519167758481-83f29da8fd14?w=1200&q=80",
        "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=1200&q=80",
        "https://images.unsplash.com/photo-1470229538611-16ba8c7ffbd7?w=1200&q=80",
      ],
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "An unforgettable beachside wedding ceremony and reception. Our luxury-tier equipment transformed the beach venue into an elegant celebration space. White Tiffany chairs, flowing white linens, and sophisticated table settings created a dreamy atmosphere against the ocean backdrop.",
      highlights: [
        "200 Tiffany Chairs (White)",
        "German Marquee with transparent panels",
        "Premium glassware collection",
        "White and gold table settings",
        "Red carpet walkway"
      ],
      testimonial: "Dedunu Festival exceeded all our expectations. The beach setup was absolutely stunning!",
      clientName: "Sarah & Dinesh"
    },
    {
      id: 5,
      title: "Product Launch Event - Fashion Brand",
      date: "November 10, 2025",
      category: "Corporate",
      location: "Cinnamon Grand, Colombo",
      thumbnail: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&q=80",
        "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&q=80",
        "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=1200&q=80",
      ],
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "A high-profile fashion brand product launch with 300 VIP guests. We provided a sleek, modern setup with cocktail tables, premium bar equipment, and stylish seating arrangements. The black and silver theme perfectly complemented the brand's aesthetic.",
      highlights: [
        "50 Cocktail tables with black cloths",
        "Premium bar glassware collection",
        "Tiffany chairs in black",
        "Stage platform with lighting support",
        "VIP serving equipment"
      ],
      testimonial: "Impeccable service and stunning setup. Our guests were thoroughly impressed!",
      clientName: "Fashion House Colombo"
    },
    {
      id: 6,
      title: "Traditional Homecoming Celebration",
      date: "October 5, 2025",
      category: "Cultural",
      location: "Negombo",
      thumbnail: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80",
      images: [
        "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1200&q=80",
        "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=1200&q=80",
        "https://images.unsplash.com/photo-1522413452208-996ff3f3e740?w=1200&q=80",
      ],
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      description: "A vibrant traditional celebration with 400 guests featuring authentic Sri Lankan hospitality. Complete catering equipment, traditional seating arrangements, and colorful decorations created an authentic cultural atmosphere. Our team ensured seamless service throughout the day-long celebration.",
      highlights: [
        "400 Mixed seating arrangements",
        "Complete catering equipment with chafing dishes",
        "Traditional serving ware and utensils",
        "Multiple 10x20 canopy tents",
        "Industrial cooling fans"
      ],
      testimonial: "Wonderful service! They understood our cultural needs perfectly and delivered beyond expectations.",
      clientName: "Fernando Family"
    }
  ];

  const categories = ['All', 'Wedding', 'Corporate', 'Birthday', 'Cultural'];

  const filteredEvents = selectedCategory === 'All' 
    ? events 
    : events.filter(event => event.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Header */}
      <section className="relative bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600 text-white py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="container-custom text-center relative z-10">
          <div className="inline-block p-3 bg-white/10 backdrop-blur-md rounded-2xl mb-6">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in">Our Events Gallery</h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto mb-8 animate-slide-up">
            Explore our portfolio of successful events. From intimate gatherings to grand celebrations, 
            we bring your vision to life with premium equipment and exceptional service.
          </p>
          <div className="flex flex-wrap justify-center gap-6 animate-slide-up-delay">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold">500+ Events</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold">Happy Clients</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold">Professional Service</span>
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-8 bg-white shadow-sm sticky top-0 z-10">
        <div className="container-custom">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 ${
                  selectedCategory === category
                    ? 'bg-primary-600 text-white shadow-lg scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="py-16">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={event.thumbnail}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4">
                    <span className="px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full text-sm font-semibold text-primary-600">
                      {event.category}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-xl mb-3 text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2">
                    {event.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>{event.location}</span>
                  </div>
                  <button className="text-primary-600 font-semibold group-hover:gap-3 flex items-center gap-2 transition-all">
                    <span>View Details</span>
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-5xl w-full my-8 relative">
            {/* Close Button */}
            <button
              onClick={() => setSelectedEvent(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Modal Content */}
            <div className="max-h-[90vh] overflow-y-auto">
              {/* Hero Image */}
              <div className="relative h-96 rounded-t-2xl overflow-hidden">
                <img
                  src={selectedEvent.images[0]}
                  alt={selectedEvent.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <span className="inline-block px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-sm font-semibold mb-3">
                    {selectedEvent.category}
                  </span>
                  <h2 className="text-4xl font-bold mb-2">{selectedEvent.title}</h2>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{selectedEvent.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{selectedEvent.location}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8">
                {/* Description */}
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Event Overview</h3>
                  <p className="text-gray-700 leading-relaxed text-lg">
                    {selectedEvent.description}
                  </p>
                </div>

                {/* Equipment Highlights */}
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Equipment & Services</h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {selectedEvent.highlights.map((highlight, index) => (
                      <div key={index} className="flex items-start gap-3 bg-gray-50 p-4 rounded-lg">
                        <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-gray-700">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Image Gallery */}
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Event Gallery</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {selectedEvent.images.slice(1).map((image, index) => (
                      <div key={index} className="aspect-video rounded-lg overflow-hidden">
                        <img
                          src={image}
                          alt={`${selectedEvent.title} ${index + 2}`}
                          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Video */}
                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Event Highlights Video</h3>
                  <div className="aspect-video rounded-lg overflow-hidden">
                    <iframe
                      src={selectedEvent.videoUrl}
                      title={`${selectedEvent.title} video`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                </div>

                {/* Testimonial */}
                <div className="bg-gradient-to-br from-primary-50 to-purple-50 rounded-2xl p-8">
                  <div className="flex items-start gap-4">
                    <svg className="w-12 h-12 text-primary-600 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                    </svg>
                    <div>
                      <p className="text-gray-700 text-lg italic mb-4">
                        "{selectedEvent.testimonial}"
                      </p>
                      <p className="font-semibold text-gray-900">— {selectedEvent.clientName}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;
