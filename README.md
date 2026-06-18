# Character Supabase PoC

Минимальный proof of concept на Next.js App Router для проверки схемы:

- один тестовый персонаж в Supabase Postgres;
- текстовые поля и JSON metadata;
- один image-файл и один audio-файл в Supabase Storage;
- DB metadata по файлам;
- revision-запись и audit log событие при каждом сохранении;
- export всего тестового набора в один JSON backup-пакет;
- restore из этого backup-пакета обратно в Postgres и Storage.

## Supabase setup

1. Создайте проект Supabase через Vercel Marketplace и подключите integration к Vercel project.
2. В Supabase SQL Editor выполните [`supabase/schema.sql`](./supabase/schema.sql).
3. Убедитесь, что в Vercel env есть:

```bash
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

Для локальной проверки положите эти же переменные в `.env.local`.

Storage bucket `character-poc` приложение создаст само при первом сохранении.

## Run locally

```bash
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

## Проверка сценария

1. Заполните поля персонажа или оставьте значения по умолчанию.
2. Выберите один image-файл и один audio-файл.
3. Нажмите `Save to Supabase`.
4. Проверьте блок `Current DB snapshot`: должны появиться character, files, revision и audit event.
5. Нажмите `Export backup` и сохраните JSON-пакет.
6. В Supabase можно удалить строки/файлы тестового персонажа для проверки restore.
7. Выберите backup JSON в форме `Restore backup` и нажмите `Restore package`.
8. Проверьте, что данные и файлы снова доступны в Supabase, а в audit log появилась запись `backup.restored`.

## Структура

- `app/page.tsx` - один экран PoC с формами save/export/restore и текущим snapshot.
- `app/actions.ts` - Server Actions для сохранения и restore.
- `app/api/backup/route.ts` - Route Handler, который собирает и отдает backup JSON.
- `lib/supabase-rest.ts` - минимальный HTTP-клиент для Supabase REST и Storage API.
- `lib/backup.ts` - логика сохранения персонажа, backup и restore.
- `supabase/schema.sql` - минимальная схема таблиц.

## Ограничения PoC

Это не production-слой авторизации. Все операции намеренно серверные и используют service role key, чтобы проверить архитектуру хранения и backup/restore на минимальном наборе данных.
