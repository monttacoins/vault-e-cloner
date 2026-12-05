import { Heart, Database, Cloud, Flame, Server, Github, MapPin, LucideIcon } from 'lucide-react';

export interface TableConfig {
  table: string;
  title: string;
  icon: LucideIcon;
  fields: { key: string; label: string; sensitive?: boolean }[];
}

export const tableConfigs: TableConfig[] = [
  {
    table: 'lovable',
    title: 'Lovable',
    icon: Heart,
    fields: [
      { key: 'lovable', label: 'Lovable' },
      { key: 'email_lovable', label: 'Email Lovable' },
    ],
  },
  {
    table: 'supabase',
    title: 'Supabase',
    icon: Database,
    fields: [
      { key: 'email_supabase', label: 'Email' },
      { key: 'senha_email_supabase', label: 'Senha Email', sensitive: true },
      { key: 'id_projeto_supabase', label: 'ID Projeto' },
      { key: 'organizacao_supabase', label: 'Organização' },
      { key: 'url_supabase', label: 'URL' },
      { key: 'publishable_key_supabase', label: 'Publishable Key', sensitive: true },
      { key: 'secret_key_supabase', label: 'Secret Key', sensitive: true },
      { key: 'database_password_supabase', label: 'Database Password', sensitive: true },
      { key: 'token_supabase', label: 'Token', sensitive: true },
      { key: 'webhook', label: 'Webhook' },
    ],
  },
  {
    table: 'google_cloud',
    title: 'Google Cloud',
    icon: Cloud,
    fields: [
      { key: 'email_google_cloud', label: 'Email' },
      { key: 'senha_email_google_cloud', label: 'Senha Email', sensitive: true },
    ],
  },
  {
    table: 'projeto_google_cloud',
    title: 'Projeto Google Cloud',
    icon: Cloud,
    fields: [
      { key: 'projeto_google_cloud', label: 'Projeto GC' },
      { key: 'service_account_google_cloud', label: 'Service Account', sensitive: true },
      { key: 'ga4_data_api_key_google_cloud', label: 'GA4 Data API Key', sensitive: true },
      { key: 'google_maps_api_key_google_cloud', label: 'Google Maps API Key', sensitive: true },
    ],
  },
  {
    table: 'firebase',
    title: 'Firebase',
    icon: Flame,
    fields: [
      { key: 'email_firebase', label: 'Email' },
      { key: 'senha_email_firebase', label: 'Senha Email', sensitive: true },
      { key: 'firebase_config_json', label: 'Config JSON', sensitive: true },
      { key: 'service_account_json', label: 'Service Account JSON', sensitive: true },
    ],
  },
  {
    table: 'redis',
    title: 'Redis',
    icon: Server,
    fields: [
      { key: 'email_redis', label: 'Email' },
      { key: 'senha_email_redis', label: 'Senha Email', sensitive: true },
      { key: 'user_redis', label: 'Usuário' },
      { key: 'senha_redis', label: 'Senha', sensitive: true },
      { key: 'host_redis', label: 'Host' },
      { key: 'port_redis', label: 'Porta' },
      { key: 'database_number_redis', label: 'Database Number' },
      { key: 'ssl', label: 'SSL' },
      { key: 'nome_da_credencial', label: 'Nome da Credencial' },
      { key: 'webhook', label: 'Webhook' },
    ],
  },
  {
    table: 'github',
    title: 'GitHub',
    icon: Github,
    fields: [
      { key: 'email_github', label: 'Email' },
      { key: 'senha_email_github', label: 'Senha Email', sensitive: true },
      { key: 'webhook', label: 'Webhook' },
    ],
  },
  {
    table: 'repositorio_github',
    title: 'Repositório GitHub',
    icon: Github,
    fields: [
      { key: 'email_github', label: 'Email' },
      { key: 'projeto_github', label: 'Projeto' },
      { key: 'url_github', label: 'URL' },
      { key: 'repositorio_github', label: 'Repositório' },
      { key: 'pat_github', label: 'PAT', sensitive: true },
      { key: 'webhook', label: 'Webhook' },
    ],
  },
  {
    table: 'distance_matrix',
    title: 'Distance Matrix',
    icon: MapPin,
    fields: [
      { key: 'email_distance_matrix', label: 'Email' },
      { key: 'senha_email_distance_matrix', label: 'Senha Email', sensitive: true },
      { key: 'projeto_distance_matrix', label: 'Projeto' },
      { key: 'token_distance_matrix', label: 'Token', sensitive: true },
    ],
  },
  {
    table: 'postgres',
    title: 'Postgres',
    icon: Database,
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'type', label: 'Type' },
      { key: 'host', label: 'Host' },
      { key: 'database', label: 'Database' },
      { key: 'user', label: 'User' },
      { key: 'password', label: 'Password', sensitive: true },
      { key: 'port', label: 'Port' },
      { key: 'connections', label: 'Connections' },
      { key: 'ssl', label: 'SSL' },
      { key: 'webhook', label: 'Webhook' },
    ],
  },
];

export const defaultWebhooks: Record<string, string> = {
  supabase: 'https://n8n-n8n-start.yh11mi.easypanel.host/webhook/cria_credencial_supabase',
  redis: 'https://n8n-n8n-start.yh11mi.easypanel.host/webhook/cria_credencial_redis',
  postgres: 'https://n8n-n8n-start.yh11mi.easypanel.host/webhook/cria_credencial_postgres',
};

export const applyWebhookDefaults = (data: Record<string, Record<string, string>>) => {
  Object.entries(defaultWebhooks).forEach(([table, url]) => {
    if (!data[table]) data[table] = {};
    if (!data[table]['webhook']?.trim()) data[table]['webhook'] = url;
  });
  return data;
};

export const getPostgresUser = (idProjetoSupabase?: string) => {
  const raw = (idProjetoSupabase || '').trim();
  const m = raw.match(/\(([^)]+)\)/);
  const id = m ? m[1].trim() : raw;
  return id ? `postgres.${id}` : 'postgres.(ID_PROJETO_SUPABASE)';
};

export const applyPostgresDefaults = (pg: Record<string, string>, idProjetoSupabase?: string) => ({
  ...pg,
  type: pg.type || 'postgres',
  database: pg.database || 'postgres',
  user: pg.user || getPostgresUser(idProjetoSupabase),
  ssl: pg.ssl || 'disable',
  connections: pg.connections || '100',
});
