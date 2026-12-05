import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import SecretField from './SecretField';
import { LucideIcon } from 'lucide-react';

interface ServiceCardProps {
  title: string;
  icon: LucideIcon;
  data: Record<string, string | null> | null;
  loading?: boolean;
}

const ServiceCard = ({ title, icon: Icon, data, loading }: ServiceCardProps) => {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Icon className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-6 rounded bg-muted animate-pulse" />
            ))}
          </div>
        ) : data ? (
          <div className="divide-y divide-border">
            {Object.entries(data).map(([key, value]) => (
              <SecretField key={key} label={key} value={value} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Nenhum dado encontrado para este projeto.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default ServiceCard;
