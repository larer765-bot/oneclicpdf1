-- Schéma Supabase pour OneClicPDF
-- Copiez et exécutez ce script dans Supabase > SQL Editor.

-- 1. Table des profils utilisateurs (remplie automatiquement à l'inscription)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Lecture de son propre profil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Mise à jour de son propre profil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Préférences et statistiques synchronisées par utilisateur
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  favorites text[] not null default '{}',
  files_processed integer not null default 0,
  bytes_processed bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

create policy "Lecture de ses propres préférences"
  on public.user_preferences for select
  using (auth.uid() = user_id);

create policy "Création de ses propres préférences"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

create policy "Mise à jour de ses propres préférences"
  on public.user_preferences for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Messages envoyés depuis la page Contact
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default 'Question générale',
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create policy "Tout visiteur peut envoyer un message de contact"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

-- 4. Déclencheur automatique à l'inscription d'un utilisateur
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Fonction RPC pour permettre à un utilisateur de supprimer son propre compte (RGPD)
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  current_uid uuid := auth.uid();
begin
  if current_uid is null then
    raise exception 'Non authentifié';
  end if;
  delete from auth.users where id = current_uid;
end;
$$;

grant execute on function public.delete_own_account() to authenticated;
