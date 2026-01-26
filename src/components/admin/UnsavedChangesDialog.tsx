import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AlertTriangle } from 'lucide-react';

interface UnsavedChangesDialogProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  setOpen?: (open: boolean) => void;
  hasUnsavedChanges?: boolean;
  onSave: () => Promise<void> | void;
  onDiscard: () => void;
  onCancel?: () => void;
  isSaving?: boolean;
}

export function UnsavedChangesDialog({
  open,
  onOpenChange,
  setOpen: legacySetOpen,
  hasUnsavedChanges,
  onSave,
  onDiscard,
  onCancel,
  isSaving: externalSaving,
}: UnsavedChangesDialogProps) {
  const { t } = useTranslation();
  const [internalSaving, setInternalSaving] = useState(false);
  
  const setOpen = onOpenChange || legacySetOpen || (() => {});
  const saving = externalSaving !== undefined ? externalSaving : internalSaving;

  const handleSave = async () => {
    if (externalSaving === undefined) setInternalSaving(true);
    try {
      await onSave();
      setOpen(false);
    } catch (error) {
      console.error('Error saving:', error);
    } finally {
      if (externalSaving === undefined) setInternalSaving(false);
    }
  };

  const handleDiscard = () => {
    onDiscard();
    setOpen(false);
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            {t('admin.dashboards.unsaved.title', 'Alterações não salvas')}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t('admin.dashboards.unsaved.description', 'Você tem alterações não salvas. O que deseja fazer?')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <AlertDialogCancel onClick={handleCancel}>
            {t('common.cancel', 'Cancelar')}
          </AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={handleDiscard}
          >
            {t('common.discard', 'Descartar')}
          </AlertDialogAction>
          <AlertDialogAction onClick={handleSave} disabled={saving}>
            {saving 
              ? t('common.saving', 'Salvando...') 
              : t('common.saveAndClose', 'Salvar e Fechar')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Custom hook for tracking unsaved changes
export function useUnsavedChanges<T>(
  initialValue: T,
  currentValue: T,
  compareFn?: (a: T, b: T) => boolean
) {
  const compare = compareFn || ((a, b) => JSON.stringify(a) !== JSON.stringify(b));
  const [savedValue, setSavedValue] = useState<T>(initialValue);
  
  const hasUnsavedChanges = compare(savedValue, currentValue);

  const markAsSaved = useCallback(() => {
    setSavedValue(currentValue);
  }, [currentValue]);

  const reset = useCallback(() => {
    setSavedValue(initialValue);
  }, [initialValue]);

  // Warn before unload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  return {
    hasUnsavedChanges,
    markAsSaved,
    reset,
    savedValue,
  };
}
