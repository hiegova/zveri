# Character Supabase PoC

Минимальный proof of concept на Next.js App Router для проверки схемы:

- один тестовый персонаж в Supabase Postgres;
- текстовые поля и JSON metadata;
- один image-файл и один audio-файл в Supabase Storage;
- DB metadata по файлам;
- просмотр image и воспроизведение audio через серверный proxy закрытого bucket;
- revision-запись и audit log событие при каждом сохранении;
- export всего тестового набора в один JSON backup-пакет;
- restore из этого backup-пакета обратно в Postgres и Storage.
- CLI upload/verify/download/restore через любой `rclone` remote, включая Google Drive.

## Supabase setup

1. Создайте проект Supabase через Vercel Marketplace и подключите integration к Vercel project.
2. Примените versioned migrations из [`supabase/migrations`](./supabase/migrations)
   локально командой `npm run db:apply-schema` при наличии typed CLI configuration.
   [`supabase/schema.sql`](./supabase/schema.sql) — исторический PoC snapshot, не
   единственный deploy step.
3. Убедитесь, что в Vercel env есть:

```bash
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_STORAGE_BUCKET=character-poc
SUPABASE_PROJECT_REF=<project-ref>
SUPABASE_REGION=<region>
SUPABASE_AUTH_REF=<auth-reference>
ZVERI_ENV=production
POSTGRES_URL_NON_POOLING=postgres://<...>
```

Для локальной проверки используйте отдельные development/testing values из [`.env.example`](./.env.example); не копируйте production credentials в `.env.local`.

Storage bucket `character-poc` должен быть заранее создан как private resource; приложение только проверяет его identity/privacy и не создаёт дубликаты автоматически.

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

Для загрузки конкретных тестовых файлов через ту же серверную логику можно выполнить:

```bash
npm run media:seed -- /path/to/file.mp3 /path/to/file.jpg
```

Команда сохраняет MP3 и JPG в закрытый Supabase Storage и сверяет размеры и SHA-256
с метаданными в `character_files`.

## CLI backup в Google Drive

Установите `rclone`, создайте remote с именем `gdrive` через `rclone config`, затем
запустите:

```bash
npm run backup -- full --destination gdrive:zveri-backups
npm run backup -- list --destination gdrive:zveri-backups
npm run backup -- verify --source gdrive:zveri-backups/<backup-file>.json
npm run backup -- restore --source gdrive:zveri-backups/<backup-file>.json
```

Команда `full` сначала строит пакет из Supabase, затем загружает его в Google Drive
и выполняет `rclone check`. Команды `verify` и `restore` скачивают пакет, проверяют
его JSON, размеры и SHA-256 каждого бинарного файла. Restore дополнительно перечитывает
загруженные объекты из Storage и восстанавливает audit log, revisions, metadata и
оригиналы image/audio.

## Структура

- `app/page.tsx` - один экран PoC с формами save/export/restore и текущим snapshot.
- `app/actions.ts` - Server Actions для сохранения и restore.
- `app/api/backup/route.ts` - Route Handler, который собирает и отдает backup JSON.
- `app/api/media/[kind]/route.ts` - Route Handler для выдачи текущего image/audio из закрытого Storage.
- `lib/supabase-rest.ts` - минимальный HTTP-клиент для Supabase REST и Storage API.
- `lib/backup.ts` - логика сохранения персонажа, backup и restore.
- `supabase/schema.sql` - минимальная схема таблиц.

## Ограничения PoC

Foundation routes fail closed without an identity adapter. Service-role credentials
remain server-only; destructive CLI operations require an explicit target and are
blocked on production by default. Local Constitution and the feature contracts are
the canonical source for the foundation behavior.
