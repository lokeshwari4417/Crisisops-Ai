import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

export function generateScenarioPDF({
  scenario,
  allocationSummary,
  checklistStats,
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const isFlood = scenario.type === 'flood';
  const score = isFlood ? scenario.results?.riskScore : scenario.results?.impactScore;
  const catLabel = scenario.results?.category?.label || 'N/A';

  // Header Banner
  doc.setFillColor(23, 59, 103); // #173B67
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('CRISISOPS AI — EMERGENCY SIMULATION REPORT', 14, 13);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Generated: ${format(new Date(), 'MMM d, yyyy HH:mm')}  |  Educational Preparedness Platform`,
    14,
    21
  );

  let y = 38;
  doc.setTextColor(23, 43, 77);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`Scenario: ${scenario.name}`, 14, y);
  y += 7;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Disaster Type: ${scenario.type.toUpperCase()}   |   Risk Score: ${score}/100 (${catLabel})`,
    14,
    y
  );
  y += 8;

  // Input Parameters Table
  const inputRows = Object.entries(scenario.inputs || {})
    .filter(([k]) => k !== 'name')
    .map(([k, v]) => [k.replace(/([A-Z])/g, ' $1').trim(), String(v)]);

  autoTable(doc, {
    startY: y,
    head: [['Input Parameter', 'Value']],
    body: inputRows,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 9 },
  });

  y = doc.lastAutoTable.finalY + 8;

  // Exposure & Assumptions
  const exposed = isFlood
    ? scenario.results?.estimatedExposedPopulation
    : scenario.results?.estimatedAffectedPopulation;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Exposure Estimate & Assumptions', 14, y);
  y += 5;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Estimated Exposed Population: ${(exposed || 0).toLocaleString()}`, 14, y);
  y += 5;
  (scenario.results?.assumptions || []).forEach((a) => {
    const lines = doc.splitTextToSize(`• ${a}`, pageWidth - 28);
    doc.text(lines, 14, y);
    y += lines.length * 4.5;
  });

  y += 4;

  // Resource Allocation Table
  if (allocationSummary && allocationSummary.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [['Resource', 'Stock', 'Demand', 'Allocated', 'Shortage', 'Fulfilled']],
      body: allocationSummary.map((r) => [
        r.name,
        r.initial,
        r.demand,
        r.allocated,
        r.shortage,
        `${r.fulfillmentPct}%`,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [13, 148, 136] },
      styles: { fontSize: 8.5 },
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  // Checklist & Recommendations
  if (y > 245) {
    doc.addPage();
    y = 20;
  }

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `Preparedness Checklist Completion: ${checklistStats.completed}/${checklistStats.total} (${checklistStats.pct}%)`,
    14,
    y
  );
  y += 7;

  doc.text('Preparedness Recommendations:', 14, y);
  y += 5;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  (scenario.results?.actions || []).forEach((act) => {
    const lines = doc.splitTextToSize(`• ${act}`, pageWidth - 28);
    doc.text(lines, 14, y);
    y += lines.length * 4.5;
  });

  // Disclaimer
  y += 6;
  if (y > 265) {
    doc.addPage();
    y = 20;
  }
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  const disc =
    'EDUCATIONAL DISCLAIMER: CrisisOps AI uses simplified rule-based mathematical models for educational preparedness planning. It does not use live government telemetry or predict actual structural damage or official disaster warnings.';
  doc.text(doc.splitTextToSize(disc, pageWidth - 28), 14, y);

  // Page numbers
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 28, 290);
  }

  const safeName = scenario.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  doc.save(`CrisisOps_Report_${safeName}.pdf`);
}
