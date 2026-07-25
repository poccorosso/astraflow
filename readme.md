# Astraflow

## Configuration

Astraflow uses **YAML** as its primary configuration format, with JSON as a fallback.

### Config files

| File | Role |
|------|------|
| `config.yaml` | Primary config (supports comments) |
| `config.json` | Fallback config (used when YAML is unavailable) |

Both files must be placed in the `public/` directory at build time (the root copies are the source of truth).

### Loading precedence

1. `config.yaml` — loaded first if present
2. `config.json` — fallback if YAML is absent

### Usage

```js
import { loadConfig } from '../config/configLoader'

const config = await loadConfig()
console.log(config.api.base)     // "/api"
console.log(config.app.name)     // "Astraflow"
```

### Environment variables

Copy `.env.example` to `.env` and adjust as needed.

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE` | `/api` | API base URL |
| `VITE_CONFIG_FORMAT` | `yaml` | Config format preference |
