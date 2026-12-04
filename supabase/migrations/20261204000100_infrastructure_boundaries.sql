-- Проверка существующего protected bucket без provisioning дубликата.
-- Оператор обязан сначала подтвердить inventory и bucket identity из ZV-26.
do $$
begin
  if to_regclass('storage.buckets') is null then
    raise exception 'Storage catalog is unavailable; protected bucket cannot be verified';
  end if;

  if not exists (
    select 1
    from storage.buckets
    where id = 'character-poc'
      and public = false
  ) then
    raise exception 'Existing character-poc bucket is missing or public; stop without provisioning';
  end if;
end $$;

-- Storage policies remain provider/auth specific until the independent Auth
-- provider decision is accepted. Service credentials remain server-only.
