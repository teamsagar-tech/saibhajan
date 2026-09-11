# Website Content Management System & Gallery

This plan outlines the creation of a lightweight CMS (Content Management System) to allow a single admin user to update content and images on existing pages, plus the addition of a new Gallery feature.

## User Review Required
> [!IMPORTANT]
> The public website pages will be refactored to fetch their text and images dynamically from the backend rather than being hardcoded. While data is fetching, the user might see a brief loading state or default text.

## Open Questions
> [!WARNING]
> 1. For the `/website/admin` login, how would you like to handle authentication? Should I create a simple master password (configured in your `.env` file) for this single user, or use the existing Admin login flow but with a specific "Website Admin" role?
> 2. For the "events image", do you want a new dedicated section/banner for "Upcoming Events", or just the ability to update the existing activity images on the Activities page?

## Proposed Changes

### Backend Components

#### [NEW] `backend/models/PageContent.js`
A generic key-value store specifically for page content.
- `pageName` (String, Primary Key): e.g., 'home', 'about', 'activities'
- `contentData` (JSON): A JSON object storing titles, paragraphs, and image URLs for that specific page.

#### [NEW] `backend/models/GalleryImage.js`
A model to track images in the new gallery.
- `id` (UUID, Primary Key)
- `imageUrl` (String): The path to the uploaded image file.
- `title` (String, Optional): An optional caption or title for the image.

#### [NEW] `backend/routes/websiteAdmin.js`
New API routes dedicated to the website CMS.
- `POST /api/website/admin/login`: Authentication for the single user.
- `GET /api/website/pages/:pageName`: Fetch content for a specific page.
- `PUT /api/website/admin/pages/:pageName`: Update content for a specific page.
- `GET /api/website/gallery`: Fetch all gallery images.
- `POST /api/website/admin/gallery`: Upload a new gallery image.
- `DELETE /api/website/admin/gallery/:id`: Delete a gallery image.

#### [MODIFY] `backend/server.js` & `backend/sync.js`
- Register the new routes and synchronize the new database models.

---

### Frontend Components

#### [NEW] `frontend/src/pages/WebsiteAdminPanel.jsx`
- Available at `/website/admin`.
- A simple, secure dashboard that fetches the current content schema of the existing pages.
- Provides input fields and image upload buttons to update headers, paragraphs, and images for `Home`, `About`, `Activities`, and `Contact`.
- A dedicated tab to upload, view, and delete images from the new Gallery.

#### [NEW] `frontend/src/pages/GalleryPage.jsx`
- Available at `/gallery`.
- A beautiful masonry or grid layout displaying all uploaded gallery images.

#### [MODIFY] Existing Public Pages
`HomePage.jsx`, `AboutPage.jsx`, `ActivitiesPage.jsx`, `ContactPage.jsx`
- Update all these components to run a `useEffect` hook on mount.
- They will fetch their dynamic `contentData` from the backend and populate the UI. 
- A robust fallback system will be put in place so the pages still look exactly as they do now if the database content is empty.

#### [MODIFY] `frontend/src/App.jsx`
- Add routing for `/website/admin` and `/gallery`.

## Verification Plan

### Manual Verification
1. I will log into `/website/admin` locally and change the main hero text on the Homepage.
2. I will verify that navigating to `/` displays the updated text.
3. I will upload a new image to the Gallery via the admin panel.
4. I will verify that the image appears correctly on the `/gallery` page.
5. I will deploy to the staging/production server and confirm it works live.
