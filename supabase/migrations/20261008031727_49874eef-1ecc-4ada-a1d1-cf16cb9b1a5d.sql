CREATE TABLE public.postgres (
  projeto_id bigint PRIMARY KEY REFERENCES public.projetos(id) ON DELETE CASCADE,
  name text,
  type text DEFAULT 'postgres',
  host text,
  database text DEFAULT 'postgres',
  "user" text,
  password text,
  port text,
  connections text DEFAULT '100',
  ssl text DEFAULT 'disable',
  webhook text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.postgres TO anon, authenticated;
GRANT ALL ON public.postgres TO service_role;
ALTER TABLE public.postgres ENABLE ROW LEVEL SECURITY;
CREATE POLICY "All Permissive" ON public.postgres FOR ALL USING (true) WITH CHECK (true);