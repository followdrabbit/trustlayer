import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Palette, 
  Check, 
  Sun, 
  Moon, 
  Sparkles,
  Briefcase,
  Zap,
  Circle,
  Edit3,
  Trash2,
  Plus,
  RefreshCw,
  Save,
  X,
  Eye,
  Copy,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useColorTheme } from '@/hooks/useColorTheme';
import { ThemeDefinition, predefinedThemes, applyTheme, ThemeColors } from '@/lib/themes';
import { cn } from '@/lib/utils';

const categoryIcons = {
  corporate: Briefcase,
  vibrant: Zap,
  neutral: Circle,
  custom: Sparkles,
};

const getCategoryLabels = (t: ReturnType<typeof useTranslation>['t']) => ({
  corporate: t('themePanel.categories.corporate'),
  vibrant: t('themePanel.categories.vibrant'),
  neutral: t('themePanel.categories.neutral'),
  custom: t('themePanel.categories.custom'),
});

interface ThemeCardProps {
  theme: ThemeDefinition;
  isActive: boolean;
  onSelect: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onClone?: () => void;
  previewMode: 'light' | 'dark';
}

function ThemeCard({ theme, isActive, onSelect, onEdit, onDelete, onClone, previewMode }: ThemeCardProps) {
  const { t } = useTranslation();
  const CategoryIcon = categoryIcons[theme.category];
  const colors = previewMode === 'dark' ? theme.dark : theme.light;
  const categoryLabels = getCategoryLabels(t);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card 
        className={cn(
          "cursor-pointer transition-all duration-200 relative overflow-hidden",
          isActive ? "ring-2 ring-primary border-primary" : "hover:border-primary/50"
        )}
        onClick={onSelect}
      >
        {isActive && (
          <div className="absolute top-2 right-2 z-10">
            <Badge className="bg-primary text-primary-foreground">
              <Check className="h-3 w-3 mr-1" />
              {t('themes.active', 'Active')}
            </Badge>
          </div>
        )}
        
        {/* Color preview bar */}
        <div className="h-16 flex">
          <div 
            className="flex-1" 
            style={{ backgroundColor: `hsl(${colors.primary})` }}
          />
          <div 
            className="flex-1" 
            style={{ backgroundColor: `hsl(${colors.secondary})` }}
          />
          <div 
            className="flex-1" 
            style={{ backgroundColor: `hsl(${colors.accent})` }}
          />
          <div 
            className="flex-1" 
            style={{ backgroundColor: `hsl(${colors.background})` }}
          />
        </div>

        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <CategoryIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                <h4 className="font-medium text-sm truncate">{theme.name}</h4>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {theme.description}
              </p>
            </div>
            
            <div className="flex gap-1 shrink-0">
              {/* Clone button - available for all themes */}
              {onClone && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7"
                        onClick={(e) => { e.stopPropagation(); onClone(); }}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {t('themes.cloneTheme', 'Clone theme')}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              {/* Edit button - only for custom themes */}
              {theme.category === 'custom' && onEdit && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7"
                        onClick={(e) => { e.stopPropagation(); onEdit(); }}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {t('themes.editTheme', 'Edit theme')}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              {/* Delete button - only for custom themes */}
              {theme.category === 'custom' && onDelete && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {t('themes.deleteTheme', 'Delete theme')}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </div>

          <Badge variant="secondary" className="mt-2 text-xs">
            {categoryLabels[theme.category]}
          </Badge>
        </CardContent>
      </Card>
    </motion.div>
  );
}

interface ColorEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorEditor({ label, value, onChange }: ColorEditorProps) {
  // Parse HSL string to hex for color picker
  const hslToHex = (hsl: string) => {
    const parts = hsl.split(' ').map(p => parseFloat(p.replace('%', '')));
    if (parts.length !== 3) return '#000000';
    const [h, s, l] = parts;
    const hslToRgb = (h: number, s: number, l: number) => {
      s /= 100;
      l /= 100;
      const a = s * Math.min(l, 1 - l);
      const f = (n: number) => {
        const k = (n + h / 30) % 12;
        return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      };
      return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
    };
    const [r, g, b] = hslToRgb(h, s, l);
    return `#${[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')}`;
  };

  // Convert hex to HSL string
  const hexToHsl = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return '0 0% 0%';
    const r = parseInt(result[1], 16) / 255;
    const g = parseInt(result[2], 16) / 255;
    const b = parseInt(result[3], 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  };

  return (
    <div className="flex items-center gap-3">
      <div 
        className="w-8 h-8 rounded-md border shrink-0"
        style={{ backgroundColor: `hsl(${value})` }}
      />
      <div className="flex-1 min-w-0">
        <Label className="text-xs text-muted-foreground">{label}</Label>
        <Input
          type="color"
          value={hslToHex(value)}
          onChange={(e) => onChange(hexToHsl(e.target.value))}
          className="h-8 p-1 cursor-pointer"
        />
      </div>
    </div>
  );
}

export function ThemeManagementPanel() {
  const { t } = useTranslation();
  const { resolvedTheme, setTheme: setLightDarkMode } = useTheme();
  const { 
    activeThemeId, 
    loading, 
    setTheme, 
    saveCustomTheme, 
    deleteCustomTheme,
    resetToDefault,
    getAllThemes,
    customThemes,
  } = useColorTheme();

  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>(
    resolvedTheme === 'dark' ? 'dark' : 'light'
  );
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [editingTheme, setEditingTheme] = useState<ThemeDefinition | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState<string | null>(null);

  // Editor state
  const [editorName, setEditorName] = useState('');
  const [editorDescription, setEditorDescription] = useState('');
  const [editorBaseTheme, setEditorBaseTheme] = useState<string>('corporate-blue');
  const [editorLightColors, setEditorLightColors] = useState<Partial<ThemeColors>>({});
  const [editorDarkColors, setEditorDarkColors] = useState<Partial<ThemeColors>>({});
  const [editorMode, setEditorMode] = useState<'light' | 'dark'>('light');

  const allThemes = getAllThemes();

  const filteredThemes = useMemo(() => {
    if (filterCategory === 'all') return allThemes;
    return allThemes.filter(t => t.category === filterCategory);
  }, [allThemes, filterCategory]);

  const handleSelectTheme = async (themeId: string) => {
    const success = await setTheme(themeId);
    if (success) {
      toast.success(t('themes.themeApplied', 'Theme applied successfully'));
    } else {
      toast.error(t('themes.themeError', 'Failed to apply theme'));
    }
  };

  const handleResetTheme = async () => {
    const success = await resetToDefault();
    if (success) {
      toast.success(t('themes.resetSuccess', 'Theme reset to default'));
    }
  };

  const openEditor = (theme?: ThemeDefinition) => {
    if (theme) {
      setEditingTheme(theme);
      setEditorName(theme.name);
      setEditorDescription(theme.description);
      setEditorLightColors({ ...theme.light });
      setEditorDarkColors({ ...theme.dark });
      setIsCreating(false);
    } else {
      const baseTheme = predefinedThemes.find(t => t.id === 'corporate-blue')!;
      setEditingTheme(null);
      setEditorName('');
      setEditorDescription('');
      setEditorBaseTheme('corporate-blue');
      setEditorLightColors({ ...baseTheme.light });
      setEditorDarkColors({ ...baseTheme.dark });
      setIsCreating(true);
    }
  };

  const closeEditor = () => {
    setEditingTheme(null);
    setIsCreating(false);
  };

  // Clone a theme (works for both predefined and custom themes)
  const handleCloneTheme = (theme: ThemeDefinition) => {
    const cloneName = t('themes.cloneOf', 'Copy of {{name}}', { name: theme.name });
    setEditingTheme(null);
    setEditorName(cloneName);
    setEditorDescription(theme.description);
    setEditorBaseTheme(theme.id);
    setEditorLightColors({ ...theme.light });
    setEditorDarkColors({ ...theme.dark });
    setIsCreating(true);
  };

  const handleBaseThemeChange = (baseId: string) => {
    const base = allThemes.find(t => t.id === baseId) || predefinedThemes.find(t => t.id === baseId);
    if (base) {
      setEditorBaseTheme(baseId);
      setEditorLightColors({ ...base.light });
      setEditorDarkColors({ ...base.dark });
    }
  };

  const updateLightColor = (key: keyof ThemeColors, value: string) => {
    setEditorLightColors(prev => ({ ...prev, [key]: value }));
  };

  const updateDarkColor = (key: keyof ThemeColors, value: string) => {
    setEditorDarkColors(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveCustomTheme = async () => {
    if (!editorName.trim()) {
      toast.error(t('themes.nameRequired', 'Theme name is required'));
      return;
    }

    // Find the base theme from all available themes (predefined + custom)
    const baseTheme = allThemes.find(t => t.id === editorBaseTheme) || predefinedThemes[0];
    const themeId = editingTheme?.id || `custom-${Date.now()}`;

    // Build complete color sets by merging edited colors on top of base theme
    const completeLightColors = { ...baseTheme.light, ...editorLightColors };
    const completeDarkColors = { ...baseTheme.dark, ...editorDarkColors };

    const newTheme: ThemeDefinition = {
      id: themeId,
      name: editorName,
      description: editorDescription || t('themes.customThemeDesc', 'Custom theme created by admin'),
      category: 'custom',
      previewColors: {
        primary: completeLightColors.primary.split(' ')[0],
        secondary: completeLightColors.secondary.split(' ')[0],
        accent: completeLightColors.accent.split(' ')[0],
      },
      light: completeLightColors as ThemeColors,
      dark: completeDarkColors as ThemeColors,
    };

    const success = await saveCustomTheme(newTheme);
    if (success) {
      toast.success(t('themes.themeSaved', 'Custom theme saved'));
      closeEditor();
    } else {
      toast.error(t('themes.saveError', 'Failed to save theme'));
    }
  };

  const handleDeleteTheme = async () => {
    if (!showDeleteDialog) return;
    const success = await deleteCustomTheme(showDeleteDialog);
    if (success) {
      toast.success(t('themes.themeDeleted', 'Theme deleted'));
    }
    setShowDeleteDialog(null);
  };

  const mainColorKeys: (keyof ThemeColors)[] = [
    'primary', 'primaryForeground', 'secondary', 'secondaryForeground',
    'accent', 'accentForeground', 'background', 'foreground',
  ];

  const surfaceColorKeys: (keyof ThemeColors)[] = [
    'card', 'cardForeground', 'popover', 'popoverForeground',
    'muted', 'mutedForeground', 'border', 'input', 'ring',
  ];

  const sidebarColorKeys: (keyof ThemeColors)[] = [
    'sidebarBackground', 'sidebarForeground', 'sidebarPrimary',
    'sidebarPrimaryForeground', 'sidebarAccent', 'sidebarAccentForeground',
    'sidebarBorder', 'sidebarRing',
  ];

  const currentEditorColors = editorMode === 'light' ? editorLightColors : editorDarkColors;
  const updateCurrentColor = editorMode === 'light' ? updateLightColor : updateDarkColor;
  const baseThemeForEditor = allThemes.find(t => t.id === editorBaseTheme) || predefinedThemes[0];
  const baseColors = editorMode === 'light' ? baseThemeForEditor.light : baseThemeForEditor.dark;

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 flex items-center justify-center">
          <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Palette className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{t('themes.title', 'Color Themes')}</CardTitle>
              <CardDescription>
                {t('themes.description', 'Choose a predefined theme or create custom ones')}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleResetTheme}>
              <RefreshCw className="h-4 w-4 mr-2" />
              {t('themes.reset', 'Reset')}
            </Button>
            <Button size="sm" onClick={() => openEditor()}>
              <Plus className="h-4 w-4 mr-2" />
              {t('themes.createCustom', 'Create Custom')}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Mode Toggle & Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Label className="text-sm text-muted-foreground">
              {t('themes.previewMode', 'Preview:')}
            </Label>
            <div className="flex rounded-lg border p-1">
              <Button
                variant={previewMode === 'light' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-7 px-3"
                onClick={() => setPreviewMode('light')}
              >
                <Sun className="h-4 w-4 mr-1" />
                {t('profile.lightMode', 'Light')}
              </Button>
              <Button
                variant={previewMode === 'dark' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-7 px-3"
                onClick={() => setPreviewMode('dark')}
              >
                <Moon className="h-4 w-4 mr-1" />
                {t('profile.darkMode', 'Dark')}
              </Button>
            </div>
          </div>

          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('themes.allCategories', 'All Categories')}</SelectItem>
              <SelectItem value="corporate">{t('themes.corporate', 'Corporate')}</SelectItem>
              <SelectItem value="vibrant">{t('themes.vibrant', 'Vibrant')}</SelectItem>
              <SelectItem value="neutral">{t('themes.neutral', 'Neutral')}</SelectItem>
              {customThemes.length > 0 && (
                <SelectItem value="custom">{t('themes.custom', 'Custom')}</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Theme Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredThemes.map((theme) => (
              <ThemeCard
                key={theme.id}
                theme={theme}
                isActive={activeThemeId === theme.id}
                onSelect={() => handleSelectTheme(theme.id)}
                onClone={() => handleCloneTheme(theme)}
                onEdit={theme.category === 'custom' ? () => openEditor(theme) : undefined}
                onDelete={theme.category === 'custom' ? () => setShowDeleteDialog(theme.id) : undefined}
                previewMode={previewMode}
              />
            ))}
          </AnimatePresence>
        </div>

        {filteredThemes.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            {t('themes.noThemesFound', 'No themes found in this category')}
          </div>
        )}
      </CardContent>

      {/* Theme Editor Dialog */}
      <Dialog open={isCreating || !!editingTheme} onOpenChange={() => closeEditor()}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {isCreating 
                ? t('themes.createTheme', 'Create Custom Theme') 
                : t('themes.editTheme', 'Edit Custom Theme')
              }
            </DialogTitle>
            <DialogDescription>
              {t('themes.editorDescription', 'Customize colors for light and dark modes')}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto pr-2 space-y-6 py-4">
            {/* Basic Info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>{t('themes.themeName', 'Theme Name')}</Label>
                <Input 
                  value={editorName} 
                  onChange={(e) => setEditorName(e.target.value)}
                  placeholder={t('themes.themeNamePlaceholder', 'My Custom Theme')}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('themes.baseTheme', 'Base Theme')}</Label>
                <Select value={editorBaseTheme} onValueChange={handleBaseThemeChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {predefinedThemes.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t('themes.themeDescription', 'Description')}</Label>
              <Input 
                value={editorDescription} 
                onChange={(e) => setEditorDescription(e.target.value)}
                placeholder={t('themes.descriptionPlaceholder', 'A brief description of your theme')}
              />
            </div>

            <Separator />

            {/* Color Editor Mode Toggle */}
            <div className="flex items-center gap-2">
              <Label className="text-sm">{t('themes.editMode', 'Editing:')}</Label>
              <div className="flex rounded-lg border p-1">
                <Button
                  variant={editorMode === 'light' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-7 px-3"
                  onClick={() => setEditorMode('light')}
                >
                  <Sun className="h-4 w-4 mr-1" />
                  {t('profile.lightMode', 'Light')}
                </Button>
                <Button
                  variant={editorMode === 'dark' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="h-7 px-3"
                  onClick={() => setEditorMode('dark')}
                >
                  <Moon className="h-4 w-4 mr-1" />
                  {t('profile.darkMode', 'Dark')}
                </Button>
              </div>
            </div>

            {/* Color Sections */}
            <Tabs defaultValue="main" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="main">{t('themes.mainColors', 'Main Colors')}</TabsTrigger>
                <TabsTrigger value="surfaces">{t('themes.surfaces', 'Surfaces')}</TabsTrigger>
                <TabsTrigger value="sidebar">{t('themes.sidebar', 'Sidebar')}</TabsTrigger>
              </TabsList>

              <TabsContent value="main" className="mt-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {mainColorKeys.map(key => (
                    <ColorEditor
                      key={key}
                      label={key.replace(/([A-Z])/g, ' $1').trim()}
                      value={currentEditorColors[key] || baseColors[key]}
                      onChange={(v) => updateCurrentColor(key, v)}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="surfaces" className="mt-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {surfaceColorKeys.map(key => (
                    <ColorEditor
                      key={key}
                      label={key.replace(/([A-Z])/g, ' $1').trim()}
                      value={currentEditorColors[key] || baseColors[key]}
                      onChange={(v) => updateCurrentColor(key, v)}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="sidebar" className="mt-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {sidebarColorKeys.map(key => (
                    <ColorEditor
                      key={key}
                      label={key.replace('sidebar', '').replace(/([A-Z])/g, ' $1').trim()}
                      value={currentEditorColors[key] || baseColors[key]}
                      onChange={(v) => updateCurrentColor(key, v)}
                    />
                  ))}
                </div>
              </TabsContent>
            </Tabs>

            {/* Live Preview */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                {t('themes.livePreview', 'Live Preview')}
              </Label>
              <div 
                className="rounded-lg border p-4 space-y-3"
                style={{ 
                  backgroundColor: `hsl(${currentEditorColors.background || baseColors.background})`,
                  color: `hsl(${currentEditorColors.foreground || baseColors.foreground})`,
                }}
              >
                <div 
                  className="rounded-md p-3"
                  style={{ 
                    backgroundColor: `hsl(${currentEditorColors.card || baseColors.card})`,
                    borderColor: `hsl(${currentEditorColors.border || baseColors.border})`,
                    borderWidth: 1,
                    borderStyle: 'solid',
                  }}
                >
                <div className="font-semibold mb-2">{t('themePanel.preview.cardTitle')}</div>
                <div 
                  className="text-sm"
                  style={{ color: `hsl(${currentEditorColors.mutedForeground || baseColors.mutedForeground})` }}
                >
                  {t('themePanel.preview.cardDescription')}
                </div>
              </div>
                <div className="flex gap-2">
                  <button 
                    className="px-4 py-2 rounded-md text-sm font-medium"
                    style={{ 
                      backgroundColor: `hsl(${currentEditorColors.primary || baseColors.primary})`,
                      color: `hsl(${currentEditorColors.primaryForeground || baseColors.primaryForeground})`,
                    }}
                  >
                  {t('themePanel.preview.primaryButton')}
                </button>
                <button 
                  className="px-4 py-2 rounded-md text-sm font-medium"
                  style={{ 
                    backgroundColor: `hsl(${currentEditorColors.secondary || baseColors.secondary})`,
                    color: `hsl(${currentEditorColors.secondaryForeground || baseColors.secondaryForeground})`,
                  }}
                >
                  {t('themePanel.preview.secondaryButton')}
                </button>
              </div>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t">
            <Button variant="outline" onClick={closeEditor}>
              <X className="h-4 w-4 mr-2" />
              {t('common.cancel', 'Cancel')}
            </Button>
            <Button onClick={handleSaveCustomTheme}>
              <Save className="h-4 w-4 mr-2" />
              {t('common.save', 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!showDeleteDialog} onOpenChange={() => setShowDeleteDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('themes.deleteTheme', 'Delete Theme')}</DialogTitle>
            <DialogDescription>
              {t('themes.deleteConfirm', 'Are you sure you want to delete this custom theme? This action cannot be undone.')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(null)}>
              {t('common.cancel', 'Cancel')}
            </Button>
            <Button variant="destructive" onClick={handleDeleteTheme}>
              <Trash2 className="h-4 w-4 mr-2" />
              {t('common.delete', 'Delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
