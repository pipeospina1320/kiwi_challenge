# Backend - Rewards API

API REST para el sistema de recompensas, construida con NestJS siguiendo principios de Clean Architecture.

## Enfoque Tecnico

- **NestJS 11** con TypeScript como framework principal
- **TypeORM 0.3** como ORM con PostgreSQL
- **Clean Architecture** con separacion en tres capas: Domain, Application e Infrastructure
- **Inyeccion de dependencias** mediante tokens personalizados para desacoplar las interfaces del dominio de las implementaciones
- **Transacciones atomicas** para garantizar consistencia en operaciones de retiro (balance, withdrawal, transaction)

## Decisiones Arquitectonicas

### Estructura por capas

```
src/
├── domain/                    # Capa de Dominio (Puertos)
│   └── repositories/          # Clases abstractas que definen contratos
├── application/               # Capa de Aplicacion (Casos de uso)
│   ├── controllers/           # Controladores HTTP
│   ├── services/              # Logica de negocio
│   └── dto/                   # Validacion de entrada
├── infrastructure/            # Capa de Infraestructura (Adaptadores)
│   ├── config/                # Configuracion de entorno
│   ├── database/models/       # Entidades TypeORM
│   └── repositories/          # Implementaciones de repositorios
├── app.module.ts
├── main.ts
└── seed.ts
```

### Patrones clave

- **Repository Pattern**: Las interfaces de repositorio se definen como clases abstractas en `domain/` y se implementan con TypeORM en `infrastructure/`. Esto permite cambiar la capa de persistencia sin modificar la logica de negocio.
- **Clases abstractas en lugar de interfaces**: TypeScript con `isolatedModules` + `emitDecoratorMetadata` no puede emitir metadata para interfaces. Se usan clases abstractas como puertos del dominio para que funcionen con el decorador `@Inject()` de NestJS.
- **Modulo global de base de datos**: `DataBaseModule` esta marcado como `@Global()`, exponiendo los providers de repositorios a toda la aplicacion sin necesidad de importar el modulo en cada feature.

### Endpoints

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | `/api/users/:userId/rewards/balance` | Balance actual del usuario |
| GET | `/api/users/:userId/rewards/transactions` | Historial de transacciones agrupado por mes |
| GET | `/api/users/:userId/withdrawal-methods` | Metodos de retiro activos |
| POST | `/api/users/:userId/rewards/withdrawals` | Crear un retiro (monto completo) |

## Requisitos previos

- **Node.js** >= 18
- **PostgreSQL** >= 15 (local o via Docker)
- **Docker** (opcional, para ejecutar PostgreSQL en contenedor)

## Configuracion

Crear un archivo `.env` en la raiz de `backend/`:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=kiwi_rewards
PORT=3001
WITHDRAWAL_COOLDOWN_MINUTES=5
WITHDRAWAL_PROCESSING_DAYS=3
```

## PostgreSQL con Docker

Si no tienes PostgreSQL instalado localmente, puedes levantarlo con Docker:

```bash
# Iniciar contenedor de PostgreSQL
docker compose up -d --build
```

## Instalacion

```bash
# Instalar dependencias
npm install
```


## Ejecucion

```bash
# Poblar la base de datos con datos de prueba
npm run seed

# Iniciar en modo desarrollo (con hot-reload)
npm run start:dev

# Iniciar en modo produccion
npm run build
npm run start:prod
```

El servidor estara disponible en `http://localhost:3001`.

## Tests

```bash
# Tests unitarios
npm test

# Tests unitarios en modo watch
npm run test:watch

# Tests e2e (requiere base de datos kiwi_rewards_test)
createdb kiwi_rewards_test
npm run test:e2e

# Cobertura
npm run test:cov
```
