# Supabase Auth + Chat History (WebApp SJK)

Dokumen ini menjelaskan cara menambahkan **Login, Register, Logout** memakai **Supabase Auth** dan menyimpan **chat history per akun**.

## 1) Buat Project Supabase
1. Masuk Supabase Dashboard → buat project baru.
2. Catat:
   - **Project URL** (SUPABASE_URL)
   - **Anon public key** (SUPABASE_ANON_KEY)

> Catatan: `anon key` memang dipakai di frontend (public). Yang penting **RLS** aktif dan policy benar.

## 2) Jalankan SQL (Tables + RLS Policies)
Buka Supabase → **SQL Editor** → jalankan skrip ini:

```sql
-- chats: list percakapan per user
create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Chat baru',
  created_at timestamptz not null default now()
);

-- messages: isi percakapan
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- otomatis isi user_id saat insert (dari auth.uid())
create or replace function public.set_user_id()
returns trigger as $$
begin
  if new.user_id is null then
    new.user_id := auth.uid();
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists set_user_id_chats on public.chats;
create trigger set_user_id_chats
before insert on public.chats
for each row execute function public.set_user_id();

drop trigger if exists set_user_id_messages on public.messages;
create trigger set_user_id_messages
before insert on public.messages
for each row execute function public.set_user_id();

-- Aktifkan RLS
alter table public.chats enable row level security;
alter table public.messages enable row level security;

-- POLICY: hanya owner boleh akses datanya
drop policy if exists "chats_select_own" on public.chats;
create policy "chats_select_own"
on public.chats for select
using (auth.uid() = user_id);

drop policy if exists "chats_insert_own" on public.chats;
create policy "chats_insert_own"
on public.chats for insert
with check (auth.uid() = user_id);

drop policy if exists "chats_update_own" on public.chats;
create policy "chats_update_own"
on public.chats for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "chats_delete_own" on public.chats;
create policy "chats_delete_own"
on public.chats for delete
using (auth.uid() = user_id);

drop policy if exists "messages_select_own" on public.messages;
create policy "messages_select_own"
on public.messages for select
using (auth.uid() = user_id);

drop policy if exists "messages_insert_own" on public.messages;
create policy "messages_insert_own"
on public.messages for insert
with check (auth.uid() = user_id);

drop policy if exists "messages_delete_own" on public.messages;
create policy "messages_delete_own"
on public.messages for delete
using (auth.uid() = user_id);
```

## 3) Set ENV di Project Node
Buat file `.env` di folder `webapp-sjk/` (selevel `index.js`):

```env
SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
N8N_WEBHOOK_URL=https://YOUR_NGROK_OR_DOMAIN/webhook/webapp-sjk-ask
PORT=3000
```

## 4) Jalankan App
```bash
cd webapp-sjk
npm install
npm run dev
```

Buka:
- `http://localhost:3000/login`
- `http://localhost:3000/register`
- `http://localhost:3000/` (chat — butuh login)

## 5) Perilaku Sistem
- **Login/Register/Logout** via Supabase Auth (email + password).
- Setiap user punya data sendiri:
  - daftar chat (tabel `chats`)
  - isi pesan (tabel `messages`)
- UI history kiri akan menampilkan chat milik akun yang sedang login.

## Troubleshooting cepat
- Kalau login sukses tapi chat kosong / error insert:
  - pastikan **RLS enable** dan policy sudah ada
  - pastikan trigger `set_user_id_*` berhasil dibuat
- Kalau register butuh email verification:
  - cek Supabase Auth settings (Email confirmations).
