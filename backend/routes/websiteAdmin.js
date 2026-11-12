import express from 'express';
import jwt from 'jsonwebtoken';
import PageContent from '../models/PageContent.js';
import GalleryImage from '../models/GalleryImage.js';

const router = express.Router();

// Middleware to authenticate website admin
const authenticateWebsiteAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ success: false, message: 'Access Denied' });

  jwt.verify(token, process.env.JWT_SECRET || 'secretkey', (err, decoded) => {
    if (err) return res.status(403).json({ success: false, message: 'Invalid Token' });
    if (decoded.role !== 'WebsiteAdmin') return res.status(403).json({ success: false, message: 'Forbidden' });
    req.admin = decoded;
    next();
  });
};

// LOGIN
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const adminUsername = process.env.WEBSITE_ADMIN_USERNAME || 'websiteadmin';
  const adminPassword = process.env.WEBSITE_ADMIN_PASSWORD || 'saibhajan@123';

  if (username === adminUsername && password === adminPassword) {
    const token = jwt.sign(
      { id: 'website-admin-id', role: 'WebsiteAdmin', name: 'Website Admin' },
      process.env.JWT_SECRET || 'secretkey',
      { expiresIn: '24h' }
    );
    res.json({ success: true, token, role: 'WebsiteAdmin' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// GET ALL PAGES
router.get('/pages', async (req, res) => {
  try {
    const pages = await PageContent.findAll();
    // Convert to a dictionary for easy frontend access
    const pagesDict = {};
    pages.forEach(p => {
      pagesDict[p.pageName] = p.contentData;
    });
    res.json({ success: true, data: pagesDict });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// GET SINGLE PAGE
router.get('/pages/:pageName', async (req, res) => {
  try {
    const page = await PageContent.findByPk(req.params.pageName);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });
    res.json({ success: true, data: page.contentData });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// UPDATE SINGLE PAGE (Requires Auth)
router.put('/pages/:pageName', authenticateWebsiteAdmin, async (req, res) => {
  try {
    const { pageName } = req.params;
    const contentData = req.body;

    let page = await PageContent.findByPk(pageName);
    if (page) {
      page.contentData = contentData;
      await page.save();
    } else {
      page = await PageContent.create({ pageName, contentData });
    }

    res.json({ success: true, data: page });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// GET GALLERY IMAGES
router.get('/gallery', async (req, res) => {
  try {
    const images = await GalleryImage.findAll({ order: [['order', 'ASC'], ['createdAt', 'ASC']] });
    res.json({ success: true, data: images });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// ADD GALLERY IMAGE (Requires Auth)
router.post('/gallery', authenticateWebsiteAdmin, async (req, res) => {
  try {
    const { imageUrl, title, groupName } = req.body;
    if (!imageUrl) return res.status(400).json({ success: false, message: 'Image URL is required' });

    const newImage = await GalleryImage.create({ imageUrl, title, groupName: groupName || 'General' });
    res.json({ success: true, data: newImage });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// DELETE GALLERY IMAGE (Requires Auth)
router.delete('/gallery/:id', authenticateWebsiteAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const image = await GalleryImage.findByPk(id);
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' });

    await image.destroy();
    res.json({ success: true, message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

export default router;
