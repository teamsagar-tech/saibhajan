import React, { useState } from 'react';
import {
  Layers,
  Eye,
  EyeOff,
  AlignCenter,
  AlignLeft,
  AlignRight,
  Maximize2,
  Sliders,
  Type,
  RotateCcw,
  Sparkles,
  User,
  Tag,
  Phone,
  HeartPulse,
  ShieldAlert,
  QrCode,
  Image as ImageIcon,
  Check
} from 'lucide-react';
import {
  COLOR_SWATCHES,
  AVAILABLE_TEMPLATES,
  CONFIG_2026_FRONT,
  CONFIG_2026_BACK,
  CONFIG_2025_LEGACY
} from './idCardDefaultConfig';

const ELEMENT_ICONS = {
  photo: User,
  kramank: Tag,
  name: Type,
  bloodGroup: HeartPulse,
  mobileNumber: Phone,
  emergencyContact: ShieldAlert,
  qrCode: QrCode,
  customBadge: Sparkles
};

export default function IDCardInspector({
  config,
  onChangeConfig,
  selectedElementId,
  onSelectElement,
  onResetElement,
  onUploadBackground
}) {
  const [activeTab, setActiveTab] = useState('element'); // 'element' | 'layers' | 'template'

  const selectedElement = selectedElementId ? config.elements[selectedElementId] : null;

  const updateSelectedField = (key, value) => {
    if (!selectedElementId) return;
    onChangeConfig({
      ...config,
      elements: {
        ...config.elements,
        [selectedElementId]: {
          ...config.elements[selectedElementId],
          [key]: value
        }
      }
    });
  };

  const toggleElementVisibility = (elementId, e) => {
    if (e) e.stopPropagation();
    const elem = config.elements[elementId];
    if (!elem) return;
    onChangeConfig({
      ...config,
      elements: {
        ...config.elements,
        [elementId]: {
          ...elem,
          enabled: !elem.enabled
        }
      }
    });
  };

  const alignCenterHorizontal = () => {
    if (!selectedElement) return;
    const elemWidth = selectedElement.width || 0;
    updateSelectedField('x', +(50 - elemWidth / 2).toFixed(1));
  };

  const alignTop = () => updateSelectedField('y', 10);
  const alignMiddle = () => updateSelectedField('y', 50);
  const alignBottom = () => updateSelectedField('y', 85);

  const SelectedIcon = selectedElementId ? ELEMENT_ICONS[selectedElementId] || Sliders : Sliders;

  return (
    <div className="w-80 md:w-96 bg-white border-l border-slate-200 flex flex-col h-full overflow-hidden shadow-lg">
      {/* Top Header Tabs */}
      <div className="p-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
        <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl w-full">
          <button
            onClick={() => setActiveTab('element')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'element'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders size={13} /> प्रॉपर्टीज
          </button>
          <button
            onClick={() => setActiveTab('layers')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'layers'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers size={13} /> लेयर्स ({Object.keys(config.elements).length})
          </button>
          <button
            onClick={() => setActiveTab('template')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'template'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon size={13} /> पार्श्वभूमी
          </button>
        </div>
      </div>

      {/* Main Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-sm font-sans">
        {/* ======================================================== */}
        {/* TAB 1: PROPERTIES (For Selected Element)                */}
        {/* ======================================================== */}
        {activeTab === 'element' && (
          <>
            {selectedElement ? (
              <div className="space-y-5 animate-in fade-in duration-200">
                {/* Active Element Header Badge */}
                <div className="flex items-center justify-between p-3 bg-indigo-50/60 rounded-xl border border-indigo-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                      <SelectedIcon size={16} />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 text-xs">{selectedElement.label}</div>
                      <div className="text-[11px] text-indigo-600 font-mono">#{selectedElement.id}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => toggleElementVisibility(selectedElementId, e)}
                      title={selectedElement.enabled ? 'घटक लपवा (Hide)' : 'घटक दाखवा (Show)'}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white transition-colors cursor-pointer"
                    >
                      {selectedElement.enabled ? <Eye size={16} className="text-emerald-600" /> : <EyeOff size={16} className="text-slate-400" />}
                    </button>
                    <button
                      onClick={() => onResetElement(selectedElementId)}
                      title="मूळ स्थितीत आणा (Reset)"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white transition-colors cursor-pointer"
                    >
                      <RotateCcw size={15} />
                    </button>
                  </div>
                </div>

                {/* Section: Position & Alignment */}
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Maximize2 size={13} /> जागा आणि आकार (Position & Size)
                  </div>

                  {/* Quick Alignment Helpers */}
                  <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1.5 rounded-xl">
                    <button
                      onClick={alignCenterHorizontal}
                      className="py-1 px-2 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 shadow-2xs cursor-pointer"
                    >
                      <AlignCenter size={12} /> मध्य
                    </button>
                    <button
                      onClick={alignTop}
                      className="py-1 px-2 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 rounded-lg text-[11px] font-semibold flex items-center justify-center shadow-2xs cursor-pointer"
                    >
                      वर
                    </button>
                    <button
                      onClick={alignMiddle}
                      className="py-1 px-2 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 rounded-lg text-[11px] font-semibold flex items-center justify-center shadow-2xs cursor-pointer"
                    >
                      मध्य
                    </button>
                    <button
                      onClick={alignBottom}
                      className="py-1 px-2 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 rounded-lg text-[11px] font-semibold flex items-center justify-center shadow-2xs cursor-pointer"
                    >
                      खाली
                    </button>
                  </div>

                  {/* X Position Slider */}
                  <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-600">डावीकडून अंतर (X Position)</span>
                      <span className="font-mono text-indigo-600 font-bold">{selectedElement.x}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="0"
                        max="95"
                        step="0.1"
                        value={selectedElement.x}
                        onChange={(e) => updateSelectedField('x', parseFloat(e.target.value))}
                        className="w-full accent-indigo-600 cursor-pointer"
                      />
                      <input
                        type="number"
                        min="0"
                        max="95"
                        step="0.5"
                        value={selectedElement.x}
                        onChange={(e) => updateSelectedField('x', parseFloat(e.target.value) || 0)}
                        className="w-14 px-1.5 py-0.5 text-xs text-center border rounded bg-white font-mono"
                      />
                    </div>
                  </div>

                  {/* Y Position Slider */}
                  <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-600">वरून अंतर (Y Position)</span>
                      <span className="font-mono text-indigo-600 font-bold">{selectedElement.y}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="0"
                        max="95"
                        step="0.1"
                        value={selectedElement.y}
                        onChange={(e) => updateSelectedField('y', parseFloat(e.target.value))}
                        className="w-full accent-indigo-600 cursor-pointer"
                      />
                      <input
                        type="number"
                        min="0"
                        max="95"
                        step="0.5"
                        value={selectedElement.y}
                        onChange={(e) => updateSelectedField('y', parseFloat(e.target.value) || 0)}
                        className="w-14 px-1.5 py-0.5 text-xs text-center border rounded bg-white font-mono"
                      />
                    </div>
                  </div>

                  {/* Width (if applicable) */}
                  {selectedElement.width !== undefined && (
                    <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-600">रुंदी (Width)</span>
                        <span className="font-mono text-indigo-600 font-bold">{selectedElement.width}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="5"
                          max="95"
                          step="0.5"
                          value={selectedElement.width}
                          onChange={(e) => updateSelectedField('width', parseFloat(e.target.value))}
                          className="w-full accent-indigo-600 cursor-pointer"
                        />
                        <input
                          type="number"
                          min="5"
                          max="95"
                          step="1"
                          value={selectedElement.width}
                          onChange={(e) => updateSelectedField('width', parseFloat(e.target.value) || 0)}
                          className="w-14 px-1.5 py-0.5 text-xs text-center border rounded bg-white font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {/* Height (for photo and QR) */}
                  {selectedElement.height !== undefined && (
                    <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-600">उंची (Height)</span>
                        <span className="font-mono text-indigo-600 font-bold">{selectedElement.height}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="5"
                          max="50"
                          step="0.5"
                          value={selectedElement.height}
                          onChange={(e) => updateSelectedField('height', parseFloat(e.target.value))}
                          className="w-full accent-indigo-600 cursor-pointer"
                        />
                        <input
                          type="number"
                          min="5"
                          max="50"
                          step="1"
                          value={selectedElement.height}
                          onChange={(e) => updateSelectedField('height', parseFloat(e.target.value) || 0)}
                          className="w-14 px-1.5 py-0.5 text-xs text-center border rounded bg-white font-mono"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Section: Typography & Styling (For Text / Badges) */}
                {selectedElement.fontSize !== undefined && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Type size={13} /> अक्षरांचे स्वरूप (Typography)
                    </div>

                    {/* Font Size */}
                    <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-600">फॉन्ट आकार (Font Size)</span>
                        <span className="font-mono text-indigo-600 font-bold">{selectedElement.fontSize}px</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="10"
                          max="48"
                          step="1"
                          value={selectedElement.fontSize}
                          onChange={(e) => updateSelectedField('fontSize', parseInt(e.target.value, 10))}
                          className="w-full accent-indigo-600 cursor-pointer"
                        />
                        <input
                          type="number"
                          min="10"
                          max="48"
                          value={selectedElement.fontSize}
                          onChange={(e) => updateSelectedField('fontSize', parseInt(e.target.value, 10) || 12)}
                          className="w-14 px-1.5 py-0.5 text-xs text-center border rounded bg-white font-mono"
                        />
                      </div>
                    </div>

                    {/* Text Alignment */}
                    {selectedElement.textAlign && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-600">संरेखन (Alignment)</span>
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                          <button
                            onClick={() => updateSelectedField('textAlign', 'left')}
                            className={`p-1.5 rounded ${
                              selectedElement.textAlign === 'left' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
                            }`}
                          >
                            <AlignLeft size={14} />
                          </button>
                          <button
                            onClick={() => updateSelectedField('textAlign', 'center')}
                            className={`p-1.5 rounded ${
                              selectedElement.textAlign === 'center' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
                            }`}
                          >
                            <AlignCenter size={14} />
                          </button>
                          <button
                            onClick={() => updateSelectedField('textAlign', 'right')}
                            className={`p-1.5 rounded ${
                              selectedElement.textAlign === 'right' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
                            }`}
                          >
                            <AlignRight size={14} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Color Swatches */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-600">अक्षरांचा रंग (Text Color)</span>
                        <span className="font-mono text-[11px] text-slate-500">{selectedElement.color}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {COLOR_SWATCHES.map((swatch) => (
                          <button
                            key={swatch.hex}
                            onClick={() => updateSelectedField('color', swatch.hex)}
                            title={swatch.name}
                            className={`w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                              selectedElement.color === swatch.hex ? 'ring-2 ring-indigo-600 ring-offset-1 scale-110' : ''
                            }`}
                            style={{ backgroundColor: swatch.hex }}
                          >
                            {selectedElement.color === swatch.hex && (
                              <Check size={12} className={swatch.hex === '#ffffff' ? 'text-black' : 'text-white'} />
                            )}
                          </button>
                        ))}
                        <input
                          type="color"
                          value={selectedElement.color || '#000000'}
                          onChange={(e) => updateSelectedField('color', e.target.value)}
                          className="w-7 h-7 rounded border border-slate-300 p-0 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Special Options for Kramank */}
                    {selectedElementId === 'kramank' && (
                      <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                        <label className="flex items-center justify-between text-xs font-semibold text-amber-900 cursor-pointer">
                          <span>देवनागरी अंक वापरा (उदा. १०१)</span>
                          <input
                            type="checkbox"
                            checked={selectedElement.useDevanagariDigits || false}
                            onChange={(e) => updateSelectedField('useDevanagariDigits', e.target.checked)}
                            className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                          />
                        </label>
                      </div>
                    )}

                    {/* Special Options for Name */}
                    {selectedElementId === 'name' && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <label className="flex items-center justify-between text-xs font-semibold text-slate-800 cursor-pointer">
                          <span>मराठी + इंग्रजी दोन्ही नावे दाखवा</span>
                          <input
                            type="checkbox"
                            checked={selectedElement.showBothLanguages !== false}
                            onChange={(e) => updateSelectedField('showBothLanguages', e.target.checked)}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                          />
                        </label>
                      </div>
                    )}

                    {/* Prefix Text */}
                    {selectedElement.prefix !== undefined && (
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600 block">सुरुवातीचा मजकूर (Prefix)</label>
                        <input
                          type="text"
                          value={selectedElement.prefix || ''}
                          onChange={(e) => updateSelectedField('prefix', e.target.value)}
                          placeholder="उदा. मो.: "
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Section: Photo Specific Styling */}
                {selectedElementId === 'photo' && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <ImageIcon size={13} /> फोटो बॉर्डर व कोपरे (Border & Corners)
                    </div>

                    <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-600">कोपऱ्यांची वक्रता (Border Radius)</span>
                        <span className="font-mono text-indigo-600 font-bold">{selectedElement.borderRadius || 12}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="32"
                        step="1"
                        value={selectedElement.borderRadius || 12}
                        onChange={(e) => updateSelectedField('borderRadius', parseInt(e.target.value, 10))}
                        className="w-full accent-indigo-600 cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 space-y-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <Sliders size={32} className="mx-auto text-slate-300" />
                <p className="text-xs font-medium text-slate-600">
                  कार्डवरील कोणत्याही घटकावर (फोटो, क्रमांक, नाव, इत्यादी) क्लिक करा व त्याचे स्थान आणि स्वरूप येथे बदला.
                </p>
                <div className="text-[11px] text-indigo-600 font-semibold bg-indigo-50 py-1.5 px-3 rounded-lg inline-block">
                  किंवा खालील "लेयर्स" टॅब मधून घटक निवडा
                </div>
              </div>
            )}
          </>
        )}

        {/* ======================================================== */}
        {/* TAB 2: LAYERS LIST                                      */}
        {/* ======================================================== */}
        {activeTab === 'layers' && (
          <div className="space-y-2 animate-in fade-in duration-200">
            <p className="text-[11px] text-slate-500 mb-2">
              घटक निवडून त्याचे स्थान बदलण्यासाठी क्लिक करा. डोळा चिन्हावर क्लिक करून घटक चालू किंवा बंद करा.
            </p>
            {Object.entries(config.elements).map(([key, elem]) => {
              const Icon = ELEMENT_ICONS[key] || Sliders;
              const isSelected = selectedElementId === key;
              return (
                <div
                  key={key}
                  onClick={() => {
                    onSelectElement(key);
                    setActiveTab('element');
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50 border-indigo-300 shadow-xs'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon size={14} />
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-slate-800">{elem.label}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        X: {elem.x}%, Y: {elem.y}%
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => toggleElementVisibility(key, e)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 transition-colors"
                    title={elem.enabled ? 'लपवा (Hide)' : 'दाखवा (Show)'}
                  >
                    {elem.enabled ? <Eye size={15} className="text-emerald-600" /> : <EyeOff size={15} />}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: CARD TEMPLATE & BACKGROUND                       */}
        {/* ======================================================== */}
        {activeTab === 'template' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1.5">
              <div className="font-bold text-xs text-emerald-900 flex items-center gap-1.5">
                <Sparkles size={14} className="text-emerald-600" /> अधिकृत ओळखपत्र टेम्पलेट्स
              </div>
              <p className="text-[11px] text-emerald-800">
                साईभजन पदयात्रा २०२६ अधिकृत टेम्पलेट (१०६ x १५३८ px, स्टँडर्ड रेशो ०.६५).
              </p>
            </div>

            {/* Template Selector Buttons */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                टेम्पलेट निवडा (Choose Template)
              </label>
              <div className="space-y-1.5">
                {AVAILABLE_TEMPLATES.map((tpl) => {
                  const isSelected = (config.backgroundUrl || '/id_2026_front.jpg') === tpl.url;
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => onChangeConfig(tpl.config)}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-900 ring-1 ring-indigo-500'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{tpl.name}</span>
                      {isSelected && <Check size={14} className="text-indigo-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Template Preview Thumbnail */}
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-slate-50 p-2">
              <img
                src={config.backgroundUrl || '/id_2026_front.jpg'}
                alt="ID Card Template"
                className="w-full h-48 object-contain rounded-lg bg-white"
              />
            </div>

            {/* Upload New Custom Background Template */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                नवीन ओळखपत्र बॅकग्राउंड अपलोड करा (Upload Custom)
              </label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={onUploadBackground}
                className="text-xs w-full file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer border border-slate-200 rounded-lg p-1 bg-white"
              />
              <p className="text-[10px] text-slate-500">
                शिफारस केलेला आकार: 1007 x 1538 px (2026 अधिकृत प्रमाण).
              </p>
            </div>

            <button
              onClick={() => onChangeConfig(CONFIG_2026_FRONT)}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
            >
              <Sparkles size={13} /> मूळ अधिकृत 2026 टेम्पलेट लागू करा
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
