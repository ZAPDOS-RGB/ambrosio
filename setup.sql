-- Ambrosio Central de Negócios: cole tudo no Supabase > SQL Editor > Run (uma vez só).

create table if not exists public.membros (
  user_id uuid primary key references auth.users on delete cascade,
  email text,
  nome text,
  aprovado boolean not null default false,
  admin boolean not null default false,
  criado timestamptz not null default now()
);

create table if not exists public.docs (
  id uuid primary key,
  col text not null,
  data jsonb not null default '{}'::jsonb,
  criado timestamptz not null default now(),
  atualizado timestamptz not null default now(),
  autor uuid default auth.uid()
);
create index if not exists docs_col on public.docs (col);

create or replace function public.e_membro() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.membros where user_id = auth.uid() and aprovado);
$$;
create or replace function public.e_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.membros where user_id = auth.uid() and aprovado and admin);
$$;

-- Toda conta nova vira um membro "aguardando". A primeira conta criada vira administrador.
create or replace function public.novo_membro() returns trigger
language plpgsql security definer set search_path = public as $$
declare primeiro boolean;
begin
  select not exists (select 1 from public.membros) into primeiro;
  insert into public.membros (user_id, email, nome, aprovado, admin)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nome', ''), primeiro, primeiro);
  return new;
end $$;
drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.novo_membro();

-- Permissões de acesso pela API (projetos novos do Supabase não liberam sozinhos)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.docs, public.membros to authenticated;
grant execute on function public.e_membro(), public.e_admin() to authenticated;

alter table public.membros enable row level security;
alter table public.docs enable row level security;

drop policy if exists "ver membros" on public.membros;
create policy "ver membros" on public.membros for select using (user_id = auth.uid() or public.e_membro());
drop policy if exists "admin edita membros" on public.membros;
create policy "admin edita membros" on public.membros for update using (public.e_admin()) with check (public.e_admin());
drop policy if exists "admin remove membros" on public.membros;
create policy "admin remove membros" on public.membros for delete using (public.e_admin() and user_id <> auth.uid());

drop policy if exists "equipe le" on public.docs;
create policy "equipe le" on public.docs for select using (public.e_membro());
drop policy if exists "equipe cria" on public.docs;
create policy "equipe cria" on public.docs for insert with check (public.e_membro() and (col <> 'config' or public.e_admin()));
drop policy if exists "equipe edita" on public.docs;
create policy "equipe edita" on public.docs for update using (public.e_membro() and (col <> 'config' or public.e_admin())) with check (public.e_membro());
drop policy if exists "equipe apaga" on public.docs;
create policy "equipe apaga" on public.docs for delete using (public.e_membro() and col <> 'config');

-- Arquivos (fotos, áudios, PDFs)
insert into storage.buckets (id, name, public, file_size_limit)
values ('arquivos', 'arquivos', false, 52428800)
on conflict (id) do nothing;
drop policy if exists "equipe le arquivos" on storage.objects;
create policy "equipe le arquivos" on storage.objects for select using (bucket_id = 'arquivos' and public.e_membro());
drop policy if exists "equipe envia arquivos" on storage.objects;
create policy "equipe envia arquivos" on storage.objects for insert with check (bucket_id = 'arquivos' and public.e_membro());
drop policy if exists "equipe apaga arquivos" on storage.objects;
create policy "equipe apaga arquivos" on storage.objects for delete using (bucket_id = 'arquivos' and public.e_membro());

-- Atualização ao vivo entre os celulares
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- Contas criadas antes deste SQL: entram na equipe (a mais antiga vira administradora, se ainda não houver nenhuma).
insert into public.membros (user_id, email, nome, aprovado, admin)
select u.id, u.email, coalesce(u.raw_user_meta_data->>'nome', ''), f.primeiro, f.primeiro
from auth.users u
cross join lateral (select not exists (select 1 from public.membros) and u.id = (select id from auth.users order by created_at limit 1) as primeiro) f
on conflict (user_id) do nothing;
