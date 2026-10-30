# HTTP API

JSON-ответы с данными пользователя не кэшируются. Cookie задаёт пространство.
При ошибке возвращаются error и соответствующий HTTP-код.
Смета: {name, quantityMilli, unit}, где unit равен m или pcs.

- GET /api/session — текущее workspaceId.
- POST /api/session — action register/login/logout, email, password.
- GET /api/catalog — текущий каталог и метаданные предыдущих версий.
- POST /api/catalog — {name,items} либо {restoreId}.
- POST /api/import — multipart/form-data с file; ответ содержит rows.
- POST /api/quotes — {name,text} либо {name,rows}; сохраняет КП.
- GET /api/quotes — список сохранённых КП и итогов.
- GET /api/quotes/:id — КП текущего пространства.
- PATCH /api/quotes/:id — {lineId,productId}, discountBps и/или vatBps.
- GET /api/quotes/:id/export?format=docx|csv — документ.
- POST /api/jobs — {key,name,text|rows}; key — UUID для идемпотентности.
- GET /api/jobs/:id — status, processed, total, quoteId.
- POST /api/chat — {question,quoteId?}; ответ answer, sources, mode.
- GET /api/search?q=... — совместимые кандидаты, mode lexical/hybrid.
- GET /api/health — готовность хранилища и свежесть heartbeat.
- POST /api/mcp — MCP с bearer-авторизацией; отключён без настроек.
- GET /api/download?token=... — экспорт по подписанной временной ссылке.

Поля spec каталога: kind, dimensions[{value,unit:mm|inch|dn}], material,
pressure, angle, ends, series. Цена — целое priceKopecks.
См. data/catalog.json для полного примера.

Лимиты: 1 МБ JSON, 8 МБ загружаемый файл, 1000 строк, 5000 товаров.
Каталог JSON: уникальные id и положительные цены.
Налог и скидка: 0–10000 базисных пунктов, 100 = 1%.
