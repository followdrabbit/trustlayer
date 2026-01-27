import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { 
  Search, 
  MoreHorizontal, 
  UserPlus, 
  Shield, 
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Mail
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR, enUS, es } from 'date-fns/locale';

interface UserWithRole {
  id: string;
  email: string;
  display_name: string | null;
  created_at: string;
  roles: string[];
}

export function AdminUsersPanel() {
  const { t, i18n } = useTranslation();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithRole | null>(null);
  const [newRole, setNewRole] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const locale = i18n.language === 'pt-BR' ? ptBR : i18n.language === 'es-ES' ? es : enUS;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // Fetch profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, email, display_name, created_at');

      if (profilesError) throw profilesError;

      // Fetch all roles
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rolesError) throw rolesError;

      // Combine data
      const usersWithRoles: UserWithRole[] = (profiles || []).map(profile => ({
        id: profile.user_id,
        email: profile.email || '',
        display_name: profile.display_name,
        created_at: profile.created_at,
        roles: (roles || [])
          .filter(r => r.user_id === profile.user_id)
          .map(r => r.role),
      }));

      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error(t('adminUsersPanel.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleManageRole = (user: UserWithRole) => {
    setSelectedUser(user);
    setNewRole('');
    setRoleDialogOpen(true);
  };

  const handleAddRole = async () => {
    if (!selectedUser || !newRole) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: selectedUser.id,
          role: newRole as 'admin' | 'moderator' | 'user',
        });

      if (error) throw error;

      toast.success(t('adminUsersPanel.toast.roleAdded'));
      setRoleDialogOpen(false);
      fetchUsers();
    } catch (error: any) {
      console.error('Error adding role:', error);
      if (error.code === '23505') {
        toast.error(t('adminUsersPanel.toast.roleExists'));
      } else {
        toast.error(t('adminUsersPanel.toast.addError'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveRole = async (userId: string, role: 'admin' | 'moderator' | 'user') => {
    try {
      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', role);

      if (error) throw error;

      toast.success(t('adminUsersPanel.toast.roleRemoved'));
      fetchUsers();
    } catch (error) {
      console.error('Error removing role:', error);
      toast.error(t('adminUsersPanel.toast.removeError'));
    }
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.display_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="destructive" className="gap-1"><ShieldAlert className="h-3 w-3" />{t('adminUsersPanel.roles.admin')}</Badge>;
      case 'moderator':
        return <Badge variant="default" className="gap-1"><ShieldCheck className="h-3 w-3" />{t('adminUsersPanel.roles.moderator')}</Badge>;
      default:
        return <Badge variant="secondary" className="gap-1"><Shield className="h-3 w-3" />{t('adminUsersPanel.roles.user')}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{t('adminUsersPanel.title')}</CardTitle>
              <CardDescription>
                {t('adminUsersPanel.description')}
              </CardDescription>
            </div>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              {t('adminUsersPanel.inviteUser')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('adminUsersPanel.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Users Table */}
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('adminUsersPanel.columns.user')}</TableHead>
                  <TableHead>{t('adminUsersPanel.columns.email')}</TableHead>
                  <TableHead>{t('adminUsersPanel.columns.roles')}</TableHead>
                  <TableHead>{t('adminUsersPanel.columns.createdAt')}</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      {t('adminUsersPanel.noUsers')}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map(user => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.display_name || t('adminUsersPanel.noName')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          {user.email}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {user.roles.length === 0 ? (
                            getRoleBadge('user')
                          ) : (
                            user.roles.map(role => (
                              <span key={role}>{getRoleBadge(role)}</span>
                            ))
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(new Date(user.created_at), "dd/MM/yyyy", { locale })}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>{t('adminUsersPanel.actions.label')}</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleManageRole(user)}>
                              <Shield className="h-4 w-4 mr-2" />
                              {t('adminUsersPanel.actions.manageRoles')}
                            </DropdownMenuItem>
                            {user.roles.includes('admin') && (
                              <DropdownMenuItem 
                                className="text-destructive"
                                onClick={() => handleRemoveRole(user.id, 'admin' as const)}
                              >
                                <ShieldAlert className="h-4 w-4 mr-2" />
                                {t('adminUsersPanel.actions.removeAdmin')}
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Role Management Dialog */}
      <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('adminUsersPanel.dialog.title')}</DialogTitle>
            <DialogDescription>
              {t('adminUsersPanel.dialog.description', { name: selectedUser?.display_name || selectedUser?.email })}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Current Roles */}
            <div className="space-y-2">
              <Label>{t('adminUsersPanel.dialog.currentRoles')}</Label>
              <div className="flex gap-2 flex-wrap">
                {selectedUser?.roles.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('adminUsersPanel.dialog.noRoles')}</p>
                ) : (
                  selectedUser?.roles.map(role => (
                    <Badge key={role} variant="outline" className="gap-1">
                      {t(`adminUsersPanel.roles.${role}`, role)}
                      <button 
                        className="ml-1 hover:text-destructive"
                        onClick={() => {
                          if (selectedUser) {
                            handleRemoveRole(selectedUser.id, role as 'admin' | 'moderator' | 'user');
                            setSelectedUser({
                              ...selectedUser,
                              roles: selectedUser.roles.filter(r => r !== role)
                            });
                          }
                        }}
                      >
                        ×
                      </button>
                    </Badge>
                  ))
                )}
              </div>
            </div>
            
            {/* Add New Role */}
            <div className="space-y-2">
              <Label>{t('adminUsersPanel.dialog.addRole')}</Label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger>
                  <SelectValue placeholder={t('adminUsersPanel.dialog.selectRole')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">{t('adminUsersPanel.roles.admin')}</SelectItem>
                  <SelectItem value="moderator">{t('adminUsersPanel.roles.moderator')}</SelectItem>
                  <SelectItem value="user">{t('adminUsersPanel.roles.user')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleAddRole} disabled={!newRole || saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {t('adminUsersPanel.dialog.addRole')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}