import React, { useState, useEffect, useRef } from 'react';
import { LabelData, LabelSettings, PaperSizeKey } from '../types';
import { PAPER_SIZES, AVAILABLE_FONTS } from '../constants';
import { Printer, RotateCcw, Download, Loader2, Scan, X, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
// @ts-ignore
import { Html5QrcodeScanner } from 'html5-qrcode';

interface ControlPanelProps {
  data: LabelData;
  settings: LabelSettings;
  onDataChange: (data: LabelData) => void;
  onSettingsChange: (settings: LabelSettings) => void;
  onPrint: () => void;
  onDownloadPDF: () => Promise<void>;
  onReset: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  data,
  settings,
  onDataChange,
  onSettingsChange,
  onPrint,
  onDownloadPDF,
  onReset,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const scannerRef = useRef<any>(null);

  useEffect(() => {
    if (showScanner) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        if (!scannerRef.current) {
          const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
            false
          );
          
          scannerRef.current = scanner;

          scanner.render((decodedText: string) => {
            handleScanSuccess(decodedText);
            // Close scanner automatically on success
            scanner.clear().catch(console.error);
            setShowScanner(false);
            scannerRef.current = null;
          }, (error: any) => {
            // console.warn(error); // Ignore errors while scanning
          });
        }
      }, 100);

      return () => clearTimeout(timer);
    } else {
        // Cleanup if closed manually
        if (scannerRef.current) {
            scannerRef.current.clear().catch(console.error);
            scannerRef.current = null;
        }
    }
  }, [showScanner]);

  const handleScanSuccess = (text: string) => {
    const lines = text.split('\n');
    
    if (lines.length >= 3) {
        const newData = { ...data };
        
        if (lines[0]) newData.productName = lines[0];
        if (lines[1]) newData.priceText = lines[1];
        if (lines[2]) newData.origin = lines[2];
        
        if (lines[3]) {
            const impLine = lines[3];
            if (impLine.startsWith("Imported By:")) {
                 newData.importerLabel = "Imported By:";
                 newData.importerName = impLine.replace("Imported By:", "").trim();
            } else {
                 newData.importerName = impLine;
            }
        }
        
        if (lines[4]) newData.address = lines[4];
        if (lines[5]) newData.phone = lines[5];
        
        onDataChange(newData);
    } else {
        onDataChange({ ...data, qrCodeContent: text });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onDataChange({ ...data, [name]: value });
  };

  const handleSettingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    onSettingsChange({
      ...settings,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value),
    });
  };
  
  const handleAlignChange = (align: 'left' | 'center' | 'right') => {
      onSettingsChange({ ...settings, textAlign: align });
  }

  const handleDownloadClick = async () => {
    setIsDownloading(true);
    try {
      await onDownloadPDF();
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="w-full md:w-80 bg-white shadow-xl p-6 h-auto md:h-screen overflow-y-auto border-r border-gray-200 z-10 flex flex-col no-print">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">LabelMark</h1>
          <p className="text-xs text-gray-500">Printable Label Generator</p>
        </div>
        <button
          onClick={onReset}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
          title="Reset to defaults"
        >
          <RotateCcw size={20} />
        </button>
      </div>

      {/* Scanner Overlay */}
      {showScanner && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-sm overflow-hidden shadow-2xl">
                <div className="p-3 bg-gray-100 border-b flex justify-between items-center">
                    <h3 className="font-bold text-gray-700">Scan QR Code</h3>
                    <button 
                        onClick={() => setShowScanner(false)}
                        className="p-1 hover:bg-gray-200 rounded-full"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="p-4">
                    <div id="reader" className="w-full rounded-lg overflow-hidden"></div>
                </div>
            </div>
        </div>
      )}

      <div className="space-y-4 flex-grow">
        
        <button
            onClick={() => setShowScanner(true)}
            className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-md flex items-center justify-center gap-2 transition-colors text-sm font-semibold"
        >
            <Scan size={18} />
            Scan Label to Fill
        </button>

        {/* Product Info */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Product Info</h3>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Header Text (Optional)</label>
            <input
              type="text"
              name="headerText"
              value={data.headerText}
              onChange={handleChange}
              placeholder="e.g. SPECIAL OFFER"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Product Name</label>
            <textarea
              name="productName"
              value={data.productName}
              onChange={handleChange}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-y"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Price (MRP)</label>
            <input
              type="text"
              name="priceText"
              value={data.priceText}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Extra Text (Optional)</label>
            <textarea
              name="extraText"
              value={data.extraText}
              onChange={handleChange}
              rows={2}
              placeholder="Ingredients, Tagline, etc."
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-y"
            />
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Advanced Batch & Dates */}
        <div className="space-y-3">
           <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex justify-between">
               <span>Batch & Dates</span>
               <span className="text-[10px] text-gray-400 font-normal normal-case">Custom Labels supported</span>
           </h3>
           
           <div className="space-y-2">
             <div className="flex gap-2 items-center">
                <div className="w-1/3">
                    <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Label</label>
                    <input
                        type="text"
                        name="mfgLabel"
                        value={data.mfgLabel}
                        onChange={handleChange}
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs bg-gray-50"
                    />
                </div>
                <div className="flex-1">
                    <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Mfg Date</label>
                    <input
                        type="text"
                        name="mfgDate"
                        value={data.mfgDate}
                        onChange={handleChange}
                        placeholder="01/24"
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs"
                    />
                </div>
             </div>

             <div className="flex gap-2 items-center">
                <div className="w-1/3">
                    <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Label</label>
                    <input
                        type="text"
                        name="expLabel"
                        value={data.expLabel}
                        onChange={handleChange}
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs bg-gray-50"
                    />
                </div>
                <div className="flex-1">
                    <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Exp Date</label>
                    <input
                        type="text"
                        name="expDate"
                        value={data.expDate}
                        onChange={handleChange}
                        placeholder="01/27"
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs"
                    />
                </div>
             </div>

             <div className="flex gap-2 items-center">
                <div className="w-1/3">
                    <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Label</label>
                    <input
                        type="text"
                        name="batchLabel"
                        value={data.batchLabel}
                        onChange={handleChange}
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs bg-gray-50"
                    />
                </div>
                <div className="flex-1">
                    <label className="block text-[10px] font-medium text-gray-500 mb-0.5">Batch No.</label>
                    <input
                        type="text"
                        name="batchNumber"
                        value={data.batchNumber}
                        onChange={handleChange}
                        placeholder="B123"
                        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs"
                    />
                </div>
             </div>
           </div>
        </div>

        <hr className="border-gray-100" />

        {/* Importer Details */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Importer Details</h3>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Importer Heading</label>
            <input
              type="text"
              name="importerLabel"
              value={data.importerLabel}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Company Name</label>
            <input
              type="text"
              name="importerName"
              value={data.importerName}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Address</label>
            <input
              type="text"
              name="address"
              value={data.address}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Phone</label>
            <input
              type="text"
              name="phone"
              value={data.phone}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
           <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Origin Text</label>
            <input
              type="text"
              name="origin"
              value={data.origin}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Settings */}
        <div className="space-y-3">
           <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Layout & Style</h3>
            
           {/* Alignment Control */}
           <div>
               <label className="block text-xs font-medium text-gray-700 mb-1">Body Text Alignment</label>
               <div className="flex border border-gray-300 rounded-md overflow-hidden">
                   <button 
                    onClick={() => handleAlignChange('left')}
                    className={`flex-1 py-1.5 flex justify-center hover:bg-gray-50 ${settings.textAlign === 'left' ? 'bg-blue-50 text-blue-600' : 'text-gray-600'}`}
                   >
                       <AlignLeft size={16} />
                   </button>
                   <div className="w-px bg-gray-300"></div>
                   <button 
                    onClick={() => handleAlignChange('center')}
                    className={`flex-1 py-1.5 flex justify-center hover:bg-gray-50 ${settings.textAlign === 'center' ? 'bg-blue-50 text-blue-600' : 'text-gray-600'}`}
                   >
                       <AlignCenter size={16} />
                   </button>
                   <div className="w-px bg-gray-300"></div>
                   <button 
                    onClick={() => handleAlignChange('right')}
                    className={`flex-1 py-1.5 flex justify-center hover:bg-gray-50 ${settings.textAlign === 'right' ? 'bg-blue-50 text-blue-600' : 'text-gray-600'}`}
                   >
                       <AlignRight size={16} />
                   </button>
               </div>
           </div>

           <div className="grid grid-cols-2 gap-3">
             <div>
               <label className="block text-xs font-medium text-gray-700 mb-1">Text Color</label>
               <div className="flex items-center space-x-2">
                   <input
                    type="color"
                    name="textColor"
                    value={settings.textColor}
                    onChange={handleSettingChange}
                    className="h-8 w-full p-0.5 border border-gray-300 rounded cursor-pointer"
                  />
               </div>
             </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Font Family</label>
                <select
                    name="fontFamily"
                    value={settings.fontFamily}
                    onChange={handleSettingChange}
                    className="w-full px-1 py-1.5 border border-gray-300 rounded text-xs bg-white"
                >
                    {AVAILABLE_FONTS.map((font) => (
                        <option key={font.name} value={font.value}>{font.name}</option>
                    ))}
                </select>
            </div>
           </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Base Font (px)</label>
                <input
                  type="number"
                  name="fontSize"
                  value={settings.fontSize}
                  onChange={handleSettingChange}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Meta Font (px)</label>
                <input
                  type="number"
                  name="metaFontSize"
                  value={settings.metaFontSize}
                  onChange={handleSettingChange}
                  title="Size for Date/Batch info"
                  className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100">
              <label className="block text-xs font-medium text-gray-700 mb-1">Paper Size</label>
              <select
                name="paperType"
                value={settings.paperType}
                onChange={handleSettingChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
              >
                {Object.entries(PAPER_SIZES).map(([key, size]) => (
                    <option key={key} value={key}>{size.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Label Width (in)</label>
                <input
                  type="number"
                  name="widthInch"
                  value={settings.widthInch}
                  onChange={handleSettingChange}
                  step="0.1"
                  min="0.5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Label Height (in)</label>
                <input
                  type="number"
                  name="heightInch"
                  value={settings.heightInch}
                  onChange={handleSettingChange}
                  step="0.1"
                  min="0.5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Inner Margin (mm)</label>
              <div className="grid grid-cols-4 gap-2">
                 <div className="flex flex-col items-center">
                    <span className="text-[10px] text-gray-500 mb-0.5">Top</span>
                    <input
                      type="number"
                      name="marginTop"
                      value={settings.marginTop}
                      onChange={handleSettingChange}
                      className="w-full px-1 py-1 border border-gray-300 rounded text-xs text-center"
                    />
                 </div>
                 <div className="flex flex-col items-center">
                    <span className="text-[10px] text-gray-500 mb-0.5">Bot</span>
                    <input
                      type="number"
                      name="marginBottom"
                      value={settings.marginBottom}
                      onChange={handleSettingChange}
                      className="w-full px-1 py-1 border border-gray-300 rounded text-xs text-center"
                    />
                 </div>
                 <div className="flex flex-col items-center">
                    <span className="text-[10px] text-gray-500 mb-0.5">Left</span>
                    <input
                      type="number"
                      name="marginLeft"
                      value={settings.marginLeft}
                      onChange={handleSettingChange}
                      className="w-full px-1 py-1 border border-gray-300 rounded text-xs text-center"
                    />
                 </div>
                 <div className="flex flex-col items-center">
                    <span className="text-[10px] text-gray-500 mb-0.5">Right</span>
                    <input
                      type="number"
                      name="marginRight"
                      value={settings.marginRight}
                      onChange={handleSettingChange}
                      className="w-full px-1 py-1 border border-gray-300 rounded text-xs text-center"
                    />
                 </div>
              </div>
            </div>

             <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Gap between labels (mm)</label>
              <input
                type="number"
                name="gapMm"
                value={settings.gapMm}
                onChange={handleSettingChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-gray-700">Enable Border</label>
              <input
                type="checkbox"
                name="showBorder"
                checked={settings.showBorder}
                onChange={handleSettingChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

             <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-gray-700">Show QR Code</label>
              <input
                type="checkbox"
                name="showQrCode"
                checked={settings.showQrCode}
                onChange={handleSettingChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

            {settings.showQrCode && (
              <div className="bg-blue-50 p-2 rounded-md border border-blue-100 animate-in fade-in slide-in-from-top-1 duration-200 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-blue-800 mb-1">QR Data (Auto if empty)</label>
                  <input
                    type="text"
                    name="qrCodeContent"
                    value={data.qrCodeContent}
                    onChange={handleChange}
                    placeholder="Leave empty for Product Info"
                    className="w-full px-2 py-1.5 border border-blue-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-800 mb-1">QR Size (px)</label>
                  <input
                    type="number"
                    name="qrCodeSize"
                    value={settings.qrCodeSize}
                    onChange={handleSettingChange}
                    className="w-full px-2 py-1.5 border border-blue-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-blue-800 mb-1">Foreground</label>
                    <div className="flex items-center space-x-2">
                       <input
                        type="color"
                        name="qrCodeFgColor"
                        value={settings.qrCodeFgColor}
                        onChange={handleSettingChange}
                        className="h-8 w-full p-0.5 border border-blue-200 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-blue-800 mb-1">Background</label>
                     <div className="flex items-center space-x-2">
                       <input
                        type="color"
                        name="qrCodeBgColor"
                        value={settings.qrCodeBgColor}
                        onChange={handleSettingChange}
                        className="h-8 w-full p-0.5 border border-blue-200 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>

      <div className="pt-6 mt-6 border-t border-gray-200 flex flex-col gap-2">
        <button
          onClick={onPrint}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded transition-colors shadow-lg"
        >
          <Printer size={20} />
          Print
        </button>
        
        <button
          onClick={handleDownloadClick}
          disabled={isDownloading}
          className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-bold py-3 px-4 rounded transition-colors shadow-lg"
        >
          {isDownloading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Generating PDF...
            </>
          ) : (
            <>
              <Download size={20} />
              Download PDF
            </>
          )}
        </button>
      </div>
    </div>
  );
};