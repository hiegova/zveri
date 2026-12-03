# REST entry points

Публичные route handlers находятся только под `/api/v1`. Handler отвечает за request id, JSON parsing, validation, authentication context и Problem Details mapping; бизнес-операции вызываются через module public contract. Прямые импорты `infrastructure/`, PostgREST и storage из handler запрещены.
