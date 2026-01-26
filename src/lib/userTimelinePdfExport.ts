import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { ptBR, es, enUS } from 'date-fns/locale';
import i18n from '@/i18n';

export interface TimelineEvent {
  id: string;
  action_type: string;
  details: Record<string, unknown>;
  performed_by: string;
  performed_at: string;
  performer_name?: string;
}

export interface TimelineExportData {
  events: TimelineEvent[];
  userName: string;
  userEmail?: string;
  generatedAt: Date;
  filters: {
    eventType: string;
    period: string;
    startDate?: Date;
    endDate?: Date;
  };
}

const getDateLocale = () => {
  const lang = i18n.language;
  if (lang.startsWith('pt')) return ptBR;
  if (lang.startsWith('es')) return es;
  return enUS;
};

const t = (key: string): string => {
  return i18n.t(key) || key;
};

const formatActionType = (actionType: string): string => {
  const key = `admin.userManagement.timeline.actions.${actionType}`;
  const translated = i18n.t(key);
  return translated !== key ? translated : actionType.replace(/_/g, ' ');
};

const formatDetails = (details: Record<string, unknown>): string[] => {
  const lines: string[] = [];

  if (details.changes && typeof details.changes === 'object') {
    const changesObj = details.changes as Record<string, { from: unknown; to: unknown }>;
    Object.entries(changesObj).forEach(([field, change]) => {
      if (change && typeof change === 'object' && 'from' in change && 'to' in change) {
        const fieldLabel = i18n.t(`admin.userManagement.timeline.fields.${field}`, { defaultValue: field });
        lines.push(`${fieldLabel}: ${String(change.from || '-')} → ${String(change.to || '-')}`);
      }
    });
  }

  if (details.email) {
    lines.push(`${t('admin.userManagement.timeline.fields.email')}: ${String(details.email)}`);
  }

  if (details.role) {
    lines.push(`${t('admin.userManagement.timeline.fields.role')}: ${String(details.role)}`);
  }

  if (details.display_name) {
    lines.push(`${t('admin.userManagement.timeline.fields.display_name')}: ${String(details.display_name)}`);
  }

  if (details.organization) {
    lines.push(`${t('admin.userManagement.timeline.fields.organization')}: ${String(details.organization)}`);
  }

  if (details.method) {
    lines.push(`${t('admin.userManagement.timeline.fields.method')}: ${String(details.method)}`);
  }

  return lines;
};

