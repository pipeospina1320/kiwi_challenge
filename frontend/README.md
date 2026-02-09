# Frontend - Rewards App

Aplicacion web de recompensas construida con Next.js, con interfaz en espanol y diseno mobile-first.

## Enfoque Tecnico

- **Next.js 16** con App Router para enrutamiento basado en archivos
- **React 19** con componentes funcionales y hooks
- **Zustand 5** para estado global del flujo de retiro
- **TypeScript 5** con tipado estricto en toda la aplicacion
- **Jest 30 + React Testing Library** para tests de componentes

## Decisiones Arquitectonicas

### Estructura del proyecto

```
src/
├── app/                          # Paginas (App Router)
│   ├── layout.tsx                # Layout raiz (lang="es")
│   ├── page.tsx                  # Redirige a /rewards
│   └── rewards/
│       ├── page.tsx              # Vista principal de recompensas
│       └── withdraw/
│           ├── page.tsx          # Seleccion de metodo de retiro
│           ├── select-account/
│           │   └── page.tsx      # Seleccion de cuenta bancaria
│           ├── confirm/
│           │   └── page.tsx      # Confirmacion del retiro
│           └── success/
│               └── page.tsx      # Pantalla de exito
├── components/
│   ├── ui/                       # Componentes reutilizables
│   ├── rewards/                  # Componentes de la vista de recompensas
│   └── withdrawal/               # Componentes del flujo de retiro
├── stores/
│   └── withdrawal-store.ts      # Estado Zustand para el flujo de retiro
├── services/
│   └── api.ts                   # Funciones de comunicacion con la API
├── types/
│   └── index.ts                 # Interfaces TypeScript compartidas
└── lib/
    └── format.ts                # Utilidades de formato (moneda, fechas)
```

### Patrones clave

- **Flujo de retiro multi-paso**: Cada paso del retiro es una pagina independiente (`/withdraw` -> `/select-account` -> `/confirm` -> `/success`). El estado se mantiene en un store de Zustand que persiste entre navegaciones y se reinicia al volver a la vista principal.
- **Separacion de responsabilidades**: Los componentes de UI (`Button`, `Card`, `InfoBanner`) son genericos y reutilizables. Los componentes de feature (`BalanceCard`, `TransactionList`, `WithdrawalSummary`) encapsulan logica de dominio.
- **Capa de servicios**: Todas las llamadas HTTP se centralizan en `services/api.ts`, desacoplando los componentes de la implementacion del cliente HTTP.
- **Formateo localizado**: Montos en USD (`$15.00`) y fechas en espanol (`Septiembre 2025`) mediante `Intl.NumberFormat` e `Intl.DateTimeFormat`.

### Pantallas

| Ruta | Pantalla | Descripcion |
|------|----------|-------------|
| `/rewards` | Vista principal | Balance acumulado + historial de transacciones |
| `/rewards/withdraw` | Metodo de retiro | Seleccionar metodo y ver monto a retirar |
| `/rewards/withdraw/select-account` | Seleccion de cuenta | Lista de cuentas bancarias disponibles |
| `/rewards/withdraw/confirm` | Confirmacion | Revisar y confirmar el retiro |
| `/rewards/withdraw/success` | Exito | Confirmacion del retiro exitoso |

## Requisitos previos

- **Node.js** >= 18
- Backend corriendo en `http://localhost:3001` (ver `backend/README.md`)

## Instalacion

```bash
npm install
```

## Configuracion

Crear un archivo `.env.local` en la raiz de `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Ejecucion

```bash
# Iniciar en modo desarrollo
npm run dev

# Build de produccion
npm run build
npm start
```

La aplicacion estara disponible en `http://localhost:3000`.

## Tests

```bash
# Ejecutar todos los tests
npm test

# Tests en modo watch
npm run test:watch
```
