import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import EditableServiceCard from '@/components/EditableServiceCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LogOut, FolderOpen, Plus, Trash2, Save, RefreshCw, Copy, Search, CopyPlus, ExternalLink, FileDown } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { tableConfigs, applyPostgresDefaults, getPostgresUser, applyWebhookDefaults } from '@/lib/tableSchema';
import { useToast } from '@/hooks/use-toast';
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

interface Projeto {
  id: number;
  nome_do_projeto: string;
  email_perfil: string | null;
  url_do_projeto: string | null;
  observacoes: string | null;
}

type AllData = Record<string, Record<string, string>>;

const Dashboard = () => {
  const { signOut, user } = useAuth();
  const { toast } = useToast();
  const [projetos, setProjetos] = useState<Projeto[]>([]);
  const [selectedProjetoId, setSelectedProjetoId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  // Project-level fields
  const [nomeProjeto, setNomeProjeto] = useState('');
  const [emailPerfil, setEmailPerfil] = useState('');
  const [urlProjeto, setUrlProjeto] = useState('');
  const [observacoes, setObservacoes] = useState('');

  // All table data keyed by table name
  const [allData, setAllData] = useState<AllData>({});

  // Shared webhook registries
  const [webhooksSupabase, setWebhooksSupabase] = useState<string[]>([]);
  const [webhooksRedis, setWebhooksRedis] = useState<string[]>([]);

  // Search
  const [searchTerm, setSearchTerm] = useState('');
  const [allProjectsData, setAllProjectsData] = useState<Record<number, AllData>>({});

  // Clone
  const [cloneOrigem, setCloneOrigem] = useState('');
  const [cloneDestino, setCloneDestino] = useState('');
  const [cloning, setCloning] = useState(false);

  const isNewProject = selectedProjetoId === '__new__';
  const currentProjeto = projetos.find((p) => p.id.toString() === selectedProjetoId);

  const getMatchLocations = (p: Projeto): string[] => {
    if (!searchTerm.trim()) return [];
    const term = searchTerm.toLowerCase();
    const matches: string[] = [];
    if (p.nome_do_projeto?.toLowerCase().includes(term)) matches.push('Nome');
    if (p.email_perfil?.toLowerCase().includes(term)) matches.push('Email');
    if (p.url_do_projeto?.toLowerCase().includes(term)) matches.push('URL');
    const pData = allProjectsData[p.id];
    if (pData) {
      for (const tc of tableConfigs) {
        const tableData = pData[tc.table];
        if (tableData && Object.values(tableData).some((val) => val?.toLowerCase().includes(term))) {
          matches.push(tc.title);
        }
      }
    }
    return matches;
  };

  const filteredProjetos = searchTerm.trim()
    ? projetos.filter((p) => getMatchLocations(p).length > 0)
    : projetos;

  useEffect(() => {
    fetchProjetos();
    fetchWebhooks();
  }, []);

  useEffect(() => {
    if (selectedProjetoId && !isNewProject) {
      fetchAllData(Number(selectedProjetoId));
    } else if (isNewProject) {
      setNomeProjeto('');
      setEmailPerfil('');
      setUrlProjeto('');
      setObservacoes('');
      setEmailPerfil('');
      const empty: AllData = {};
      tableConfigs.forEach((tc) => {
        empty[tc.table] = {};
        tc.fields.forEach((f) => (empty[tc.table][f.key] = ''));
      });
      empty['postgres'] = applyPostgresDefaults(empty['postgres']);
      applyWebhookDefaults(empty);
      setAllData(empty);
    }
  }, [selectedProjetoId]);

  const fetchProjetos = async () => {
    const { data } = await supabase.from('projetos').select('*').order('id');
    if (data) {
      setProjetos(data);
      if (data.length > 0) setSelectedProjetoId(data[0].id.toString());
      // Pre-fetch all projects data for search
      fetchAllProjectsData(data);
    }
    setLoading(false);
  };

  const fetchAllProjectsData = async (projetosList: Projeto[]) => {
    const results = await Promise.all(
      projetosList.map(async (p) => {
        const tableResults = await Promise.all(
          tableConfigs.map((tc) =>
            supabase.from(tc.table).select('*').eq('projeto_id', p.id).maybeSingle()
          )
        );
        const data: AllData = {};
        tableConfigs.forEach((tc, i) => {
          data[tc.table] = {};
          const row = tableResults[i].data;
          tc.fields.forEach((f) => {
            data[tc.table][f.key] = row?.[f.key] ? String(row[f.key]) : '';
          });
        });
        return { id: p.id, data };
      })
    );
    const map: Record<number, AllData> = {};
    results.forEach((r) => (map[r.id] = r.data));
    setAllProjectsData(map);
  };

  const fetchWebhooks = async () => {
    const [supRes, redRes] = await Promise.all([
      supabase.from('webhooks_supabase').select('webhook'),
      supabase.from('webhooks_redis').select('webhook'),
    ]);
    if (supRes.data) setWebhooksSupabase(supRes.data.map((r: any) => r.webhook).filter(Boolean));
    if (redRes.data) setWebhooksRedis(redRes.data.map((r: any) => r.webhook).filter(Boolean));
  };

  const fetchAllData = async (projetoId: number) => {
    setDataLoading(true);

    const projeto = projetos.find((p) => p.id === projetoId);
    if (projeto) {
      setNomeProjeto(projeto.nome_do_projeto || '');
      setEmailPerfil(projeto.email_perfil || '');
      setUrlProjeto(projeto.url_do_projeto || '');
      setObservacoes(projeto.observacoes || '');
    }

    const results = await Promise.all(
      tableConfigs.map((tc) =>
        supabase.from(tc.table).select('*').eq('projeto_id', projetoId).maybeSingle()
      )
    );

    const data: AllData = {};
    tableConfigs.forEach((tc, i) => {
      data[tc.table] = {};
      const row = results[i].data;
      tc.fields.forEach((f) => {
        data[tc.table][f.key] = row?.[f.key] ? String(row[f.key]) : '';
      });
    });

    data['postgres'] = applyPostgresDefaults(data['postgres'] || {}, data['supabase']?.['id_projeto_supabase']);
    applyWebhookDefaults(data);
    setAllData(data);
    setDataLoading(false);
  };

  const handleFieldChange = (table: string, key: string, value: string) => {
    setAllData((prev) => {
      const next = { ...prev, [table]: { ...prev[table], [key]: value } };
      if (table === 'supabase' && key === 'id_projeto_supabase') {
        const pg = prev['postgres'] || {};
        const oldAuto = getPostgresUser(prev['supabase']?.['id_projeto_supabase']);
        if (!pg.user || pg.user === oldAuto) {
          next['postgres'] = { ...pg, user: getPostgresUser(value) };
        }
      }
      return next;
    });
  };

  const handleGenerateEnv = () => {
    try {
      const sup = allData['supabase'] || {};
      const fb = allData['firebase'] || {};
      let fbCfg: any = {};
      const raw = fb['firebase_config_json'];
      if (raw) {
        try {
          fbCfg = JSON.parse(raw);
        } catch {
          // try to extract keys via regex from a JS-like object
          const m = (k: string) => {
            const r = new RegExp(`["']?${k}["']?\\s*:\\s*["']([^"']+)["']`);
            const x = raw.match(r);
            return x ? x[1] : '';
          };
          fbCfg = {
            apiKey: m('apiKey'),
            authDomain: m('authDomain'),
            projectId: m('projectId'),
            storageBucket: m('storageBucket'),
            messagingSenderId: m('messagingSenderId'),
            appId: m('appId'),
          };
        }
      }

      const lines = [
        `VITE_SUPABASE_PROJECT_ID="${sup['id_projeto_supabase'] || ''}"`,
        `VITE_SUPABASE_PUBLISHABLE_KEY="${sup['publishable_key_supabase'] || ''}"`,
        `VITE_SUPABASE_URL="${sup['url_supabase'] || ''}"`,
        ``,
        `VITE_FIREBASE_API_KEY="${fbCfg.apiKey || ''}"`,
        `VITE_FIREBASE_AUTH_DOMAIN="${fbCfg.authDomain || ''}"`,
        `VITE_FIREBASE_PROJECT_ID="${fbCfg.projectId || ''}"`,
        `VITE_FIREBASE_STORAGE_BUCKET="${fbCfg.storageBucket || ''}"`,
        `VITE_FIREBASE_MESSAGING_SENDER_ID="${fbCfg.messagingSenderId || ''}"`,
        `VITE_FIREBASE_APP_ID="${fbCfg.appId || ''}"`,
        ``,
      ].join('\n');

      const blob = new Blob([lines], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '.env';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({ title: '.env gerado', description: 'Download iniciado.' });
    } catch (err: any) {
      toast({ title: 'Erro ao gerar .env', description: err.message, variant: 'destructive' });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      let projetoId: number;

      if (isNewProject) {
        if (!nomeProjeto.trim()) {
          toast({ title: 'Erro', description: 'Nome do projeto é obrigatório.', variant: 'destructive' });
          setSaving(false);
          return;
        }
        const { data, error } = await supabase
          .from('projetos')
          .insert({ nome_do_projeto: nomeProjeto.trim(), email_perfil: emailPerfil || null, url_do_projeto: urlProjeto || null, observacoes: observacoes || null })
          .select()
          .single();
        if (error) throw error;
        projetoId = data.id;
      } else {
        projetoId = Number(selectedProjetoId);
        const { error } = await supabase
          .from('projetos')
          .update({ nome_do_projeto: nomeProjeto.trim(), email_perfil: emailPerfil || null, url_do_projeto: urlProjeto || null, observacoes: observacoes || null })
          .eq('id', projetoId);
        if (error) throw error;
      }

      // Upsert all tables
      await Promise.all(
        tableConfigs.map((tc) => {
          const row: Record<string, any> = { projeto_id: projetoId };
          tc.fields.forEach((f) => {
            row[f.key] = allData[tc.table]?.[f.key] || null;
          });
          return supabase.from(tc.table).upsert(row, { onConflict: 'projeto_id' });
        })
      );

      // Save new webhooks to shared registries
      const supabaseWebhook = allData['supabase']?.['webhook']?.trim();
      if (supabaseWebhook && !webhooksSupabase.includes(supabaseWebhook)) {
        await supabase.from('webhooks_supabase').insert({ webhook: supabaseWebhook });
      }
      const redisWebhook = allData['redis']?.['webhook']?.trim();
      if (redisWebhook && !webhooksRedis.includes(redisWebhook)) {
        await supabase.from('webhooks_redis').insert({ webhook: redisWebhook });
      }

      // Refresh webhook lists
      await fetchWebhooks();

      toast({ title: 'Salvo!', description: 'Todos os dados foram salvos com sucesso.' });

      // Refresh projects list
      const { data: refreshed } = await supabase.from('projetos').select('*').order('id');
      if (refreshed) {
        setProjetos(refreshed);
        if (isNewProject) {
          setSelectedProjetoId(projetoId.toString());
        }
      }
    } catch (err: any) {
      toast({ title: 'Erro ao salvar', description: err.message, variant: 'destructive' });
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (isNewProject) return;
    const projetoId = Number(selectedProjetoId);

    try {
      // Delete from all related tables first
      await Promise.all(
        tableConfigs.map((tc) => supabase.from(tc.table).delete().eq('projeto_id', projetoId))
      );
      // Then delete the project
      const { error } = await supabase.from('projetos').delete().eq('id', projetoId);
      if (error) throw error;

      toast({ title: 'Excluído', description: 'Projeto excluído com sucesso.' });
      const remaining = projetos.filter((p) => p.id !== projetoId);
      setProjetos(remaining);
      setSelectedProjetoId(remaining.length > 0 ? remaining[0].id.toString() : '__new__');
    } catch (err: any) {
      toast({ title: 'Erro ao excluir', description: err.message, variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <FolderOpen className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground">Vault</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              onClick={handleGenerateEnv}
              disabled={!selectedProjetoId || isNewProject}
              className="bg-green-600 text-white hover:bg-green-700"
            >
              <FileDown className="mr-2 h-4 w-4" /> Gerar .env
            </Button>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar em todos os projetos..."
                className="w-[220px] pl-8 h-10"
              />
            </div>
            <Select value={selectedProjetoId} onValueChange={setSelectedProjetoId}>
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Selecione um projeto" />
              </SelectTrigger>
              <SelectContent>
                {filteredProjetos.map((p) => {
                  const matches = getMatchLocations(p);
                  return (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      <div className="flex flex-col items-start">
                        <span>{p.id} - {p.nome_do_projeto}</span>
                        {matches.length > 0 && (
                          <span className="text-xs text-muted-foreground">
                            Encontrado em: {matches.join(', ')}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  );
                })}
                <SelectItem value="__new__">
                  <span className="flex items-center gap-1">
                    <Plus className="h-3.5 w-3.5" /> Novo Projeto
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="icon" onClick={() => !isNewProject && fetchAllData(Number(selectedProjetoId))} title="Atualizar">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="mr-2 h-4 w-4" /> Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-7xl p-4 space-y-4">
        {/* Project Name & Email */}
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="w-full sm:w-1/4 space-y-1">
            <label className="text-sm font-medium text-foreground">Nome do Projeto</label>
            <Input
              value={nomeProjeto}
              onChange={(e) => setNomeProjeto(e.target.value)}
              placeholder="Nome do projeto"
              className="text-lg font-semibold"
            />
          </div>
          <div className="w-full sm:w-1/4 space-y-1">
            <label className="text-sm font-medium text-foreground">Email do Perfil</label>
            <Input
              value={emailPerfil}
              onChange={(e) => setEmailPerfil(e.target.value)}
              placeholder="email@exemplo.com"
            />
          </div>
          <div className="w-full sm:w-2/4 space-y-1">
            <label className="text-sm font-medium text-foreground">URL do Projeto</label>
            <div className="flex gap-2">
              <Input
                value={urlProjeto}
                onChange={(e) => setUrlProjeto(e.target.value)}
                placeholder="https://exemplo.com"
              />
              <Button
                variant="outline"
                size="icon"
                className="shrink-0"
                onClick={() => {
                  if (urlProjeto) {
                    navigator.clipboard.writeText(urlProjeto);
                    toast({ title: 'Copiado!', description: 'URL copiada para a área de transferência.' });
                  }
                }}
                title="Copiar URL"
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0"
                onClick={() => {
                  if (urlProjeto) {
                    let url = urlProjeto.trim();
                    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
                    window.open(url, '_blank', 'noopener,noreferrer');
                  }
                }}
                title="Abrir URL em nova aba"
                disabled={!urlProjeto}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">Observações</label>
          <Textarea
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Anotações sobre o projeto..."
            rows={3}
          />
        </div>

        {/* Service Cards */}
        {dataLoading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tableConfigs.map((tc) => (
              <EditableServiceCard
                key={tc.table}
                title={tc.title}
                icon={tc.icon}
                fields={tc.fields}
                values={allData[tc.table] || {}}
                onChange={(key, value) => handleFieldChange(tc.table, key, value)}
                showWebhookAction={['supabase', 'redis', 'github', 'repositorio_github', 'postgres'].includes(tc.table)}
                webhookOptions={tc.table === 'supabase' ? webhooksSupabase : tc.table === 'redis' ? webhooksRedis : []}
              />
            ))}
          </div>
        )}

        {/* Action buttons */}
        <div className="sticky bottom-0 bg-background/95 backdrop-blur border-t border-border py-3 -mx-4 px-4 flex items-center justify-between">
          <div>
            {!isNewProject && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="mr-2 h-4 w-4" /> Excluir Projeto
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir projeto?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Isso excluirá permanentemente o projeto "{nomeProjeto}" e todos os dados associados. Esta ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Excluir</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
          <Button onClick={handleSave} disabled={saving} size="lg">
            {saving ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {isNewProject ? 'Criar Projeto' : 'Salvar'}
          </Button>
        </div>

        {/* Clone Project Section */}
        <div className="border border-border rounded-lg p-4 space-y-3">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <CopyPlus className="h-5 w-5 text-primary" /> Clonar Projeto
          </h2>
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="w-full sm:w-1/4 space-y-1">
              <label className="text-sm font-medium text-foreground">Projeto Origem</label>
              <Input
                value={cloneOrigem}
                onChange={(e) => setCloneOrigem(e.target.value)}
                placeholder="Nº do projeto"
                type="number"
              />
            </div>
            <div className="w-full sm:w-1/4 space-y-1">
              <label className="text-sm font-medium text-foreground">Projeto Destino</label>
              <Input
                value={cloneDestino}
                onChange={(e) => setCloneDestino(e.target.value)}
                placeholder="Nº do projeto"
                type="number"
              />
            </div>
            <Button
              onClick={async () => {
                if (!cloneOrigem.trim() || !cloneDestino.trim()) {
                  toast({ title: 'Erro', description: 'Preencha os campos Origem e Destino.', variant: 'destructive' });
                  return;
                }
                setCloning(true);
                try {
                  const origemId = Number(cloneOrigem);
                  const tablesToClone = ['supabase', 'firebase', 'github', 'redis'];
                  const results = await Promise.all(
                    tablesToClone.map((t) =>
                      supabase.from(t).select('*').eq('projeto_id', origemId).maybeSingle()
                    )
                  );
                  const payload: Record<string, any> = {
                    projeto_origem: origemId,
                    projeto_destino: Number(cloneDestino),
                  };
                  tablesToClone.forEach((t, i) => {
                    const row = results[i].data;
                    if (row) {
                      const { id, projeto_id, ...fields } = row;
                      payload[t] = fields;
                    }
                  });
                  const res = await fetch('https://n8n-n8n-start.yh11mi.easypanel.host/webhook/cria_projeto_github', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                  });
                  if (!res.ok) throw new Error(`Erro ${res.status}`);
                  toast({ title: 'Clonado!', description: 'Dados enviados com sucesso para o webhook.' });
                } catch (err: any) {
                  toast({ title: 'Erro ao clonar', description: err.message, variant: 'destructive' });
                }
                setCloning(false);
              }}
              disabled={cloning}
              size="lg"
            >
              {cloning ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <CopyPlus className="mr-2 h-4 w-4" />}
              Clonar
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
