import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import RegistrationPage from './pages/RegistrationPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import PaymentPage from './pages/PaymentPage';
import HomePage from './pages/HomePage';

import AboutPage from './pages/AboutPage';
import ActivitiesPage from './pages/ActivitiesPage';
import ContactPage from './pages/ContactPage';
import WebsiteAdminPanel from './pages/WebsiteAdminPanel';
import GalleryPage from './pages/GalleryPage';
import PadyatriFormView from './pages/PadyatriFormView';
import AttendanceScannerPage from './pages/AttendanceScannerPage';
import KitScannerPage from './pages/KitScannerPage';
import IDCardStudioPage from './pages/IDCardStudioPage';
import ShippingPolicyPage from './pages/ShippingPolicyPage';
import TermsPageV2 from './v2/pages/TermsPageV2';
import PrivacyPageV2 from './v2/pages/PrivacyPageV2';
import CancellationPageV2 from './v2/pages/CancellationPageV2';
import AppV2 from './AppV2';

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/register" element={<RegistrationPage />} />
        <Route path="/register/saibaba" element={<RegistrationPage isSaiBaba={true} />} />
        <Route path="/saibaba" element={<RegistrationPage isSaiBaba={true} />} />
        <Route path="/om" element={<RegistrationPage isSaiBaba={true} />} />
        <Route path="/register/om" element={<RegistrationPage isSaiBaba={true} />} />
        <Route path="/saibaba-registration" element={<RegistrationPage isSaiBaba={true} />} />
        <Route path="/donate" element={<Navigate to="/register" replace />} />
        <Route path="/terms" element={<TermsPageV2 />} />
        <Route path="/privacy" element={<PrivacyPageV2 />} />
        <Route path="/cancellation" element={<CancellationPageV2 />} />
        <Route path="/refund" element={<CancellationPageV2 />} />
        <Route path="/shipping" element={<ShippingPolicyPage />} />
        <Route path="/delivery" element={<ShippingPolicyPage />} />
        <Route path="/fulfillment" element={<ShippingPolicyPage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<Navigate to="/admin/dashboard/overview" replace />} />
        <Route path="/admin/dashboard/:tab" element={<AdminDashboard />} />
        <Route path="/attendance-scanner" element={<AttendanceScannerPage />} />
        <Route path="/attendance/scanner" element={<AttendanceScannerPage />} />
        <Route path="/scanner" element={<AttendanceScannerPage />} />
        <Route path="/kit-scanner" element={<KitScannerPage />} />
        <Route path="/kit/scanner" element={<KitScannerPage />} />
        <Route path="/kit-delivery-scanner" element={<KitScannerPage />} />
        <Route path="/kit-delivery" element={<Navigate to="/admin/dashboard/kit-delivery" replace />} />
        <Route path="/admin/kit-scanner" element={<KitScannerPage />} />
        <Route path="/registrations/:id/form" element={<PadyatriFormView />} />
        <Route path="/admin/registrations/:id/form" element={<PadyatriFormView isAdmin={true} />} />
        <Route path="/admin/studio" element={<IDCardStudioPage />} />
        <Route path="/admin/idcard-studio" element={<IDCardStudioPage />} />
        <Route path="/admin/id-card-studio" element={<IDCardStudioPage />} />
        <Route path="/studio" element={<IDCardStudioPage />} />
        <Route path="/idcard-studio" element={<IDCardStudioPage />} />
        <Route path="/id-card-studio" element={<IDCardStudioPage />} />
        <Route path="/website/admin" element={<WebsiteAdminPanel />} />
        <Route path="/gallery" element={<GalleryPage />} />
        
        {/* V2 secondary layout for testing */}
        <Route path="/v2/*" element={<AppV2 />} />
      </Routes>
    </Router>
  );
}

export default App;
