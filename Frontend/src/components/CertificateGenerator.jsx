import React, { useRef, useState } from 'react';
import { Download, Award, Calendar, CheckCircle, Recycle, FileText, Image } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const CertificateGenerator = ({ completedRequests, onClose }) => {
  const { user } = useAuth();
  const certificateRef = useRef();
  const [isGenerating, setIsGenerating] = useState(false);

  const downloadAsPDF = async () => {
    setIsGenerating(true);
    const element = certificateRef.current;

    try {
      // Wait for rendering to complete
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Generate canvas with reliable settings
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: true,
        onclone: (clonedDoc) => {
          // Ensure styles are preserved
          const clonedElement = clonedDoc.querySelector('.certificate');
          if (clonedElement) {
            clonedElement.style.width = '800px';
            clonedElement.style.height = '600px';
          }
        }
      });

      // Check if canvas was created successfully
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('Failed to generate canvas from certificate');
      }

      // Create PDF in portrait orientation exactly as you requested
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // A4 portrait dimensions in mm
      const pdfWidth = 210;
      const pdfHeight = 297;

      // Certificate should be landscape (like preview) centered in portrait PDF
      // Use generous size for good visibility while maintaining aspect ratio
      const certWidth = 200; // Almost full width for better alignment
      const certHeight = 140; // Maintain 4:3 ratio (800:600)

      // Perfect mathematical center - exactly what you asked for
      const x = (pdfWidth - certWidth) / 2;   // 20mm from left
      const y = (pdfHeight - certHeight) / 2; // 84.75mm from top

      // Convert canvas to image and add to PDF
      const imgData = canvas.toDataURL('image/png', 1.0);
      pdf.addImage(imgData, 'PNG', x, y, certWidth, certHeight);

      // Download PDF
      const fileName = `E-Waste-Certificate-${user?.name?.replace(/\s+/g, '-') || 'User'}-${Date.now()}.pdf`;
      pdf.save(fileName);

    } catch (error) {
      console.error('Error generating PDF:', error);
      console.error('Error details:', error.message);
      alert('Error generating PDF: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };


  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const certificateNumber = `EWM-${user?.id}-${Date.now().toString().slice(-6)}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-7xl w-full max-h-[95vh] overflow-auto shadow-2xl">
        {/* Header Controls */}
        <div className="flex justify-between items-center p-4 border-b bg-gray-50">
          <h2 className="text-xl font-bold text-gray-900">Environmental Achievement Certificate</h2>
          <div className="flex space-x-2">
            <button
              onClick={downloadAsPDF}
              disabled={isGenerating}
              className="flex items-center space-x-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {isGenerating ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <FileText className="h-4 w-4" />
              )}
              <span>Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-xl font-bold px-3 py-1"
            >
              ×
            </button>
          </div>
        </div>

        {/* Certificate Display Container */}
        <div className="p-6 bg-gray-100 flex justify-center">
          <div className="bg-white p-4 rounded-lg shadow-lg" style={{ transform: 'scale(0.9)', transformOrigin: 'center' }}>
            {/* Certificate Content - Landscape Layout */}
            <div
              ref={certificateRef}
              className="certificate bg-white relative"
              style={{ width: '800px', height: '600px', padding: '0' }}
            >
              {/* Decorative Border */}
              <div style={{ position: 'absolute', top: '10px', left: '10px', right: '10px', bottom: '10px', border: '3px solid #059669', borderRadius: '8px' }}>
                <div style={{ position: 'absolute', top: '8px', left: '8px', right: '8px', bottom: '8px', border: '1px solid #10b981', borderRadius: '6px' }}></div>
              </div>

              {/* Certificate Content */}
              <div className="relative z-10 h-full" style={{ padding: '30px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}>
                    <div style={{ backgroundColor: '#059669', borderRadius: '50%', padding: '10px', marginRight: '12px' }}>
                      <Recycle style={{ height: '32px', width: '32px', color: 'white' }} />
                    </div>
                    <div>
                      <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#065f46', letterSpacing: '1px', margin: '0', lineHeight: '1.2' }}>E-WASTE MANAGEMENT PORTAL</h1>
                      <p style={{ fontSize: '14px', color: '#6b7280', fontStyle: 'italic', margin: '2px 0 0 0' }}>Environmental Stewardship Program</p>
                    </div>
                  </div>
                </div>

                {/* Main Content */}
                <div style={{ textAlign: 'center', flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ marginBottom: '15px' }}>
                    <Award style={{ height: '40px', width: '40px', color: '#eab308', margin: '0 auto 8px auto', display: 'block' }} />
                    <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: '0 0 6px 0', letterSpacing: '1.5px' }}>CERTIFICATE OF ACHIEVEMENT</h2>
                    <p style={{ fontSize: '14px', color: '#6b7280', fontWeight: '500', margin: '0' }}>Environmental Excellence Award</p>
                  </div>

                  <div style={{ marginBottom: '15px' }}>
                    <p style={{ fontSize: '16px', color: '#374151', margin: '0 0 12px 0', fontWeight: '500' }}>This is to certify that</p>

                    <h3 style={{ fontSize: '36px', fontWeight: 'bold', color: '#065f46', margin: '0 0 8px 0', letterSpacing: '1px' }}>
                      {user?.name || user?.fullName || `${user?.firstName} ${user?.lastName}` || 'Valued User'}
                    </h3>
                    <div style={{ width: '200px', height: '3px', backgroundColor: '#4ade80', margin: '0 auto 12px auto' }}></div>

                    <p style={{ fontSize: '16px', color: '#374151', margin: '0 0 8px 0', lineHeight: '1.5', textAlign: 'center' }}>
                      has successfully completed <span style={{ fontWeight: 'bold', color: '#059669', fontSize: '18px' }}>{completedRequests}</span> e-waste disposal requests
                    </p>

                    <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 12px 0', lineHeight: '1.5', maxWidth: '500px', marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
                      demonstrating exceptional commitment to environmental protection and sustainable waste management practices
                    </p>
                  </div>

                  <p style={{ fontSize: '14px', color: '#374151', fontStyle: 'italic', fontWeight: '500', margin: '0', textAlign: 'center' }}>
                    "Contributing to a cleaner, greener future through responsible e-waste management"
                  </p>
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginTop: '20px' }}>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ width: '140px', borderTop: '2px solid #4b5563', paddingTop: '6px', marginBottom: '3px' }}>
                      <p style={{ fontWeight: 'bold', fontSize: '12px', color: '#1f2937', margin: '0' }}>Certificate Authority</p>
                      <p style={{ fontSize: '10px', color: '#6b7280', margin: '0' }}>E-Waste Management Portal</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', fontSize: '10px', color: '#6b7280' }}>
                      <Calendar style={{ height: '10px', width: '10px', marginRight: '3px' }} />
                      <span>Issued: {currentDate}</span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div style={{ backgroundColor: '#059669', color: 'white', padding: '6px 12px', borderRadius: '6px', marginBottom: '6px' }}>
                      <p style={{ fontSize: '10px', fontWeight: 'bold', margin: '0' }}>Certificate No.</p>
                      <p style={{ fontSize: '12px', fontFamily: 'monospace', margin: '0' }}>{certificateNumber}</p>
                    </div>
                    <p style={{ fontSize: '10px', color: '#6b7280', margin: '0' }}>Digitally Generated Certificate</p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ width: '140px', borderTop: '2px solid #4b5563', paddingTop: '6px', marginBottom: '3px' }}>
                      <p style={{ fontWeight: 'bold', fontSize: '12px', color: '#1f2937', margin: '0' }}>Program Director</p>
                      <p style={{ fontSize: '10px', color: '#6b7280', margin: '0' }}>Environmental Services</p>
                    </div>
                    <div style={{ fontSize: '10px', color: '#6b7280' }}>
                      <p style={{ margin: '0' }}>Valid Certificate</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateGenerator;
