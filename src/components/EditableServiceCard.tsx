import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LucideIcon, Eye, EyeOff, Copy, Check, ChevronDown, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { parseRedisConnection } from '@/lib/redisConnection';

interface FieldConfig {
  key: string;
  label: string;
  sensitive?: boolean;
}

interface EditableServiceCardProps {
  title: string;
  icon: LucideIcon;
  fields: FieldConfig[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  showWebhookAction?: boolean;
  webhookOptions?: string[];
}

const EditableServiceCard = ({ title, icon: Icon, fields, values, onChange, showWebhookAction, webhookOptions = [] }: EditableServiceCardProps) => {
  const [visibleFields, setVisibleFields] = useState<Set<string>>(new Set());
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [redisConnection, setRedisConnection] = useState('');
  const [connectionError, setConnectionError] = useState('');
  const { toast } = useToast();
  const isRedis = fields.some((field) => field.key === 'user_redis');

  const handleRedisConnection = (input: string) => {
    setRedisConnection(input);
    setConnectionError('');
    if (!input.trim()) return;
    try {
      const parsed = parseRedisConnection(input);
      Object.entries(parsed).forEach(([key, value]) => onChange(key, value));
    } catch {
      setConnectionError('Conexão Redis inválida.');
    }
  };

  const toggleVisible = (key: string) => {
    setVisibleFields((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const handleCopy = async (key: string, value: string) => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSendWebhook = async () => {
    const webhookUrl = values['webhook'];
    if (!webhookUrl?.trim()) {
      toast({ title: 'Erro', description: 'URL do Webhook não informada.', variant: 'destructive' });
      return;
    }

    setSending(true);
    try {
      const payload: Record<string, string> = {};
      fields.forEach((f) => {
        if (f.key !== 'webhook' && values[f.key]) {
          payload[f.key] = values[f.key];
        }
      });

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      toast({ title: 'Enviado!', description: 'Dados enviados para o webhook com sucesso.' });
    } catch (err: any) {
      toast({ title: 'Erro ao enviar', description: err.message, variant: 'destructive' });
    }
    setSending(false);
  };

  const filledCount = fields.filter((f) => values[f.key]?.trim()).length;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="border border-border rounded-lg">
      <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-muted/50 transition-colors rounded-lg">
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-primary" />
          <span className="font-semibold text-foreground">{title}</span>
          <span className="text-xs text-muted-foreground ml-1">({filledCount}/{fields.length})</span>
        </div>
        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform duration-200", open && "rotate-180")} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="px-4 pb-4 space-y-3">
          {isRedis && (
            <div className="space-y-1">
              <Label htmlFor="redis-connection" className="text-xs text-muted-foreground">Colar String de Conexão</Label>
              <Input
                id="redis-connection"
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={redisConnection}
                onChange={(event) => handleRedisConnection(event.target.value)}
                placeholder="redis-cli -u redis://…"
                aria-invalid={Boolean(connectionError)}
                aria-describedby={connectionError ? 'redis-connection-error' : undefined}
                className="h-8 text-sm font-mono"
              />
              {connectionError && <p id="redis-connection-error" role="alert" className="text-xs text-destructive">{connectionError}</p>}
            </div>
          )}
          {fields.map((field) => {
            const isWebhookField = field.key === 'webhook' && webhookOptions.length > 1;

            return (
              <div key={field.key} className="space-y-1">
                <Label className="text-xs text-muted-foreground">{field.label}</Label>
                <div className="flex items-center gap-1">
                  {isWebhookField ? (
                    <Select value={values[field.key] || ''} onValueChange={(v) => onChange(field.key, v)}>
                      <SelectTrigger className="h-8 text-sm font-mono">
                        <SelectValue placeholder="Selecione um webhook" />
                      </SelectTrigger>
                      <SelectContent>
                        {webhookOptions.map((wh) => (
                          <SelectItem key={wh} value={wh}>
                            {wh}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      type={field.sensitive && !visibleFields.has(field.key) ? 'password' : 'text'}
                      value={values[field.key] || ''}
                      onChange={(e) => onChange(field.key, e.target.value)}
                      placeholder={field.label}
                      className="h-8 text-sm font-mono"
                    />
                  )}
                  {field.sensitive && (
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => toggleVisible(field.key)}>
                      {visibleFields.has(field.key) ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </Button>
                  )}
                  {values[field.key] && (
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleCopy(field.key, values[field.key])}>
                      {copiedField === field.key ? (
                        <Check className="h-3.5 w-3.5 text-green-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}

          {showWebhookAction && (
            <div className="pt-2">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" disabled={sending} className="w-full">
                    <Send className="mr-2 h-4 w-4" />
                    {sending ? 'Enviando...' : 'Criar Credencial'}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Enviar dados para o Webhook?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Todos os dados do card Supabase serão enviados para a URL do webhook configurada. Deseja continuar?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSendWebhook}>Enviar</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default EditableServiceCard;
