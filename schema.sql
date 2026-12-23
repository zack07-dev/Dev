create table managers(id uuid primary key references auth.users);
create table products(id text primary key, price int not null);
insert into products values ('ic',250),('ge',350),('ms',400),('wf',450),('cr',400),('ds',500),('dr',200);
create table orders(
 id bigint generated always as identity primary key,
 table_no int not null check (table_no between 1 and 8),
 name text, items jsonb not null, total int not null,
 status text not null default 'new' check (status in ('new','accepted','preparing','ready','delivered','cancelled')),
 created_at timestamptz not null default now());
create unique index one_active_per_table on orders(table_no) where status in ('new','accepted','preparing','ready');
alter table managers enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
create function is_manager() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from managers where id=auth.uid()) $$;
create policy m_read on orders for select to authenticated using (is_manager());
create policy m_update on orders for update to authenticated using (is_manager()) with check (is_manager());
create function busy_tables() returns setof int language sql security definer set search_path=public as
$$ select table_no from orders where status in ('new','accepted','preparing','ready') $$;
create function place_order(p_table int, p_name text, p_items jsonb) returns bigint
language plpgsql security definer set search_path=public as $$
declare v jsonb; s int; n bigint;
begin
 select jsonb_agg(jsonb_build_object('id',p.id,'q',x.q,'price',p.price)), sum(p.price*x.q) into v,s
 from jsonb_to_recordset(p_items) as x(id text,q int) join products p on p.id=x.id where x.q between 1 and 20;
 if v is null then raise exception 'empty order'; end if;
 insert into orders(table_no,name,items,total) values(p_table,left(p_name,30),v,s) returning id into n;
 return n;
end $$;
alter publication supabase_realtime add table orders;
-- صلاحيات Data API (لازمة في مشاريع Supabase الجديدة)
grant select, update on orders to authenticated;
grant execute on function is_manager() to authenticated;
grant execute on function busy_tables(), place_order(int,text,jsonb) to anon, authenticated;
