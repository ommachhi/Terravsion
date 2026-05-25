import React, { useRef, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Button } from '../UI/Button';
import { Card, CardBody, CardHeader } from '../UI/Card';

interface AISummaryProps {
  summary: string;
  findings: string[];
  confidenceScore?: number;
}

export const AISummary: React.FC<AISummaryProps> = ({
  summary,
  findings,
  confidenceScore = 0.92,
}) => {
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `${summary}\n\nKey Findings:\n${findings.map((finding) => `- ${finding}`).join('\n')}`
    );
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) {
      return;
    }

    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: '#1a1f2e',
      });
      const imageData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height],
      });
      pdf.addImage(imageData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save('terravision-ai-report.pdf');
    } catch (error) {
      console.error('Error generating PDF', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card className="rounded-2xl border-[#2d3748] bg-[#1a1f2e]">
      <div ref={reportRef} className="bg-[#1a1f2e]">
        <CardHeader className="flex items-center justify-between">
          <h3 className="font-semibold text-white">AI-Powered Analysis</h3>
          <div className="rounded-full border border-green-500/30 bg-green-500/20 px-2 py-1 text-xs font-bold text-green-400">
            Confidence: {(confidenceScore * 100).toFixed(0)}%
          </div>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-white/80">Analysis Summary</h4>
            <p className="text-sm leading-relaxed text-white/70">{summary}</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium text-white/80">Key Findings</h4>
            <ul className="space-y-1.5">
              {findings.map((finding, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-white/70">
                  <span className="mt-0.5 flex-shrink-0 text-green-400">•</span>
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardBody>
      </div>

      <div className="flex gap-2 border-t border-white/10 p-4">
        <Button
          size="sm"
          variant="ghost"
          icon={copied ? <Check size={16} /> : <Copy size={16} />}
          onClick={handleCopy}
          className="flex-1 justify-center"
        >
          {copied ? 'Copied' : 'Copy'}
        </Button>
        <Button
          size="sm"
          variant="primary"
          icon={<Download size={16} />}
          onClick={handleExportPDF}
          className="flex-1 justify-center"
          isLoading={isExporting}
        >
          Export PDF
        </Button>
      </div>
    </Card>
  );
};
