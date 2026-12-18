# MNJ – Sistema de Gestión de Ventas en Línea

Aplicación web estática diseñada para la administración y operación en línea de la tienda de ropa **MNJ**.

Esta entrega corresponde a la **estructura inicial** del proyecto: presenta la identidad del sistema, un diseño moderno y adaptable a computadoras y dispositivos móviles, persistencia base en `localStorage` y la definición de los cinco perfiles ficticios que darán soporte a los módulos posteriores.

## Estructura del proyecto

```text
mnj-sistema-ventas/
├── index.html   # Pantalla principal e interfaz base de MNJ
├── styles.css   # Estilos responsivos (escritorio y móvil)
├── script.js    # Perfiles ficticios y persistencia inicial en localStorage
└── README.md    # Documentación del proyecto y guía para GitHub Pages
```

## Perfiles ficticios incluidos

- **Cliente:** Exploración del catálogo de prendas, carrito de compras y seguimiento de pedidos.
- **Inventario:** Control de prendas, tallas, colores, SKU y reposición de stock.
- **Ventas:** Gestión de órdenes recibidas en línea, estados comerciales y facturación.
- **Finanzas:** Supervisión de ingresos, egresos, márgenes y conciliación de pagos.
- **Despacho:** Empaque de prendas vendidas, guías de envío y confirmación de entregas.

## Persistencia local (`localStorage`)

Al abrir la aplicación, `script.js` inicializa automáticamente la clave `mnj_sistema_ventas_v1` en `window.localStorage` para conservar el perfil activo y la estructura base de colecciones (`productos`, `pedidos`, `movimientosFinancieros`, `despachos`).

## Cómo abrir el proyecto localmente

1. Abre la carpeta `mnj-sistema-ventas`.
2. Haz doble clic en `index.html` para abrirlo en tu navegador, o sírvelo con un servidor local estático (por ejemplo, Live Server en VS Code).

## Publicación en GitHub Pages

El proyecto utiliza exclusivamente rutas relativas (`styles.css`, `script.js`, `./`), por lo que es compatible directamente con **GitHub Pages** sin pasos de compilación:

1. Crea un repositorio en GitHub y sube los archivos de la carpeta (`index.html`, `styles.css`, `script.js`, `README.md`) a la rama `main`.
2. En el repositorio, ve a **Settings → Pages**.
3. En **Source**, selecciona **Deploy from a branch**.
4. Elige la rama **`main`** y la carpeta **`/ (root)`**, luego haz clic en **Save**.
5. En unos momentos GitHub Pages publicará el sitio en `https://<tu-usuario>.github.io/<nombre-del-repositorio>/`.
