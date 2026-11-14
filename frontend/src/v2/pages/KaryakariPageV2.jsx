import React from 'react';
import { useTranslation } from 'react-i18next';
import useSEO from '../../hooks/useSEO';
import NavbarV2 from '../components/NavbarV2';
import FooterV2 from '../components/FooterV2';
import { committeeMembers } from './karyakariData';

const KaryakariPageV2 = () => {
  const { t, i18n } = useTranslation();
  useSEO('Karyakari Mandal', 'Meet the dedicated committee members of Shree Sai Bhajan Sanskrutik Mandal.');

  // Helper to get localized string from our data
  const getLocalized = (obj) => {
    const lang = i18n.language || 'mr';
    if (lang.startsWith('mr')) return obj.mr || obj.hi || obj.en;
    if (lang.startsWith('hi')) return obj.hi || obj.mr || obj.en;
    return obj.en || obj.hi || obj.mr;
  };

  return (
    <div className="font-sans min-h-screen bg-[#FDFBF7] flex flex-col text-stone-800">
      <NavbarV2 />
      <div className="container mx-auto px-6 py-16 max-w-4xl flex-grow space-y-12">
        <div className="text-center">
          <span className="text-orange-700 font-bold tracking-widest uppercase text-xs mb-4 block">Leadership</span>
          <h1 className="text-4xl md:text-5xl font-serif mb-8 text-stone-900">
            {t('nav.karyakari', 'Karyakari Mandal')} <br/> 
          </h1>
        </div>
        
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-orange-100">
          <p className="text-stone-600 text-center font-light mb-12 max-w-2xl mx-auto">
            Our dedicated Karyakari Mandal (Executive Committee) ensures the smooth functioning of our institution and the successful organization of the Padayatra and other social initiatives.
          </p>

          <div className="space-y-8">
            {committeeMembers.map((group, index) => (
              <div key={index} className="border-b border-stone-100 pb-6 last:border-0 last:pb-0">
                <h3 className="text-xl font-serif text-orange-700 mb-3">{getLocalized(group.role)}</h3>
                <ul className="grid md:grid-cols-2 gap-2 text-stone-800">
                  {group.names.map((nameObj, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                      {getLocalized(nameObj)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="mt-12 p-6 bg-orange-50 rounded-2xl text-center">
             <p className="text-stone-600 text-sm">
                Dedicated to the service of Shri Sai Baba and the community.
             </p>
          </div>
        </div>
      </div>
      <FooterV2 />
    </div>
  );
};

export default KaryakariPageV2;
