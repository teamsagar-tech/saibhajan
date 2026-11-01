import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const formNumber = req.body.formNumber;
    if (formNumber === undefined || formNumber === null || formNumber === '') {
      return cb(new Error('Form Number is required to upload documents'));
    }
    const uploadPath = path.join(process.cwd(), 'uploads', formNumber.toString());
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const fieldname = file.fieldname;
    cb(null, `${fieldname}${ext}`); // e.g., Photo.jpg, Aadhaar.pdf
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

const uploadFields = [
  { name: 'Photo', maxCount: 1 },
  { name: 'Aadhaar', maxCount: 1 },
  { name: 'PAN', maxCount: 1 },
  { name: 'DrivingLicence', maxCount: 1 },
  { name: 'Other', maxCount: 1 }
];

router.post('/', upload.fields(uploadFields), async (req, res) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return res.status(400).json({ success: false, message: 'No files were uploaded.' });
    }
    
    const uploadedDocs = {};
    const formNumber = req.body.formNumber;
    
    for (const [fieldname, files] of Object.entries(req.files)) {
      const file = files[0];
      // Generate relative URL for frontend to access (e.g. /uploads/1/Photo.jpg)
      uploadedDocs[`${fieldname.toLowerCase()}Url`] = `/uploads/${formNumber}/${file.filename}`;
    }
    
    // Update the DB with the document URLs
    const { default: Registration } = await import('../models/Registration.js');
    await Registration.update(uploadedDocs, { where: { formNumber } });
    
    res.json({ success: true, documents: uploadedDocs });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ success: false, message: 'File upload failed', error: error.message });
  }
});

export default router;
