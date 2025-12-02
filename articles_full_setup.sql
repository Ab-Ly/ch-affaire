-- Combined SQL: Create articles table, mouvements_stock, triggers, and seed data

-- Enable pgcrypto for gen_random_uuid
create extension if not exists "pgcrypto";

-- 1) Create articles table
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  ref text not null,
  name text not null,
  unit text default 'unit',
  pu numeric(12,2) not null check (pu >= 0),
  stock_qty integer not null default 0 check (stock_qty >= 0),
  stock_val numeric(14,2) not null default 0 check (stock_val >= 0),
  type text not null default 'stockable',
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists articles_ref_idx on public.articles (ref);

-- Trigger to auto-calculate stock_val and update timestamps
create or replace function public.articles_update_stock_val() returns trigger as $$
begin
  new.stock_val := coalesce(new.pu,0) * coalesce(new.stock_qty,0);
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_articles_stock_val on public.articles;
create trigger trg_articles_stock_val
  before insert or update on public.articles
  for each row execute function public.articles_update_stock_val();


-- 2) Create mouvements_stock table and example trigger function for ventes
create table if not exists public.mouvements_stock (
  id uuid primary key default gen_random_uuid(),
  article_ref text not null,
  qty_delta integer not null,
  reason text not null,
  related_id uuid,
  created_by text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_vente_stock_movement() returns trigger as $$
begin
  -- Insert a mouvement record for the sale
  insert into public.mouvements_stock(article_ref, qty_delta, reason, related_id, created_by)
  values (new.article_ref, -1 * coalesce(new.qty,0), 'vente', new.id, current_setting('request.jwt.claims.email', true));

  -- Update articles stock_qty (ensure non-negative)
  update public.articles set stock_qty = greatest(0, coalesce(stock_qty,0) - coalesce(new.qty,0)) where ref = new.article_ref;
  return new;
end;
$$ language plpgsql;

-- To attach the trigger to your ventes table, adapt the example below (uncomment and modify table/column names):
-- drop trigger if exists trg_ventes_mouvement on public.ventes;
-- create trigger trg_ventes_mouvement after insert on public.ventes
-- for each row execute function public.handle_vente_stock_movement();


-- 3) Seed data for articles (INSERT ... ON CONFLICT)

insert into public.articles (ref, name, unit, pu, stock_qty)
values
  ('10622','ATF bidon 1L','bidon',65.00,34),
  ('11067','Xpro Ultra 5W-40 5L','bidon',550.00,42),
  ('11068','Xpro Hyper 10W-40 1L','bidon',68.00,37),
  ('11069','Xpro Hyper 10W-40 5L','bidon',305.00,40),
  ('11072','Xpro Extra 20W-50 1L','bidon',50.00,117),
  ('11073','Xpro Extra 20W-50 4L','bidon',190.00,49),
  ('11074','Xpro Ultim 15W-40 1L','bidon',56.00,39),
  ('11075','Xpro Ultim 15W-40 5L','bidon',250.00,48),
  ('11077','Xpro Super 15W-40 1L','bidon',52.00,120),
  ('11078','Xpro Super 15W-40 5L','bidon',230.00,30),
  ('11080','Xpro plus 40 1L','bidon',48.00,46),
  ('11082','Xpro plus 40 5L','bidon',210.00,32),
  ('11084','Xpro Plus 50 1L','bidon',48.00,156),
  ('11086','Xpro Plus 50 5L','bidon',210.00,32),
  ('11088','Xpro Regular 50 25L','bidon',780.12,4),
  ('11089','Xpro Regular 40 1L','bidon',44.00,37),
  ('11090','Xpro Regular 40 5L','bidon',192.00,75),
  ('11092','2T 1L','bidon',42.00,41),
  ('11093','Xpro Hyper 10W-40 205L','bidon',36.29,994),
  ('11101','Gear Oil GX 80W-90 1L','bidon',55.00,56),
  ('11102','Gear Oil GX 80W-90 2L','bidon',94.00,46),
  ('11103','Gear Oil GX 80W-90 25L','bidon',976.80,6),
  ('11104','Gear OIL GX 85W-140 2L','bidon',96.00,58),
  ('11105','Gear OIL GX 85W-140 25L','bidon',976.80,4),
  ('11106','Xpro HD 10W 2L','bidon',79.00,72),
  ('11135','Xpro Regular 50 2L','bidon',89.00,161),
  ('11145','Xpro Regular 50 1L','bidon',44.00,59),
  ('11179','Xpro Regular 50 5L','bidon',192.00,91),
  ('11256','Eau de batterie bidon 1L','bidon',6.00,18),
  ('11257','Liquide de refroidissement bidon 1L','bidon',15.00,34),
  ('11258','Lave glace bidon 1L','bidon',17.00,165),
  ('11274','Xpro Ultra 5W-40 1L','bidon',120.00,74),
  ('11294','Brake fluid DOT 4 500 ml','bidon',50.00,49),
  ('11354','AdBlue BASF en Tonnelet 10L','bidon',215.00,90),
  ('11374','Xpro Ultra Light 5W-30 1L','bidon',130.00,97),
  ('11376','Xpro Ultra Light 5W-30 5L','bidon',620.00,77),
  ('11396','GRAISSE MULTI-USAGE N°2 180 KG','bidon',47.22,1),
  ('11404','Liquide de refroidissement bidon 5L','bidon',65.00,103),
  ('11405','Lave glace bidon 5L','bidon',65.00,76),
  ('11476','Hydraulic 68 Tonnelet 20L','bidon',572.61,4),
  ('11484','Xpro Super 15W-40Â Â Tonnelet 20L','bidon',659.25,6),
  ('11487','Xpro Regular 50 Tonnelet 20L','bidon',593.08,8),
  ('11488','Xpro Regular 40 Tonnelet 20L','bidon',571.52,12),
  ('11489','GearOil GX 80W-90 Tonnelet 20L','bidon',710.59,5),
  ('11490','GearOil GX 85W-140 Tonnelet 20L','bidon',711.60,6),
  ('11491','Xpro HD 10W Tonnelet 20L','bidon',591.22,7),
  ('11508','Extra essene treat cart 12x300ml','bidon',65.00,67),
  ('11509','Extra diesel treat cart 12x300ml','bidon',65.00,33),
  ('11510','Stop fuite cart 12x300ml','bidon',65.00,48),
  ('11511','Viscosity plus cart 12x300m','bidon',65.00,35)
on conflict (ref) do update
set name = excluded.name,
    unit = excluded.unit,
    pu = excluded.pu,
    stock_qty = excluded.stock_qty,
    updated_at = now();

-- End of combined SQL
