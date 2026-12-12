begin read only;

with
  markers as (
    select '(^|[^[:alnum:]])(prueba|test|testing|fixture|demo|dummy|ficticio|ficticia|ejemplo)([^[:alnum:]]|$)'::text as pattern
  ),
  test_customers as (
    select id from public.aarach_customers, markers
    where name ~* pattern
      or email ~* '(@|[.])example[.](test|com|net|org)$|[.](test|invalid|localhost)$'
  ),
  test_products as (
    select slug from public.aarach_products, markers
    where slug ~* pattern or name ~* pattern or description ~* pattern
  ),
  test_plans as (
    select id from public.aarach_plans, markers
    where name ~* pattern or product_slug in (select slug from test_products)
  ),
  suspect_lines as (
    select l.id, l.order_id
    from public.aarach_order_lines l cross join markers
    where l.product_name ~* pattern or l.plan_name ~* pattern
      or l.plan_id in (select id from test_plans)
  ),
  test_orders as (
    select id from public.aarach_orders
    where customer_id in (select id from test_customers)
      or id in (select order_id from suspect_lines)
  ),
  audited_tables as (
    select c.oid, c.relname, c.relrowsecurity
    from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname in ('admin_users', 'aarach_products', 'aarach_plans', 'aarach_customers',
        'aarach_orders', 'aarach_order_lines', 'aarach_subscriptions', 'aarach_renewals', 'aarach_settings')
  )
select jsonb_build_object(
  'counts', jsonb_build_object(
    'products', (select count(*) from public.aarach_products),
    'plans', (select count(*) from public.aarach_plans),
    'customers', (select count(*) from public.aarach_customers),
    'orders', (select count(*) from public.aarach_orders),
    'subscriptions', (select count(*) from public.aarach_subscriptions),
    'renewals', (select count(*) from public.aarach_renewals)
  ),
  'test_markers', jsonb_build_object(
    'products', (select count(*) from test_products),
    'plans', (select count(*) from test_plans),
    'customers', (select count(*) from test_customers),
    'orders', (select count(*) from test_orders),
    'subscriptions', (select count(*) from public.aarach_subscriptions s
      join public.aarach_order_lines l on l.id = s.order_line_id
      where l.order_id in (select id from test_orders))
  ),
  'authorization', jsonb_build_object(
    'tables_with_rls', (select count(*) from audited_tables where relrowsecurity),
    'tables_with_anon_read_or_write', (select count(*) from audited_tables
      where has_any_column_privilege('anon', oid, 'SELECT, INSERT, UPDATE, REFERENCES')
        or has_table_privilege('anon', oid, 'DELETE, TRUNCATE, TRIGGER')),
    'anonymous_dashboard', has_function_privilege('anon', 'public.aarach_dashboard()', 'EXECUTE'),
    'anonymous_store_catalog', has_function_privilege('anon', 'public.aarach_store_catalog()', 'EXECUTE')
  )
) as release_audit;

commit;
