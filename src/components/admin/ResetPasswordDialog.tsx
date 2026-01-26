import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Key, Mail, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { PasswordStrengthMeter } from '@/components/auth/PasswordStrengthMeter';

interface ResetPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  userEmail: string;
  userName: string;
}

export function ResetPasswordDialog({
  open,
  onOpenChange,
  userId,
  userEmail,
  userName,
}: ResetPasswordDialogProps) {
  const { t } = useTranslation();
  const [method, setMethod] = useState<'email' | 'direct'>('email');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async () => {
    setError(null);

    if (method === 'direct') {
      if (!newPassword) {
        setError(t('admin.users.passwordRequired'));
        return;
      }
      if (newPassword.length < 6) {
        setError(t('auth.passwordTooShort'));
        return;
      }
      if (newPassword !== confirmPassword) {
        setError(t('auth.passwordsNoMatch'));
        return;
      }
    }

    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      const response = await supabase.functions.invoke('admin-reset-password', {
        body: {
          user_id: userId,
          ...(method === 'email' ? { send_reset_email: true } : { new_password: newPassword }),
        },
      });

      if (response.error) {
        throw new Error(response.error.message || 'Failed to reset password');
      }

      if (response.data?.error) {
        throw new Error(response.data.error);
      }

      toast.success(
        method === 'email'
          ? t('admin.users.resetEmailSent')
          : t('admin.users.passwordUpdated')
      );

      // Reset form and close dialog
      setNewPassword('');
      setConfirmPassword('');
      setMethod('email');
      onOpenChange(false);
    } catch (err) {
      console.error('Password reset error:', err);
      setError(err instanceof Error ? err.message : t('errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setNewPassword('');
      setConfirmPassword('');
      setError(null);
      setMethod('email');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            {t('admin.users.resetPassword')}
          </DialogTitle>
          <DialogDescription>
            {t('admin.users.resetPasswordFor', { name: userName || userEmail })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <RadioGroup
            value={method}
            onValueChange={(value) => setMethod(value as 'email' | 'direct')}
            className="space-y-3"
          >
            <div className="flex items-start space-x-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer">
              <RadioGroupItem value="email" id="email" className="mt-1" />
              <Label htmlFor="email" className="flex-1 cursor-pointer">
                <div className="flex items-center gap-2 font-medium">
                  <Mail className="h-4 w-4" />
                  {t('admin.users.sendResetEmail')}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {t('admin.users.sendResetEmailDesc')}
                </p>
              </Label>
            </div>

            <div className="flex items-start space-x-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer">
              <RadioGroupItem value="direct" id="direct" className="mt-1" />
              <Label htmlFor="direct" className="flex-1 cursor-pointer">
                <div className="flex items-center gap-2 font-medium">
                  <Key className="h-4 w-4" />
                  {t('admin.users.setPasswordDirectly')}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {t('admin.users.setPasswordDirectlyDesc')}
                </p>
              </Label>
            </div>
          </RadioGroup>

          {method === 'direct' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="space-y-2">
                <Label htmlFor="new-password">{t('auth.newPassword')}</Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={t('admin.users.enterNewPassword')}
                    disabled={loading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
                <PasswordStrengthMeter password={newPassword} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">{t('auth.confirmPassword')}</Label>
                <Input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t('admin.users.confirmNewPassword')}
                  disabled={loading}
                />
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleReset} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {method === 'email' ? t('admin.users.sendEmail') : t('admin.users.updatePassword')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
