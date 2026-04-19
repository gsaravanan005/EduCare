import QRCode from 'qrcode';

export const generateQRCode = async (data) => {
  try {
    // Generate QR code as a Data URL (base64)
    const qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(data));
    return qrCodeDataUrl;
  } catch (error) {
    console.error('Error generating QR code', error);
    return null;
  }
};
