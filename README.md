# MicorrizasApp

Aplicación móvil y web para la visualización y gestión de datos de hongos micorrízicos arbusculares (*Glomeromycota*) de Sudamérica.

Desarrollada con **React Native + Expo SDK 54**.

---

## Requisitos previos

Antes de comenzar, asegúrate de tener instalado:

| Herramienta | Versión mínima | Verificar |
|---|---|---|
| Node.js | v20 o superior | `node --version` |
| npm | v9 o superior | `npm --version` |
| Git | Cualquiera | `git --version` |
| Expo Go (opcional) | Última versión | App Store / Play Store |

> ⚠️ **Importante:** Node.js v16 y v18 **no son compatibles** con Expo SDK 54. Se requiere v20 o superior.
>
> Si usas `nvm`, ejecuta: `nvm use 20`

---

## Instalación

### 1. Clonar o descargar el proyecto

```bash
git clone <url-del-repositorio>
cd MicorrizasApp
```

O si lo descargaste como ZIP, descomprímelo y entra a la carpeta:

```bash
cd MicorrizasApp
```

### 2. Instalar dependencias

```bash
npm install
```

Este proceso puede tardar unos minutos la primera vez.

---

## Ejecutar la aplicación

### Modo desarrollo (recomendado)

```bash
npx expo start
```

Se abrirá una pantalla en la terminal con un **código QR** y las siguientes opciones:

| Tecla | Acción |
|---|---|
| `w` | Abre en el navegador web |
| `a` | Abre en emulador Android |
| `i` | Abre en simulador iOS (solo macOS) |
| `r` | Recarga la aplicación |
| `j` | Abre el inspector de JavaScript |

### Ver en dispositivo físico (Android o iOS)

1. Instala la app **Expo Go** desde la tienda de tu dispositivo
2. Escanea el código QR que aparece en la terminal
3. La aplicación se cargará automáticamente

> El dispositivo y la computadora deben estar conectados a la **misma red WiFi**.

### Ver en el navegador

```bash
npx expo start --web
```

O presiona `w` después de ejecutar `npx expo start`.

---

## Generar build de producción (web)

Para exportar la aplicación como sitio web estático:

```bash
npx expo export --platform web
```

Los archivos se generan en la carpeta `dist/`. Pueden ser servidos con cualquier servidor web estático.

---

## Estructura del proyecto

```
MicorrizasApp/
├── app/
│   ├── _layout.tsx              # Layout raíz (DatasetProvider)
│   └── (tabs)/
│       ├── _layout.tsx          # Barra de navegación inferior
│       ├── index.tsx            # Pantalla Inicio (Dashboard)
│       ├── taxonomia.tsx        # Pantalla Taxonomía
│       ├── ecologia.tsx         # Pantalla Ecología
│       ├── morfologia.tsx       # Pantalla Morfología
│       ├── mapa.tsx             # Pantalla Mapa (nativo)
│       ├── mapa.web.tsx         # Pantalla Mapa (web, SVG)
│       └── datos.tsx            # Pantalla Datos + CRUD
├── src/
│   ├── context/
│   │   └── DatasetContext.tsx   # Estado global del dataset
│   ├── data/
│   │   ├── dataset.ts           # 2000 registros del dataset
│   │   └── types.ts             # Interfaz MicorrizaRecord
│   ├── components/ui/
│   │   ├── ScreenContainer.tsx
│   │   ├── SectionCard.tsx
│   │   └── StatCard.tsx
│   └── utils/
│       ├── aggregations.ts      # Funciones de agrupación
│       ├── theme.ts             # Sistema de diseño
│       └── colors.ts
├── scripts/
│   └── csv-to-json.js           # Convierte CSV a dataset.ts
├── metro.config.js              # Configuración de Metro bundler
└── package.json
```

---

## Regenerar el dataset desde el CSV

Si actualizas el archivo `dataset_micorrizas_pis.csv`, puedes regenerar el dataset con:

```bash
node scripts/csv-to-json.js
```

Esto reemplaza el archivo `src/data/dataset.ts` con los nuevos datos.

---

## Solución de problemas

**Error: `ReferenceError: ReadableStream is not defined`**
→ La versión de Node.js es demasiado antigua. Descarga e instala nvm y trata de usar una version 20+, una vez instalado usa el comando
 `nvm use 20` o instala Node.js v20+.

**Error al instalar dependencias en Windows**
→ Ejecuta la terminal como Administrador o usa:
```bash
npm install --legacy-peer-deps
```

**La app no carga en Expo Go**
→ Verifica que el dispositivo y la PC estén en la misma red WiFi. Intenta con `npx expo start --tunnel`.

**Cambios en el código no se reflejan**
→ Presiona `r` en la terminal para recargar, o sacude el dispositivo y selecciona "Reload".

---

## Tecnologías utilizadas

| Librería | Uso |
|---|---|
| Expo SDK 54 | Framework principal |
| Expo Router | Navegación por pestañas |
| React Native | UI multiplataforma |
| react-native-gifted-charts | Gráficos de barras y dona |
| react-native-svg | Scatter plot y mapa SVG |
| react-native-maps | Mapa interactivo (Android/iOS) |
| TypeScript | Tipado estático |
