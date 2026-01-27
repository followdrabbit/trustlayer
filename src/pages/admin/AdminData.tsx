import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Database, Layers, BarChart3, Settings2, Cloud } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { DataCollectionsPanel } from '@/components/settings/DataCollectionsPanel';
import { CustomDomainsPanel } from '@/components/settings/CustomDomainsPanel';
import { CustomMetricsPanel } from '@/components/settings/CustomMetricsPanel';
import { S3IntegrationPanel } from '@/components/admin/S3IntegrationPanel';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminData() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('collections');

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Database}
          title={t('admin.data.title', 'Gestão de Dados')}
          description={t('admin.data.description', 'Configure coleções, domínios, métricas e integrações de importação')}
          iconClassName="text-primary bg-primary/20"
        />
      </StaggerItem>

      <StaggerItem>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="collections" className="gap-2">
              <Database className="h-4 w-4" />
              {t('admin.data.collections', 'Coleções')}
            </TabsTrigger>
            <TabsTrigger value="domains" className="gap-2">
              <Layers className="h-4 w-4" />
              {t('admin.data.domains', 'Domínios')}
            </TabsTrigger>
            <TabsTrigger value="metrics" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              {t('admin.data.metrics', 'Métricas')}
            </TabsTrigger>
            <TabsTrigger value="integrations" className="gap-2">
              <Cloud className="h-4 w-4" />
              {t('admin.data.integrations', 'Integrações')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="collections" className="space-y-4">
            <DataCollectionsPanel />
          </TabsContent>

          <TabsContent value="domains" className="space-y-4">
            <CustomDomainsPanel />
          </TabsContent>

          <TabsContent value="metrics" className="space-y-4">
            <CustomMetricsPanel />
          </TabsContent>

          <TabsContent value="integrations" className="space-y-4">
            <S3IntegrationPanel />
          </TabsContent>
        </Tabs>
      </StaggerItem>
    </StaggerContainer>
  );
}
