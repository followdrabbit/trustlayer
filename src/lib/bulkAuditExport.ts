import ExcelJS from 'exceljs';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { TFunction } from 'i18next';

interface AuditLogEntry {
  id: string;
  action_type: string;
  affected_users: string[];
  affected_count: number;
  details: Record<string, unknown>;
  performed_by: string;
  performed_at: string;
  ip_address?: string;
  user_agent?: string;
}

interface UserProfile {
  user_id: string;
  email: string | null;
  display_name: string | null;
}

interface ExportFilters {
  dateFrom?: Date;
  dateTo?: Date;
  actionTypes?: string[];
}

// Fetch all audit logs from bulk_action_logs
export async function fetchAllAuditLogs(filters?: ExportFilters): Promise<AuditLogEntry[]> {
  let query = supabase
    .from('bulk_action_logs')
    .select('*')
    .order('performed_at', { ascending: false });

  if (filters?.dateFrom) {
    query = query.gte('performed_at', filters.dateFrom.toISOString());
  }

  if (filters?.dateTo) {
    const endOfDay = new Date(filters.dateTo);
    endOfDay.setHours(23, 59, 59, 999);
    query = query.lte('performed_at', endOfDay.toISOString());
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching audit logs:', error);
    throw error;
  }

  let logs = (data || []) as AuditLogEntry[];

  // Filter by action types if specified
  if (filters?.actionTypes && filters.actionTypes.length > 0) {
    logs = logs.filter(log => filters.actionTypes!.includes(log.action_type));
  }

  return logs;
}

// Fetch user profiles for mapping IDs to names/emails
async function fetchUserProfiles(userIds: string[]): Promise<Map<string, UserProfile>> {
  if (userIds.length === 0) return new Map();

  const uniqueIds = [...new Set(userIds)];
  const profiles = new Map<string, UserProfile>();

  // Batch in chunks of 100
  const chunkSize = 100;
  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const chunk = uniqueIds.slice(i, i + chunkSize);
    const { data } = await supabase
      .from('profiles')
      .select('user_id, email, display_name')
      .in('user_id', chunk);

    (data || []).forEach(profile => {
      profiles.set(profile.user_id, profile);
    });
  }

  return profiles;
}

// Format action type for display
function formatActionType(actionType: string, t: TFunction): string {
  const typeMap: Record<string, string> = {
    'activate_users': t('admin.userManagement.timeline.types.activate'),
    'deactivate_users': t('admin.userManagement.timeline.types.deactivate'),
    'change_role': t('admin.userManagement.timeline.types.role'),
    'assign_profile': t('admin.userManagement.timeline.types.profile'),
    'remove_profile': t('admin.userManagement.timeline.types.removeProfile'),
    'create_user': t('admin.userManagement.timeline.types.create'),
    'update_user': t('admin.userManagement.timeline.types.update'),
    'password_reset': t('admin.userManagement.timeline.types.password'),
    'import_users': t('admin.userManagement.timeline.types.import'),
  };
  return typeMap[actionType] || actionType;
}

// Format details to readable string
function formatDetails(details: Record<string, unknown>): string {
  if (!details || Object.keys(details).length === 0) return '';
  
  const parts: string[] = [];
  
  if (details.activate !== undefined) {
    parts.push(`Activate: ${details.activate}`);
  }
  if (details.newRole) {
    parts.push(`Role: ${details.newRole}`);
  }
  if (details.profileName) {
    parts.push(`Profile: ${details.profileName}`);
  }
  if (details.affected !== undefined) {
    parts.push(`Affected: ${details.affected}`);
  }
  if (details.errors && Array.isArray(details.errors) && details.errors.length > 0) {
    parts.push(`Errors: ${details.errors.length}`);
  }
  if (details.changes && typeof details.changes === 'object') {
    const changes = details.changes as Record<string, { from?: unknown; to?: unknown }>;
    Object.entries(changes).forEach(([field, change]) => {
      parts.push(`${field}: ${change.from || '-'} → ${change.to || '-'}`);
    });
  }
  
  return parts.join('; ') || JSON.stringify(details);
}

