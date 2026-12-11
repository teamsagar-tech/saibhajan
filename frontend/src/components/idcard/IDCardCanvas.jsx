import React, { useRef, useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { User, QrCode, Phone, HeartPulse, ShieldAlert, Tag, Sparkles } from 'lucide-react';
import { toDevanagariDigits } from './IDCardExporter';
import { getAuthMediaUrl } from './idCardDefaultConfig';

export default function IDCardCanvas({
  config,
  onChangeConfig,
  selectedElementId,
  onSelectElement,
  devotee,
  zoom = 1,
  showGrid = false,
  snapToGuides = true,
  _isPrintMode = false
}) {
  const containerRef = useRef(null);
  const [dragState, setDragState] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [showCenterGuide, setShowCenterGuide] = useState(false);

  // Generate QR code for the current devotee
  useEffect(() => {
    let isMounted = true;
    const qrData = JSON.stringify({
      formNumber: devotee.formNumber,
      name: devotee.fullName,
      mobile: devotee.mobileNumber,
      bloodGroup: devotee.bloodGroup,
      year: devotee.year || 2026
    });

    QRCode.toDataURL(qrData, {
      margin: 1,
      errorCorrectionLevel: 'M',
      width: 256
    })
      .then((url) => {
        if (isMounted) setQrDataUrl(url);
      })
      .catch((err) => console.error('Failed to generate QR:', err));

    return () => {
      isMounted = false;
    };
  }, [devotee]);

  // Keyboard arrow nudging for the selected element
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!selectedElementId) return;
      // Don't intercept if user is typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      const step = e.shiftKey ? 1.0 : 0.2; // % shift
      let dx = 0;
      let dy = 0;

      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      else return;

      e.preventDefault();
      const current = config.elements[selectedElementId];
      if (!current) return;

      const newX = Math.max(0, Math.min(100 - (current.width || 10), +(current.x + dx).toFixed(2)));
      const newY = Math.max(0, Math.min(100 - (current.height || 5), +(current.y + dy).toFixed(2)));

      onChangeConfig({
        ...config,
        elements: {
          ...config.elements,
          [selectedElementId]: {
            ...current,
            x: newX,
            y: newY
          }
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementId, config, onChangeConfig]);

  // Pointer drag handling (mouse & touch)
  const handlePointerDown = (elementId, e) => {
    e.stopPropagation();
    onSelectElement(elementId);

    const rect = containerRef.current.getBoundingClientRect();
    const elem = config.elements[elementId];

    setDragState({
      elementId,
      startX: e.clientX,
      startY: e.clientY,
      initialElemX: elem.x,
      initialElemY: elem.y,
      containerWidth: rect.width,
      containerHeight: rect.height
    });
  };

  const handlePointerMove = (e) => {
    if (!dragState) return;

    const deltaX = e.clientX - dragState.startX;
    const deltaY = e.clientY - dragState.startY;

    const deltaPercentX = (deltaX / dragState.containerWidth) * 100;
    const deltaPercentY = (deltaY / dragState.containerHeight) * 100;

    let newX = +(dragState.initialElemX + deltaPercentX).toFixed(2);
    let newY = +(dragState.initialElemY + deltaPercentY).toFixed(2);

    // Magnetic snap to horizontal center if element is centered or near 50%
    const elem = config.elements[dragState.elementId];
    const elemWidth = elem.width || 0;
    const elemCenter = newX + elemWidth / 2;

    if (snapToGuides && Math.abs(elemCenter - 50) < 1.5) {
      newX = +(50 - elemWidth / 2).toFixed(2);
      setShowCenterGuide(true);
    } else {
      setShowCenterGuide(false);
    }

    // Keep within bounds
    newX = Math.max(0, Math.min(100 - (elem.width || 5), newX));
    newY = Math.max(0, Math.min(100 - (elem.height || 4), newY));

    onChangeConfig({
      ...config,
      elements: {
        ...config.elements,
        [dragState.elementId]: {
          ...elem,
          x: newX,
          y: newY
        }
      }
    });
  };

  const handlePointerUp = () => {
    if (dragState) {
      setDragState(null);
      setShowCenterGuide(false);
    }
  };

  const { elements = {} } = config;

  return (
    <div
      className="relative flex items-center justify-center select-none overflow-hidden"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={() => onSelectElement(null)}
      style={{
        transform: `scale(${zoom})`,
        transformOrigin: 'top center',
        transition: dragState ? 'none' : 'transform 0.15s ease-out'
      }}
    >
      {/* Main ID Card Canvas Box */}
      <div
        ref={containerRef}
        id="id-card-render-frame"
        className="relative bg-white shadow-2xl rounded-2xl overflow-hidden border border-slate-200/80 transition-shadow"
        style={{
          width: '420px',
          height: `${420 / config.aspectRatio}px`,
          aspectRatio: `${config.aspectRatio}`,
          backgroundImage: `url(${config.backgroundUrl || '/id_2026_front.jpg'})`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          fontFamily: "'Poppins', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, sans-serif"
        }}
      >
        {/* Visual Grid Overlay if enabled */}
        {showGrid && (
          <div
            className="absolute inset-0 pointer-events-none z-10 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, #6366f1 1px, transparent 1px)',
              backgroundSize: '16px 16px'
            }}
          />
        )}

        {/* Center Guide Line when snapping */}
        {showCenterGuide && (
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-red-500 z-50 pointer-events-none shadow-sm flex items-start justify-center">
            <span className="bg-red-600 text-white text-[9px] font-bold px-1 rounded-b shadow-xs">Center (50%)</span>
          </div>
        )}

        {/* ========================================================= */}
        {/* 1. DEVOTEE PHOTO ("phptp")                                */}
        {/* ========================================================= */}
        {elements.photo && elements.photo.enabled && (
          <div
            data-element-id="photo"
            onPointerDown={(e) => handlePointerDown('photo', e)}
            className={`absolute cursor-move group transition-all ${
              selectedElementId === 'photo'
                ? 'ring-2 ring-indigo-600 ring-offset-2 z-40'
                : 'hover:ring-2 hover:ring-indigo-400/70 z-20'
            }`}
            style={{
              left: `${elements.photo.x}%`,
              top: `${elements.photo.y}%`,
              width: `${elements.photo.width}%`,
              height: `${elements.photo.height}%`,
              borderRadius: `${elements.photo.borderRadius || 12}px`
            }}
          >
            {/* Selection Tag */}
            {selectedElementId === 'photo' && (
              <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md flex items-center gap-1 whitespace-nowrap pointer-events-none">
                <User size={11} /> Photo (X:{elements.photo.x}%, Y:{elements.photo.y}%)
              </div>
            )}

            {/* Inner Image / Placeholder */}
            <div
              className="w-full h-full overflow-hidden bg-slate-100 flex items-center justify-center relative shadow-inner"
              style={{
                borderRadius: `${elements.photo.borderRadius || 12}px`,
                border: elements.photo.border !== 'none' ? `${elements.photo.borderWidth || 2}px solid ${elements.photo.borderColor || '#ca8a04'}` : 'none'
              }}
            >
              {devotee.photoUrl || devotee.photo ? (
                <img
                  src={getAuthMediaUrl(devotee.photoUrl || devotee.photo)}
                  alt={devotee.fullName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                  <User size={36} className="text-slate-300 mb-1" />
                  <span className="text-[10px] font-bold text-slate-500">फोटो</span>
                  <span className="text-[8px] text-slate-400">(Photo)</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 2. PADYATRI KRAMANK ("Padyatri kramank")                  */}
        {/* ========================================================= */}
        {elements.kramank && elements.kramank.enabled && (
          <div
            data-element-id="kramank"
            onPointerDown={(e) => handlePointerDown('kramank', e)}
            className={`absolute cursor-move transition-all flex items-center ${
              selectedElementId === 'kramank'
                ? 'ring-2 ring-indigo-600 ring-offset-2 bg-indigo-50/40 rounded z-40'
                : 'hover:ring-1 hover:ring-indigo-400/60 z-20'
            }`}
            style={{
              left: `${elements.kramank.x}%`,
              top: `${elements.kramank.y}%`,
              width: elements.kramank.width ? `${elements.kramank.width}%` : 'auto',
              height: elements.kramank.height ? `${elements.kramank.height}%` : undefined,
              justifyContent:
                (elements.kramank.textAlign || 'center') === 'center'
                  ? 'center'
                  : elements.kramank.textAlign === 'right'
                  ? 'flex-end'
                  : 'flex-start'
            }}
          >
            {/* Selection Tag */}
            {selectedElementId === 'kramank' && (
              <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md flex items-center gap-1 whitespace-nowrap pointer-events-none">
                <Tag size={11} /> Kramank ({elements.kramank.x}%, {elements.kramank.y}%)
              </div>
            )}

            <div
              style={{
                fontFamily: elements.kramank.fontFamily || "'Poppins', 'Noto Sans Devanagari', sans-serif",
                fontSize: `${elements.kramank.fontSize || 28}px`,
                fontWeight: elements.kramank.fontWeight || '900',
                color: elements.kramank.color || '#b91c1c',
                textAlign: elements.kramank.textAlign || 'center',
                lineHeight: 1
              }}
              className="w-full select-none tracking-wide"
            >
              {elements.kramank.prefix}
              {devotee.formNumber === 0
                ? 'ॐ'
                : elements.kramank.useDevanagariDigits
                ? toDevanagariDigits(devotee.formNumber || elements.kramank.sampleValue || '108')
                : devotee.formNumber || elements.kramank.sampleValue || '108'}
              {elements.kramank.suffix}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 3. DEVOTEE NAME ("name & other details")                  */}
        {/* ========================================================= */}
        {elements.name && elements.name.enabled && (
          <div
            data-element-id="name"
            onPointerDown={(e) => handlePointerDown('name', e)}
            className={`absolute cursor-move transition-all flex flex-col justify-center ${
              selectedElementId === 'name'
                ? 'ring-2 ring-indigo-600 ring-offset-2 bg-indigo-50/40 rounded z-40'
                : 'hover:ring-1 hover:ring-indigo-400/60 z-20'
            }`}
            style={{
              left: `${elements.name.x}%`,
              top: `${elements.name.y}%`,
              width: `${elements.name.width || 69.22}%`,
              height: elements.name.height ? `${elements.name.height}%` : undefined,
              textAlign: elements.name.textAlign || 'center'
            }}
          >
            {/* Selection Tag */}
            {selectedElementId === 'name' && (
              <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md flex items-center gap-1 whitespace-nowrap pointer-events-none">
                <User size={11} /> Name ({elements.name.x}%, {elements.name.y}%)
              </div>
            )}

            {/* Marathi Primary Name */}
            <div
              style={{
                fontFamily: "'Noto Sans Devanagari', 'Poppins', sans-serif",
                fontSize: `${elements.name.fontSize || 20}px`,
                fontWeight: elements.name.fontWeight || '800',
                color: elements.name.color || '#0f172a',
                lineHeight: 1.15
              }}
              className="truncate"
            >
              {devotee.marathiName || devotee.fullName || elements.name.sampleValue || 'संदीप रमेश कदम'}
            </div>

            {/* English Secondary Name */}
            {elements.name.showBothLanguages && (devotee.fullName || elements.name.sampleEnglishValue) && (
              <div
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontSize: `${elements.name.englishFontSize || 13}px`,
                  color: elements.name.englishColor || '#475569',
                  lineHeight: 1.2
                }}
                className="font-semibold truncate mt-0.5 tracking-wide uppercase"
              >
                {devotee.fullName || elements.name.sampleEnglishValue || 'Sandeep Ramesh Kadam'}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 4. BLOOD GROUP (रक्तगट)                                   */}
        {/* ========================================================= */}
        {elements.bloodGroup && elements.bloodGroup.enabled && (
          <div
            data-element-id="bloodGroup"
            onPointerDown={(e) => handlePointerDown('bloodGroup', e)}
            className={`absolute cursor-move transition-all flex items-center ${
              selectedElementId === 'bloodGroup'
                ? 'ring-2 ring-indigo-600 ring-offset-2 z-40'
                : 'hover:ring-1 hover:ring-indigo-400/60 z-20'
            }`}
            style={{
              left: `${elements.bloodGroup.x}%`,
              top: `${elements.bloodGroup.y}%`
            }}
          >
            {/* Selection Tag */}
            {selectedElementId === 'bloodGroup' && (
              <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md flex items-center gap-1 whitespace-nowrap pointer-events-none">
                <HeartPulse size={11} /> Blood Group
              </div>
            )}

            {elements.bloodGroup.isBadge ? (
              <span
                style={{
                  backgroundColor: elements.bloodGroup.backgroundColor || '#fee2e2',
                  borderColor: elements.bloodGroup.borderColor || '#fca5a5',
                  color: elements.bloodGroup.color || '#dc2626',
                  fontSize: `${elements.bloodGroup.fontSize || 12}px`,
                  fontWeight: elements.bloodGroup.fontWeight || '700'
                }}
                className="inline-flex items-center px-2 py-0.5 rounded-full border shadow-2xs leading-none"
              >
                <HeartPulse size={11} className="mr-1 inline text-rose-500" />
                {elements.bloodGroup.prefix}
                {devotee.bloodGroup || elements.bloodGroup.sampleValue || 'O+'}
              </span>
            ) : (
              <span
                style={{
                  color: elements.bloodGroup.color || '#dc2626',
                  fontSize: `${elements.bloodGroup.fontSize || 13}px`,
                  fontWeight: elements.bloodGroup.fontWeight || '700'
                }}
              >
                {elements.bloodGroup.prefix}
                {devotee.bloodGroup || elements.bloodGroup.sampleValue || 'O+'}
              </span>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 5. MOBILE NUMBER (मोबाईल)                                  */}
        {/* ========================================================= */}
        {elements.mobileNumber && elements.mobileNumber.enabled && (
          <div
            data-element-id="mobileNumber"
            onPointerDown={(e) => handlePointerDown('mobileNumber', e)}
            className={`absolute cursor-move transition-all flex items-center whitespace-nowrap ${
              selectedElementId === 'mobileNumber'
                ? 'ring-2 ring-indigo-600 ring-offset-2 bg-indigo-50/40 rounded z-40'
                : 'hover:ring-1 hover:ring-indigo-400/60 z-20'
            }`}
            style={{
              left: `${elements.mobileNumber.x}%`,
              top: `${elements.mobileNumber.y}%`,
              fontFamily: "'Poppins', sans-serif",
              fontSize: `${elements.mobileNumber.fontSize || 13}px`,
              fontWeight: elements.mobileNumber.fontWeight || '700',
              color: elements.mobileNumber.color || '#1e293b'
            }}
          >
            {/* Selection Tag */}
            {selectedElementId === 'mobileNumber' && (
              <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md flex items-center gap-1 whitespace-nowrap pointer-events-none">
                <Phone size={11} /> Mobile
              </div>
            )}

            <span>
              {elements.mobileNumber.prefix}
              {devotee.mobileNumber || elements.mobileNumber.sampleValue || '98765 43210'}
            </span>
          </div>
        )}

        {/* ========================================================= */}
        {/* 6. EMERGENCY CONTACT (आपत्कालीन संपर्क)                    */}
        {/* ========================================================= */}
        {elements.emergencyContact && elements.emergencyContact.enabled && (
          <div
            data-element-id="emergencyContact"
            onPointerDown={(e) => handlePointerDown('emergencyContact', e)}
            className={`absolute cursor-move transition-all flex items-center whitespace-nowrap ${
              selectedElementId === 'emergencyContact'
                ? 'ring-2 ring-indigo-600 ring-offset-2 bg-indigo-50/40 rounded z-40'
                : 'hover:ring-1 hover:ring-indigo-400/60 z-20'
            }`}
            style={{
              left: `${elements.emergencyContact.x}%`,
              top: `${elements.emergencyContact.y}%`,
              fontFamily: "'Noto Sans Devanagari', 'Poppins', sans-serif",
              fontSize: `${elements.emergencyContact.fontSize || 11}px`,
              fontWeight: elements.emergencyContact.fontWeight || '600',
              color: elements.emergencyContact.color || '#475569'
            }}
          >
            {/* Selection Tag */}
            {selectedElementId === 'emergencyContact' && (
              <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md flex items-center gap-1 whitespace-nowrap pointer-events-none">
                <ShieldAlert size={11} /> Emergency
              </div>
            )}

            <span>
              {elements.emergencyContact.prefix}
              {devotee.emergencyContact || devotee.guardianMobileNumber || elements.emergencyContact.sampleValue || '98123 45678'}
            </span>
          </div>
        )}

        {/* ========================================================= */}
        {/* 7. QR CODE (Attendance Scanner QR)                        */}
        {/* ========================================================= */}
        {elements.qrCode && elements.qrCode.enabled && (
          <div
            data-element-id="qrCode"
            onPointerDown={(e) => handlePointerDown('qrCode', e)}
            className={`absolute cursor-move transition-all ${
              selectedElementId === 'qrCode'
                ? 'ring-2 ring-indigo-600 ring-offset-2 z-40'
                : 'hover:ring-2 hover:ring-indigo-400/70 z-20'
            }`}
            style={{
              left: `${elements.qrCode.x}%`,
              top: `${elements.qrCode.y}%`,
              width: `${elements.qrCode.width}%`,
              height: `${elements.qrCode.height}%`
            }}
          >
            {/* Selection Tag */}
            {selectedElementId === 'qrCode' && (
              <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md flex items-center gap-1 whitespace-nowrap pointer-events-none">
                <QrCode size={11} /> Scanner QR
              </div>
            )}

            <div
              className="w-full h-full bg-white flex items-center justify-center overflow-hidden"
              style={{
                padding: `${elements.qrCode.padding ?? 0}px`,
                borderRadius: `${elements.qrCode.borderRadius ?? 2}px`
              }}
            >
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR Code" className="w-full h-full object-contain" />
              ) : (
                <QrCode className="w-full h-full text-slate-400" />
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 8. CUSTOM BADGE (Category / Role)                         */}
        {/* ========================================================= */}
        {elements.customBadge && elements.customBadge.enabled && (
          <div
            data-element-id="customBadge"
            onPointerDown={(e) => handlePointerDown('customBadge', e)}
            className={`absolute cursor-move transition-all flex items-center ${
              selectedElementId === 'customBadge'
                ? 'ring-2 ring-indigo-600 ring-offset-2 z-40'
                : 'hover:ring-1 hover:ring-indigo-400/60 z-20'
            }`}
            style={{
              left: `${elements.customBadge.x}%`,
              top: `${elements.customBadge.y}%`,
              width: elements.customBadge.width ? `${elements.customBadge.width}%` : 'auto'
            }}
          >
            {/* Selection Tag */}
            {selectedElementId === 'customBadge' && (
              <div className="absolute -top-6 left-0 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md flex items-center gap-1 whitespace-nowrap pointer-events-none">
                <Sparkles size={11} /> Role / Badge
              </div>
            )}

            <span
              style={{
                backgroundColor: elements.customBadge.backgroundColor || '#dcfce7',
                borderColor: elements.customBadge.borderColor || '#86efac',
                color: elements.customBadge.color || '#15803d',
                fontSize: `${elements.customBadge.fontSize || 11}px`,
                fontWeight: elements.customBadge.fontWeight || '700'
              }}
              className="w-full inline-flex items-center justify-center px-2 py-0.5 rounded-full border shadow-2xs leading-none"
            >
              {devotee.category || elements.customBadge.sampleValue || 'पदयात्री'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
