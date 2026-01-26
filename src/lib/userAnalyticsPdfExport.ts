import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { format } from 'date-fns';
import { ptBR, es, enUS } from 'date-fns/locale';
import i18n from '@/i18n';

export interface UserAnalyticsReportData {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  activeLastWeek: number;
  activeLastMonth: number;
  neverLoggedIn: number;
  newThisMonth: number;
  growthRate: number;
  roleDistribution: Array<{ name: string; role: string; value: number; percentage: number }>;
  statusDistribution: Array<{ name: string; value: number; percentage: number }>;
  monthlyGrowth: Array<{ month: string; newUsers: number; totalUsers: number }>;
  generatedAt: Date;
}

const getDateLocale = () => {
  const lang = i18n.language;
  if (lang.startsWith('pt')) return ptBR;
  if (lang.startsWith('es')) return es;
  return enUS;
};

const getTranslation = (key: string): string => {
  return i18n.t(key) || key;
};

// Generate SVG donut chart for PDF
function generateDonutChartSVG(
  data: Array<{ name: string; value: number; color: string }>,
  size: number = 120
): string {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size/2}" cy="${size/2}" r="${size/2 - 10}" fill="none" stroke="#e5e7eb" stroke-width="20"/>
    </svg>`;
  }

  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 15;
  const innerRadius = radius * 0.6;
  
  let currentAngle = -90;
  let paths = '';

  data.forEach(item => {
    if (item.value === 0) return;
    
    const percentage = item.value / total;
    const angle = percentage * 360;
    const endAngle = currentAngle + angle;
    
    const startRad = (currentAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    
    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);
    const x3 = cx + innerRadius * Math.cos(endRad);
    const y3 = cy + innerRadius * Math.sin(endRad);
    const x4 = cx + innerRadius * Math.cos(startRad);
    const y4 = cy + innerRadius * Math.sin(startRad);
    
    const largeArc = angle > 180 ? 1 : 0;
    
    paths += `<path d="M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z" fill="${item.color}"/>`;
    
    currentAngle = endAngle;
  });

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${paths}</svg>`;
}

