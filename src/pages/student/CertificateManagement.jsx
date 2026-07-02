import React from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useAuth } from '../../context/AuthContext';

export default function StudentCertificateManagement() {
  const { currentUser } = useAuth();

  const handleDownload = async (cert) => {
    const element = document.getElementById(`cert-${cert.id}`);
    if (!element) return;

    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    
    // Create PDF with landscape orientation
    const pdf = new jsPDF('l', 'px', [canvas.width / 2, canvas.height / 2]);
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
    pdf.save(`Certificate_${cert.courseName}.pdf`);
  };

  return (
    <div className="page-content">
      <h1>My Certificates 🏆</h1>
      {currentUser?.certificates.map(cert => (
        <div key={cert.id} style={{ marginBottom: '2rem' }}>
          {/* This is the visual template to be converted to PDF */}
          <div id={`cert-${cert.id}`} className="certificate-wrapper" style={{ padding: '20px', border: '5px solid gold' }}>
            <h2>Certificate of Completion</h2>
            <p>This certifies that <strong>{currentUser.name}</strong></p>
            <p>successfully completed <strong>{cert.courseName}</strong></p>
          </div>
          
          <button onClick={() => handleDownload(cert)} className="btn btn-primary">
            ⬇️ Download PDF
          </button>
        </div>
      ))}
    </div>
  );
}