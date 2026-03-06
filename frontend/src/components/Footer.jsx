import React from 'react';
import { Link } from 'react-router-dom';
import { getWhatsAppLink } from '../utils/formatters';

const Footer = () => {
  const companyPhone = '0777202336';
  const companyEmail = 'info@dedunufestival.lk';
  const whatsappLink = getWhatsAppLink('94777202336', 'Hello, I need information about your services');

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/dedunu-logo.png"
                alt="Dedunu Festival Logo"
                className="h-12 w-auto"
              />
              <div>
                <h3 className="text-white font-bold">Dedunu Festival</h3>
                <p className="text-xs text-gray-400">Goods Suppliers</p>
              </div>
            </div>
            <p className="text-sm text-gray-400">
              Your trusted partner for quality event supplies and equipment rental services in Sri Lanka.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-primary-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/items" className="hover:text-primary-400 transition-colors">
                  Items
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-primary-400 transition-colors">
                  Events
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary-400 transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-semibold mb-4">Our Services</h4>
            <ul className="space-y-2 text-sm">
              <li>Event Equipment Rental</li>
              <li>Wedding Supplies</li>
              <li>Corporate Events</li>
              <li>Birthday Parties</li>
              <li>Furniture Rental</li>
              <li>AI Quotation Generator</li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <span>📞</span>
                <div>
                  <p>031-2275437</p>
                  <p>0777-202336</p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span>✉️</span>
                <a href={`mailto:${companyEmail}`} className="hover:text-primary-400 transition-colors">
                  {companyEmail}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <span>💬</span>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-400 transition-colors"
                >
                  WhatsApp Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Dedunu Festival Goods Suppliers. All rights reserved.</p>
          <p className="mt-2 text-gray-500">
            Powered by AI Quotation Technology
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
