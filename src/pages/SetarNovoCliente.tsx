import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Save, ArrowLeft, RefreshCw, Pencil, Send, Search, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Label } from '@/components/ui/label';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

// --- Types ---

interface ProjetoMatriz {
  id: number;
  created_at: string;
  nome_empresa: string | null;
  'firebase.ts': string | null;
  'client.ts': string | null;
  'config.toml': string | null;
  '.env': string | null;
  Restaurant_Header: string | null;
  url_logo_empresa: string | null;
  cor1_empresa: string | null;
  cor2_empresa: string | null;
  url_restaurant_banner_empresa: string | null;
  linha1_empresa: string | null;
  linha2_empresa: string | null;
  linha3_empresa: string | null;
  linha4_empresa: string | null;
  linha5_empresa: string | null;
  // Extended fields from related tables
  cred_github: string | null;
  cred_firebase: string | null;
  cred_supabase: string | null;
}

interface ProjetoRef {
  id: number;
  nome_do_projeto: string;
}

// --- Field Groups ---

const repositorioGithubFields = [
  { key: 'repo_email_github', label: 'Email GitHub' },
  { key: 'repo_projeto_github', label: 'Projeto GitHub' },
  { key: 'repo_url_github', label: 'URL GitHub' },
  { key: 'repo_repositorio_github', label: 'Repositório' },
  { key: 'repo_pat_github', label: 'PAT GitHub' },
  { key: 'repo_branch_padrao', label: 'Branch Padrão' },
  { key: 'repo_webhook', label: 'Webhook' },
];

const firebaseFields = [
  { key: 'fb_email_firebase', label: 'Email Firebase' },
  { key: 'fb_senha_email_firebase', label: 'Senha Email Firebase' },
  { key: 'fb_firebase_config_json', label: 'Config JSON', multiline: true },
  { key: 'fb_service_account_json', label: 'Service Account JSON', multiline: true },
];

const supabaseFields = [
  { key: 'sb_email_supabase', label: 'Email Supabase' },
  { key: 'sb_senha_email_supabase', label: 'Senha Email Supabase' },
  { key: 'sb_id_projeto_supabase', label: 'ID Projeto Supabase' },
  { key: 'sb_organizacao_supabase', label: 'Organização' },
  { key: 'sb_url_supabase', label: 'URL Supabase' },
  { key: 'sb_publishable_key_supabase', label: 'Publishable Key' },
  { key: 'sb_secret_key_supabase', label: 'Secret Key' },
  { key: 'sb_database_password_supabase', label: 'Database Password' },
  { key: 'sb_webhook', label: 'Webhook' },
];

const matrizOnlyFields: { key: string; label: string; multiline?: boolean }[] = [
  { key: 'firebase.ts', label: 'firebase.ts', multiline: true },
  { key: 'client.ts', label: 'client.ts', multiline: true },
  { key: 'config.toml', label: 'config.toml', multiline: true },
  { key: '.env', label: '.env', multiline: true },
  { key: 'Restaurant_Header', label: 'Restaurant Header', multiline: true },
  { key: 'url_logo_empresa', label: 'URL Logo Empresa' },
  { key: 'cor1_empresa', label: 'Cor 1 Empresa' },
  { key: 'cor2_empresa', label: 'Cor 2 Empresa' },
  { key: 'url_restaurant_banner_empresa', label: 'URL Banner Empresa' },
  { key: 'linha1_empresa', label: 'Linha 1' },
  { key: 'linha2_empresa', label: 'Linha 2' },
  { key: 'linha3_empresa', label: 'Linha 3' },
  { key: 'linha4_empresa', label: 'Linha 4' },
  { key: 'linha5_empresa', label: 'Linha 5' },
];

type FormData = Record<string, string>;

const buildEmptyForm = (): FormData => {
  const form: FormData = { nome_empresa: '' };
  [...repositorioGithubFields, ...firebaseFields, ...supabaseFields, ...matrizOnlyFields].forEach(f => {
    form[f.key] = '';
  });
  return form;
};

// --- Component ---

