import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  UserCog,
  Mail,
  User,
  Building,
  Shield,
  Loader2,
  AlertCircle,
  Save,
  History,
  Key,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { UserActionTimeline } from './UserActionTimeline';
import { ResetPasswordDialog } from './ResetPasswordDialog';

interface AccessProfile {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  color: string | null;
  icon: string | null;
}

interface UserToEdit {
  id: string;
  email: string;
  display_name: string | null;
  organization: string | null;
  is_active: boolean;
  user_roles: Array<{ role: string }>;
  access_profiles: Array<{
    profile_id: string;
    profile_name: string;
    profile_display_name: string;
  }>;
}

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accessProfiles: AccessProfile[];
  user: UserToEdit | null;
  onUserUpdated: () => void;
}

// Schema is created inside component to use i18n
const getEditUserSchema = (t: (key: string) => string) => z.object({
  display_name: z.string().min(2, t('validation.nameTooShort')).max(100).optional(),
  organization: z.string().max(100).optional(),
  role: z.enum(['admin', 'moderator', 'user']),
  access_profile_ids: z.array(z.string()),
  is_active: z.boolean(),
});

type EditUserFormData = z.infer<ReturnType<typeof getEditUserSchema>>;

export function EditUserDialog({
  open,
  onOpenChange,
  accessProfiles,
  user,
  onUserUpdated,
}: EditUserDialogProps) {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const editUserSchema = getEditUserSchema(t);

  const form = useForm<EditUserFormData>({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      display_name: '',
      organization: '',
      role: 'user',
      access_profile_ids: [],
      is_active: true,
    },
  });

  // Populate form when user changes
  useEffect(() => {
    if (user && open) {
      form.reset({
        display_name: user.display_name || '',
        organization: user.organization || '',
        role: (user.user_roles[0]?.role as 'admin' | 'moderator' | 'user') || 'user',
        access_profile_ids: user.access_profiles.map(p => p.profile_id),
        is_active: user.is_active,
      });
    }
  }, [user, open, form]);

  const onSubmit = async (data: EditUserFormData) => {
    if (!user) return;
    
    setIsSubmitting(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        throw new Error('Not authenticated');
      }

      const response = await supabase.functions.invoke('admin-update-user', {
        body: {
          user_id: user.id,
          display_name: data.display_name || undefined,
          organization: data.organization || undefined,
          role: data.role,
          access_profile_ids: data.access_profile_ids,
          is_active: data.is_active,
        },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      if (!response.data?.success) {
        throw new Error(response.data?.error || 'Failed to update user');
      }

      toast.success(t('admin.userManagement.edit.success'));
      onUserUpdated();
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(t('admin.userManagement.edit.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  const roleColors: Record<string, string> = {
    admin: 'bg-destructive/10 text-destructive',
    moderator: 'bg-warning/10 text-warning-foreground',
    user: 'bg-muted text-muted-foreground',
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCog className="h-5 w-5" />
            {t('admin.userManagement.edit.title')}
          </DialogTitle>
          <DialogDescription>
            {t('admin.userManagement.edit.description', { email: user.email })}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              {t('admin.userManagement.edit.title')}
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              {t('admin.userManagement.timeline.title')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  {/* Email (read-only) */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {t('admin.userManagement.create.email')}
                    </label>
                    <Input
                      type="email"
                      value={user.email}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      {t('admin.userManagement.edit.emailReadOnly')}
                    </p>
                  </div>

                  {/* Display Name */}
                  <FormField
                    control={form.control}
                    name="display_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          {t('admin.userManagement.create.displayName')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t('admin.userManagement.create.displayNamePlaceholder')}
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          {t('admin.userManagement.create.displayNameHint')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Organization */}
                  <FormField
                    control={form.control}
                    name="organization"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Building className="h-4 w-4" />
                          {t('admin.userManagement.create.organization')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t('admin.userManagement.create.organizationPlaceholder')}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Role */}
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          {t('admin.userManagement.create.role')} *
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="user">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className={roleColors.user}>
                                  {t('admin.userManagement.roles.user')}
                                </Badge>
                              </div>
                            </SelectItem>
                            <SelectItem value="moderator">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className={roleColors.moderator}>
                                  {t('admin.userManagement.roles.moderator')}
                                </Badge>
                              </div>
                            </SelectItem>
                            <SelectItem value="admin">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className={roleColors.admin}>
                                  {t('admin.userManagement.roles.admin')}
                                </Badge>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Status Toggle */}
                  <FormField
                    control={form.control}
                    name="is_active"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">
                            {t('admin.userManagement.edit.accountStatus')}
                          </FormLabel>
                          <FormDescription>
                            {field.value 
                              ? t('admin.userManagement.edit.accountActive')
                              : t('admin.userManagement.edit.accountInactive')
                            }
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {/* Reset Password Button */}
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium flex items-center gap-2">
                        <Key className="h-4 w-4" />
                        {t('admin.users.resetPassword')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('admin.users.resetPasswordDesc')}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setResetPasswordOpen(true)}
                    >
                      {t('admin.users.resetPassword')}
                    </Button>
                  </div>

                  {/* Access Profiles */}
                  {accessProfiles.length > 0 && (
                    <FormField
                      control={form.control}
                      name="access_profile_ids"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {t('admin.userManagement.create.accessProfiles')}
                          </FormLabel>
                          <div className="grid grid-cols-2 gap-2">
                            {accessProfiles.map((profile) => (
                              <label
                                key={profile.id}
                                className={`
                                  flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors
                                  ${field.value.includes(profile.id)
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:bg-muted/50'
                                  }
                                `}
                              >
                                <Checkbox
                                  checked={field.value.includes(profile.id)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      field.onChange([...field.value, profile.id]);
                                    } else {
                                      field.onChange(
                                        field.value.filter((id) => id !== profile.id)
                                      );
                                    }
                                  }}
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">
                                    {profile.display_name}
                                  </p>
                                  {profile.description && (
                                    <p className="text-xs text-muted-foreground truncate">
                                      {profile.description}
                                    </p>
                                  )}
                                </div>
                              </label>
                            ))}
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {/* Error Alert */}
                  {form.formState.errors.root && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        {form.formState.errors.root.message}
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Actions */}
                  <div className="flex justify-end gap-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleClose}
                      disabled={isSubmitting}
                    >
                      {t('common.cancel')}
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {t('admin.userManagement.edit.saving')}
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          {t('admin.userManagement.edit.saveChanges')}
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </motion.div>
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <UserActionTimeline 
                userId={user.id} 
                userName={user.display_name || user.email}
                userEmail={user.email}
                maxHeight="450px"
              />
            </motion.div>
          </TabsContent>
        </Tabs>
      </DialogContent>

      <ResetPasswordDialog
        open={resetPasswordOpen}
        onOpenChange={setResetPasswordOpen}
        userId={user.id}
        userEmail={user.email}
        userName={user.display_name || ''}
      />
    </Dialog>
  );
}
