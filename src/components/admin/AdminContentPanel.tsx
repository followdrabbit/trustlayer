import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Layers, Shield, BookOpen } from 'lucide-react';
import { DomainManagement } from '@/components/settings/DomainManagement';
import { FrameworkManagement } from '@/components/settings/FrameworkManagement';
import { QuestionManagement } from '@/components/settings/QuestionManagement';

export function AdminContentPanel() {
  const { t } = useTranslation();
  const [activeSubTab, setActiveSubTab] = useState('domains');

  return (
    <Tabs value={activeSubTab} onValueChange={setActiveSubTab} className="space-y-4">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="domains" className="gap-2">
          <Layers className="h-4 w-4" />
          {t('settings.domains')}
        </TabsTrigger>
        <TabsTrigger value="frameworks" className="gap-2">
          <Shield className="h-4 w-4" />
          {t('settings.frameworks')}
        </TabsTrigger>
        <TabsTrigger value="questions" className="gap-2">
          <BookOpen className="h-4 w-4" />
          {t('settings.questions')}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="domains" className="space-y-4">
        <DomainManagement />
      </TabsContent>

      <TabsContent value="frameworks" className="space-y-4">
        <FrameworkManagement />
      </TabsContent>

      <TabsContent value="questions" className="space-y-4">
        <QuestionManagement />
      </TabsContent>
    </Tabs>
  );
}
