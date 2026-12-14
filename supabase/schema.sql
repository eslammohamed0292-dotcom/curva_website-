-- CURVA database schema. Run once in Supabase: SQL Editor > New query > paste > Run.

create extension if not exists "pgcrypto";

create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  image_url text,
  sort_order int not null default 0,
  show_on_home boolean not null default true,
  show_in_menu boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  details text[] not null default '{}',
  fabric text,
  care text,
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2),
  category_id uuid references public.categories(id) on delete set null,
  sizes text[] not null default '{S,M,L,XL,XXL}',
  colors jsonb not null default '[]',
  images text[] not null default '{}',
  is_new boolean not null default false,
  is_best_seller boolean not null default false,
  show_on_home boolean not null default true,
  is_published boolean not null default true,
  is_sample boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_flags_idx on public.products(is_new, is_best_seller, is_published);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  brand_name text not null default 'CURVA',
  tagline text not null default 'Considered essentials in heavyweight fabrics.',
  announcement_text text not null default '',
  hero_image text, hero_title text not null default 'New season essentials',
  hero_subtitle text not null default 'Heavyweight fabrics, clean lines, made to last.',
  hero_cta_label text not null default 'Shop new arrivals', hero_cta_href text not null default '/collections/new-arrivals',
  banner_enabled boolean not null default true, banner_image text,
  banner_title text not null default 'The hoodie edit', banner_text text not null default 'Heavyweight fleece, cut boxy and worn in.',
  banner_cta_label text not null default 'Shop hoodies', banner_cta_href text not null default '/collections/hoodies',
  about_title text not null default 'About CURVA',
  about_body text not null default E'CURVA makes clean, considered clothing: heavyweight fabrics, precise cuts and colors that work together.\n\nEvery piece is designed to be worn often and to last. Edit this page any time from Admin > Settings.',
  contact_email text not null default '', whatsapp text not null default '',
  instagram text not null default '', tiktok text not null default '', facebook text not null default '',
  pinterest text not null default '', youtube text not null default '',
  currency text not null default 'USD',
  updated_at timestamptz not null default now()
);
insert into public.settings (id, hero_image, banner_image) values (1, '/samples/hero.svg', '/samples/banner.svg') on conflict (id) do nothing;

insert into public.categories (slug, name, description, image_url, sort_order) values
 ('hoodies','Hoodies','Heavyweight fleece, boxy cuts.','/samples/hoodies-1.svg',1),
 ('t-shirts','T-Shirts','Dense cotton jersey in clean shapes.','/samples/t-shirts-1.svg',2),
 ('shirts','Shirts','Woven shirts with a relaxed line.','/samples/shirts-1.svg',3),
 ('trousers','Trousers','Wide, pleated and utility cuts.','/samples/trousers-1.svg',4),
 ('jackets','Jackets','Outer layers built for every season.','/samples/jackets-1.svg',5),
 ('sweatshirts','Sweatshirts','Soft loopback crews and zips.','/samples/sweatshirts-1.svg',6)
on conflict (slug) do nothing;

-- Row level security
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.settings enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select using (true);
drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products for select using (is_published or public.is_admin());
drop policy if exists "products admin write" on public.products;
create policy "products admin write" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "settings public read" on public.settings;
create policy "settings public read" on public.settings for select using (true);
drop policy if exists "settings admin write" on public.settings;
create policy "settings admin write" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- Image storage (public bucket, only admins can upload or delete)
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true) on conflict (id) do nothing;
drop policy if exists "images public read" on storage.objects;
create policy "images public read" on storage.objects for select using (bucket_id = 'product-images');
drop policy if exists "images admin insert" on storage.objects;
create policy "images admin insert" on storage.objects for insert with check (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "images admin update" on storage.objects;
create policy "images admin update" on storage.objects for update using (bucket_id = 'product-images' and public.is_admin());
drop policy if exists "images admin delete" on storage.objects;
create policy "images admin delete" on storage.objects for delete using (bucket_id = 'product-images' and public.is_admin());
