update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"teacher"}'::jsonb
where id = '0c20d4ed-9761-4120-9906-2085c2e7f42a'::uuid
  and email_confirmed_at is not null
returning id, email, email_confirmed_at,
          raw_app_meta_data->>'role' as role;
