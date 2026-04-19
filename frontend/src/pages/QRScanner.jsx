import React, { useState, useEffect, useRef } from 'react';
import { ScanLine, CheckCircle2, XCircle, Clock, Camera } from 'lucide-react';
import { Html5Qrcode } from "html5-qrcode";
import { gatepassService } from '../services/gatepassService';

const QRScanner = () => {
  const [scanResult, setScanResult] = useState(null); // 'valid', 'invalid', 'expired'
  const [passIdInput, setPassIdInput] = useState('');
  const [scannerMessage, setScannerMessage] = useState('');
  const [scannedPassData, setScannedPassData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);

  const handleScan = async (scannedId) => {
    const idToVerify = scannedId || passIdInput;
    if (!idToVerify) return;

    setIsLoading(true);
    setScanResult(null);
    setScannedPassData(null);
    try {
      const response = await gatepassService.verifyQR(idToVerify.trim(), !scannedId);
      setScanResult(response.status.toLowerCase());
      setScannerMessage(response.message || response.status);
      if (response.pass) setScannedPassData(response.pass);
    } catch (error) {
      setScanResult('invalid');
      setScannerMessage(error.response?.data?.message || 'Verification Error');
    } finally {
      setIsLoading(false);
      setPassIdInput('');
    }
  };

  const stopScanner = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
        setIsScanning(false);
      } catch (err) {
        console.error("Failed to stop scanner", err);
      }
    }
  };

  const startScanner = async () => {
    setCameraError(null);
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode("reader");
      }

      await html5QrCodeRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        (decodedText) => {
          handleScan(decodedText);
        },
        (errorMessage) => {
          // Ignore noise
        }
      );
      setIsScanning(true);
    } catch (err) {
      console.error("Camera start failed", err);
      setCameraError("Camera permission denied or not found.");
      setIsScanning(false);
    }
  };

  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch(err => console.error("Scanner cleanup failed", err));
      }
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent inline-block">Gate Pass Scanner</h1>
        <p className="text-slate-400 mt-2">Scan QR codes or enter Pass IDs manually to authorize student entries/exits.</p>
      </div>

      <div className="glass-card p-10 flex flex-col lg:flex-row items-center justify-center gap-12">
        {/* Verification Logic Container */}
        <div className="w-full lg:w-1/2 flex flex-col items-center">
          <div className="w-full max-w-sm aspect-square border-4 border-dashed border-purple-400/50 rounded-3xl flex items-center justify-center relative overflow-hidden bg-black/40 shadow-[0_0_40px_rgba(0,0,0,0.5)] group">
            {/* HTML5 QR Code Scanner Target */}
            <div id="reader" className={`w-full h-full object-cover transition-opacity duration-500 ${isScanning ? 'opacity-100' : 'opacity-0'}`}></div>
            
            {/* Initial Start Screen */}
            {!isScanning && !isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-20">
                <div className="w-20 h-20 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-6 shadow-lg shadow-purple-500/10">
                  <Camera size={40} className="text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Camera is Off</h3>
                <p className="text-sm text-slate-400 mb-8 max-w-[200px]">Enable scanner to automatically process gate passes.</p>
                <button 
                  onClick={startScanner}
                  className="px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-black text-xs tracking-widest uppercase shadow-lg shadow-purple-500/20 transition-all hover:-translate-y-1"
                >
                  Start Camera
                </button>
                {cameraError && <p className="mt-4 text-xs text-red-400 font-medium">Error: {cameraError}</p>}
              </div>
            )}

            {/* Scanning active indicators */}
            {isScanning && !isLoading && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                 <div className="w-64 h-64 border-2 border-cyan-400/30 rounded-2xl animate-pulse"></div>
                 <button 
                    onClick={stopScanner}
                    className="absolute bottom-6 pointer-events-auto px-6 py-2 bg-red-600/80 hover:bg-red-500 backdrop-blur-md text-white rounded-lg font-black text-[10px] tracking-widest uppercase shadow-lg transition-all"
                 >
                   Stop Camera
                 </button>
              </div>
            )}

            {isLoading && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-cyan-400 font-bold uppercase tracking-widest text-xs">Processing Pass...</p>
              </div>
            )}
          </div>
          
          <div className="mt-8 flex flex-col gap-4 w-full justify-center">
            <div className="flex gap-2">
              <input 
                 type="text" 
                 placeholder="Enter Pass ID (e.g. GP-A1B2C3)" 
                 className="input-field flex-grow text-lg font-mono tracking-widest text-center"
                 value={passIdInput}
                 onChange={(e) => setPassIdInput(e.target.value.toUpperCase())}
                 onKeyDown={(e) => e.key === 'Enter' && handleScan()}
              />
            </div>
            <button 
              onClick={handleScan}
              disabled={isLoading || !passIdInput}
              className="btn-primary py-3 text-lg"
            >
              {isLoading ? 'Verifying Student Pass...' : 'Verify Manual Entry'}
            </button>
          </div>
        </div>

        {/* Scan Results Display Screen */}
        <div className="w-full lg:w-1/2 flex flex-col self-stretch justify-center relative">
          {scanResult ? (
            <div className={`h-full w-full p-8 rounded-2xl flex flex-col items-center justify-center transition-all animate-fade-in border-2 relative overflow-hidden ${
              scanResult === 'valid' ? 'bg-green-900/30 border-green-500 shadow-[0_0_40px_rgba(34,197,94,0.3)]' : 
              scanResult === 'expired' ? 'bg-amber-900/30 border-amber-500 shadow-[0_0_40px_rgba(245,158,11,0.3)]' : 
              'bg-red-900/30 border-red-500 shadow-[0_0_40px_rgba(239,68,68,0.3)]'
            }`}>
              
              <div className={`absolute top-0 w-full h-full opacity-10 ${
                scanResult === 'valid' ? 'bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-400 to-transparent' : 
                'bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-400 to-transparent'
              }`}></div>

              <div className="z-10 flex flex-col items-center text-center">
                <div className={`p-4 rounded-full mb-4 ${
                  scanResult === 'valid' ? 'bg-green-500/20 text-green-400' : 
                  scanResult === 'expired' ? 'bg-amber-500/20 text-amber-400' : 
                  'bg-red-500/20 text-red-400'
                }`}>
                  {scanResult === 'valid' && <CheckCircle2 size={64} />}
                  {scanResult === 'expired' && <Clock size={64} />}
                  {scanResult === 'invalid' && <XCircle size={64} />}
                </div>

                <h2 className={`text-2xl font-black uppercase tracking-widest mb-2 ${
                  scanResult === 'valid' ? 'text-green-400' : 
                  scanResult === 'expired' ? 'text-amber-400' : 
                  'text-red-400'
                }`}>
                  {scannerMessage || `${scanResult} Pass`}
                </h2>

                {scannedPassData && scanResult === 'valid' && (
                  <div className="mt-6 p-5 w-full bg-slate-900/60 rounded-xl border border-white/10 text-left">
                    <p className="text-sm text-slate-400 font-bold uppercase tracking-wider mb-1">Pass Issued To</p>
                    <p className="text-xl text-white font-bold">{scannedPassData.student_id?.name || 'Unknown Student'}</p>
                    <p className="text-indigo-300 font-mono text-sm mt-1">{scannedPassData.passId}</p>
                    
                    <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-slate-400 uppercase">Reason</p>
                        <p className="text-sm text-white font-semibold">{scannedPassData.type}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 uppercase">Expiry</p>
                        <p className="text-sm text-white font-semibold">{new Date(scannedPassData.expiry_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
             <div className="h-full w-full min-h-[300px] border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center p-8 bg-black/20 text-slate-500">
                <ScanLine size={48} className="mb-4 opacity-30" />
                <h3 className="text-lg font-bold tracking-wide">WAITING FOR SCAN</h3>
                <p className="text-center text-sm mt-2 max-w-xs">System is ready. Present QR code to camera or enter ID manually.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
