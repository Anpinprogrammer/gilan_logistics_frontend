## Instalación y ejecución

```bash
cd frontend
npm install
npm run dev
```

### Estructura de carpetas (frontend)

```
frontend/
├── index.html
├── vite.config.js
└── src/
    ├── main.jsx                  # Punto de entrada React
    ├── App.jsx                   # Router principal + ToastContainer + AdminProvider
    ├── index.css
    ├── config/
    │   └── axios.jsx             # Instancia de Axios: baseURL http://localhost:4000/api, timeout 8000ms
    ├── context/
    │   └── AdminProvider.jsx     # Contexto global con todo el estado compartido
    ├── hooks/
    │   └── useAdmin.jsx          # Hook: useContext(AdminContext)
    ├── layout/
    │   ├── AdminLayout.jsx       # Layout protegido: Nav + Header + Outlet
    │   └── PublicLayout.jsx      # Layout público (Login)
    ├── pages/
    │   ├── Login.jsx
    │   └── admin/
    │       ├── Home.jsx                # Dashboard operacional (página activa en /admin)
    │       ├── Clientes.jsx
    │       ├── Mensajeros.jsx
    │       ├── Domis.jsx               # Página principal de domicilios con pestañas y búsqueda
    │       ├── CuadresClientesTest.jsx # Módulo de cuadre de clientes (dos pestañas)
    │       └── CuadresMensajerosTest.jsx
    ├── components/
    │   ├── Header.jsx
    │   ├── Nav.jsx
    │   ├── Alerta.jsx
    │   ├── clientes/
    │   │   ├── Cliente.jsx
    │   │   └── ModalClientes.jsx
    │   ├── mensajeros/
    │   │   ├── Mensajero.jsx
    │   │   └── ModalMensajeros.jsx
    │   ├── domis/
    │   │   ├── ModalDomis.jsx            # Formulario crear/editar domicilio (2 columnas)
    │   │   ├── BusquedaCliente.jsx       # Autocompletar por nombre o empresa
    │   │   ├── DomisTab.jsx              # Renderiza filas filtradas por pestaña activa
    │   │   ├── Domi.jsx                  # Fila individual de la tabla
    │   │   ├── DetalleDomi.jsx           # Panel expandible: detalle + barra de progreso / banner entregado
    │   │   ├── TablaDomis.jsx
    │   │   └── ModalConfirmacionPago.jsx # Modal para registrar quién recibió el pago
    │   ├── cuadres/
    │   │   ├── TableContainer.jsx
    │   │   ├── TableContainerGPT.jsx     # Tabla genérica con filas expandibles
    │   │   ├── clientes/
    │   │   │   ├── CuadreClientes.jsx            # Vista legada de cuadre por cliente
    │   │   │   ├── ResumenClientesPendientes.jsx  # Tab 1: clientes sin cuadrar
    │   │   │   ├── HistorialCuadresCliente.jsx    # Tab 2: historial de cuadres cerrados
    │   │   │   └── ModalCuadrarCliente.jsx        # Modal para ejecutar el cuadre de un cliente
    │   │   └── mensajeros/
    │   │       ├── rutas/
    │   │       │   ├── CuadreMensajeros.jsx        # Tab 1: datos reales + cuadre por mensajero
    │   │       │   ├── CuadreRutasMensajeros.jsx   # Sub-componente (detalle de ruta)
    │   │       │   └── ModalCuadrarMensajero.jsx   # Modal de cuadre: domis, dinero recibido, diferencia en vivo
    │   │       └── sueldos/
    │   │           ├── AdelantosSueldos.jsx        # Tab 2: nóminas + ajustes pendientes
    │   │           └── ModalAjusteMensajero.jsx    # Modal para registrar adelanto/préstamo/bonif./descuento
    │   └── dashboard/
    │       └── KPICard.jsx               # Card de KPI con valor, icono y tendencia vs período anterior
    ├── helpers/
    │   ├── index.js              # formatearFecha, formatearFechaFactura, generarId
    │   ├── generarReciboPDF.js   # Recibo PDF de cuadre de clientes (ventana emergente + print)
    │   └── generarDesprendiblePDF.js  # Desprendible de pago y recibo de cuadre de mensajeros
    ├── data/
    │   └── index.js              # formatearFecha, formatearEnPesosColombianos
    ├── apis/
    │   └── index.js
    └── styles/
        ├── navBar.module.css
        └── sppiner.module.css    # Animación de carga (sk-chase)
```

