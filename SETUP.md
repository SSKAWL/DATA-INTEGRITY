# Локальный запуск 2048: Infinite Run

## Шаг 1: Установить Devvit CLI

```bash
npm install -g @devvit/cli
```

## Шаг 2: Авторизоваться на Reddit

```bash
devvit login
```

Откроется браузер для авторизации через Reddit.

## Шаг 3: Установить зависимости проекта

```bash
cd /d:/2248
npm install
```

## Шаг 4: Запустить локальный сервер

```bash
devvit local
```

Выведет URL типа: `http://localhost:3000/webview/game`

## Шаг 5: Открыть в браузере

Перейти на `http://localhost:3000/webview/game`

---

## Если не установлен Node.js

1. Скачать Node.js с https://nodejs.org/ (версия 16+)
2. Установить
3. Проверить: `node --version`

---

## Альтернатива: Быстро протестировать без Devvit

Просто открыть `index.html` в браузере:
- Клик по файлу: `d:\2248\index.html`
- Или двойной клик на него

**Но внимание**: без Devvit сервера не будут работать:
- Сохранение прогресса
- Лидерборды
- Разблокировки перков

---

## Проблемы при запуске?

### Ошибка "devvit not found"
```bash
npm install -g @devvit/cli
```

### Ошибка авторизации
```bash
devvit login --force
```

### Порт 3000 занят
```bash
devvit local --port 3001
```

### Очистить кэш
```bash
rm -r node_modules package-lock.json
npm install
```

---

## Что дальше

После запуска:
1. Открыть локальный URL
2. Нажать "New Game"
3. Тащить мышью для ходов
4. Проверить перки и проклятия в сайдбаре

Для деплоя на Reddit:
```bash
devvit publish
```
