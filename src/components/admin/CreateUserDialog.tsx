import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus,
  Mail,
  User,
  Building,
  Shield,
  Lock,
  Eye,
  EyeOff,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  CheckCircle2,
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
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AccessProfile {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  color: string | null;
  icon: string | null;
}

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accessProfiles: AccessProfile[];
  onUserCreated: () => void;
}

// Schema is created inside component to use i18n
const getCreateUserSchema = (t: (key: string) => string) => z.object({
  email: z.string().email(t('validation.invalidEmail')).max(255),
  display_name: z.string().min(2, t('validation.nameTooShort')).max(100).optional(),
  organization: z.string().max(100).optional(),
  role: z.enum(['admin', 'moderator', 'user']),
  generate_password: z.boolean(),
  custom_password: z.string().optional(),
  access_profile_ids: z.array(z.string()),
});

type CreateUserFormData = z.infer<ReturnType<typeof getCreateUserSchema>>;

export function CreateUserDialog({
  open,
  onOpenChange,
  accessProfiles,
  onUserCreated,
}: CreateUserDialogProps) {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [createdUser, setCreatedUser] = useState<{
    email: string;
    temporary_password?: string;
  } | null>(null);
  const [copiedPassword, setCopiedPassword] = useState(false);

  const createUserSchema = getCreateUserSchema(t);

  const form = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      email: '',
      display_name: '',
      organization: '',
      role: 'user',
      generate_password: true,
      custom_password: '',
      access_profile_ids: [],
    },
  });

  const generatePassword = form.watch('generate_password');

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setCreatedUser(null);
      setCopiedPassword(false);
    }
  }, [open, form]);

  const onSubmit = async (data: CreateUserFormData) => {
    setIsSubmitting(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        throw new Error('Not authenticated');
      }

      const response = await supabase.functions.invoke('admin-create-user', {
        body: {
          email: data.email,
          password: data.generate_password ? undefined : data.custom_password,
          display_name: data.display_name || undefined,
          organization: data.organization || undefined,
          role: data.role,
          access_profile_ids: data.access_profile_ids,
          send_invite: false,
        },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      if (!response.data?.success) {
        throw new Error(response.data?.error || 'Failed to create user');
      }

      setCreatedUser({
        email: data.email,
        temporary_password: response.data.temporary_password,
      });

      toast.success(t('admin.userManagement.create.success'));
    } catch (error) {
      console.error('Error creating user:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      
      if (message.includes('already registered') || message.includes('Email already')) {
        toast.error(t('admin.userManagement.create.emailExists'));
      } else {
        toast.error(t('admin.userManagement.create.error'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyPassword = async () => {
    if (createdUser?.temporary_password) {
      await navigator.clipboard.writeText(createdUser.temporary_password);
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
      toast.success(t('admin.userManagement.create.passwordCopied'));
    }
  };

  const handleClose = () => {
    if (createdUser) {
      onUserCreated();
    }
    onOpenChange(false);
  };

  const roleColors: Record<string, string> = {
    admin: 'bg-destructive/10 text-destructive',
    moderator: 'bg-warning/10 text-warning-foreground',
    user: 'bg-muted text-muted-foreground',
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            {t('admin.userManagement.create.title')}
          </DialogTitle>
          <DialogDescription>
            {t('admin.userManagement.create.description')}
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {createdUser ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <Alert className="border-success/50 bg-success/10">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <AlertDescription className="text-success">
                  {t('admin.userManagement.create.successMessage', { email: createdUser.email })}
                </AlertDescription>
              </Alert>

              {createdUser.temporary_password && (
                <div className="space-y-2 p-4 rounded-lg bg-muted">
                  <div className="flex items-center gap-2">
                    <Key className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {t('admin.userManagement.create.temporaryPassword')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 p-2 rounded bg-background font-mono text-sm break-all">
                      {createdUser.temporary_password}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyPassword}
                    >
                      {copiedPassword ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t('admin.userManagement.create.passwordWarning')}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={handleClose}>
                  {t('common.close')}
                </Button>
                <Button
                  onClick={() => {
                    setCreatedUser(null);
                    form.reset();
                  }}
                >
                  {t('admin.userManagement.create.createAnother')}
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  {/* Email */}
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          {t('admin.userManagement.create.email')} *
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="usuario@empresa.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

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
                          defaultValue={field.value}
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

                  {/* Password Options */}
                  <div className="space-y-3 p-4 rounded-lg border">
                    <FormField
                      control={form.control}
                      name="generate_password"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel className="flex items-center gap-2 font-normal cursor-pointer">
                            <Lock className="h-4 w-4" />
                            {t('admin.userManagement.create.generatePassword')}
                          </FormLabel>
                        </FormItem>
                      )}
                    />

                    {!generatePassword && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                      >
                        <FormField
                          control={form.control}
                          name="custom_password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                {t('admin.userManagement.create.customPassword')}
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••••••"
                                    {...field}
                                  />
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="absolute right-0 top-0 h-full px-3"
                                    onClick={() => setShowPassword(!showPassword)}
                                  >
                                    {showPassword ? (
                                      <EyeOff className="h-4 w-4" />
                                    ) : (
                                      <Eye className="h-4 w-4" />
                                    )}
                                  </Button>
                                </div>
                              </FormControl>
                              <FormDescription>
                                {t('admin.userManagement.create.passwordHint')}
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </motion.div>
                    )}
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
                          {t('admin.userManagement.create.creating')}
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-4 w-4 mr-2" />
                          {t('admin.userManagement.create.createUser')}
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