---

### Rutas de la aplicación

| URL | Componente | Acceso |
|---|---|---|
| `/` | `Login` | Público |
| `/admin` | `Home` (Dashboard) | Protegido |
| `/admin/clientes` | `Clientes` | Protegido |
| `/admin/mensajeros` | `Mensajeros` | Protegido |
| `/admin/cuadres` | `CuadresClientesTest` | Protegido |
| `/admin/cuadres/mensajeros` | `CuadresMensajerosTest` | Protegido |
| `/admin/domis` | `Domis` | Protegido |

Las rutas protegidas están envueltas en `AdminLayout`, que verifica la cookie de sesión al montar y redirige a `/` si no hay usuario autenticado.

---

### Estado global (AdminContext)

Todo el estado compartido entre páginas y modales se gestiona en un único contexto React (`AdminProvider`). Se accede mediante el hook `useAdmin()`.

| Estado | Tipo | Descripción |
|---|---|---|
| `auth` | Object | Datos del admin autenticado |
| `admin` | Object | Perfil del admin |
| `cargando` | Boolean | Estado de carga de la autenticación inicial |
| `navbar` | Boolean | Visibilidad del menú lateral |
| `toggle` | Boolean | Toggle genérico de UI |
| `toggleState` | Number | Pestaña activa en domicilios: 1=Pendientes, 2=Completados, 3=Rechazados |
| `modalCliente` | Boolean | Visibilidad del modal de clientes |
| `modalMensajero` | Boolean | Visibilidad del modal de mensajeros |
| `modalDomi` | Boolean | Visibilidad del modal de domicilios |
| `modalDetalleDomi` | Boolean | Visibilidad del detalle de domicilio |
| `modalOpen` | Boolean | Modal de domicilios (versión principal) |
| `editar` | Boolean | Indica si el modal está en modo edición |
| `idDomi` | String | ID del domicilio en edición |
| `clienteId` | String | ID del cliente seleccionado en BusquedaCliente |
| `nombreCli` | String | Nombre del cliente (campo del formulario) |
| `empresaCli` | String | Empresa del cliente |
| `direccionCli` | String | Dirección de recogida del cliente |
| `telefonoCli` | String | Teléfono del cliente |
| `valorDomi` | Number | Valor del domicilio |
| `pagoMen` | Number | Pago al mensajero (70% de valorDomi, calculado automáticamente) |
| `mensajeroSeleccionado` | String | ID del mensajero elegido |
| `fecha` | String | Fecha de entrega (YYYY-MM-DD) |
| `nombreEntrega` | String | Nombre del receptor |
| `direccion` | String | Dirección de entrega |
| `telefono` | String | Teléfono del receptor |
| `notas` | String | Anotaciones del domicilio |
| `ruta` | String | `'1'`, `'2'` o `'3'` (mañana/tarde/noche) |
| `clienteState` | Object | Cliente seleccionado para edición |
| `mensajeroState` | Object | Mensajero seleccionado para edición |
| `domiDetalle` | Object | Domicilio cuyo detalle está abierto |

**Método principal:**
- `cerrarSesion()` — llama a `POST /api/admin/logout`, elimina la cookie con `js-cookie` y navega a `/`.

---

### Comunicación con la API

**Instancia de Axios** (`src/config/axios.jsx`):
```js
baseURL: 'http://localhost:4000/api'
timeout: 8000  // ms — aumentado para soportar queries de agregación del dashboard
```

Todas las peticiones autenticadas incluyen `{ withCredentials: true }` para enviar la cookie automáticamente.

**Fetching con SWR:**
- Domicilios: `useSWR('/domis/listar-domis', fetcher, { refreshInterval: 10000 })` — revalida cada 10 s.
- Dashboard: `useSWR('/dashboard/resumen?periodo=...', fetcher, { refreshInterval: 60000 })` — revalida cada 60 s.
- Cuadres: `useSWR('/cuadre/pendientes-clientes', ...)` e `useSWR('/cuadre/historial-cuadres', ...)`.

