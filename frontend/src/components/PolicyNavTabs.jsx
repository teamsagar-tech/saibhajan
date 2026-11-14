import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, ShieldCheck, RotateCcw, PackageCheck, PhoneCall } from 'lucide-react';

const PolicyNavTabs = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  const tabs = [
    {
      path: '/terms',
      labelEn: 'Terms & Conditions',
      labelMr: 'नियम आणि अटी',
      icon: FileText
    },
    {
      path: '/privacy',
      labelEn: 'Privacy Policy',
      labelMr: 'गोपनीयता धोरण',
      icon: ShieldCheck
    },
    {
      path: '/cancellation',
      labelEn: 'Cancellation & Refund',
      labelMr: 'रद्दीकरण व परतावा',
      icon: RotateCcw
    },
    {
      path: '/shipping',
      labelEn: 'Shipping & Fulfillment',
      labelMr: 'सेवा पूर्तता व वितरण',
      icon: PackageCheck
    },
    {
      path: '/contact',
      labelEn: 'Contact Us',
      labelMr: 'अधिकृत संपर्क',
      icon: PhoneCall
    }
  ];

  return (
    <div className="w-full bg-white border border-orange-200 rounded-2xl shadow-sm p-2 mb-8 no-print">
      <div className="text-center text-xs font-bold text-orange-900 uppercase tracking-widest py-1 border-b border-orange-100 mb-2">
        Mandatory Compliance & Institutional Policies • अधिकृत वैधानिक धोरणे
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentPath === tab.path || (tab.path === '/cancellation' && currentPath === '/refund') || (tab.path === '/shipping' && (currentPath === '/delivery' || currentPath === '/fulfillment'));
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all ${
                isActive
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'bg-stone-50 hover:bg-orange-50 text-stone-700 hover:text-orange-700 border border-stone-200 hover:border-orange-300'
              }`}
            >
              <Icon size={16} />
              <span>{tab.labelEn}</span>
              <span className="hidden sm:inline text-[11px] opacity-80">({tab.labelMr})</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default PolicyNavTabs;

