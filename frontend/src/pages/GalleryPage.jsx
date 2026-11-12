import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const DEFAULT_GALLERY_IMAGES = [
  { id: 'dharmik-1', imageUrl: '/gallery/dharmik-1.jpg', title: 'श्री साई पालखी दर्शन व महाआरती', groupName: 'धार्मिक उपक्रम (Religious)' },
  { id: 'dharmik-2', imageUrl: '/gallery/dharmik-2.jpg', title: 'श्री साई सच्चरित्र अखंड पारायण सोहळा', groupName: 'धार्मिक उपक्रम (Religious)' },
  { id: 'shaikshanik-1', imageUrl: '/gallery/shaikshanik-1.jpg', title: 'विद्यार्थी दत्तक योजना - मोफत शालेय साहित्य व गणवेश वाटप', groupName: 'शैक्षणिक उपक्रम (Educational)' },
  { id: 'shaikshanik-2', imageUrl: '/gallery/shaikshanik-2.jpg', title: 'अभ्यास केंद्र व गुणवंत विद्यार्थी सत्कार सोहळा', groupName: 'शैक्षणिक उपक्रम (Educational)' },
  { id: 'aarogya-1', imageUrl: '/gallery/aarogya-1.jpg', title: 'भव्य रक्तदान शिबिर - जीवनदान सेवा', groupName: 'आरोग्य सेवा (Healthcare)' },
  { id: 'aarogya-2', imageUrl: '/gallery/aarogya-2.jpg', title: 'आदिवासी पाड्यांमध्ये मोफत आरोग्य तपासणी व औषधोपचार शिबिर', groupName: 'आरोग्य सेवा (Healthcare)' },
  { id: 'paryavaran-1', imageUrl: '/gallery/paryavaran-1.jpg', title: "'झाडे लावा झाडे जगवा' - भव्य वृक्षारोपण मोहीम", groupName: 'पर्यावरण संवर्धन (Environment)' },
  { id: 'paryavaran-2', imageUrl: '/gallery/paryavaran-2.jpg', title: 'स्वच्छ भारत अभियान - पदयात्रा मार्गावर स्वच्छता मोहीम', groupName: 'पर्यावरण संवर्धन (Environment)' },
  { id: 'samajik-1', imageUrl: '/gallery/samajik-1.jpg', title: 'धान्य व किराणा शिधा वाटप सेवा', groupName: 'सामाजिक सेवा (Social Welfare)' },
  { id: 'samajik-2', imageUrl: '/gallery/samajik-2.jpg', title: 'अन्नछत्र व गरजू कुटुंब सहाय्य उपक्रम', groupName: 'सामाजिक सेवा (Social Welfare)' },
  { id: 'sanskrutik-1', imageUrl: '/gallery/sanskrutik-1.jpg', title: 'अखंड हरिनाम सप्ताह व भक्तिमय भजन संध्या', groupName: 'सांस्कृतिक उपक्रम (Cultural)' },
  { id: 'sanskrutik-2', imageUrl: '/gallery/sanskrutik-2.jpg', title: 'पारंपारिक लेझीम व ढोल-ताशा पथक सांस्कृतिक सोहळा', groupName: 'सांस्कृतिक उपक्रम (Cultural)' },
  { id: 'padyatra-1', imageUrl: '/gallery/padyatra-1.jpg', title: 'भांडुप ते शिर्डी भव्य पालखी पदयात्रा प्रस्थान सोहळा (२३ ते ३१ डिसेंबर)', groupName: 'वार्षिक शिर्डी पदयात्रा (Shirdi Padyatra)' },
  { id: 'padyatra-2', imageUrl: '/gallery/padyatra-2.jpg', title: 'हजारो साईभक्तांचा भक्तीमय पायी प्रवास (अखंड वारी)', groupName: 'वार्षिक शिर्डी पदयात्रा (Shirdi Padyatra)' },
  { id: 'bhandara-1', imageUrl: '/gallery/bhandara-1.jpg', title: 'भव्य साई भंडारा - महाप्रसाद तयारी सोहळा', groupName: 'भव्य साई भंडारा (Grand Sai Bhandara)' },
  { id: 'bhandara-2', imageUrl: '/gallery/bhandara-2.jpg', title: 'दीड लाखाहून अधिक भाविकांना महाप्रसाद वाटप व सहभोजन', groupName: 'भव्य साई भंडारा (Grand Sai Bhandara)' }
];

export default function GalleryPage() {
  const [images, setImages] = useState(DEFAULT_GALLERY_IMAGES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Gallery - Padyatra 2026";
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/website/gallery');
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        setImages(data.data);
      } else {
        setImages(DEFAULT_GALLERY_IMAGES);
      }
    } catch (err) {
      console.error('Failed to load gallery');
      setImages(DEFAULT_GALLERY_IMAGES);
    } finally {
      setLoading(false);
    }
  };

  // Group images by groupName
  const groupedImages = images.reduce((acc, img) => {
    const group = img.groupName || 'General';
    if (!acc[group]) acc[group] = [];
    acc[group].push(img);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight font-serif">
            Photo Gallery
          </h1>
          <div className="w-24 h-1.5 bg-orange-500 mx-auto mt-6 rounded-full"></div>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
            Glimpses of our previous padyatras, events, and the divine grace of Shri Sai Baba.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-slate-200 animate-pulse rounded-2xl aspect-square"></div>
            ))}
          </div>
        ) : images.length > 0 ? (
          <div className="space-y-16">
            {Object.keys(groupedImages).map((groupName) => (
              <div key={groupName} className="space-y-6">
                <h2 className="text-2xl font-serif text-slate-800 border-b border-orange-200 pb-2 inline-block">
                  {groupName}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                  {groupedImages[groupName].map((img, index) => (
                    <div 
                      key={img.id} 
                      className="group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 aspect-square bg-slate-100"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <img 
                        src={img.imageUrl} 
                        alt={img.title || 'Gallery image'} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      {img.title && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                          <p className="text-white font-medium text-sm">{img.title}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="text-slate-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-slate-900">No photos yet</h3>
            <p className="mt-1 text-slate-500">Check back later for glimpses of our events.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