Después de operaciones que modifican datos (crear domi, cambiar estado, registrar cuadre), se llama a `mutate(key)` para actualizar la caché SWR instantáneamente sin esperar el intervalo.

**Búsqueda en la página de domicilios:**
Filtra localmente sobre los datos ya cargados por SWR. Acepta código de domicilio (`noDomi`), nombre o empresa del cliente, y nombre del mensajero. No genera llamadas extra a la API.

**Generación de PDF:**
- `src/helpers/generarReciboPDF.js` — recibo de cuadre de clientes.
- `src/helpers/generarDesprendiblePDF.js` — exporta dos tipos de documento: desprendible de pago de nómina (`generarDesprendiblePDF`) y recibo de cuadre de mensajero (`generarReciboCuadreMensajeroPDF`).

Ambos abren una nueva ventana del navegador con HTML estilizado y auto-disparan `window.print()`. No requieren librerías externas adicionales.

---

## Módulo: Dashboard Operacional

Accesible desde `/admin`. Consume `GET /api/dashboard/resumen?periodo=hoy|semana|mes` mediante SWR (revalidación cada 60 s). Incluye un botón de actualización manual.

### KPIs (2 filas × 4 columnas)

| Fila | Indicador | Descripción |
|---|---|---|
| 1 | Total Domicilios | Cantidad creados en el período |
| 1 | Entregados | Domicilios con estado `'entregado'` |
| 1 | Pendientes | En cualquier estado activo (`pendiente por recoger`, `en bodega`, `en ruta`) |
| 1 | Rechazados | Estado `'rechazado'` |
| 2 | Ingresos | Suma de `valorDomi` de entregados |
| 2 | Por Cobrar | Suma de `valorDomi` de entregados sin `CuadreCliente` registrado |
| 2 | Tasa de Entrega | `entregados / total × 100` |
| 2 | Promedio / Domi | `ingresos / entregados` |

Cada KPI muestra la variación porcentual (↑/↓) respecto al período inmediatamente anterior de igual duración.

### Layout del dashboard

El dashboard se organiza en tres secciones principales:

1. **Cabecera** — selector de período (Hoy / 7 días / Este mes) + botón de actualización manual.
2. **KPIs (2 filas × 4 columnas)** — métricas con variación % vs. el período anterior.
3. **Fila principal (3 columnas):**
   - Gráfico donut — distribución de estado
   - Gráfico de barras horizontales — rendimiento por mensajero (top 6)
   - Acciones Rápidas — navegación directa

### Gráficos

| Gráfico | Tipo | Datos |
|---|---|---|
| Distribución de Estado | Donut con centro numérico | Proporción de entregados / pendientes / rechazados en el período |
| Rendimiento por Mensajero | Barras horizontales (3 series) | Entregados, pendientes y rechazados por mensajero (top 6) |

Ambos gráficos muestran un estado vacío con mensaje descriptivo si no hay datos en el período.

### Acciones Rápidas

Botones de navegación directa accesibles desde el dashboard:

- **Crear domicilio** — navega a `/admin/domis` y abre el modal de registro automáticamente
- **Ver domicilios** — navega a `/admin/domis`
- **Cuadre de clientes** — navega a `/admin/cuadres`
- **Cuadre de mensajeros** — navega a `/admin/cuadres/mensajeros`
- **Gestionar clientes** — navega a `/admin/clientes`
- **Gestionar mensajeros** — navega a `/admin/mensajeros`

---

## Módulo: Domicilios

Accesible desde `/admin/domis`. Es la página central de operaciones diarias.

### Pestañas

| Pestaña | Filtro | Badge |
|---|---|---|
| Pendientes | `pendiente por recoger`, `en bodega`, `en ruta` | Naranja |
| Completados | `entregado` | Verde |
| Rechazados | `rechazado` | Rojo |

### Búsqueda

