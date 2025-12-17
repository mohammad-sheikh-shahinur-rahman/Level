import { LabelData, LabelSettings, PaperSizeKey } from './types';

export const PAPER_SIZES: Record<PaperSizeKey, { name: string; widthMm: number; heightMm: number }> = {
  a4: { name: 'A4 (210 x 297 mm)', widthMm: 210, heightMm: 297 },
  a3: { name: 'A3 (297 x 420 mm)', widthMm: 297, heightMm: 420 },
  a5: { name: 'A5 (148 x 210 mm)', widthMm: 148, heightMm: 210 },
  letter: { name: 'US Letter (8.5 x 11 in)', widthMm: 215.9, heightMm: 279.4 },
  legal: { name: 'US Legal (8.5 x 14 in)', widthMm: 215.9, heightMm: 355.6 },
  tabloid: { name: 'Tabloid (11 x 17 in)', widthMm: 279.4, heightMm: 431.8 },
  executive: { name: 'Executive (7.25 x 10.5 in)', widthMm: 184.15, heightMm: 266.7 },
};

export const AVAILABLE_FONTS = [
  { name: 'Inter (Default)', value: "'Inter', sans-serif" },
  { name: 'Roboto', value: "'Roboto', sans-serif" },
  { name: 'Open Sans', value: "'Open Sans', sans-serif" },
  { name: 'Lato', value: "'Lato', sans-serif" },
  { name: 'Oswald', value: "'Oswald', sans-serif" },
  { name: 'Courier New', value: "'Courier New', monospace" },
  { name: 'Times New Roman', value: "'Times New Roman', serif" },
];

export const DEFAULT_LABEL_DATA: LabelData = {
  headerText: "",
  productName: "DEXE Black Hair\nShampoo",
  priceText: "MRP. 700 BDT",
  extraText: "",
  importerLabel: "Imported By:",
  importerName: "LabelMark International",
  address: "Dhaka, Bangladesh",
  phone: "Tel : 02 8959915",
  origin: "Made By United Kingdom (UK)",
  qrCodeContent: "",
  mfgDate: "",
  mfgLabel: "Mfg:",
  expDate: "",
  expLabel: "Exp:",
  batchNumber: "",
  batchLabel: "Batch:"
};

export const DEFAULT_SETTINGS: LabelSettings = {
  widthInch: 1.5,
  heightInch: 1.5,
  fontSize: 7, // Reduced to 7px
  metaFontSize: 6, // Reduced to 6px
  showBorder: true,
  gapMm: 2,
  showQrCode: false,
  qrCodeSize: 42, // Reduced size to save space
  qrCodeFgColor: '#000000',
  qrCodeBgColor: '#ffffff',
  textColor: '#000000',
  textAlign: 'left',
  paperType: 'a4',
  marginTop: 3.5, // Slightly optimized margin
  marginBottom: 3.5, 
  marginLeft: 2.5,
  marginRight: 2.5,
  fontFamily: "'Inter', sans-serif",
};