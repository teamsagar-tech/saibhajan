import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import HomePageV2 from './v2/pages/HomePageV2';
import AboutPageV2 from './v2/pages/AboutPageV2';
import HistoryPageV2 from './v2/pages/HistoryPageV2';
import ActivitiesPageV2 from './v2/pages/ActivitiesPageV2';
import PadyatraPageV2 from './v2/pages/PadyatraPageV2';
import EventsPageV2 from './v2/pages/EventsPageV2';
import TermsPageV2 from './v2/pages/TermsPageV2';
import PrivacyPageV2 from './v2/pages/PrivacyPageV2';
import CancellationPageV2 from './v2/pages/CancellationPageV2';
import SahkaryaPageV2 from './v2/pages/SahkaryaPageV2';
import ContactPageV2 from './v2/pages/ContactPageV2';
import GalleryPageV2 from './v2/pages/GalleryPageV2';
import ArticlesPageV2 from './v2/pages/ArticlesPageV2';
import ShippingPolicyPage from './pages/ShippingPolicyPage';
import RegistrationPage from './pages/RegistrationPage';
import PaymentPage from './pages/PaymentPage';
import PadyatriFormView from './pages/PadyatriFormView';

const AppV2 = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePageV2 />} />
      <Route path="/about" element={<AboutPageV2 />} />
      <Route path="/history" element={<HistoryPageV2 />} />
      <Route path="/about/history" element={<HistoryPageV2 />} />
      <Route path="/activities" element={<ActivitiesPageV2 />} />
      <Route path="/padyatra" element={<PadyatraPageV2 />} />
      <Route path="/events" element={<EventsPageV2 />} />
      <Route path="/articles" element={<ArticlesPageV2 />} />
      <Route path="/articles/:slug" element={<ArticlesPageV2 />} />
      <Route path="/terms" element={<TermsPageV2 />} />
      <Route path="/privacy" element={<PrivacyPageV2 />} />
      <Route path="/cancellation" element={<CancellationPageV2 />} />
      <Route path="/refund" element={<CancellationPageV2 />} />
      <Route path="/shipping" element={<ShippingPolicyPage />} />
      <Route path="/delivery" element={<ShippingPolicyPage />} />
      <Route path="/fulfillment" element={<ShippingPolicyPage />} />
      <Route path="/sahkarya" element={<SahkaryaPageV2 />} />
      <Route path="/sahkarya-mandal" element={<SahkaryaPageV2 />} />
      <Route path="/karyakari" element={<Navigate to="/sahkarya" replace />} />
      <Route path="/contact" element={<ContactPageV2 />} />
      <Route path="/gallery" element={<GalleryPageV2 />} />
      <Route path="/audio" element={<GalleryPageV2 />} />
      <Route path="/donate" element={<Navigate to="/register" replace />} />
      <Route path="/register" element={<RegistrationPage />} />
      <Route path="/register/saibaba" element={<Navigate to="/register" replace />} />
      <Route path="/saibaba" element={<Navigate to="/register" replace />} />
      <Route path="/om" element={<Navigate to="/register" replace />} />
      <Route path="/register/om" element={<Navigate to="/register" replace />} />
      <Route path="/saibaba-registration" element={<Navigate to="/register" replace />} />
      <Route path="/payment" element={<PaymentPage />} />
      <Route path="/registrations/:id/form" element={<PadyatriFormView />} />
      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppV2;