Barra de búsqueda local (sin llamadas extra a la API) que filtra por:
- Código del domicilio (`noDomi`)
- Nombre o empresa del cliente
- Nombre del mensajero

### Tabla de domicilios

Columnas: Código · Cliente · Mensajero · Estado · Acciones

- **Estado** muestra el texto del estado y, en la pestaña Completados, un indicador secundario de quién recibió el pago:
  - Naranja: `Mensajero`
  - Azul: `Cliente`
  - Verde: otro colector (ej. Gilbert)
  - Gris: `Sin registrar`

- **Acciones** por fila:
  - Ojo — expande el panel de detalle (`DetalleDomi`) con barra de progreso de estado y opción de cambiar estado
  - Lápiz — abre el modal de edición (no disponible en domicilios entregados)
  - Papelera — elimina el domicilio (no disponible en domicilios entregados)

### Exportar Excel (pestaña Completados)

Visible únicamente cuando la pestaña activa es Completados y hay al menos un domicilio completado. El archivo generado tiene **una hoja por cliente**; cada hoja contiene:

| Columna | Contenido |
|---|---|
| Código | `noDomi` |
| Mensajero | Nombre del mensajero asignado |
| Tarifa del servicio | `valorDomi` |
| Recibido por | Quién recibió el pago (`Mensajero`, `Cliente`, otro, o `Sin registrar`) |

El nombre del archivo sigue el patrón `domis_completados_YYYY-MM-DD.xlsx`.

### Modal de registro / edición (`ModalDomis`)

Formulario en dos columnas:
- **Izquierda** — datos del cliente: buscar existente (`BusquedaCliente`) o llenar campos manualmente
- **Derecha** — datos de entrega: mensajero, ruta (mañana / tarde / noche), fecha, valor, dirección, nombre del receptor, notas

El campo **Pago al mensajero** se calcula automáticamente como 70 % del valor ingresado.

---

## Módulo: Cuadre de Clientes

Accesible desde `/admin/cuadres`. Tiene dos pestañas:

### Pestaña 1 — Resumen Clientes (pendientes)

Muestra los clientes que tienen domicilios en estado `entregado` que aún **no han sido incluidos** en ningún cuadre cerrado.

**Columnas:**
- Cliente (empresa + nombre de contacto)
- Nº de domicilios pendientes
- A cobrar al cliente (solo domicilios donde `recibidoPor === 'Cliente'`)
- Acciones: botón **Cuadrar**

Al hacer clic en **Cuadrar**, se abre `ModalCuadrarCliente` que:

1. Lista todos los domicilios pendientes del cliente con:
   - Código (`noDomi`), fecha, quién recibió el pago, valor
   - Filas dimmed para domicilios cobrados por mensajero o JS Logistics (no se cobran al cliente)
   - Badge naranja para domicilios cobrados al cliente (se incluyen en el total a cobrar)
2. Muestra el **total a cobrar al cliente** (solo los cobrables).
3. Admin ingresa el **total recibido** del cliente.
4. Se muestra en tiempo real la diferencia (excedente en verde, faltante en rojo).
5. Campo de notas opcional.
6. Al confirmar: crea el registro `CuadreCliente`, ofrece abrir el recibo PDF, remueve el cliente de la lista de pendientes.

### Pestaña 2 — Cuadrar Clientes (historial)

Muestra todos los cuadres cerrados (`CuadreCliente`) ordenados del más reciente al más antiguo.

**Información por cuadre:**
- Cliente, fecha, número de domicilios incluidos, diferencia coloreada, estado (cuadrado / con diferencia)
- Botón PDF para generar el recibo en cualquier momento
- Panel expandible con desglose financiero, notas, número de recibo y lista de `noDomi`

### Recibo PDF

Generado por `generarReciboPDF.js` mediante una ventana emergente con HTML estilizado. Incluye:
- Encabezado corporativo con número de recibo
- Datos del cliente (empresa, contacto, teléfono, dirección)
- Lista completa de domicilios incluidos
- Resumen financiero (esperado / recibido / diferencia)
- Notas del cuadre
- Espacio para firmas (administrador y cliente)
- Pie de página con fecha de generación

---

## Módulo: Cuadre de Mensajeros