// Generate SVG bar chart for PDF
function generateBarChartSVG(
  data: Array<{ label: string; value1: number; value2: number }>,
  width: number = 400,
  height: number = 200,
  color1: string = '#3b82f6',
  color2: string = '#22c55e'
): string {
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  
  const maxValue = Math.max(...data.flatMap(d => [d.value1, d.value2]), 1);
  const barWidth = (chartWidth / data.length) * 0.35;
  const gap = (chartWidth / data.length) * 0.15;

  let bars = '';
  let labels = '';
  
  data.forEach((item, index) => {
    const x = padding.left + (index * chartWidth / data.length) + gap;
    const height1 = (item.value1 / maxValue) * chartHeight;
    const height2 = (item.value2 / maxValue) * chartHeight;
    
    bars += `<rect x="${x}" y="${padding.top + chartHeight - height1}" width="${barWidth}" height="${height1}" fill="${color1}" rx="2"/>`;
    bars += `<rect x="${x + barWidth + 2}" y="${padding.top + chartHeight - height2}" width="${barWidth}" height="${height2}" fill="${color2}" rx="2"/>`;
    
    labels += `<text x="${x + barWidth}" y="${height - 10}" text-anchor="middle" font-size="10" fill="#6b7280">${item.label}</text>`;
  });

  // Y-axis
  const yAxisSteps = 5;
  let yAxis = '';
  for (let i = 0; i <= yAxisSteps; i++) {
    const value = Math.round((maxValue / yAxisSteps) * i);
    const y = padding.top + chartHeight - (i * chartHeight / yAxisSteps);
    yAxis += `<text x="${padding.left - 10}" y="${y + 4}" text-anchor="end" font-size="10" fill="#6b7280">${value}</text>`;
    yAxis += `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="#e5e7eb" stroke-dasharray="3,3"/>`;
  }

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    ${yAxis}
    ${bars}
    ${labels}
  </svg>`;
}

export async function generateUserAnalyticsPDF(
  data: UserAnalyticsReportData,
  chartsContainerRef?: HTMLElement | null
): Promise<void> {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let yPos = margin;

  const dateLocale = getDateLocale();
  const generatedDate = format(data.generatedAt, 'PPpp', { locale: dateLocale });

  // Colors
  const primaryColor: [number, number, number] = [59, 130, 246]; // Blue
  const successColor: [number, number, number] = [34, 197, 94]; // Green
  const dangerColor: [number, number, number] = [239, 68, 68]; // Red
  const textColor: [number, number, number] = [17, 24, 39];
  const mutedColor: [number, number, number] = [107, 114, 128];
  const bgColor: [number, number, number] = [249, 250, 251];

  // Header
  pdf.setFillColor(...primaryColor);
  pdf.rect(0, 0, pageWidth, 35, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text(getTranslation('admin.userManagement.analytics.pdfTitle'), margin, 20);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`${getTranslation('admin.userManagement.analytics.generatedAt')}: ${generatedDate}`, margin, 28);
  
  yPos = 45;

  // Summary Section
  pdf.setTextColor(...textColor);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text(getTranslation('admin.userManagement.analytics.summary'), margin, yPos);
  yPos += 8;

  // Summary Cards (2x2 grid)
  const cardWidth = (contentWidth - 5) / 2;
  const cardHeight = 25;
  
  const summaryCards = [
    { 
      label: getTranslation('admin.userManagement.analytics.totalUsers'), 
      value: data.totalUsers.toString(),
      color: primaryColor 
    },
    { 
      label: getTranslation('admin.userManagement.statusActive'), 
      value: data.activeUsers.toString(),
      color: successColor 
    },
    { 
      label: getTranslation('admin.userManagement.analytics.activeWeek'), 
      value: data.activeLastWeek.toString(),
      color: primaryColor 
    },
    { 
      label: getTranslation('admin.userManagement.analytics.activeMonth'), 
      value: data.activeLastMonth.toString(),
      color: successColor 
    },
  ];

  summaryCards.forEach((card, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + col * (cardWidth + 5);
    const y = yPos + row * (cardHeight + 5);

    // Card background
    pdf.setFillColor(...bgColor);
    pdf.roundedRect(x, y, cardWidth, cardHeight, 3, 3, 'F');

    // Card border accent
    pdf.setFillColor(...card.color);
    pdf.rect(x, y, 3, cardHeight, 'F');

    // Card content
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...mutedColor);
    pdf.text(card.label, x + 8, y + 10);

    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...textColor);
    pdf.text(card.value, x + 8, y + 20);
  });

  yPos += (cardHeight + 5) * 2 + 10;

  // Growth Metrics
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...textColor);
  pdf.text(getTranslation('admin.userManagement.analytics.growthMetrics'), margin, yPos);
  yPos += 8;

  const growthCards = [
    { 
      label: getTranslation('admin.userManagement.analytics.newThisMonth'), 
      value: data.newThisMonth.toString(),
      subtext: data.growthRate !== 0 ? `${data.growthRate > 0 ? '+' : ''}${data.growthRate}% ${getTranslation('admin.userManagement.analytics.vsLastMonth')}` : null,
      subtextColor: data.growthRate >= 0 ? successColor : dangerColor
    },
    { 
      label: getTranslation('admin.userManagement.analytics.neverLogged'), 
      value: data.neverLoggedIn.toString(),
      subtext: null,
      subtextColor: mutedColor
    },
  ];

  growthCards.forEach((card, index) => {
    const x = margin + index * (cardWidth + 5);
    
    pdf.setFillColor(...bgColor);
    pdf.roundedRect(x, yPos, cardWidth, cardHeight + 5, 3, 3, 'F');

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...mutedColor);
    pdf.text(card.label, x + 8, yPos + 10);

    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...textColor);
    pdf.text(card.value, x + 8, yPos + 20);

    if (card.subtext) {
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(...card.subtextColor);
      pdf.text(card.subtext, x + 8, yPos + 27);
    }
  });

  yPos += cardHeight + 15;

  // Distribution Section
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...textColor);
  pdf.text(getTranslation('admin.userManagement.analytics.distribution'), margin, yPos);
  yPos += 10;

  // Role Distribution
  const roleColors: Record<string, string> = {
    admin: '#ef4444',
    moderator: '#f59e0b',
    user: '#3b82f6',
  };

  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text(getTranslation('admin.userManagement.analytics.roleDistribution'), margin, yPos);
  yPos += 6;

  data.roleDistribution.forEach((item, index) => {
    const barWidth = (item.percentage / 100) * (contentWidth - 60);
    const color = roleColors[item.role] || '#6b7280';
    const rgb = hexToRgb(color);

    pdf.setFillColor(rgb.r, rgb.g, rgb.b);
    pdf.roundedRect(margin, yPos, Math.max(barWidth, 2), 8, 2, 2, 'F');

    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...textColor);
    pdf.text(`${item.name}: ${item.value} (${item.percentage}%)`, margin + Math.max(barWidth, 2) + 5, yPos + 6);
    
    yPos += 12;
  });

  yPos += 5;

  // Status Distribution
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text(getTranslation('admin.userManagement.analytics.statusDistribution'), margin, yPos);
  yPos += 6;

  const statusColors: Record<string, [number, number, number]> = {
    active: successColor,
    inactive: mutedColor,
  };

  data.statusDistribution.forEach((item) => {
    const barWidth = (item.percentage / 100) * (contentWidth - 60);
    const color = item.name.toLowerCase().includes('ativo') || item.name.toLowerCase().includes('active') 
      ? statusColors.active 
      : statusColors.inactive;

    pdf.setFillColor(...color);
    pdf.roundedRect(margin, yPos, Math.max(barWidth, 2), 8, 2, 2, 'F');

    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...textColor);
    pdf.text(`${item.name}: ${item.value} (${item.percentage}%)`, margin + Math.max(barWidth, 2) + 5, yPos + 6);
    
    yPos += 12;
  });

  yPos += 10;

  // Monthly Growth Table
  if (yPos > pageHeight - 80) {
    pdf.addPage();
    yPos = margin;
  }

  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...textColor);
  pdf.text(getTranslation('admin.userManagement.analytics.monthlyGrowth'), margin, yPos);
  yPos += 8;

  // Table header
  const colWidths = [contentWidth * 0.4, contentWidth * 0.3, contentWidth * 0.3];
  pdf.setFillColor(...bgColor);
  pdf.rect(margin, yPos, contentWidth, 10, 'F');
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...textColor);
  pdf.text(getTranslation('common.month'), margin + 5, yPos + 7);
  pdf.text(getTranslation('admin.userManagement.analytics.newUsers'), margin + colWidths[0] + 5, yPos + 7);
  pdf.text(getTranslation('admin.userManagement.analytics.totalUsers'), margin + colWidths[0] + colWidths[1] + 5, yPos + 7);
  yPos += 12;

  // Table rows
  pdf.setFont('helvetica', 'normal');
  data.monthlyGrowth.forEach((row, index) => {
    if (index % 2 === 0) {
      pdf.setFillColor(255, 255, 255);
    } else {
      pdf.setFillColor(...bgColor);
    }
    pdf.rect(margin, yPos - 2, contentWidth, 10, 'F');

    pdf.setTextColor(...textColor);
    pdf.text(row.month, margin + 5, yPos + 5);
    pdf.text(row.newUsers.toString(), margin + colWidths[0] + 5, yPos + 5);
    pdf.text(row.totalUsers.toString(), margin + colWidths[0] + colWidths[1] + 5, yPos + 5);
    yPos += 10;
  });

  // If charts container provided, capture and add to PDF
  if (chartsContainerRef) {
    try {
      pdf.addPage();
      yPos = margin;

      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...textColor);
      pdf.text(getTranslation('admin.userManagement.analytics.chartsSection'), margin, yPos);
      yPos += 10;

      const canvas = await html2canvas(chartsContainerRef, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = contentWidth;
      const imgHeight = (canvas.height / canvas.width) * imgWidth;

      // Handle multi-page charts
      let remainingHeight = imgHeight;
      let sourceY = 0;
      
      while (remainingHeight > 0) {
        const availableHeight = pageHeight - yPos - margin;
        const heightToDraw = Math.min(remainingHeight, availableHeight);
        
        pdf.addImage(
          imgData, 
          'PNG', 
          margin, 
          yPos, 
          imgWidth, 
          imgHeight,
          undefined,
          'FAST'
        );

        remainingHeight -= heightToDraw;
        
        if (remainingHeight > 0) {
          pdf.addPage();
          yPos = margin;
        }
      }
    } catch (error) {
      console.error('Error capturing charts for PDF:', error);
    }
  }

  // Footer on last page
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...mutedColor);
    pdf.text(
      `${getTranslation('common.page')} ${i} ${getTranslation('common.of')} ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  // Download
  const filename = `user-analytics-report-${format(data.generatedAt, 'yyyy-MM-dd')}.pdf`;
  pdf.save(filename);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 107, g: 114, b: 128 };
}
