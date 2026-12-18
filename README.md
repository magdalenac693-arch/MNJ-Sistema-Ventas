# MNJ – Sistema de Gestión de Ventas en Línea

## 1. Descripción del proyecto

MNJ es una aplicación web desarrollada como prototipo académico para gestionar el proceso de ventas en línea de una tienda de ropa. El sistema permite administrar productos, controlar el inventario, registrar pedidos, simular pagos y gestionar el despacho y seguimiento de las compras.

La aplicación representa la transformación de un proceso de negocio BPM en un sistema informático funcional.

## 2. Objetivo general

Desarrollar una aplicación web que permita gestionar de manera organizada el proceso de ventas en línea de la tienda MNJ, desde la selección de productos hasta la entrega del pedido al cliente.

## 3. Tecnologías utilizadas

- HTML5: estructura de las páginas.
- CSS3: diseño y presentación adaptable.
- JavaScript: funcionalidades y reglas del sistema.
- localStorage: almacenamiento de información en el navegador.
- GitHub: almacenamiento y control del código fuente.
- GitHub Pages: publicación de la aplicación web.

## 4. Estructura del proyecto

```text
MNJ-Sistema-Ventas/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## 5. Módulos principales del sistema

### 5.1 Catálogo de productos
Permite visualizar los productos disponibles de la tienda, consultar sus características, tallas, precios y existencias.

### 5.2 Carrito de compras
Permite seleccionar productos, modificar cantidades, eliminar artículos y consultar el valor de la compra.

### 5.3 Registro de pedidos
Permite ingresar los datos del cliente y registrar el pedido para continuar con el proceso de compra.

### 5.4 Gestión de inventario
Permite consultar y administrar las existencias de productos, controlar las cantidades disponibles y evitar ventas que superen el stock.

### 5.5 Pago simulado
Permite gestionar la aprobación o rechazo de los pagos de los pedidos sin utilizar plataformas bancarias reales.

### 5.6 Despacho y entrega
Permite gestionar los estados del pedido desde su preparación hasta la entrega al cliente.

### 5.7 Seguimiento de pedidos
Permite consultar el estado de los pedidos y revisar los eventos registrados durante el proceso de despacho.

### 5.8 Panel de indicadores
Presenta información resumida sobre los pedidos, entregas y ventas aprobadas para facilitar el seguimiento de las operaciones.

## 6. Roles del sistema

- **Cliente:** consulta productos, realiza compras y revisa sus pedidos.
- **Inventario:** administra los productos y las existencias.
- **Ventas:** gestiona los pedidos recibidos.
- **Finanzas:** administra la aprobación o rechazo de pagos simulados.
- **Despacho:** actualiza los estados de preparación, empaque, envío y entrega.

Los roles son perfiles simulados para fines académicos y no constituyen un sistema de autenticación de seguridad real.

## 7. Reglas de negocio

- No se permite comprar cantidades superiores al inventario disponible.
- Los datos obligatorios del cliente deben validarse antes de registrar el pedido.
- Los pagos pueden ser aprobados o rechazados de manera simulada.
- El inventario se descuenta cuando el pago es aprobado.
- Un pedido con pago rechazado no debe descontar existencias.
- El despacho se realiza para pedidos con pago aprobado.
- Los estados del pedido se actualizan durante el proceso de entrega.
- La información se conserva mediante el almacenamiento local del navegador.

## 8. Almacenamiento de información

La aplicación utiliza `localStorage` para conservar información del sistema en el navegador, incluyendo productos, pedidos, inventario y estados de las operaciones.

Los datos se mantienen en el navegador y dispositivo donde se utiliza la aplicación. No existe sincronización automática entre diferentes dispositivos.

## 9. Ejecución del proyecto

Para ejecutar la aplicación localmente:

1. Descargar o clonar el repositorio.
2. Abrir la carpeta del proyecto.
3. Ejecutar el archivo `index.html` en un navegador web.
4. Utilizar los módulos disponibles para realizar las operaciones de prueba.

## 10. Pruebas funcionales

Se realizaron cinco pruebas funcionales utilizando Chrome headless para verificar el comportamiento de la aplicación:

1. **Happy Path:** recorrido completo desde la selección de productos hasta la entrega del pedido.
2. **Ruta alternativa:** verificación del comportamiento ante un pago rechazado.
3. **Validación de campos:** comprobación de los datos obligatorios del formulario.
4. **Restricciones por roles:** revisión de los permisos de los perfiles del sistema.
5. **Persistencia:** comprobación de la conservación de los datos después de recargar la aplicación.

Los resultados detallados deben corresponder al reporte de ejecución de las cinco pruebas generado durante el desarrollo en Antigravity.

## 11. Publicación de la aplicación

La aplicación se encuentra publicada mediante GitHub Pages y puede consultarse en el siguiente enlace:

https://magdalenac693-arch.github.io/MNJ-Sistema-Ventas/

## 12. Código fuente

El código fuente y los archivos del proyecto se encuentran disponibles en el siguiente repositorio:

https://github.com/magdalenac693-arch/MNJ-Sistema-Ventas

## 13. Consideraciones finales

MNJ constituye un prototipo académico que demuestra cómo un proceso de negocio BPM puede transformarse en una aplicación web funcional. Permite visualizar las principales etapas de una venta en línea, desde la selección de productos hasta la entrega del pedido, incorporando control de inventario, pagos simulados, seguimiento e indicadores de gestión.

El sistema no procesa pagos reales ni utiliza una infraestructura de seguridad empresarial.