export async function generateTimelinePDF(data: TimelineExportData): Promise<void> {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let yPos = margin;

  const dateLocale = getDateLocale();
  const generatedDate = format(data.generatedAt, 'PPpp', { locale: dateLocale });

  // Colors
  const primaryColor: [number, number, number] = [59, 130, 246];
  const successColor: [number, number, number] = [34, 197, 94];
  const destructiveColor: [number, number, number] = [239, 68, 68];
  const warningColor: [number, number, number] = [245, 158, 11];
  const textColor: [number, number, number] = [17, 24, 39];
  const mutedColor: [number, number, number] = [107, 114, 128];
  const bgColor: [number, number, number] = [249, 250, 251];

  const getActionColor = (actionType: string): [number, number, number] => {
    switch (actionType) {
      case 'create_user':
      case 'activate':
        return successColor;
      case 'deactivate':
        return destructiveColor;
      case 'role_change':
      case 'password_reset':
        return warningColor;
      case 'update_user':
        return primaryColor;
      default:
        return mutedColor;
    }
  };

  // Header
  pdf.setFillColor(...primaryColor);
  pdf.rect(0, 0, pageWidth, 40, 'F');

  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.text(t('admin.userManagement.timeline.pdf.title'), margin, 18);

  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text(data.userName, margin, 28);

  pdf.setFontSize(9);
  pdf.text(`${t('admin.userManagement.analytics.generatedAt')}: ${generatedDate}`, margin, 35);

  yPos = 50;

  // Filters Applied Section
  pdf.setTextColor(...textColor);
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text(t('admin.userManagement.timeline.pdf.filtersApplied'), margin, yPos);
  yPos += 7;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...mutedColor);

  const filterLines: string[] = [];

  if (data.filters.eventType !== 'all') {
    filterLines.push(`${t('admin.userManagement.timeline.filters.eventType')}: ${t(`admin.userManagement.timeline.filters.types.${data.filters.eventType}`)}`);
  }

  if (data.filters.period !== 'all') {
    if (data.filters.period === 'custom' && (data.filters.startDate || data.filters.endDate)) {
      const start = data.filters.startDate ? format(data.filters.startDate, 'PP', { locale: dateLocale }) : '-';
      const end = data.filters.endDate ? format(data.filters.endDate, 'PP', { locale: dateLocale }) : '-';
      filterLines.push(`${t('admin.userManagement.timeline.filters.period')}: ${start} - ${end}`);
    } else {
      filterLines.push(`${t('admin.userManagement.timeline.filters.period')}: ${t(`admin.userManagement.timeline.filters.periods.${data.filters.period}`)}`);
    }
  }

  if (filterLines.length === 0) {
    filterLines.push(t('admin.userManagement.timeline.pdf.noFilters'));
  }

  filterLines.forEach(line => {
    pdf.text(line, margin, yPos);
    yPos += 5;
  });

  yPos += 5;

  // Summary
  pdf.setFillColor(...bgColor);
  pdf.roundedRect(margin, yPos, contentWidth, 15, 3, 3, 'F');

  pdf.setTextColor(...textColor);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`${t('admin.userManagement.timeline.pdf.totalEvents')}: ${data.events.length}`, margin + 5, yPos + 10);

  yPos += 22;

  // Events List
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...textColor);
  pdf.text(t('admin.userManagement.timeline.pdf.eventsList'), margin, yPos);
  yPos += 8;

  // Render each event
  data.events.forEach((event, index) => {
    // Check if we need a new page
    if (yPos > pageHeight - 40) {
      pdf.addPage();
      yPos = margin;
    }

    const eventDate = format(new Date(event.performed_at), 'Pp', { locale: dateLocale });
    const actionColor = getActionColor(event.action_type);
    const details = formatDetails(event.details);

    // Event card background
    const cardHeight = 25 + (details.length * 5);
    pdf.setFillColor(...bgColor);
    pdf.roundedRect(margin, yPos, contentWidth, cardHeight, 2, 2, 'F');

    // Color indicator
    pdf.setFillColor(...actionColor);
    pdf.rect(margin, yPos, 3, cardHeight, 'F');

    // Event number
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...mutedColor);
    pdf.text(`#${index + 1}`, margin + 8, yPos + 6);

    // Action type
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...textColor);
    pdf.text(formatActionType(event.action_type), margin + 20, yPos + 6);

    // Date and performer
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...mutedColor);
    pdf.text(`${eventDate} • ${event.performer_name || t('admin.userManagement.timeline.unknownUser')}`, margin + 8, yPos + 13);

    // Details
    if (details.length > 0) {
      pdf.setFontSize(8);
      pdf.setTextColor(...textColor);
      let detailY = yPos + 20;
      details.forEach(detail => {
        pdf.text(`• ${detail}`, margin + 8, detailY);
        detailY += 5;
      });
    }

    yPos += cardHeight + 5;
  });

  // No events message
  if (data.events.length === 0) {
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'italic');
    pdf.setTextColor(...mutedColor);
    pdf.text(t('admin.userManagement.timeline.pdf.noEvents'), margin, yPos);
  }

  // Footer on all pages
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...mutedColor);
    pdf.text(
      `${t('common.page')} ${i} ${t('common.of')} ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );

    // Compliance footer
    pdf.setFontSize(7);
    pdf.text(
      t('admin.userManagement.timeline.pdf.complianceNote'),
      margin,
      pageHeight - 10
    );
  }

  // Download
  const filename = `audit-timeline-${data.userName.replace(/\s+/g, '-').toLowerCase()}-${format(data.generatedAt, 'yyyy-MM-dd')}.pdf`;
  pdf.save(filename);
}