Accesible desde `/admin/cuadres/mensajeros`. Tiene dos pestañas:

### Pestaña 1 — Cuadre Mensajero

Tabla principal con todos los mensajeros y sus estadísticas acumuladas. Para cada mensajero se muestra el número de domicilios pendientes de cuadre y el monto total a recibir de ellos. Un badge naranja indica cuántos domicilios aún no han sido cerrados en ningún `CuadreMensajero`.

**Columnas:**
- Mensajero (nombre + cédula)
- Domis Completados / Domis Pendientes
- Ganancia Esperada / Total Recibido / Diferencia (coloreada)
- Por Cuadrar (badge con cantidad y monto)
- Acciones: botón **Cuadrar**, Excel individual, expandir

**Filtros disponibles:**
- Búsqueda por nombre o cédula
- Estado: Todos / Con domis por cuadrar / Al día

Al hacer clic en **Cuadrar**, se abre `ModalCuadrarMensajero` que:
1. Lista todos los domicilios pendientes del mensajero con `noDomi`, cliente, fecha, `valorDomi` y `pagoMensajero`.
2. Muestra el total ganancia esperada (suma de `pagoMensajero`).
3. Admin ingresa el total entregado por el mensajero.
4. Diferencia en tiempo real: verde (excedente) / rojo (faltante).
5. Campo de notas opcional.
6. Al confirmar: crea el `CuadreMensajero`, los domis quedan marcados y desaparecen de pendientes. Ofrece PDF del recibo.

**Fila expandida** muestra:
- Listado de domicilios pendientes de cuadre con tabla detallada
- Historial de cuadres previos del mensajero con recibo PDF descargable por fila

**Excel global:** dos hojas — *Resumen* (todos los mensajeros) + *Historial* (todos los cuadres cerrados).
**Excel individual:** hasta tres hojas — *Resumen*, *Pendientes* (domis a cuadrar), *Historial* (cuadres previos).

### Pestaña 2 — Adelantos y Sueldos

Gestión completa de ajustes y nóminas de mensajeros.

**Sección de nóminas:**
- Tabla con todas las nóminas generadas, filtrable por estado (`pendiente` / `pagado` / `anulado`)
- Columnas: Mensajero, Período, Domis, Bruto, Descuentos totales, **Neto** (resaltado), Estado
- Acciones por fila: **Pagar** (pendiente → pagado), **PDF** (desprendible), **Anular** (revierte ajustes a pendiente), **Expandir**
- Fila expandida: desglose financiero completo (bruto, cada tipo de ajuste, neto) + tarifa promedio, elaborado por, notas

**Sección de ajustes pendientes:**
- Alerta amarilla cuando hay ajustes sin aplicar a ninguna nómina
- Tabla con todos los ajustes pendientes: mensajero, tipo (con badge coloreado), valor, fecha, descripción
- Botón anular por fila

**Acciones globales:**
- **Registrar ajuste** → `ModalAjusteMensajero`: selección de mensajero, tipo de ajuste con radio buttons descriptivos (adelanto / préstamo / bonificación / descuento / vuelta perdida), valor, fecha, descripción
- **Generar nómina** → modal con selección de mensajero + período; muestra vista previa de ajustes pendientes que serán aplicados automáticamente
- **Exportar Excel** → dos hojas: *Nóminas* + *Ajustes*

### PDF del desprendible de pago

`generarDesprendiblePDF(nomina)` abre una ventana emergente con un desprendible de pago profesional que incluye:
- Encabezado corporativo (Gilan Logistics) con número de recibo (`NOM-...`)
- Datos del mensajero (nombre, cédula) y período liquidado
- Desglose detallado: domis completados, tarifa promedio, total bruto
- Cada ajuste aplicado (bonificaciones en verde, descuentos en rojo)
- **Total neto a pagar** en color primario
- Estado de la nómina (badge coloreado)
- Notas y espacio para firmas (administrador + mensajero)
- Pie de página con fecha de generación

`generarReciboCuadreMensajeroPDF(cuadre)` genera el recibo de un cuadre cerrado (listado de `noDomi` incluidos, esperado vs. entregado, diferencia).

---

