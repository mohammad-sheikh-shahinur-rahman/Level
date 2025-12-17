export type PaperSizeKey = 'a4' | 'a3' | 'a5' | 'letter' | 'legal' | 'tabloid' | 'executive';

export interface LabelData {
  headerText: string; // New: Optional top header
  productName: string;
  priceText: string;
  extraText: string; // New: For ingredients or description
  importerLabel: string;
  importerName: string;
  address: string;
  phone: string;
  origin: string;
  qrCodeContent: string;
  mfgDate: string;
  mfgLabel: string; // New: Custom label for Mfg
  expDate: string;
  expLabel: string; // New: Custom label for Exp
  batchNumber: string;
  batchLabel: string; // New: Custom label for Batch
}

export interface LabelSettings {
  widthInch: number;
  heightInch: number;
  fontSize: number;
  metaFontSize: number; // New: Specific size for dates/batch
  showBorder: boolean;
  gapMm: number;
  showQrCode: boolean;
  qrCodeSize: number;
  qrCodeFgColor: string;
  qrCodeBgColor: string;
  textColor: string; // New
  textAlign: 'left' | 'center' | 'right'; // New
  paperType: PaperSizeKey;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  fontFamily: string;
}