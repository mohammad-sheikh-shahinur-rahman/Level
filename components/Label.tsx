import React from 'react';
import QRCode from 'react-qr-code';
import { LabelData, LabelSettings } from '../types';

interface LabelProps {
  data: LabelData;
  settings: LabelSettings;
}

export const Label: React.FC<LabelProps> = ({ data, settings }) => {
  // 96px per inch
  const widthPx = settings.widthInch * 96;
  const heightPx = settings.heightInch * 96;
  
  // Dimensions for the SVG path
  // Radius for corners
  const r = 8;
  // Radius for notch
  const nr = 8;
  const w = widthPx;
  const h = heightPx;
  
  // Create path for Ticket Shape with top/bottom notches
  const borderPath = `
    M ${r},0 
    H ${w/2 - nr} 
    A ${nr},${nr} 0 0,0 ${w/2 + nr},0 
    H ${w - r} 
    A ${r},${r} 0 0,1 ${w},${r} 
    V ${h - r} 
    A ${r},${r} 0 0,1 ${w - r},${h} 
    H ${w/2 + nr} 
    A ${nr},${nr} 0 0,0 ${w/2 - nr},${h} 
    H ${r} 
    A ${r},${r} 0 0,1 0,${h - r} 
    V ${r} 
    A ${r},${r} 0 0,1 ${r},0 
    Z
  `;

  const styles: React.CSSProperties = {
    width: `${settings.widthInch}in`,
    height: `${settings.heightInch}in`,
    // If showBorder is true, we use the SVG border instead of CSS border
    border: settings.showBorder ? 'none' : '1px dashed #e5e7eb',
    paddingTop: `${settings.marginTop}mm`,
    paddingBottom: `${settings.marginBottom}mm`,
    paddingLeft: `${settings.marginLeft}mm`,
    paddingRight: `${settings.marginRight}mm`,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start', // Natural Flow
    backgroundColor: 'white',
    color: settings.textColor,
    position: 'relative',
    boxSizing: 'border-box',
    fontSize: `${settings.fontSize}px`,
    lineHeight: '1', // Strict line height to save space
    fontFamily: settings.fontFamily || "'Inter', sans-serif",
    overflow: 'hidden', // Prevent overflow
    wordBreak: 'break-word' // Ensure long words break
  };

  // Generate Auto QR Data
  const autoQrData = [
    data.headerText,
    data.productName,
    data.priceText,
    data.extraText,
    data.origin,
    `${data.importerLabel} ${data.importerName}`,
    data.address,
    data.phone,
    data.batchNumber ? `${data.batchLabel} ${data.batchNumber}` : '',
    data.mfgDate ? `${data.mfgLabel} ${data.mfgDate}` : '',
    data.expDate ? `${data.expLabel} ${data.expDate}` : ''
  ].filter(Boolean).join('\n');

  const qrValue = data.qrCodeContent?.trim() ? data.qrCodeContent : autoQrData;

  // Calculate padding to avoid QR code overlap
  // Only apply this to the bottom section if QR code is enabled
  const bodyPaddingRight = settings.showQrCode ? `${settings.qrCodeSize + 4}px` : '0px';

  return (
    <div style={styles} className={`label-item ${!settings.showBorder ? 'print:border-none' : ''}`}>
      
      {/* SVG Border Layer - renders behind text but on top of background */}
      {settings.showBorder && (
        <svg 
            width="100%" 
            height="100%" 
            viewBox={`0 0 ${w} ${h}`} 
            className="absolute inset-0 pointer-events-none"
            preserveAspectRatio="none"
        >
            <path 
                d={borderPath} 
                fill="none" 
                stroke="black" 
                strokeWidth="1.5"
            />
        </svg>
      )}

      {/* Main Content Area */}
      <div className="flex flex-col h-full w-full justify-between relative z-10">
        
        {/* HEADER: Always Center aligned per design */}
        <div className="w-full text-center mb-0.5 shrink-0">
          
          {/* New Optional Top Header */}
          {data.headerText && (
            <p className="font-bold uppercase leading-none mb-0.5" style={{ fontSize: '0.85em' }}>
                {data.headerText}
            </p>
          )}

          <h2 className="font-bold leading-none whitespace-pre-wrap" style={{ fontSize: '1.2em', marginBottom: '2px' }}>
            {data.productName}
          </h2>
          <p className="font-bold leading-none" style={{ fontSize: '1em' }}>
            {data.priceText}
          </p>
          {data.extraText && (
             <p className="whitespace-pre-wrap mt-0.5 leading-none" style={{ fontSize: '0.8em' }}>{data.extraText}</p>
          )}
        </div>

        {/* BODY: Aligned by settings (Default Left) */}
        <div 
          className="flex-grow flex flex-col justify-end"
          style={{ 
            textAlign: settings.textAlign,
            alignItems: settings.textAlign === 'center' ? 'center' : (settings.textAlign === 'right' ? 'flex-end' : 'flex-start'),
            // Apply padding to avoid QR Code overlap if it's shown
            paddingRight: bodyPaddingRight
          }}
        >
            {/* Importer Section */}
            <div className="w-full leading-none space-y-0.5" style={{ fontSize: '0.9em' }}>
                <p className="font-semibold">
                    {data.importerLabel}
                </p>
                <p className="font-medium">{data.importerName}</p>
                <p>{data.address}</p>
                <p className="font-mono text-[0.95em]">{data.phone}</p>
                
                {/* Origin directly below phone */}
                <p className="font-medium pt-0.5">
                    {data.origin}
                </p>
            </div>

            {/* Dates/Batch (Bottom of text flow) */}
            {(data.mfgDate || data.expDate || data.batchNumber) && (
              <div 
                className="w-full flex flex-wrap gap-x-2 gap-y-0.5 leading-none mt-1" 
                style={{ 
                    fontSize: `${settings.metaFontSize}px`,
                    justifyContent: settings.textAlign === 'center' ? 'center' : (settings.textAlign === 'right' ? 'flex-end' : 'flex-start')
                }}
              >
                {data.mfgDate && <span className="whitespace-nowrap"><span className="font-semibold">{data.mfgLabel}</span> {data.mfgDate}</span>}
                {data.expDate && <span className="whitespace-nowrap"><span className="font-semibold">{data.expLabel}</span> {data.expDate}</span>}
                {data.batchNumber && <span className="whitespace-nowrap"><span className="font-semibold">{data.batchLabel}</span> {data.batchNumber}</span>}
              </div>
            )}
        </div>

        {/* Optional QR Code Layer - Absolute Positioned */}
        {settings.showQrCode && (
            <div className="absolute right-0 bottom-0 p-0.5 bg-white">
               <div style={{ 
                 width: `${settings.qrCodeSize}px`,
                 height: `${settings.qrCodeSize}px`,
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'center',
               }}>
                <QRCode
                  size={256}
                  style={{ height: "100%", width: "100%", display: "block" }}
                  value={qrValue}
                  viewBox={`0 0 256 256`}
                  fgColor={settings.qrCodeFgColor}
                  bgColor={settings.qrCodeBgColor}
                />
              </div>
            </div>
          )}
      </div>
    </div>
  );
};