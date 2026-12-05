import { useState } from 'react';
import { Eye, EyeOff, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SecretFieldProps {
  label: string;
  value: string | null;
}

const SecretField = ({ label, value }: SecretFieldProps) => {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const displayValue = value || '—';

  const handleCopy = async () => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isSensitive = /senha|password|secret|key|token|pat/i.test(label);

  return (
    <div className="flex items-center justify-between gap-2 py-1.5">
      <span className="text-sm font-medium text-muted-foreground shrink-0">{label}</span>
      <div className="flex items-center gap-1 min-w-0">
        <span className="text-sm text-foreground truncate max-w-[220px] font-mono">
          {isSensitive && !visible ? (value ? '••••••••••' : '—') : displayValue}
        </span>
        {isSensitive && value && (
          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </Button>
        )}
        {value && (
          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        )}
      </div>
    </div>
  );
};

export default SecretField;