// Export to CSV
export async function exportAuditLogsToCSV(
  logs: AuditLogEntry[],
  t: TFunction
): Promise<void> {
  // Collect all user IDs
  const allUserIds: string[] = [];
  logs.forEach(log => {
    allUserIds.push(...log.affected_users);
    if (log.performed_by) allUserIds.push(log.performed_by);
  });

  const profiles = await fetchUserProfiles(allUserIds);

  const headers = [
    t('admin.bulkAudit.columns.date'),
    t('admin.bulkAudit.columns.action'),
    t('admin.bulkAudit.columns.performedBy'),
    t('admin.bulkAudit.columns.affectedCount'),
    t('admin.bulkAudit.columns.affectedUsers'),
    t('admin.bulkAudit.columns.details'),
    t('admin.bulkAudit.columns.ipAddress'),
  ];

  const rows = logs.map(log => {
    const performerProfile = profiles.get(log.performed_by);
    const performerName = performerProfile?.display_name || performerProfile?.email || log.performed_by;
    
    const affectedNames = log.affected_users.slice(0, 5).map(userId => {
      const profile = profiles.get(userId);
      return profile?.email || userId;
    }).join(', ');
    const affectedSuffix = log.affected_users.length > 5 ? ` (+${log.affected_users.length - 5})` : '';

    return [
      format(new Date(log.performed_at), 'yyyy-MM-dd HH:mm:ss'),
      formatActionType(log.action_type, t),
      performerName,
      log.affected_count.toString(),
      `"${affectedNames}${affectedSuffix}"`,
      `"${formatDetails(log.details)}"`,
      log.ip_address || '',
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bulk-audit-logs-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// Export to Excel
export async function exportAuditLogsToExcel(
  logs: AuditLogEntry[],
  t: TFunction
): Promise<void> {
  // Collect all user IDs
  const allUserIds: string[] = [];
  logs.forEach(log => {
    allUserIds.push(...log.affected_users);
    if (log.performed_by) allUserIds.push(log.performed_by);
  });

  const profiles = await fetchUserProfiles(allUserIds);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Security Assessment Platform';
  workbook.created = new Date();

  // Sheet 1: Audit Log Summary
  const summarySheet = workbook.addWorksheet(t('admin.bulkAudit.sheets.summary'));
  
  summarySheet.columns = [
    { header: t('admin.bulkAudit.columns.date'), key: 'date', width: 20 },
    { header: t('admin.bulkAudit.columns.action'), key: 'action', width: 25 },
    { header: t('admin.bulkAudit.columns.performedBy'), key: 'performedBy', width: 30 },
    { header: t('admin.bulkAudit.columns.affectedCount'), key: 'affectedCount', width: 15 },
    { header: t('admin.bulkAudit.columns.details'), key: 'details', width: 50 },
    { header: t('admin.bulkAudit.columns.ipAddress'), key: 'ipAddress', width: 15 },
  ];

  // Style header row
  const headerRow = summarySheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4F46E5' },
  };
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };

  logs.forEach(log => {
    const performerProfile = profiles.get(log.performed_by);
    const performerName = performerProfile?.display_name || performerProfile?.email || log.performed_by;

    summarySheet.addRow({
      date: format(new Date(log.performed_at), 'yyyy-MM-dd HH:mm:ss'),
      action: formatActionType(log.action_type, t),
      performedBy: performerName,
      affectedCount: log.affected_count,
      details: formatDetails(log.details),
      ipAddress: log.ip_address || '',
    });
  });

  // Sheet 2: Detailed Affected Users
  const detailSheet = workbook.addWorksheet(t('admin.bulkAudit.sheets.details'));
  
  detailSheet.columns = [
    { header: t('admin.bulkAudit.columns.date'), key: 'date', width: 20 },
    { header: t('admin.bulkAudit.columns.action'), key: 'action', width: 25 },
    { header: t('admin.bulkAudit.columns.affectedUser'), key: 'affectedUser', width: 35 },
    { header: t('admin.bulkAudit.columns.affectedEmail'), key: 'affectedEmail', width: 35 },
    { header: t('admin.bulkAudit.columns.performedBy'), key: 'performedBy', width: 30 },
  ];

  const detailHeaderRow = detailSheet.getRow(1);
  detailHeaderRow.font = { bold: true };
  detailHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4F46E5' },
  };
  detailHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };

  logs.forEach(log => {
    const performerProfile = profiles.get(log.performed_by);
    const performerName = performerProfile?.display_name || performerProfile?.email || log.performed_by;

    log.affected_users.forEach(userId => {
      const userProfile = profiles.get(userId);
      detailSheet.addRow({
        date: format(new Date(log.performed_at), 'yyyy-MM-dd HH:mm:ss'),
        action: formatActionType(log.action_type, t),
        affectedUser: userProfile?.display_name || '-',
        affectedEmail: userProfile?.email || userId,
        performedBy: performerName,
      });
    });
  });

  // Sheet 3: Statistics
  const statsSheet = workbook.addWorksheet(t('admin.bulkAudit.sheets.statistics'));
  
  // Action type statistics
  const actionStats = new Map<string, number>();
  logs.forEach(log => {
    const current = actionStats.get(log.action_type) || 0;
    actionStats.set(log.action_type, current + 1);
  });

  statsSheet.columns = [
    { header: t('admin.bulkAudit.columns.actionType'), key: 'actionType', width: 30 },
    { header: t('admin.bulkAudit.columns.count'), key: 'count', width: 15 },
    { header: t('admin.bulkAudit.columns.totalAffected'), key: 'totalAffected', width: 20 },
  ];

  const statsHeaderRow = statsSheet.getRow(1);
  statsHeaderRow.font = { bold: true };
  statsHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4F46E5' },
  };
  statsHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };

  actionStats.forEach((count, actionType) => {
    const totalAffected = logs
      .filter(log => log.action_type === actionType)
      .reduce((sum, log) => sum + log.affected_count, 0);

    statsSheet.addRow({
      actionType: formatActionType(actionType, t),
      count,
      totalAffected,
    });
  });

  // Add totals row
  const totalRow = statsSheet.addRow({
    actionType: t('admin.bulkAudit.columns.total'),
    count: logs.length,
    totalAffected: logs.reduce((sum, log) => sum + log.affected_count, 0),
  });
  totalRow.font = { bold: true };

  // Sheet 4: Metadata
  const metaSheet = workbook.addWorksheet(t('admin.bulkAudit.sheets.metadata'));
  
  metaSheet.columns = [
    { header: t('admin.bulkAudit.columns.property'), key: 'property', width: 30 },
    { header: t('admin.bulkAudit.columns.value'), key: 'value', width: 50 },
  ];

  const metaHeaderRow = metaSheet.getRow(1);
  metaHeaderRow.font = { bold: true };
  metaHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4F46E5' },
  };
  metaHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };

  metaSheet.addRow({ property: t('admin.bulkAudit.meta.exportDate'), value: format(new Date(), 'yyyy-MM-dd HH:mm:ss') });
  metaSheet.addRow({ property: t('admin.bulkAudit.meta.totalRecords'), value: logs.length.toString() });
  metaSheet.addRow({ property: t('admin.bulkAudit.meta.totalUsersAffected'), value: logs.reduce((sum, log) => sum + log.affected_count, 0).toString() });
  
  if (logs.length > 0) {
    const dates = logs.map(log => new Date(log.performed_at));
    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));
    metaSheet.addRow({ property: t('admin.bulkAudit.meta.periodFrom'), value: format(minDate, 'yyyy-MM-dd HH:mm:ss') });
    metaSheet.addRow({ property: t('admin.bulkAudit.meta.periodTo'), value: format(maxDate, 'yyyy-MM-dd HH:mm:ss') });
  }

  metaSheet.addRow({ property: t('admin.bulkAudit.meta.uniqueAdmins'), value: [...new Set(logs.map(log => log.performed_by))].length.toString() });

  // Generate and download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bulk-audit-logs-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
  link.click();
  URL.revokeObjectURL(url);
}