const SetarNovoCliente = () => {
  const { signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [registros, setRegistros] = useState<ProjetoMatriz[]>([]);
  const [projetos, setProjetos] = useState<ProjetoRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>(buildEmptyForm());
  const [webhookUrl, setWebhookUrl] = useState('https://n8n-n8n-start.yh11mi.easypanel.host/webhook/cria_projeto_github');
  const [sendingWebhook, setSendingWebhook] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [selectedProjetoId, setSelectedProjetoId] = useState<string>('');
  const [loadingProjeto, setLoadingProjeto] = useState(false);

  // Extended data stored per registro (not in projeto_matriz table)
  const [extendedDataMap, setExtendedDataMap] = useState<Record<number, FormData>>({});

  const fetchRegistros = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('projeto_matriz')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: 'Erro ao carregar registros', description: error.message, variant: 'destructive' });
    } else {
      setRegistros(data || []);
    }
    setLoading(false);
  };

  const fetchProjetos = async () => {
    const { data } = await supabase.from('projetos').select('id, nome_do_projeto').order('id');
    if (data) setProjetos(data);
  };

  useEffect(() => {
    fetchRegistros();
    fetchProjetos();
  }, []);

  const fetchDocumentosDefaults = async (nomeProjeto: string): Promise<Partial<FormData>> => {
    // Try exact match first
    let { data } = await supabase
      .from('documentos_matriz')
      .select('*')
      .eq('nome_projeto', nomeProjeto)
      .maybeSingle();

    // If no match, get the first available row as template
    if (!data) {
      const res = await supabase
        .from('documentos_matriz')
        .select('*')
        .limit(1)
        .maybeSingle();
      data = res.data;
    }

    if (!data) return {};
    return {
      'firebase.ts': data.firebase_ts || '',
      'client.ts': data.cliente_ts || '',
      'config.toml': data.config_toml || '',
      '.env': data.env || '',
      'Restaurant_Header': data.restaurant_header || '',
    };
  };

  const importFromProjeto = async (projetoId: number) => {
    setLoadingProjeto(true);
    try {
      const projeto = projetos.find(p => p.id === projetoId);
      const nomeProjeto = projeto?.nome_do_projeto || '';

      const [repoRes, fbRes, sbRes, docDefaults] = await Promise.all([
        supabase.from('repositorio_github').select('*').eq('projeto_id', projetoId).maybeSingle(),
        supabase.from('firebase').select('*').eq('projeto_id', projetoId).maybeSingle(),
        supabase.from('supabase').select('*').eq('projeto_id', projetoId).maybeSingle(),
        fetchDocumentosDefaults(nomeProjeto),
      ]);

      const repo = repoRes.data;
      const fb = fbRes.data;
      const sb = sbRes.data;

      setFormData(prev => ({
        ...prev,
        // Documentos defaults
        ...docDefaults,
        // Repositório GitHub
        repo_email_github: repo?.email_github || '',
        repo_projeto_github: repo?.projeto_github || '',
        repo_url_github: repo?.url_github || '',
        repo_repositorio_github: repo?.repositorio_github || '',
        repo_pat_github: repo?.pat_github || '',
        repo_branch_padrao: repo?.branch_padrao || '',
        repo_webhook: repo?.webhook || '',
        // Firebase
        fb_email_firebase: fb?.email_firebase || '',
        fb_senha_email_firebase: fb?.senha_email_firebase || '',
        fb_firebase_config_json: fb?.firebase_config_json || '',
        fb_service_account_json: fb?.service_account_json || '',
        // Supabase
        sb_email_supabase: sb?.email_supabase || '',
        sb_senha_email_supabase: sb?.senha_email_supabase || '',
        sb_id_projeto_supabase: sb?.id_projeto_supabase || '',
        sb_organizacao_supabase: sb?.organizacao_supabase || '',
        sb_url_supabase: sb?.url_supabase || '',
        sb_publishable_key_supabase: sb?.publishable_key_supabase || '',
        sb_secret_key_supabase: sb?.secret_key_supabase || '',
        sb_database_password_supabase: sb?.database_password_supabase || '',
        sb_webhook: sb?.webhook || '',
      }));

      toast({ title: 'Dados importados', description: `Dados do projeto #${projetoId} carregados com sucesso.` });
    } catch (err: any) {
      toast({ title: 'Erro ao importar', description: err.message, variant: 'destructive' });
    }
    setLoadingProjeto(false);
  };

  const openNew = () => {
    setEditingId(null);
    setFormData(buildEmptyForm());
    setSelectedProjetoId('');
    setDialogOpen(true);
  };

  const openEdit = (reg: ProjetoMatriz) => {
    setEditingId(reg.id);
    const data = buildEmptyForm();
    // Fill projeto_matriz fields
    for (const f of matrizOnlyFields) {
      data[f.key] = (reg as any)[f.key] ?? '';
    }
    data.nome_empresa = reg.nome_empresa ?? '';

    // Fill extended data if available
    const ext = extendedDataMap[reg.id];
    if (ext) {
      for (const f of [...repositorioGithubFields, ...firebaseFields, ...supabaseFields]) {
        data[f.key] = ext[f.key] ?? '';
      }
    }

    setFormData(data);
    setSelectedProjetoId('');
    setDialogOpen(true);
  };

  const handleChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!formData.nome_empresa?.trim()) {
      toast({ title: 'Campo obrigatório', description: 'Informe o nome da empresa.', variant: 'destructive' });
      return;
    }
    setSaving(true);

    // Build projeto_matriz payload (only fields that exist in the table)
    const matrizPayload: Record<string, any> = {
      nome_empresa: formData.nome_empresa || null,
    };
    for (const f of matrizOnlyFields) {
      matrizPayload[f.key] = formData[f.key] || null;
    }
    // Keep legacy cred fields with summary data
    matrizPayload.cred_github = formData.repo_email_github || null;
    matrizPayload.cred_firebase = formData.fb_email_firebase || null;
    matrizPayload.cred_supabase = formData.sb_email_supabase || null;

    let error;
    let savedId = editingId;
    if (editingId) {
      ({ error } = await supabase.from('projeto_matriz').update(matrizPayload).eq('id', editingId));
    } else {
      const res = await supabase.from('projeto_matriz').insert(matrizPayload).select('id').single();
      error = res.error;
      if (res.data) savedId = res.data.id;
    }

    if (error) {
      toast({ title: 'Erro ao salvar', description: error.message, variant: 'destructive' });
    } else {
      // Store extended data in memory for webhook sending
      if (savedId) {
        const extData: FormData = {};
        for (const f of [...repositorioGithubFields, ...firebaseFields, ...supabaseFields]) {
          extData[f.key] = formData[f.key] || '';
        }
        setExtendedDataMap(prev => ({ ...prev, [savedId!]: extData }));
      }

      // Save nome_empresa to documentos_matriz as nome_projeto
      if (formData.nome_empresa?.trim()) {
        const { error: docError } = await supabase
          .from('documentos_matriz')
          .upsert(
            { nome_projeto: formData.nome_empresa.trim() },
            { onConflict: 'nome_projeto' }
          );
        if (docError) {
          console.warn('Erro ao salvar nome na documentos_matriz:', docError.message);
        }
      }

      toast({ title: editingId ? 'Registro atualizado' : 'Registro criado' });
      setDialogOpen(false);
      fetchRegistros();
    }
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    const { error } = await supabase.from('projeto_matriz').delete().eq('id', id);
    if (error) {
      toast({ title: 'Erro ao excluir', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Registro excluído' });
      setExtendedDataMap(prev => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      fetchRegistros();
    }
  };

  const buildFullPayload = (clientId: number) => {
    const cliente = registros.find(r => r.id === clientId);
    if (!cliente) return null;

    const ext = extendedDataMap[clientId] || {};

    return {
      // Projeto Matriz base data
      id: cliente.id,
      created_at: cliente.created_at,
      nome_empresa: cliente.nome_empresa,
      'firebase.ts': cliente['firebase.ts'],
      'client.ts': cliente['client.ts'],
      'config.toml': cliente['config.toml'],
      '.env': cliente['.env'],
      Restaurant_Header: cliente.Restaurant_Header,
      url_logo_empresa: cliente.url_logo_empresa,
      cor1_empresa: cliente.cor1_empresa,
      cor2_empresa: cliente.cor2_empresa,
      url_restaurant_banner_empresa: cliente.url_restaurant_banner_empresa,
      linha1_empresa: cliente.linha1_empresa,
      linha2_empresa: cliente.linha2_empresa,
      linha3_empresa: cliente.linha3_empresa,
      linha4_empresa: cliente.linha4_empresa,
      linha5_empresa: cliente.linha5_empresa,
      // Repositório GitHub
      repositorio_github: {
        email_github: ext.repo_email_github || null,
        projeto_github: ext.repo_projeto_github || null,
        url_github: ext.repo_url_github || null,
        repositorio_github: ext.repo_repositorio_github || null,
        pat_github: ext.repo_pat_github || null,
        branch_padrao: ext.repo_branch_padrao || null,
        webhook: ext.repo_webhook || null,
      },
      // Firebase
      firebase: {
        email_firebase: ext.fb_email_firebase || null,
        senha_email_firebase: ext.fb_senha_email_firebase || null,
        firebase_config_json: ext.fb_firebase_config_json || null,
        service_account_json: ext.fb_service_account_json || null,
      },
      // Supabase
      supabase: {
        email_supabase: ext.sb_email_supabase || null,
        senha_email_supabase: ext.sb_senha_email_supabase || null,
        id_projeto_supabase: ext.sb_id_projeto_supabase || null,
        organizacao_supabase: ext.sb_organizacao_supabase || null,
        url_supabase: ext.sb_url_supabase || null,
        publishable_key_supabase: ext.sb_publishable_key_supabase || null,
        secret_key_supabase: ext.sb_secret_key_supabase || null,
        database_password_supabase: ext.sb_database_password_supabase || null,
        webhook: ext.sb_webhook || null,
      },
    };
  };

  const handleSendToWebhook = async (clientId: number) => {
    const payload = buildFullPayload(clientId);
    if (!payload) return;

    if (!webhookUrl?.trim()) {
      toast({ title: 'Erro', description: 'URL do Webhook não informada.', variant: 'destructive' });
      return;
    }

    setSendingWebhook(true);
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      toast({ title: 'Enviado!', description: `Todos os dados de "${payload.nome_empresa}" enviados com sucesso.` });
    } catch (err: any) {
      toast({ title: 'Erro ao enviar', description: err.message, variant: 'destructive' });
    }
    setSendingWebhook(false);
    setSelectedClientId(null);
  };

  const renderFieldGroup = (title: string, fields: { key: string; label: string; multiline?: boolean }[]) => (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-primary border-b border-border pb-1">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {fields.map(({ key, label, multiline }) => (
          <div key={key} className={multiline ? 'md:col-span-2' : ''}>
            <label className="text-sm font-medium text-muted-foreground mb-1 block">{label}</label>
            {multiline ? (
              <Textarea
                value={formData[key] ?? ''}
                onChange={e => handleChange(key, e.target.value)}
                placeholder={label}
                rows={3}
              />
            ) : (
              <Input
                value={formData[key] ?? ''}
                onChange={e => handleChange(key, e.target.value)}
                placeholder={label}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Setar Novo Cliente</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={fetchRegistros} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Button onClick={openNew}>
            <Plus className="h-4 w-4 mr-2" /> Novo Cliente
          </Button>
        </div>
      </div>

      <div className="px-6 pt-4">
        <div className="rounded-lg border border-border bg-card p-4 space-y-2">
          <Label className="text-sm font-medium">Webhook</Label>
          <Input
            value={webhookUrl}
            onChange={e => setWebhookUrl(e.target.value)}
            placeholder="URL do Webhook"
            className="font-mono text-sm"
          />
        </div>
      </div>

      <div className="p-6">
        {loading ? (
          <p className="text-muted-foreground text-center py-12">Carregando...</p>
        ) : registros.length === 0 ? (
          <p className="text-muted-foreground text-center py-12">Nenhum registro encontrado.</p>
        ) : (
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">ID</TableHead>
                  <TableHead className="font-semibold">Empresa</TableHead>
                  <TableHead className="font-semibold">Cor 1</TableHead>
                  <TableHead className="font-semibold">Cor 2</TableHead>
                  <TableHead className="font-semibold">Criado em</TableHead>
                  <TableHead className="font-semibold text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registros.map(reg => (
                  <TableRow key={reg.id}>
                    <TableCell className="font-mono text-muted-foreground">{reg.id}</TableCell>
                    <TableCell className="font-medium">{reg.nome_empresa || '—'}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {reg.cor1_empresa && (
                          <span className="inline-block w-4 h-4 rounded-full border border-border" style={{ backgroundColor: reg.cor1_empresa }} />
                        )}
                        <span className="text-sm">{reg.cor1_empresa || '—'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {reg.cor2_empresa && (
                          <span className="inline-block w-4 h-4 rounded-full border border-border" style={{ backgroundColor: reg.cor2_empresa }} />
                        )}
                        <span className="text-sm">{reg.cor2_empresa || '—'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(reg.created_at).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <AlertDialog open={selectedClientId === reg.id} onOpenChange={(open) => !open && setSelectedClientId(null)}>
                          <AlertDialogTrigger asChild>
                            <Button variant="default" size="sm" onClick={() => setSelectedClientId(reg.id)} disabled={sendingWebhook}>
                              <Send className="h-3.5 w-3.5 mr-1.5" />
                              Setar Cliente
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Enviar dados para o Webhook?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Todos os dados de "{reg.nome_empresa}" (incluindo GitHub, Firebase e Supabase) serão enviados para o webhook configurado. Deseja continuar?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleSendToWebhook(reg.id)}>
                                {sendingWebhook ? 'Enviando...' : 'Enviar'}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                        <Button variant="ghost" size="icon" onClick={() => openEdit(reg)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Excluir registro?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. O registro de "{reg.nome_empresa}" será permanentemente excluído.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(reg.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Dialog for New/Edit */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Editar Cliente' : 'Novo Cliente'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Import from Project */}
            <div className="rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/30 p-4 space-y-3">
              <Label className="text-sm font-semibold flex items-center gap-2">
                <Download className="h-4 w-4" />
                Importar dados de um Projeto
              </Label>
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <Select value={selectedProjetoId} onValueChange={setSelectedProjetoId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um projeto..." />
                    </SelectTrigger>
                    <SelectContent>
                      {projetos.map(p => (
                        <SelectItem key={p.id} value={p.id.toString()}>
                          {p.id} - {p.nome_do_projeto}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="outline"
                  onClick={() => selectedProjetoId && importFromProjeto(Number(selectedProjetoId))}
                  disabled={!selectedProjetoId || loadingProjeto}
                >
                  {loadingProjeto ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
                  Importar
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Busca os dados de Repositório GitHub, Firebase e Supabase do projeto selecionado.
              </p>
            </div>

            {/* Nome Empresa */}
            <div className="rounded-lg border-2 border-primary/30 bg-primary/5 p-4 space-y-2">
              <label className="text-sm font-semibold text-primary">Nome da Empresa *</label>
              <Input
                value={formData.nome_empresa || ''}
                onChange={e => handleChange('nome_empresa', e.target.value)}
                placeholder="Informe o nome da empresa"
                className="text-lg font-medium"
              />
            </div>

            {/* Repositório GitHub */}
            {renderFieldGroup('Repositório GitHub', repositorioGithubFields)}

            {/* Firebase */}
            {renderFieldGroup('Firebase', firebaseFields)}

            {/* Supabase */}
            {renderFieldGroup('Supabase', supabaseFields)}

            {/* Other projeto_matriz fields */}
            {renderFieldGroup('Configurações do Projeto', matrizOnlyFields)}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SetarNovoCliente;
