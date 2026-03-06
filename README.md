# Dedunu Festival Goods Suppliers - Rental Management System

## 🎯 Project Overview
A comprehensive web-based rental management system for **Dedunu Festival Goods Suppliers** featuring:
- Admin Dashboard with full CRUD operations
- Public User Interface
- **AI-Powered Predictive Quotation Generator**
- Real-time notifications (Email, SMS, WhatsApp)
- Invoice generation
- Income, Expenses, and Employee Wages Management

## 🏗️ Architecture

### Tech Stack
- **Frontend:** React.js 18 + Tailwind CSS + Vite
- **Backend:** Node.js + Express.js
- **Database:** MongoDB
- **AI Service:** Python Flask + scikit-learn
- **Authentication:** JWT (JSON Web Tokens)
- **File Storage:** Multer (for images/documents)
- **PDF Generation:** PDFKit / Puppeteer
- **Notifications:** Nodemailer (Email), Twilio (SMS), WhatsApp Business API

### Project Structure
```
Dedunu_festival_goods_Web/
├── backend/                    # Node.js Express API
│   ├── config/                 # Configuration files
│   ├── controllers/            # Route controllers
│   ├── models/                 # MongoDB schemas
│   ├── routes/                 # API routes
│   ├── middleware/             # Authentication, validation
│   ├── utils/                  # Helper functions
│   ├── uploads/                # File uploads
│   └── server.js               # Entry point
│
├── frontend/                   # React application
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── pages/              # Page components
│   │   │   ├── admin/          # Admin dashboard pages
│   │   │   └── public/         # Public pages
│   │   ├── services/           # API calls
│   │   ├── context/            # React Context (Auth, etc.)
│   │   ├── hooks/              # Custom hooks
│   │   ├── utils/              # Helper functions
│   │   └── App.jsx             # Main app component
│   └── package.json
│
├── ai-service/                 # Python Flask AI microservice
│   ├── models/                 # ML models
│   ├── data/                   # Training data
│   ├── utils/                  # Helper functions
│   ├── app.py                  # Flask entry point
│   └── requirements.txt
│
└── docs/                       # Documentation
```

## 📋 Features

### Admin Interface
1. **Dashboard** - Overview of bookings, revenue, inventory
2. **Income Management** - Track all revenue streams
3. **Expenses Management** - Record and categorize expenses
4. **Employee Wages Management** - Payroll tracking
5. **Predictive Quotation Generator** - Review and approve AI-generated quotes
6. **Invoice Generator** - Create and send invoices
7. **Inventory Management** - CRUD operations for rental items
8. **Event Gallery Management** - CRUD for events page
9. **User Management** - Manage customer accounts
10. **Settings** - Company info, notification preferences

### Public User Interface
1. **Home Page** - Hero section, services overview
2. **Rental Items Page** - Browse catalog with filters
3. **Events Page** - Gallery of past events (images, videos, details)
4. **About Us Page** - Company information
5. **Contact Page** - Contact form and location
6. **Get Quotation Page** - AI-powered quotation generator
7. **Track Quotation** - Check quotation status

### AI Quotation Generator
- Predicts required items based on event type, guest count, tier
- Dynamic pricing based on season, demand, stock availability
- User can edit/remove/add items before submission
- Real-time price calculation
- Generates professional PDF quotations

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- Python 3.9+
- MongoDB
- npm or yarn

### Installation

1. **Clone and navigate to project:**
```bash
cd "/Users/nipunfernando/Documents/Final year/Dedunu Festival/Dedunu_festival_goods_Web"
```

2. **Backend Setup:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

3. **Frontend Setup:**
```bash
cd frontend
npm install
npm run dev
```

4. **AI Service Setup:**
```bash
cd ai-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Environment Variables
See `.env.example` files in each directory for required configuration.

## 📊 Database Schema

### Collections
- **users** - Admin and customer accounts
- **inventory** - Rental items catalog
- **quotations** - Quotation requests and history
- **invoices** - Generated invoices
- **bookings** - Confirmed bookings
- **events** - Event gallery items
- **income** - Revenue records
- **expenses** - Expense records
- **employees** - Employee data and wages
- **notifications** - Notification history

## 🤖 AI Model Training

The AI quotation generator uses historical event data to predict:
1. Required items for specific event types
2. Optimal quantities based on guest count
3. Service tier preferences (Luxury vs Normal)
4. Dynamic pricing adjustments

Training data is located in `ai-service/data/sample-events.json`

## 📱 Notification Channels

- **Email** - Via Nodemailer (SMTP)
- **SMS** - Via Twilio API
- **WhatsApp** - Via WhatsApp Business API
- **In-App** - Real-time dashboard notifications

## 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Rate limiting on API endpoints

## 📄 License

Private - Dedunu Festival Goods Suppliers

## 👥 Development Team

Final Year Project - 2026
Developer: Nipun Fernando

---

**Company Details:**
Dedunu Festival Goods Suppliers
No. 110/A, Convent Road, Palangathure, Kochchikade
Tel: 031-2275437, 0777-202336
