import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Public Primary Page: Padyatra
import PadyatraPageV2 from './v2/pages/PadyatraPageV2';
import RegistrationPage from './pages/RegistrationPage';
import PaymentPage from './pages/PaymentPage';
import PadyatriFormView from './pages/PadyatriFormView';
import DocumentReuploadPage from './pages/DocumentReuploadPage';

// Internal Working / Preview Pages (100% Preserved for development work)
import HomePageV2 from './v2/pages/HomePageV2';
import AboutPageV2 from './v2/pages/AboutPageV2';
import HistoryPageV2 from './v2/pages/HistoryPageV2';
import ActivitiesPageV2 from './v2/pages/ActivitiesPageV2';
import EventsPageV2 from './v2/pages/EventsPageV2';
import ArticlesPageV2 from './v2/pages/ArticlesPageV2';
import ContactPageV2 from './v2/pages/ContactPageV2';
import GalleryPageV2 from './v2/pages/GalleryPageV2';
import SahkaryaPageV2 from './v2/pages/SahkaryaPageV2';

// Mandatory Legal Policies
import TermsPageV2 from './v2/pages/TermsPageV2';
import PrivacyPageV2 from './v2/pages/PrivacyPageV2';
import CancellationPageV2 from './v2/pages/CancellationPageV2';
import ShippingPolicyPage from './pages/ShippingPolicyPage';

// Admin & Operations
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AttendanceScannerPage from './pages/AttendanceScannerPage';
import KitScannerPage from './pages/KitScannerPage';
import IDCardStudioPage from './pages/IDCardStudioPage';
import WebsiteAdminPanel from './pages/WebsiteAdminPanel';

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        {/* PUBLIC EXPERIENCE: Only Padyatra is active for public visitors */}
        <Route path="/padyatra" element={<PadyatraPageV2 />} />
        <Route path="/" element={<Navigate to="/padyatra" replace />} />

        {/* Devotee Registration Flow */}
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="/register/saibaba" element={<Navigate to="/register" replace />} />
        <Route path="/saibaba" element={<Navigate to="/register" replace />} />
        <Route path="/om" element={<Navigate to="/register" replace />} />
        <Route path="/register/om" element={<Navigate to="/register" replace />} />
        <Route path="/saibaba-registration" element={<Navigate to="/register" replace />} />
        <Route path="/donate" element={<Navigate to="/register" replace />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/payments" element={<Navigate to="/payment" replace />} />
        <Route path="/reupload-document" element={<DocumentReuploadPage />} />
        <Route path="/registrations/:id/form" element={<PadyatriFormView />} />

        {/* Policy Pages (Required for payment gateway compliance) */}
        <Route path="/terms" element={<TermsPageV2 />} />
        <Route path="/privacy" element={<PrivacyPageV2 />} />
        <Route path="/cancellation" element={<CancellationPageV2 />} />
        <Route path="/refund" element={<CancellationPageV2 />} />
        <Route path="/shipping" element={<ShippingPolicyPage />} />
        <Route path="/delivery" element={<ShippingPolicyPage />} />
        <Route path="/fulfillment" element={<ShippingPolicyPage />} />

        {/* Admin & Operations */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<Navigate to="/admin/dashboard/overview" replace />} />
        <Route path="/admin/dashboard/:tab" element={<AdminDashboard />} />
        <Route path="/admin/registrations/:id/form" element={<PadyatriFormView isAdmin={true} />} />
        <Route path="/attendance-scanner" element={<AttendanceScannerPage />} />
        <Route path="/attendance/scanner" element={<AttendanceScannerPage />} />
        <Route path="/scanner" element={<AttendanceScannerPage />} />
        <Route path="/kit-scanner" element={<KitScannerPage />} />
        <Route path="/kit/scanner" element={<KitScannerPage />} />
        <Route path="/kit-delivery-scanner" element={<KitScannerPage />} />
        <Route path="/kit-delivery" element={<Navigate to="/admin/dashboard/kit-delivery" replace />} />
        <Route path="/admin/kit-scanner" element={<KitScannerPage />} />
        <Route path="/admin/studio" element={<IDCardStudioPage />} />
        <Route path="/admin/idcard-studio" element={<IDCardStudioPage />} />
        <Route path="/admin/id-card-studio" element={<IDCardStudioPage />} />
        <Route path="/studio" element={<IDCardStudioPage />} />
        <Route path="/idcard-studio" element={<IDCardStudioPage />} />
        <Route path="/id-card-studio" element={<IDCardStudioPage />} />
        <Route path="/website/admin" element={<WebsiteAdminPanel />} />

        {/* PREVIEW / WORK-IN-PROGRESS ROUTES (Kept active for our internal work) */}
        <Route path="/preview/home" element={<HomePageV2 />} />
        <Route path="/preview/about" element={<AboutPageV2 />} />
        <Route path="/preview/history" element={<HistoryPageV2 />} />
        <Route path="/preview/activities" element={<ActivitiesPageV2 />} />
        <Route path="/preview/events" element={<EventsPageV2 />} />
        <Route path="/preview/articles" element={<ArticlesPageV2 />} />
        <Route path="/preview/articles/:slug" element={<ArticlesPageV2 />} />
        <Route path="/preview/gallery" element={<GalleryPageV2 />} />
        <Route path="/preview/audio" element={<GalleryPageV2 />} />
        <Route path="/preview/sahkarya" element={<SahkaryaPageV2 />} />
        <Route path="/preview/contact" element={<ContactPageV2 />} />

        {/* Hide other public routes: Redirect all other pages & old links to /padyatra */}
        <Route path="/about" element={<Navigate to="/padyatra" replace />} />
        <Route path="/history" element={<Navigate to="/padyatra" replace />} />
        <Route path="/activities" element={<Navigate to="/padyatra" replace />} />
        <Route path="/events" element={<Navigate to="/padyatra" replace />} />
        <Route path="/articles" element={<Navigate to="/padyatra" replace />} />
        <Route path="/articles/*" element={<Navigate to="/padyatra" replace />} />
        <Route path="/gallery" element={<Navigate to="/padyatra" replace />} />
        <Route path="/audio" element={<Navigate to="/padyatra" replace />} />
        <Route path="/sahkarya" element={<Navigate to="/padyatra" replace />} />
        <Route path="/sahkarya-mandal" element={<Navigate to="/padyatra" replace />} />
        <Route path="/contact" element={<Navigate to="/padyatra" replace />} />
        <Route path="/v2/padyatra" element={<Navigate to="/padyatra" replace />} />
        <Route path="/v2/register" element={<Navigate to="/register" replace />} />
        <Route path="/v2/payment" element={<Navigate to="/payment" replace />} />
        <Route path="/v2/*" element={<Navigate to="/padyatra" replace />} />

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/padyatra" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
