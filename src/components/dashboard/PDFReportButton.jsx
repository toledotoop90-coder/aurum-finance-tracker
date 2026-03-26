import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { FileText, Loader2 } from 'lucide-react';

const PDFReportButton = () => {
    const [generating, setGenerating] = useState(false);

    const generateReport = async () => {
        setGenerating(true);
        try {
            // Seleccionamos el elemento principal del dashboard
            const element = document.getElementById('dashboard-content'); // Asegurarnos de añadir este ID en App.jsx

            if (!element) {
                alert('No se pudo encontrar el contenido para el reporte. Asegúrate de estar en el "Panorama General".');
                setGenerating(false);
                return;
            }

            const canvas = await html2canvas(element, {
                scale: 2, // Mejor calidad
                backgroundColor: '#0a0a0a', // Fondo oscuro
                logging: false
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });

            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`Aurum_Reporte_Ejecutivo_${new Date().toISOString().slice(0, 10)}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Hubo un error al generar el reporte.');
        } finally {
            setGenerating(false);
        }
    };

    return (
        <button
            onClick={generateReport}
            disabled={generating}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-aurum-gold to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-bold rounded-lg transition-all shadow-lg hover:shadow-aurum-gold/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
            {generating ? <Loader2 className="animate-spin" size={18} /> : <FileText size={18} />}
            {generating ? 'Generando...' : 'Reporte Ejecutivo PDF'}
        </button>
    );
};

export default PDFReportButton;
