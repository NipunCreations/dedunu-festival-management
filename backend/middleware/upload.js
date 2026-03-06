const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDirs = [
  './uploads/inventory',
  './uploads/events',
  './uploads/receipts',
  './uploads/employees',
  './uploads/quotations',
  './uploads/invoices'
];

uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let uploadPath = './uploads/';
    
    // Determine upload path based on route
    if (req.baseUrl.includes('/inventory')) {
      uploadPath += 'inventory/';
    } else if (req.baseUrl.includes('/events')) {
      uploadPath += 'events/';
    } else if (req.baseUrl.includes('/expenses')) {
      uploadPath += 'receipts/';
    } else if (req.baseUrl.includes('/employees')) {
      uploadPath += 'employees/';
    } else if (req.baseUrl.includes('/quotations')) {
      uploadPath += 'quotations/';
    } else if (req.baseUrl.includes('/invoices')) {
      uploadPath += 'invoices/';
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedTypes = /jpeg|jpg|png|pdf|doc|docx|mp4|mov|avi/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, PDFs, documents, and videos are allowed.'));
  }
};

// Multer upload configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
  },
  fileFilter: fileFilter
});

module.exports = upload;