## Flujos principales

### 1. Crear un domicilio
1. Ir a `/admin/domis` → botón **Registrar Nuevo Domi**, o usar el botón **Crear domicilio** en las Acciones Rápidas del dashboard (abre el modal directamente).
2. Buscar un cliente existente por **nombre o empresa** o llenar los datos manualmente para crearlo en el mismo paso.
3. Completar datos de entrega: mensajero, ruta, fecha, dirección, etc.
4. El pago al mensajero se calcula automáticamente como el **70% del valor** ingresado.
5. Guardar → el domicilio aparece **inmediatamente** en Pendientes (SWR `mutate`).

### 2. Cambiar el estado de un domicilio
1. Clic en el ícono del ojo en la fila → se expande el panel de detalle.
2. **Estados intermedios** (`en bodega`, `en ruta`, etc.): clic en el ícono de la barra de progreso.
3. **Entregado**: aparece el modal de confirmación de pago. Al confirmarlo, la barra de progreso se reemplaza por un **banner verde permanente** — el estado ya no puede modificarse.
4. **Rechazado**: API call → popup Sweetalert2 → domicilio se mueve a la pestaña Rechazados.

### 3. Exportar domicilios completados a Excel
1. Ir a `/admin/domis` → pestaña **Completados**.
2. Clic en **Exportar Excel** (aparece cuando hay al menos un domicilio completado).
3. El archivo generado tiene una hoja por cliente. Cada hoja lista los domicilios entregados del cliente con código, mensajero, tarifa del servicio y quién recibió el pago.

### 5. Buscar domicilios
Barra de búsqueda en `/admin/domis`. Filtra en tiempo real por:
- Código de domicilio (`noDomi`)
- Nombre o empresa del cliente
- Nombre del mensajero

### 6. Cuadre de clientes
1. Ir a `/admin/cuadres` → pestaña **Resumen Clientes**.
2. Clic en **Cuadrar** para abrir el modal con el detalle de domicilios del cliente.
3. Verificar qué domicilios son cobrables al cliente vs. ya cobrados por mensajero/empresa.
4. Ingresar el total recibido y confirmar.
5. El cuadre queda en **Cuadrar Clientes** con recibo descargable en PDF.

### 7. Dashboard operacional
1. Abrir `/admin` → seleccionar período (Hoy / 7 días / Este mes).
2. Leer los 8 KPIs con sus tendencias vs. el período anterior.
3. Revisar la distribución de estados en el gráfico donut.
4. Consultar el rendimiento por mensajero en el gráfico de barras.
5. Usar las acciones rápidas para crear domicilios o navegar a otras secciones.

### 8. Cuadre de mensajeros
1. Ir a `/admin/cuadres/mensajeros` → pestaña **Cuadre Mensajero**.
2. Identificar mensajeros con badge naranja en la columna "Por Cuadrar".
3. Clic en **Cuadrar** para abrir el modal con los domicilios pendientes.
4. Verificar los `noDomi` y el `pagoMensajero` de cada uno.
5. Ingresar el dinero entregado por el mensajero y revisar la diferencia en tiempo real.
6. Confirmar → el sistema registra el `CuadreMensajero`, esos domis quedan bloqueados y se ofrece el recibo PDF (`RM-...`).
7. Los domicilios cuadrados desaparecen de la lista de pendientes en la próxima carga.

### 9. Nómina de mensajeros
1. Ir a `/admin/cuadres/mensajeros` → pestaña **Adelantos y Sueldos**.
2. Registrar cualquier ajuste previo (adelanto, préstamo, etc.) con **Registrar ajuste**.
3. Clic en **Generar nómina**: seleccionar mensajero y período.
4. La vista previa muestra los ajustes pendientes que se incluirán.
5. Confirmar → el sistema calcula automáticamente el bruto desde los domicilios entregados en el período, aplica los ajustes y calcula el neto.
6. Los ajustes pasan a estado `aplicado` y quedan enlazados a la nómina generada.
7. Una vez verificado el pago físico, clic en **Pagar** para cerrar la nómina.
8. Descargar el desprendible PDF (`NOM-...`) para entregar al mensajero.
