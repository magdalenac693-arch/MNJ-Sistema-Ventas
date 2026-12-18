/**
 * MNJ – Sistema de Gestión de Ventas en Línea
 * Catálogo, carrito, clientes, pedidos y módulo de Control de Inventario con persistencia en localStorage.
 */

const STORAGE_KEY = "mnj_sistema_ventas_v1";
const ORDER_STATUS_PENDING = "PENDIENTE DE PAGO";
const ORDER_STATUS_APPROVED = "PAGO APROBADO";
const ORDER_STATUS_REJECTED = "PAGO RECHAZADO";
const ORDER_INITIAL_STATUS = ORDER_STATUS_PENDING;
const LOW_STOCK_THRESHOLD = 5;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const PAYMENT_METHODS = [
  "Tarjeta de crédito (Simulada)",
  "PSE / Transferencia (Simulada)",
  "Billetera Nequi / Daviplata (Simulada)",
  "Pago contra entrega (Simulado)"
];

const PAYMENT_REJECTION_REASONS = [
  "Fondos insuficientes (simulado)",
  "Tarjeta declinada por el emisor (simulado)",
  "Validación de seguridad fallida (simulado)",
  "Cancelado por el cliente (simulado)"
];

const PAYMENT_FILTER_TABS = [
  { id: "queue", label: "Pendientes y rechazados" },
  { id: "pending", label: "Pendientes de pago" },
  { id: "rejected", label: "Rechazados" },
  { id: "approved", label: "Aprobados" },
  { id: "all", label: "Todos" }
];

const DISPATCH_STATUS_PREPARING = "EN PREPARACIÓN";
const DISPATCH_STATUS_PACKED = "EMPACADO";
const DISPATCH_STATUS_SHIPPED = "ENVIADO";
const DISPATCH_STATUS_DELIVERED = "ENTREGADO";
const DISPATCH_FLOW = [
  DISPATCH_STATUS_PREPARING,
  DISPATCH_STATUS_PACKED,
  DISPATCH_STATUS_SHIPPED,
  DISPATCH_STATUS_DELIVERED
];

const DISPATCH_FILTER_TABS = [
  { id: "todos", label: "Todos" },
  { id: "preparacion", label: "En preparación" },
  { id: "empacado", label: "Empacado" },
  { id: "enviado", label: "Enviado" },
  { id: "entregado", label: "Entregado" }
];

const DASHBOARD_STATUS_FILTERS = [
  { id: "todos", label: "Todos" },
  { id: "pendiente", label: "Pendiente de pago" },
  { id: "rechazado", label: "Pago rechazado" },
  { id: "aprobado", label: "Pago aprobado" },
  { id: "preparacion", label: "En preparación" },
  { id: "empacado", label: "Empacado" },
  { id: "enviado", label: "Enviado" },
  { id: "entregado", label: "Entregado" }
];

const PROFILES = [
  {
    id: "cliente",
    name: "Cliente",
    shortCode: "CL",
    summary: "Catálogo de prendas, carrito de compra en línea y seguimiento de pedidos.",
    description:
      "Perfil orientado al comprador final de la tienda de ropa MNJ para explorar colecciones, consultar tallas disponibles y realizar pedidos.",
    scope: [
      "Exploración del catálogo de prendas por categoría y talla",
      "Selección de productos y carrito de compras",
      "Consulta de estado de pedidos realizados"
    ]
  },
  {
    id: "inventario",
    name: "Inventario",
    shortCode: "IN",
    summary: "Control de prendas, tallas, colores, SKU y reposición de stock.",
    description:
      "Perfil encargado de mantener actualizado el catálogo textil, existencias por talla/color y alertas de stock mínimo.",
    scope: [
      "Registro y edición de prendas, tallas y colores",
      "Control de existencias disponibles y alertas de reposición",
      "Historial básico de movimientos de inventario"
    ]
  },
  {
    id: "ventas",
    name: "Ventas",
    shortCode: "VE",
    summary: "Registro de órdenes, atención al cliente y seguimiento comercial.",
    description:
      "Perfil comercial destinado a gestionar pedidos en línea, confirmar pagos de venta y revisar el desempeño de ventas.",
    scope: [
      "Gestión de pedidos recibidos en línea",
      "Actualización de estados de venta y facturación",
      "Resumen diario de órdenes registradas"
    ]
  },
  {
    id: "finanzas",
    name: "Finanzas",
    shortCode: "FI",
    summary: "Control de ingresos, egresos, conciliación de pagos y márgenes.",
    description:
      "Perfil administrativo para supervisar el flujo financiero de MNJ, validar ingresos por ventas y monitorear balances.",
    scope: [
      "Consolidado de ingresos por ventas en línea",
      "Registro de costos operativos y márgenes",
      "Conciliación de pagos aprobados y pendientes"
    ]
  },
  {
    id: "despacho",
    name: "Despacho",
    shortCode: "DE",
    summary: "Preparación de paquetes, guías de envío y confirmación de entregas.",
    description:
      "Perfil logístico enfocado en el empaque de prendas vendidas, asignación de envíos y trazabilidad hasta la entrega.",
    scope: [
      "Cola de pedidos listos para empaque",
      "Registro de guías y transportadoras",
      "Confirmación de entregas completadas"
    ]
  }
];

const CATEGORIES = [
  { id: "todas", label: "Todas" },
  { id: "damas", label: "Damas" },
  { id: "caballeros", label: "Caballeros" },
  { id: "ninos", label: "Niños" }
];

const INVENTORY_STATUS_FILTERS = [
  { id: "todos", label: "Todos" },
  { id: "bajo", label: "Stock bajo (≤ 5)" },
  { id: "agotado", label: "Agotados (0)" },
  { id: "normal", label: "Stock normal (> 5)" }
];

function buildGarmentImage(type, primaryColor, secondaryColor, bgStart, bgEnd, label) {
  const shapes = {
    blazer: `
      <path d="M95 54 L128 40 L160 52 L192 40 L225 54 L245 110 L218 122 L208 92 L204 196 L116 196 L112 92 L102 122 L75 110 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M128 40 L160 112 L192 40 L176 46 L160 88 L144 46 Z" fill="${secondaryColor}" stroke="#18181b" stroke-width="2.5" stroke-linejoin="round"/>
      <line x1="160" y1="112" x2="160" y2="196" stroke="#18181b" stroke-width="2.5"/>
      <circle cx="168" cy="134" r="3.5" fill="#18181b"/>
      <circle cx="168" cy="156" r="3.5" fill="#18181b"/>
    `,
    dress: `
      <path d="M126 42 L144 42 L160 66 L176 42 L194 42 L204 86 L186 102 L222 198 L98 198 L134 102 L116 86 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M132 102 Q160 110 188 102" fill="none" stroke="${secondaryColor}" stroke-width="5" stroke-linecap="round"/>
      <path d="M136 144 Q160 154 184 144" fill="none" stroke="${secondaryColor}" stroke-width="2" opacity="0.7"/>
    `,
    blouse: `
      <path d="M104 56 L132 42 Q160 54 188 42 L216 56 L242 96 L214 114 L202 92 L204 188 L116 188 L118 92 L106 114 L78 96 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M132 42 L160 72 L188 42" fill="none" stroke="${secondaryColor}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="160" cy="90" r="3" fill="${secondaryColor}"/>
      <circle cx="160" cy="112" r="3" fill="${secondaryColor}"/>
      <circle cx="160" cy="134" r="3" fill="${secondaryColor}"/>
    `,
    trousers: `
      <path d="M114 44 L206 44 L224 198 L170 198 L160 106 L150 198 L96 198 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <rect x="114" y="44" width="92" height="16" fill="${secondaryColor}" stroke="#18181b" stroke-width="2.5"/>
      <line x1="138" y1="60" x2="132" y2="128" stroke="#18181b" stroke-width="2" opacity="0.55"/>
      <line x1="182" y1="60" x2="188" y2="128" stroke="#18181b" stroke-width="2" opacity="0.55"/>
    `,
    shirt: `
      <path d="M98 54 L134 40 L186 40 L222 54 L244 112 L216 122 L206 94 L204 194 L116 194 L114 94 L104 122 L76 112 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M134 40 L160 66 L186 40" fill="${secondaryColor}" stroke="#18181b" stroke-width="2.5" stroke-linejoin="round"/>
      <line x1="160" y1="66" x2="160" y2="194" stroke="#18181b" stroke-width="2.5"/>
      <rect x="172" y="96" width="22" height="24" rx="3" fill="${secondaryColor}" stroke="#18181b" stroke-width="2"/>
    `,
    jacket: `
      <path d="M94 56 L132 42 L188 42 L226 56 L246 114 L216 124 L208 94 L206 188 L114 188 L112 94 L104 124 L74 114 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <rect x="114" y="172" width="92" height="16" rx="3" fill="${secondaryColor}" stroke="#18181b" stroke-width="2.5"/>
      <line x1="160" y1="54" x2="160" y2="188" stroke="${secondaryColor}" stroke-width="4"/>
      <path d="M132 42 Q160 58 188 42" fill="none" stroke="${secondaryColor}" stroke-width="5"/>
    `,
    chino: `
      <path d="M118 44 L202 44 L212 198 L170 198 L160 104 L150 198 L108 198 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <rect x="118" y="44" width="84" height="14" fill="${secondaryColor}" stroke="#18181b" stroke-width="2.5"/>
      <line x1="160" y1="58" x2="160" y2="86" stroke="#18181b" stroke-width="2"/>
      <path d="M122 66 L136 86" stroke="#18181b" stroke-width="2"/>
      <path d="M198 66 L184 86" stroke="#18181b" stroke-width="2"/>
    `,
    polo: `
      <path d="M98 58 L134 42 L186 42 L222 58 L240 106 L212 116 L204 94 L204 190 L116 190 L116 94 L108 116 L80 106 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M134 42 L160 66 L186 42" fill="${secondaryColor}" stroke="#18181b" stroke-width="2.5"/>
      <rect x="154" y="64" width="12" height="34" rx="2" fill="${secondaryColor}" stroke="#18181b" stroke-width="2"/>
    `,
    hoodie: `
      <path d="M96 62 L126 48 Q160 28 194 48 L224 62 L244 114 L216 124 L206 96 L206 188 L114 188 L114 96 L104 124 L76 114 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M132 48 Q160 72 188 48" fill="${secondaryColor}" stroke="#18181b" stroke-width="2.5"/>
      <path d="M126 132 L194 132 L200 170 L120 170 Z" fill="${secondaryColor}" stroke="#18181b" stroke-width="2.5" stroke-linejoin="round"/>
    `,
    denim: `
      <path d="M96 58 L134 42 L186 42 L224 58 L244 110 L214 120 L206 94 L204 184 L116 184 L114 94 L106 120 L76 110 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <rect x="128" y="92" width="24" height="24" rx="3" fill="${secondaryColor}" stroke="#18181b" stroke-width="2"/>
      <rect x="168" y="92" width="24" height="24" rx="3" fill="${secondaryColor}" stroke="#18181b" stroke-width="2"/>
      <line x1="160" y1="54" x2="160" y2="184" stroke="#18181b" stroke-width="2.5"/>
    `,
    kidsdress: `
      <path d="M122 50 L144 42 Q160 54 176 42 L198 50 L218 88 L194 98 L224 192 L96 192 L126 98 L102 88 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="144" cy="142" r="7" fill="${secondaryColor}"/>
      <circle cx="176" cy="156" r="6" fill="${secondaryColor}"/>
      <circle cx="158" cy="122" r="5" fill="${secondaryColor}"/>
    `,
    jogger: `
      <path d="M116 44 L204 44 L214 196 L172 196 L160 108 L148 196 L106 196 Z" fill="${primaryColor}" stroke="#18181b" stroke-width="3" stroke-linejoin="round"/>
      <rect x="116" y="44" width="88" height="15" fill="${secondaryColor}" stroke="#18181b" stroke-width="2.5"/>
      <rect x="104" y="106" width="18" height="28" rx="3" fill="${secondaryColor}" stroke="#18181b" stroke-width="2"/>
      <rect x="198" y="106" width="18" height="28" rx="3" fill="${secondaryColor}" stroke="#18181b" stroke-width="2"/>
    `
  };

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgStart}"/>
          <stop offset="100%" stop-color="${bgEnd}"/>
        </linearGradient>
      </defs>
      <rect width="320" height="240" fill="url(#g)"/>
      <circle cx="268" cy="48" r="42" fill="#ffffff" opacity="0.35"/>
      <circle cx="48" cy="196" r="52" fill="#ffffff" opacity="0.28"/>
      ${shapes[type] || shapes.shirt}
      <text x="20" y="222" font-family="Georgia, serif" font-size="11" font-weight="700" fill="#18181b" opacity="0.55" letter-spacing="1.5">MNJ ATELIER · ${label.toUpperCase()}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const CATALOG_PRODUCTS = [
  {
    id: "mnj-d-01",
    name: "Blazer Sastre Lino Terracota",
    category: "damas",
    categoryLabel: "Damas",
    price: 219900,
    description:
      "Blazer estructurado en mezcla de lino transpirable con solapa clásica y botones efecto carey.",
    image: buildGarmentImage("blazer", "#b45309", "#f5e6d3", "#fdf4eb", "#f4e1cf", "Damas"),
    sizes: { XS: 3, S: 5, M: 6, L: 4 }
  },
  {
    id: "mnj-d-02",
    name: "Vestido Midi Satén Champán",
    category: "damas",
    categoryLabel: "Damas",
    price: 249900,
    description:
      "Vestido de caída fluida con escote sutil en V y ajuste entallado para ocasiones especiales.",
    image: buildGarmentImage("dress", "#e7d3b8", "#9a3412", "#faf5ef", "#efe3d3", "Damas"),
    sizes: { XS: 2, S: 4, M: 5, L: 3 }
  },
  {
    id: "mnj-d-03",
    name: "Blusa Popelina Manga Globo",
    category: "damas",
    categoryLabel: "Damas",
    price: 129900,
    description:
      "Blusa fresca en algodón peinado con puños elásticos suaves y corte versátil de oficina.",
    image: buildGarmentImage("blouse", "#faf8f5", "#9a3412", "#f6f2eb", "#eae1d3", "Damas"),
    sizes: { S: 7, M: 8, L: 5, XL: 3 }
  },
  {
    id: "mnj-d-04",
    name: "Pantalón Palazzo Tiro Alto",
    category: "damas",
    categoryLabel: "Damas",
    price: 169900,
    description:
      "Pantalón de pierna amplia con pinzas frontales y pretina estilizada de alta durabilidad.",
    image: buildGarmentImage("trousers", "#3f3f46", "#d4c5b2", "#f4f2ee", "#e5e0d8", "Damas"),
    sizes: { S: 4, M: 6, L: 4, XL: 2 }
  },
  {
    id: "mnj-c-01",
    name: "Camisa Oxford Slim Fit Blanca",
    category: "caballeros",
    categoryLabel: "Caballeros",
    price: 139900,
    description:
      "Camisa clásica de tejido Oxford en algodón orgánico con cuello abotonado y acabado limpio.",
    image: buildGarmentImage("shirt", "#ffffff", "#e2e8f0", "#f3f5f8", "#e4e8ee", "Caballeros"),
    sizes: { S: 4, M: 7, L: 6, XL: 4 }
  },
  {
    id: "mnj-c-02",
    name: "Chaqueta Bomber Gamuza Carbón",
    category: "caballeros",
    categoryLabel: "Caballeros",
    price: 279900,
    description:
      "Chaqueta bomber de tacto gamuzado con cierre metálico cepillado y cuello acanalado.",
    image: buildGarmentImage("jacket", "#27272a", "#9a3412", "#f3f2f0", "#e3e0dc", "Caballeros"),
    sizes: { S: 3, M: 5, L: 4, XL: 2 }
  },
  {
    id: "mnj-c-03",
    name: "Pantalón Chino Gabardina Arena",
    category: "caballeros",
    categoryLabel: "Caballeros",
    price: 159900,
    description:
      "Pantalón chino de corte moderno con elastano ligero para confort durante toda la jornada.",
    image: buildGarmentImage("chino", "#d6c2a3", "#8c7456", "#f8f4ed", "#ebe2d4", "Caballeros"),
    sizes: { "30": 5, "32": 7, "34": 5, "36": 3 }
  },
  {
    id: "mnj-c-04",
    name: "Polo Piqué Tejido Marino",
    category: "caballeros",
    categoryLabel: "Caballeros",
    price: 109900,
    description:
      "Polo en algodón piqué de alto gramaje con cuello tejido y detalles sutiles en contraste.",
    image: buildGarmentImage("polo", "#1e3a5f", "#f8fafc", "#eef3f8", "#dde6f0", "Caballeros"),
    sizes: { S: 6, M: 8, L: 6, XL: 4 }
  },
  {
    id: "mnj-n-01",
    name: "Sudadera Hoodie Algodón Mostaza",
    category: "ninos",
    categoryLabel: "Niños",
    price: 89900,
    description:
      "Buzo con capota en felpa suave hipoalergénica, bolsillo canguro y puños reforzados.",
    image: buildGarmentImage("hoodie", "#d97706", "#fef3c7", "#fef7ea", "#f9e7c8", "Niños"),
    sizes: { "4": 5, "6": 6, "8": 5, "10": 4 }
  },
  {
    id: "mnj-n-02",
    name: "Chaqueta Denim Urbana Infantil",
    category: "ninos",
    categoryLabel: "Niños",
    price: 134900,
    description:
      "Chaqueta liviana en mezclilla suave con bolsillos frontales ideal para uso diario.",
    image: buildGarmentImage("denim", "#3b82f6", "#bfdbfe", "#eff6ff", "#dbeafe", "Niños"),
    sizes: { "4": 4, "6": 5, "8": 4, "10": 3 }
  },
  {
    id: "mnj-n-03",
    name: "Vestido Algodón Estampado Floral",
    category: "ninos",
    categoryLabel: "Niños",
    price: 94900,
    description:
      "Vestido fresco de manga corta con falda amplia y costuras suaves para máxima comodidad.",
    image: buildGarmentImage("kidsdress", "#fb7185", "#fef08a", "#fff1f2", "#ffe4e6", "Niños"),
    sizes: { "4": 6, "6": 5, "8": 4, "10": 3 }
  },
  {
    id: "mnj-n-04",
    name: "Jogger Cargo Kids Oliva",
    category: "ninos",
    categoryLabel: "Niños",
    price: 79900,
    description:
      "Pantalón cargo con cintura elástica ajustable, bolsillos laterales y tela resistente.",
    image: buildGarmentImage("jogger", "#4d7c0f", "#d9f99d", "#f4f8ec", "#e5eed8", "Niños"),
    sizes: { "4": 5, "6": 7, "8": 6, "10": 4 }
  }
];

function parseStrictNonNegativeInt(rawValue) {
  const str = String(rawValue ?? "").trim();
  if (!str) {
    return { valid: false, reason: "Ingresa una cantidad entera mayor o igual a 0." };
  }
  if (!/^-?\d+$/.test(str)) {
    return { valid: false, reason: "Ingresa únicamente números enteros válidos." };
  }
  const num = Number(str);
  if (!Number.isSafeInteger(num) || num < 0) {
    return { valid: false, reason: "No se permiten cantidades negativas." };
  }
  return { valid: true, value: num };
}

function parseStrictPositiveInt(rawValue) {
  const parsed = parseStrictNonNegativeInt(rawValue);
  if (!parsed.valid) return parsed;
  if (parsed.value <= 0) {
    return { valid: false, reason: "La cantidad a agregar debe ser mayor que 0." };
  }
  return parsed;
}

function sanitizeSizesObject(rawSizes, fallbackSizes) {
  const base = fallbackSizes || {};
  const result = {};

  Object.keys(base).forEach((sizeKey) => {
    const rawVal = rawSizes && Object.prototype.hasOwnProperty.call(rawSizes, sizeKey)
      ? rawSizes[sizeKey]
      : base[sizeKey];
    const parsed = Number(rawVal);
    result[sizeKey] = Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  });

  if (rawSizes && typeof rawSizes === "object") {
    Object.keys(rawSizes).forEach((sizeKey) => {
      if (!Object.prototype.hasOwnProperty.call(result, sizeKey)) {
        const parsed = Number(rawSizes[sizeKey]);
        result[sizeKey] = Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
      }
    });
  }

  return result;
}

function buildDefaultProductRecords() {
  return CATALOG_PRODUCTS.map((product) => ({
    id: product.id,
    name: product.name,
    category: product.category,
    categoryLabel: product.categoryLabel,
    price: product.price,
    sizes: { ...product.sizes }
  }));
}

function normalizeInventoryProducts(rawProducts) {
  const savedList = Array.isArray(rawProducts) ? rawProducts : [];
  const savedById = new Map();
  savedList.forEach((item) => {
    if (item && item.id) {
      savedById.set(item.id, item);
    }
  });

  return CATALOG_PRODUCTS.map((catalogItem) => {
    const saved = savedById.get(catalogItem.id);
    const hasValidSizes = saved && saved.sizes && typeof saved.sizes === "object";
    return {
      id: catalogItem.id,
      name: saved?.name || catalogItem.name,
      category: catalogItem.category,
      categoryLabel: catalogItem.categoryLabel,
      price: Number(saved?.price) > 0 ? Number(saved.price) : catalogItem.price,
      sizes: sanitizeSizesObject(hasValidSizes ? saved.sizes : null, catalogItem.sizes)
    };
  });
}

function getCatalogProducts(state) {
  const inventoryById = new Map();
  const storedProducts = Array.isArray(state?.records?.productos) ? state.records.productos : [];
  storedProducts.forEach((item) => {
    if (item && item.id) inventoryById.set(item.id, item);
  });

  return CATALOG_PRODUCTS.map((catalogItem) => {
    const inv = inventoryById.get(catalogItem.id);
    return {
      ...catalogItem,
      name: inv?.name || catalogItem.name,
      price: Number(inv?.price) > 0 ? Number(inv.price) : catalogItem.price,
      sizes: inv?.sizes ? sanitizeSizesObject(inv.sizes, catalogItem.sizes) : { ...catalogItem.sizes }
    };
  });
}

function getProductById(productId, state = null) {
  if (state) {
    const products = getCatalogProducts(state);
    return products.find((product) => product.id === productId) || null;
  }
  return CATALOG_PRODUCTS.find((product) => product.id === productId) || null;
}

function getStockForSize(product, size) {
  if (!product || !product.sizes || !size) return 0;
  const val = Number(product.sizes[size]);
  return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

function getTotalProductStock(product) {
  if (!product || !product.sizes) return 0;
  return Object.values(product.sizes).reduce((sum, qty) => sum + (Math.max(0, Number(qty) || 0)), 0);
}

function isProductOutOfStock(product) {
  return getTotalProductStock(product) === 0;
}

function getStockStatusInfo(qty) {
  if (qty <= 0) {
    return { key: "agotado", label: "Agotado", badgeClass: "is-out" };
  }
  if (qty <= LOW_STOCK_THRESHOLD) {
    return { key: "bajo", label: "Stock bajo", badgeClass: "is-low" };
  }
  return { key: "normal", label: "Disponible", badgeClass: "is-ok" };
}

function canShopAsClient(profileId) {
  return profileId === "cliente";
}

function canEditInventory(profileId) {
  return profileId === "inventario";
}

function canManagePayments(profileId) {
  return profileId === "finanzas";
}

function getDefaultSize(product) {
  if (!product || !product.sizes) return "";
  const entries = Object.entries(product.sizes);
  const available = entries.find(([, stock]) => stock > 0);
  return available ? available[0] : (entries[0] ? entries[0][0] : "");
}

function sanitizeCart(rawCart, stateOrProducts = null) {
  if (!Array.isArray(rawCart)) return [];

  const products = Array.isArray(stateOrProducts)
    ? stateOrProducts
    : stateOrProducts
      ? getCatalogProducts(stateOrProducts)
      : CATALOG_PRODUCTS;

  const productMap = new Map(products.map((p) => [p.id, p]));
  const merged = new Map();

  rawCart.forEach((entry) => {
    if (!entry || typeof entry !== "object") return;
    const product = productMap.get(entry.productId);
    if (!product) return;

    const size = String(entry.size || "");
    const maxStock = getStockForSize(product, size);
    if (maxStock <= 0) return;

    const requestedQty = Math.floor(Number(entry.quantity) || 0);
    if (requestedQty <= 0) return;

    const key = `${product.id}__${size}`;
    const existingQty = merged.get(key)?.quantity || 0;
    const clampedQty = Math.min(maxStock, existingQty + requestedQty);

    merged.set(key, {
      productId: product.id,
      size,
      quantity: clampedQty
    });
  });

  return Array.from(merged.values());
}

function syncCartWithInventory(cart, inventoryProducts) {
  const sanitized = sanitizeCart(cart, inventoryProducts);
  const prevMap = new Map((cart || []).map((item) => [`${item.productId}__${item.size}`, item.quantity]));
  const nextMap = new Map(sanitized.map((item) => [`${item.productId}__${item.size}`, item.quantity]));

  let adjusted = sanitized.length !== (cart || []).length;
  if (!adjusted) {
    for (const [key, qty] of prevMap.entries()) {
      if (nextMap.get(key) !== qty) {
        adjusted = true;
        break;
      }
    }
  }

  return { cart: sanitized, adjusted };
}

function validateItemsStockAvailability(state, items) {
  const issues = [];
  (items || []).forEach((item) => {
    const product = getProductById(item.productId, state);
    const available = getStockForSize(product, item.size);
    const requested = Math.max(0, Math.floor(Number(item.quantity) || 0));
    const productName = product ? product.name : item.name || item.productId;

    if (!product || available <= 0) {
      issues.push({
        productId: item.productId,
        name: productName,
        size: item.size,
        requested,
        available: 0,
        reason: `${productName} (Talla ${item.size}) está agotado (0 uds disponibles).`
      });
    } else if (requested > available) {
      issues.push({
        productId: item.productId,
        name: productName,
        size: item.size,
        requested,
        available,
        reason: `${productName} (Talla ${item.size}): solicitaste ${requested} uds, pero solo hay ${available} disponibles.`
      });
    }
  });

  return {
    valid: issues.length === 0,
    issues
  };
}

function createDefaultState() {
  return {
    systemName: "MNJ – Sistema de Gestión de Ventas en Línea",
    storeCategory: "Tienda de Ropa",
    activeProfileId: "cliente",
    initializedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    cart: [],
    records: {
      productos: buildDefaultProductRecords(),
      clientes: [],
      pedidos: [],
      movimientosInventario: [],
      movimientosFinancieros: [],
      despachos: []
    }
  };
}

function canEditDispatch(profileId) {
  return profileId === "despacho";
}

function getDispatchStatusMeta(status) {
  if (status === DISPATCH_STATUS_PACKED) {
    return { key: "empacado", className: "dispatch-packed", label: DISPATCH_STATUS_PACKED };
  }
  if (status === DISPATCH_STATUS_SHIPPED) {
    return { key: "enviado", className: "dispatch-shipped", label: DISPATCH_STATUS_SHIPPED };
  }
  if (status === DISPATCH_STATUS_DELIVERED) {
    return { key: "entregado", className: "dispatch-delivered", label: DISPATCH_STATUS_DELIVERED };
  }
  return { key: "preparacion", className: "dispatch-preparing", label: DISPATCH_STATUS_PREPARING };
}

function normalizeOrderDispatch(order) {
  const status = [ORDER_STATUS_PENDING, ORDER_STATUS_APPROVED, ORDER_STATUS_REJECTED].includes(order.status)
    ? order.status
    : ORDER_INITIAL_STATUS;

  if (status !== ORDER_STATUS_APPROVED) {
    return {
      ...order,
      status,
      dispatchStatus: null,
      dispatchUpdatedAt: null,
      dispatchHistory: Array.isArray(order.dispatchHistory) ? order.dispatchHistory : []
    };
  }

  const validDispatchStatus = DISPATCH_FLOW.includes(order.dispatchStatus)
    ? order.dispatchStatus
    : DISPATCH_STATUS_PREPARING;
  const fallbackTime = order.inventoryDeductedAt || order.paymentUpdatedAt || order.createdAt || new Date().toISOString();
  const existingHistory = Array.isArray(order.dispatchHistory) ? order.dispatchHistory : [];
  const dispatchHistory =
    existingHistory.length > 0
      ? existingHistory
      : [
          {
            id: `disp-init-${order.code || Date.now()}`,
            status: validDispatchStatus,
            timestamp: fallbackTime,
            profileId: "sistema",
            note: "Pago aprobado · Pedido ingresado a preparación"
          }
        ];

  return {
    ...order,
    status,
    dispatchStatus: validDispatchStatus,
    dispatchUpdatedAt: order.dispatchUpdatedAt || dispatchHistory[dispatchHistory.length - 1].timestamp,
    dispatchHistory
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDefaultState();
      saveState(initial);
      return initial;
    }

    const parsed = JSON.parse(raw);
    const validProfile = PROFILES.some((profile) => profile.id === parsed.activeProfileId);
    if (!validProfile) {
      parsed.activeProfileId = "cliente";
    }

    if (!parsed.records || typeof parsed.records !== "object") {
      parsed.records = createDefaultState().records;
    }

    parsed.records.productos = normalizeInventoryProducts(parsed.records.productos);

    if (!Array.isArray(parsed.records.clientes)) {
      parsed.records.clientes = [];
    }

    if (!Array.isArray(parsed.records.pedidos)) {
      parsed.records.pedidos = [];
    } else {
      parsed.records.pedidos = parsed.records.pedidos.map((order) =>
        normalizeOrderDispatch({
          ...order,
          status: [ORDER_STATUS_PENDING, ORDER_STATUS_APPROVED, ORDER_STATUS_REJECTED].includes(order.status)
            ? order.status
            : ORDER_INITIAL_STATUS,
          inventoryDeducted: Boolean(order.inventoryDeducted),
          inventoryDeductedAt: order.inventoryDeductedAt || null,
          paymentMethod: order.paymentMethod || PAYMENT_METHODS[0],
          paymentNote: order.paymentNote || "",
          paymentUpdatedAt: order.paymentUpdatedAt || null,
          paymentHistory: Array.isArray(order.paymentHistory) ? order.paymentHistory : []
        })
      );
    }

    if (!Array.isArray(parsed.records.movimientosInventario)) {
      parsed.records.movimientosInventario = [];
    }

    if (!Array.isArray(parsed.records.movimientosFinancieros)) {
      parsed.records.movimientosFinancieros = [];
    }

    if (!Array.isArray(parsed.records.despachos)) {
      parsed.records.despachos = [];
    }

    parsed.cart = sanitizeCart(parsed.cart, parsed.records.productos);
    return parsed;
  } catch (error) {
    console.warn("No fue posible leer localStorage; se usará estado en memoria.", error);
    return createDefaultState();
  }
}

function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.warn("No fue posible guardar en localStorage.", error);
    return false;
  }
}

function formatDateTime(isoString, includeSeconds = false) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: includeSeconds ? "medium" : "short"
  });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

function calculateCartTotals(cart, state = null) {
  return (cart || []).reduce(
    (acc, item) => {
      const product = getProductById(item.productId, state);
      if (!product) return acc;
      const lineTotal = product.price * item.quantity;
      acc.units += item.quantity;
      acc.subtotal += lineTotal;
      acc.total += lineTotal;
      return acc;
    },
    { units: 0, subtotal: 0, total: 0 }
  );
}

function generateUniqueOrderCode(existingOrders) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const existingCodes = new Set((existingOrders || []).map((order) => order.code));
  const seq = String((existingOrders ? existingOrders.length : 0) + 1).padStart(3, "0");

  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let candidate = "";
  do {
    let suffix = "";
    for (let i = 0; i < 4; i += 1) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    candidate = `MNJ-${y}${m}${d}-${seq}-${suffix}`;
  } while (existingCodes.has(candidate));

  return candidate;
}

function buildOrderItemsFromCart(cart, state = null) {
  return (cart || []).reduce((items, entry) => {
    const product = getProductById(entry.productId, state);
    if (!product) return items;
    const quantity = Math.max(1, Math.floor(Number(entry.quantity) || 0));
    items.push({
      productId: product.id,
      name: product.name,
      categoryLabel: product.categoryLabel,
      size: entry.size,
      quantity,
      unitPrice: product.price,
      subtotal: product.price * quantity
    });
    return items;
  }, []);
}

function validateCustomerField(fieldName, rawValue) {
  const value = String(rawValue || "").trim();

  switch (fieldName) {
    case "fullName":
      if (!value) return "El nombre completo es obligatorio.";
      if (value.length < 3) return "Ingresa al menos 3 caracteres para el nombre.";
      return "";
    case "documentId":
      if (!value) return "La cédula ficticia es obligatoria.";
      if (!/^[a-zA-Z0-9.-]{5,20}$/.test(value)) {
        return "Ingresa una cédula ficticia válida (5 a 20 caracteres alfanuméricos).";
      }
      return "";
    case "phone": {
      if (!value) return "El teléfono es obligatorio.";
      const digitsOnly = value.replace(/\D/g, "");
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        return "Ingresa un número de teléfono válido (entre 7 y 15 dígitos).";
      }
      return "";
    }
    case "email":
      if (!value) return "El correo electrónico es obligatorio.";
      if (!EMAIL_REGEX.test(value)) {
        return "Ingresa un correo electrónico válido (ej. cliente@correo.com).";
      }
      return "";
    case "address":
      if (!value) return "La dirección es obligatoria.";
      if (value.length < 5) return "Ingresa una dirección completa (mínimo 5 caracteres).";
      return "";
    case "city":
      if (!value) return "La ciudad es obligatoria.";
      if (value.length < 2) return "Ingresa un nombre de ciudad válido.";
      return "";
    case "notes":
      return "";
    default:
      return "";
  }
}

function validateCustomerFormData(rawValues) {
  const sanitized = {
    fullName: String(rawValues.fullName || "").trim(),
    documentId: String(rawValues.documentId || "").trim(),
    phone: String(rawValues.phone || "").trim(),
    email: String(rawValues.email || "").trim().toLowerCase(),
    address: String(rawValues.address || "").trim(),
    city: String(rawValues.city || "").trim(),
    notes: String(rawValues.notes || "").trim()
  };

  const errors = {};
  let isValid = true;

  ["fullName", "documentId", "phone", "email", "address", "city", "notes"].forEach((field) => {
    const errorMsg = validateCustomerField(field, sanitized[field]);
    if (errorMsg) {
      errors[field] = errorMsg;
      isValid = false;
    } else {
      errors[field] = "";
    }
  });

  return { isValid, errors, sanitized };
}

function upsertClientRecord(existingClients, customerData, timestamp) {
  const clients = Array.isArray(existingClients) ? existingClients.map((c) => ({ ...c })) : [];
  const docKey = customerData.documentId.toLowerCase();
  const existingIndex = clients.findIndex(
    (client) => String(client.documentId || "").toLowerCase() === docKey
  );

  if (existingIndex >= 0) {
    clients[existingIndex] = {
      ...clients[existingIndex],
      ...customerData,
      updatedAt: timestamp
    };
  } else {
    clients.push({
      id: `cli-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...customerData,
      createdAt: timestamp,
      updatedAt: timestamp
    });
  }

  return clients;
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", "status");

  const text = document.createElement("span");
  text.textContent = message;

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "toast-close";
  closeBtn.setAttribute("aria-label", "Cerrar notificación");
  closeBtn.textContent = "×";

  const removeToast = () => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  };

  closeBtn.addEventListener("click", removeToast);
  toast.appendChild(text);
  toast.appendChild(closeBtn);
  container.appendChild(toast);

  while (container.children.length > 4) {
    container.removeChild(container.firstChild);
  }

  window.setTimeout(removeToast, 3600);
}

function renderProfiles(state, onSelectProfile) {
  const grid = document.getElementById("profilesGrid");
  if (!grid) return;

  grid.innerHTML = "";

  PROFILES.forEach((profile) => {
    const isActive = profile.id === state.activeProfileId;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `profile-card${isActive ? " is-active" : ""}`;
    button.setAttribute("aria-pressed", String(isActive));
    button.dataset.profileId = profile.id;

    button.innerHTML = `
      <span class="profile-icon" aria-hidden="true">${profile.shortCode}</span>
      <h3 class="profile-name">${profile.name}</h3>
      <p class="profile-role">${profile.summary}</p>
      <span class="profile-tag">${isActive ? "Perfil activo" : "Seleccionar"}</span>
    `;

    button.addEventListener("click", () => onSelectProfile(profile.id));
    grid.appendChild(button);
  });
}

function renderPreview(state, storageAvailable) {
  const activeProfile =
    PROFILES.find((profile) => profile.id === state.activeProfileId) || PROFILES[0];

  const headerProfileName = document.getElementById("headerProfileName");
  const previewTitle = document.getElementById("previewProfileTitle");
  const previewDescription = document.getElementById("previewProfileDescription");
  const previewStatusBadge = document.getElementById("previewStatusBadge");
  const scopeList = document.getElementById("previewScopeList");
  const storageInspector = document.getElementById("storageInspector");
  const lastUpdatedValue = document.getElementById("lastUpdatedValue");
  const storageSummaryValue = document.getElementById("storageSummaryValue");
  const storageStatus = document.getElementById("storageStatus");

  if (headerProfileName) headerProfileName.textContent = activeProfile.name;
  if (previewTitle) previewTitle.textContent = activeProfile.name;
  if (previewDescription) previewDescription.textContent = activeProfile.description;
  if (lastUpdatedValue) lastUpdatedValue.textContent = formatDateTime(state.updatedAt);

  if (previewStatusBadge) {
    if (activeProfile.id === "inventario") {
      previewStatusBadge.textContent = "Módulo operativo · Edición de inventario habilitada";
    } else if (activeProfile.id === "despacho") {
      previewStatusBadge.textContent = "Módulo operativo · Gestión de despacho y entregas habilitada";
    } else if (activeProfile.id === "cliente") {
      previewStatusBadge.textContent = "Módulo operativo · Catálogo, carrito, pedidos y consulta";
    } else if (activeProfile.id === "finanzas") {
      previewStatusBadge.textContent = "Módulo operativo · Aprobación y gestión de pagos simulados";
    } else if (activeProfile.id === "ventas") {
      previewStatusBadge.textContent = "Modo consulta · Supervisión comercial e indicadores";
    } else {
      previewStatusBadge.textContent = "Módulo operativo";
    }
  }

  if (storageSummaryValue) {
    storageSummaryValue.textContent = storageAvailable
      ? "Activo y persistente"
      : "Solo memoria temporal";
  }

  if (storageStatus && !storageAvailable) {
    storageStatus.textContent = "localStorage no disponible";
  }

  if (scopeList) {
    scopeList.innerHTML = "";
    activeProfile.scope.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      scopeList.appendChild(li);
    });
  }

  if (storageInspector) {
    const totals = calculateCartTotals(state.cart, state);
    const products = getCatalogProducts(state);
    let totalStockUnits = 0;
    let lowStockVariants = 0;
    let outOfStockVariants = 0;

    products.forEach((product) => {
      Object.values(product.sizes || {}).forEach((qty) => {
        const safeQty = Math.max(0, Number(qty) || 0);
        totalStockUnits += safeQty;
        if (safeQty === 0) outOfStockVariants += 1;
        else if (safeQty <= LOW_STOCK_THRESHOLD) lowStockVariants += 1;
      });
    });

    const orders = state.records?.pedidos || [];
    const pendingPaymentsCount = orders.filter((o) => o.status === ORDER_STATUS_PENDING).length;
    const rejectedPaymentsCount = orders.filter((o) => o.status === ORDER_STATUS_REJECTED).length;
    const approvedPaymentsCount = orders.filter((o) => o.status === ORDER_STATUS_APPROVED).length;
    const deliveredOrdersCount = orders.filter(
      (o) => o.status === ORDER_STATUS_APPROVED && o.dispatchStatus === DISPATCH_STATUS_DELIVERED
    ).length;

    storageInspector.textContent = JSON.stringify(
      {
        storageKey: STORAGE_KEY,
        activeProfileId: state.activeProfileId,
        canShopAsClient: canShopAsClient(state.activeProfileId),
        canEditInventory: canEditInventory(state.activeProfileId),
        canManagePayments: canManagePayments(state.activeProfileId),
        canEditDispatch: canEditDispatch(state.activeProfileId),
        initializedAt: state.initializedAt,
        updatedAt: state.updatedAt,
        cartItemsCount: totals.units,
        cartTotal: formatCurrency(totals.total),
        totalStockUnits,
        lowStockVariants,
        outOfStockVariants,
        clientesCount: (state.records?.clientes || []).length,
        pedidosCount: orders.length,
        pagosPendientes: pendingPaymentsCount,
        pagosRechazados: rejectedPaymentsCount,
        pagosAprobados: approvedPaymentsCount,
        despachosEntregados: deliveredOrdersCount,
        movimientosInventarioCount: (state.records?.movimientosInventario || []).length,
        movimientosFinancierosCount: (state.records?.movimientosFinancieros || []).length,
        despachosEventosCount: (state.records?.despachos || []).length,
        collections: Object.keys(state.records || {})
      },
      null,
      2
    );
  }
}

function renderCategoryFilters(activeCategory, onSelectCategory, products = CATALOG_PRODUCTS) {
  const container = document.getElementById("categoryFilters");
  if (!container) return;

  container.innerHTML = "";

  CATEGORIES.forEach((category) => {
    const count =
      category.id === "todas"
        ? products.length
        : products.filter((item) => item.category === category.id).length;

    const isActive = category.id === activeCategory;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `filter-pill${isActive ? " is-active" : ""}`;
    button.setAttribute("aria-pressed", String(isActive));
    button.dataset.category = category.id;

    const labelSpan = document.createElement("span");
    labelSpan.textContent = category.label;

    const countSpan = document.createElement("span");
    countSpan.className = "filter-pill-count";
    countSpan.textContent = String(count);

    button.appendChild(labelSpan);
    button.appendChild(countSpan);
    button.addEventListener("click", () => onSelectCategory(category.id));
    container.appendChild(button);
  });
}

function renderCatalog({
  state,
  activeCategory,
  searchQuery,
  selectedSizes,
  onSelectSize,
  onAddToCart
}) {
  const grid = document.getElementById("productsGrid");
  const countLabel = document.getElementById("catalogCountLabel");
  const permBanner = document.getElementById("catalogPermissionBanner");
  const permBadge = document.getElementById("catalogPermissionBadge");
  const permTitle = document.getElementById("catalogPermissionTitle");
  const permMsg = document.getElementById("catalogPermissionMessage");
  if (!grid) return;

  const canShop = canShopAsClient(state.activeProfileId);
  const activeProfile = PROFILES.find((p) => p.id === state.activeProfileId) || PROFILES[0];
  if (permBanner) {
    permBanner.classList.toggle("is-editable", canShop);
    permBanner.classList.toggle("is-readonly", !canShop);
  }
  if (permBadge) {
    permBadge.textContent = canShop ? "Compras habilitadas" : "Solo consulta";
  }
  if (permTitle) {
    permTitle.textContent = canShop
      ? "Rol Cliente activo: catálogo, carrito y registro de pedidos habilitados"
      : `Rol ${activeProfile.name} activo: solo consulta del catálogo`;
  }
  if (permMsg) {
    permMsg.textContent = canShop
      ? "Puedes seleccionar tallas, agregar prendas al carrito y generar pedidos."
      : "Solo el rol Cliente puede agregar prendas al carrito o registrar nuevos pedidos. Cambia al perfil Cliente para comprar.";
  }

  const catalogProducts = getCatalogProducts(state);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = catalogProducts.filter((product) => {
    const matchesCategory = activeCategory === "todas" || product.category === activeCategory;
    const matchesQuery =
      !normalizedQuery ||
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.description.toLowerCase().includes(normalizedQuery) ||
      product.categoryLabel.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  if (countLabel) {
    countLabel.textContent = `Mostrando ${filteredProducts.length} de ${catalogProducts.length} prendas`;
  }

  grid.innerHTML = "";

  if (filteredProducts.length === 0) {
    const emptyBox = document.createElement("div");
    emptyBox.className = "catalog-empty";
    emptyBox.innerHTML = `
      <p><strong>No se encontraron prendas</strong> que coincidan con tu búsqueda o categoría.</p>
    `;
    grid.appendChild(emptyBox);
    return;
  }

  filteredProducts.forEach((product) => {
    const selectedSize = selectedSizes[product.id] || getDefaultSize(product);
    const totalForSize = getStockForSize(product, selectedSize);
    const totalProductUnits = getTotalProductStock(product);
    const inCartEntry = state.cart.find(
      (item) => item.productId === product.id && item.size === selectedSize
    );
    const inCartQty = inCartEntry ? inCartEntry.quantity : 0;
    const remainingStock = Math.max(0, totalForSize - inCartQty);

    let stockBadgeClass = "product-stock-badge";
    let stockBadgeText = `Disp. ${totalForSize} uds`;
    if (totalProductUnits === 0) {
      stockBadgeClass += " is-out";
      stockBadgeText = "Producto agotado";
    } else if (totalForSize === 0) {
      stockBadgeClass += " is-out";
      stockBadgeText = `Talla ${selectedSize} agotada`;
    } else if (remainingStock === 0) {
      stockBadgeClass += " is-low";
      stockBadgeText = "Máx. en carrito";
    } else if (totalForSize <= LOW_STOCK_THRESHOLD) {
      stockBadgeClass += " is-low";
      stockBadgeText = `Stock bajo (${remainingStock})`;
    }

    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    // Media
    const media = document.createElement("div");
    media.className = "product-media";

    const img = document.createElement("img");
    img.className = "product-image";
    img.src = product.image;
    img.alt = `${product.name} - ${product.categoryLabel}`;
    img.loading = "lazy";

    const badges = document.createElement("div");
    badges.className = "product-badges";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "product-category-badge";
    categoryBadge.textContent = product.categoryLabel;

    const stockBadge = document.createElement("span");
    stockBadge.className = stockBadgeClass;
    stockBadge.textContent = stockBadgeText;

    badges.appendChild(categoryBadge);
    badges.appendChild(stockBadge);
    media.appendChild(img);
    media.appendChild(badges);

    // Body
    const body = document.createElement("div");
    body.className = "product-body";

    const headerRow = document.createElement("div");
    headerRow.className = "product-header-row";

    const title = document.createElement("h3");
    title.className = "product-title";
    title.textContent = product.name;

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatCurrency(product.price);

    headerRow.appendChild(title);
    headerRow.appendChild(price);

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description;

    // Sizes section
    const sizesSection = document.createElement("div");
    sizesSection.className = "product-sizes";

    const sizeLabelRow = document.createElement("div");
    sizeLabelRow.className = "size-label-row";
    sizeLabelRow.innerHTML = `<span>Talla seleccionada: <strong>${selectedSize}</strong></span><span>Stock talla ${selectedSize}: <strong>${totalForSize} uds</strong></span>`;

    const sizePills = document.createElement("div");
    sizePills.className = "size-pills";
    sizePills.setAttribute("role", "group");
    sizePills.setAttribute("aria-label", `Tallas disponibles para ${product.name}`);

    Object.entries(product.sizes).forEach(([sizeKey, sizeStock]) => {
      const sizeBtn = document.createElement("button");
      sizeBtn.type = "button";
      const isLow = sizeStock > 0 && sizeStock <= LOW_STOCK_THRESHOLD;
      sizeBtn.className = `size-pill${sizeKey === selectedSize ? " is-selected" : ""}${isLow ? " is-low" : ""}`;
      sizeBtn.textContent = sizeKey;
      sizeBtn.disabled = sizeStock <= 0;
      sizeBtn.setAttribute("aria-pressed", String(sizeKey === selectedSize));
      sizeBtn.title =
        sizeStock > 0
          ? `Talla ${sizeKey} (${sizeStock} disponibles${isLow ? " · Stock bajo" : ""})`
          : `Talla ${sizeKey} agotada`;
      sizeBtn.addEventListener("click", () => onSelectSize(product.id, sizeKey));
      sizePills.appendChild(sizeBtn);
    });

    sizesSection.appendChild(sizeLabelRow);
    sizesSection.appendChild(sizePills);

    // Stock meta
    const stockMeta = document.createElement("div");
    stockMeta.className = "product-stock-meta";

    const availableText = document.createElement("span");
    availableText.textContent = `Disponibles para agregar: ${remainingStock} uds`;
    stockMeta.appendChild(availableText);

    if (inCartQty > 0) {
      const inCartNote = document.createElement("span");
      inCartNote.className = "product-in-cart-note";
      inCartNote.textContent = `En carrito: ${inCartQty}`;
      stockMeta.appendChild(inCartNote);
    }

    // Add to cart button
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    const reachedLimit = totalForSize <= 0 || remainingStock <= 0;
    addBtn.className = `btn-add-cart${reachedLimit || !canShop ? " is-limit" : ""}`;
    addBtn.disabled = !canShop;
    addBtn.title = canShop ? "Agregar prenda al carrito" : "Requiere rol Cliente para comprar";
    addBtn.textContent = !canShop
      ? "Solo rol Cliente puede comprar"
      : totalForSize <= 0
        ? "Talla sin inventario"
        : remainingStock <= 0
          ? `Stock máximo en carrito (${inCartQty}/${totalForSize})`
          : `Agregar al carrito · Talla ${selectedSize}`;
    addBtn.addEventListener("click", () => onAddToCart(product.id, selectedSize));

    body.appendChild(headerRow);
    body.appendChild(description);
    body.appendChild(sizesSection);
    body.appendChild(stockMeta);
    body.appendChild(addBtn);

    card.appendChild(media);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

function renderCart({ state, onUpdateQuantity, onRemoveItem }) {
  const list = document.getElementById("cartItemsList");
  const emptyState = document.getElementById("cartEmptyState");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const goToCheckoutBtn = document.getElementById("goToCheckoutBtn");
  const headerCartCount = document.getElementById("headerCartCount");
  const cartCountBadge = document.getElementById("cartCountBadge");
  const cartUnitsCount = document.getElementById("cartUnitsCount");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const cartTotal = document.getElementById("cartTotal");

  const totals = calculateCartTotals(state.cart, state);
  const unitLabel = `${totals.units} ${totals.units === 1 ? "ud" : "uds"}`;

  if (headerCartCount) headerCartCount.textContent = String(totals.units);
  if (cartCountBadge) cartCountBadge.textContent = unitLabel;
  if (cartUnitsCount) cartUnitsCount.textContent = unitLabel;
  if (cartSubtotal) cartSubtotal.textContent = formatCurrency(totals.subtotal);
  if (cartTotal) cartTotal.textContent = formatCurrency(totals.total);

  if (!list || !emptyState) return;

  list.innerHTML = "";

  const isEmpty = state.cart.length === 0;
  const canShop = canShopAsClient(state.activeProfileId);
  emptyState.hidden = !isEmpty;
  list.hidden = isEmpty;
  if (clearCartBtn) {
    clearCartBtn.hidden = isEmpty;
    clearCartBtn.disabled = !canShop;
  }
  if (goToCheckoutBtn) goToCheckoutBtn.hidden = isEmpty;

  if (isEmpty) return;

  state.cart.forEach((item) => {
    const product = getProductById(item.productId, state);
    if (!product) return;

    const maxStock = getStockForSize(product, item.size);
    const lineSubtotal = product.price * item.quantity;

    const li = document.createElement("li");
    li.className = "cart-item";

    const thumb = document.createElement("img");
    thumb.className = "cart-item-thumb";
    thumb.src = product.image;
    thumb.alt = product.name;

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const top = document.createElement("div");
    top.className = "cart-item-top";

    const name = document.createElement("h4");
    name.className = "cart-item-name";
    name.textContent = product.name;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-remove-item";
    removeBtn.textContent = "Eliminar";
    removeBtn.disabled = !canShop;
    removeBtn.setAttribute("aria-label", `Eliminar ${product.name} talla ${item.size} del carrito`);
    removeBtn.addEventListener("click", () => onRemoveItem(item.productId, item.size));

    top.appendChild(name);
    top.appendChild(removeBtn);

    const meta = document.createElement("div");
    meta.className = "cart-item-meta";

    const sizeTag = document.createElement("span");
    sizeTag.className = "cart-size-tag";
    sizeTag.textContent = `Talla ${item.size}`;

    const unitPrice = document.createElement("span");
    unitPrice.textContent = `${formatCurrency(product.price)} c/u`;

    const stockNote = document.createElement("span");
    stockNote.textContent = `· Inv: ${maxStock}`;

    meta.appendChild(sizeTag);
    meta.appendChild(unitPrice);
    meta.appendChild(stockNote);

    const bottom = document.createElement("div");
    bottom.className = "cart-item-bottom";

    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "qty-btn";
    minusBtn.textContent = "−";
    minusBtn.disabled = !canShop;
    minusBtn.setAttribute("aria-label", `Disminuir cantidad de ${product.name} talla ${item.size}`);
    minusBtn.addEventListener("click", () => onUpdateQuantity(item.productId, item.size, -1));

    const qtyVal = document.createElement("span");
    qtyVal.className = "qty-value";
    qtyVal.textContent = String(item.quantity);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = `qty-btn${item.quantity >= maxStock ? " is-max" : ""}`;
    plusBtn.textContent = "+";
    plusBtn.disabled = !canShop;
    plusBtn.setAttribute("aria-label", `Aumentar cantidad de ${product.name} talla ${item.size}`);
    plusBtn.addEventListener("click", () => onUpdateQuantity(item.productId, item.size, 1));

    stepper.appendChild(minusBtn);
    stepper.appendChild(qtyVal);
    stepper.appendChild(plusBtn);

    const subtotalEl = document.createElement("strong");
    subtotalEl.className = "cart-item-subtotal";
    subtotalEl.textContent = formatCurrency(lineSubtotal);

    bottom.appendChild(stepper);
    bottom.appendChild(subtotalEl);

    info.appendChild(top);
    info.appendChild(meta);
    info.appendChild(bottom);

    li.appendChild(thumb);
    li.appendChild(info);
    list.appendChild(li);
  });
}

function renderCheckoutSummary(state) {
  const emptyAlert = document.getElementById("checkoutEmptyCartAlert");
  const summaryEmpty = document.getElementById("checkoutSummaryEmpty");
  const summaryList = document.getElementById("checkoutSummaryList");
  const badge = document.getElementById("checkoutItemsBadge");
  const unitsEl = document.getElementById("checkoutSummaryUnits");
  const subtotalEl = document.getElementById("checkoutSummarySubtotal");
  const totalEl = document.getElementById("checkoutSummaryTotal");
  const submitBtn = document.getElementById("submitOrderBtn");

  const totals = calculateCartTotals(state.cart, state);
  const unitLabel = `${totals.units} ${totals.units === 1 ? "ud" : "uds"}`;
  const isEmpty = state.cart.length === 0;
  const canShop = canShopAsClient(state.activeProfileId);

  if (emptyAlert) emptyAlert.hidden = !isEmpty;
  if (summaryEmpty) summaryEmpty.hidden = !isEmpty;
  if (summaryList) summaryList.hidden = isEmpty;
  if (badge) badge.textContent = unitLabel;
  if (unitsEl) unitsEl.textContent = unitLabel;
  if (subtotalEl) subtotalEl.textContent = formatCurrency(totals.subtotal);
  if (totalEl) totalEl.textContent = formatCurrency(totals.total);
  if (submitBtn) {
    submitBtn.disabled = !canShop;
    submitBtn.classList.toggle("is-blocked", isEmpty || !canShop);
    submitBtn.setAttribute("aria-disabled", String(isEmpty || !canShop));
    submitBtn.title = canShop
      ? "Confirmar datos del cliente y registrar pedido"
      : "Solo el rol Cliente puede registrar pedidos";
  }

  if (!summaryList) return;
  summaryList.innerHTML = "";
  if (isEmpty) return;

  const items = buildOrderItemsFromCart(state.cart, state);
  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "checkout-summary-item";

    const info = document.createElement("div");
    info.className = "checkout-summary-item-info";

    const name = document.createElement("p");
    name.className = "checkout-summary-item-name";
    name.textContent = item.name;

    const meta = document.createElement("div");
    meta.className = "checkout-summary-item-meta";
    meta.textContent = `Talla ${item.size} · Cant: ${item.quantity} × ${formatCurrency(item.unitPrice)}`;

    info.appendChild(name);
    info.appendChild(meta);

    const lineTotal = document.createElement("span");
    lineTotal.className = "checkout-summary-item-total";
    lineTotal.textContent = formatCurrency(item.subtotal);

    li.appendChild(info);
    li.appendChild(lineTotal);
    summaryList.appendChild(li);
  });
}

function getOrderStatusBadgeMeta(status) {
  if (status === ORDER_STATUS_APPROVED) {
    return { className: "status-approved", label: ORDER_STATUS_APPROVED };
  }
  if (status === ORDER_STATUS_REJECTED) {
    return { className: "status-rejected", label: ORDER_STATUS_REJECTED };
  }
  return { className: "status-pending", label: ORDER_STATUS_PENDING };
}

function recordInventoryMovement(existingMovements, entry) {
  const list = Array.isArray(existingMovements) ? [...existingMovements] : [];
  list.unshift({
    id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    ...entry
  });
  return list.slice(0, 100);
}

function renderOrderConfirmation(order, state = null) {
  const card = document.getElementById("orderConfirmationCard");
  if (!card) return;

  if (!order) {
    card.hidden = true;
    return;
  }

  const latestOrder =
    (state && Array.isArray(state.records?.pedidos)
      ? state.records.pedidos.find((item) => item.code === order.code)
      : null) || order;

  const codeEl = document.getElementById("confirmOrderCode");
  const statusEl = document.getElementById("confirmOrderStatus");
  const dateEl = document.getElementById("confirmOrderDate");
  const customerDl = document.getElementById("confirmOrderCustomer");
  const itemsList = document.getElementById("confirmOrderItems");
  const totalEl = document.getElementById("confirmOrderTotal");
  const approveBtn = document.getElementById("confirmApprovePaymentBtn");
  const rejectBtn = document.getElementById("confirmRejectPaymentBtn");
  const retryBtn = document.getElementById("confirmRetryPaymentBtn");

  const statusMeta = getOrderStatusBadgeMeta(latestOrder.status);

  if (codeEl) codeEl.textContent = latestOrder.code;
  if (statusEl) {
    statusEl.className = `order-status-badge ${statusMeta.className}`;
    statusEl.textContent = statusMeta.label;
  }
  if (dateEl) dateEl.textContent = formatDateTime(latestOrder.createdAt);
  if (totalEl) totalEl.textContent = formatCurrency(latestOrder.total);

  const canManagePay = state ? canManagePayments(state.activeProfileId) : false;

  if (approveBtn) {
    approveBtn.hidden =
      !canManagePay || latestOrder.status !== ORDER_STATUS_PENDING || Boolean(latestOrder.inventoryDeducted);
    approveBtn.dataset.orderCode = latestOrder.code;
  }
  if (rejectBtn) {
    rejectBtn.hidden =
      !canManagePay || latestOrder.status !== ORDER_STATUS_PENDING || Boolean(latestOrder.inventoryDeducted);
    rejectBtn.dataset.orderCode = latestOrder.code;
  }
  if (retryBtn) {
    retryBtn.hidden =
      !canManagePay || latestOrder.status !== ORDER_STATUS_REJECTED || Boolean(latestOrder.inventoryDeducted);
    retryBtn.dataset.orderCode = latestOrder.code;
  }

  if (customerDl) {
    customerDl.innerHTML = "";
    const fields = [
      ["Nombre", latestOrder.customer.fullName],
      ["Cédula", latestOrder.customer.documentId],
      ["Teléfono", latestOrder.customer.phone],
      ["Correo", latestOrder.customer.email],
      ["Dirección", latestOrder.customer.address],
      ["Ciudad", latestOrder.customer.city],
      ["Observaciones", latestOrder.customer.notes || "Sin observaciones"]
    ];

    fields.forEach(([label, val]) => {
      const row = document.createElement("div");
      row.className = "confirmation-dl-row";

      const dt = document.createElement("dt");
      dt.textContent = label;

      const dd = document.createElement("dd");
      dd.textContent = val;

      row.appendChild(dt);
      row.appendChild(dd);
      customerDl.appendChild(row);
    });
  }

  if (itemsList) {
    itemsList.innerHTML = "";
    (latestOrder.items || []).forEach((item) => {
      const li = document.createElement("li");
      li.className = "confirmation-item-row";

      const desc = document.createElement("span");
      desc.textContent = `${item.name} (Talla ${item.size}) × ${item.quantity}`;

      const price = document.createElement("strong");
      price.textContent = formatCurrency(item.subtotal);

      li.appendChild(desc);
      li.appendChild(price);
      itemsList.appendChild(li);
    });
  }

  card.hidden = false;
}

function renderOrdersList(state, ordersSearchQuery) {
  const grid = document.getElementById("ordersGrid");
  const emptyState = document.getElementById("ordersEmptyState");
  const countLabel = document.getElementById("ordersCountLabel");
  const totalAmountEl = document.getElementById("ordersTotalAmount");
  if (!grid || !emptyState) return;

  const orders = Array.isArray(state.records?.pedidos) ? [...state.records.pedidos].reverse() : [];
  const totalAccumulated = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);

  if (countLabel) {
    countLabel.textContent = `${orders.length} ${orders.length === 1 ? "pedido almacenado" : "pedidos almacenados"} en localStorage`;
  }
  if (totalAmountEl) {
    totalAmountEl.textContent = formatCurrency(totalAccumulated);
  }

  const query = String(ordersSearchQuery || "").trim().toLowerCase();
  const filteredOrders = orders.filter((order) => {
    if (!query) return true;
    const customer = order.customer || {};
    return (
      String(order.code || "").toLowerCase().includes(query) ||
      String(order.status || "").toLowerCase().includes(query) ||
      String(customer.fullName || "").toLowerCase().includes(query) ||
      String(customer.documentId || "").toLowerCase().includes(query) ||
      String(customer.email || "").toLowerCase().includes(query) ||
      String(customer.city || "").toLowerCase().includes(query)
    );
  });

  grid.innerHTML = "";

  if (orders.length === 0) {
    emptyState.hidden = false;
    emptyState.querySelector(".cart-empty-title").textContent = "Aún no hay pedidos registrados";
    emptyState.querySelector(".cart-empty-copy").textContent =
      "Agrega prendas al carrito y completa el formulario de registro de cliente para generar tu primer pedido.";
    return;
  }

  if (filteredOrders.length === 0) {
    emptyState.hidden = false;
    emptyState.querySelector(".cart-empty-title").textContent = "Sin resultados para tu búsqueda";
    emptyState.querySelector(".cart-empty-copy").textContent =
      "No se encontraron pedidos que coincidan con el código, cliente, cédula o correo ingresado.";
    return;
  }

  emptyState.hidden = true;

  filteredOrders.forEach((order) => {
    const customer = order.customer || {};
    const statusMeta = getOrderStatusBadgeMeta(order.status);
    const card = document.createElement("article");
    card.className = "order-card";
    card.dataset.orderCode = order.code;

    // Header
    const header = document.createElement("div");
    header.className = "order-card-header";

    const idGroup = document.createElement("div");
    idGroup.className = "order-card-id-group";

    const codePill = document.createElement("span");
    codePill.className = "order-code-pill";
    codePill.textContent = order.code;

    const dateSpan = document.createElement("span");
    dateSpan.className = "order-card-date";
    dateSpan.textContent = `Registrado: ${formatDateTime(order.createdAt)}`;

    idGroup.appendChild(codePill);
    idGroup.appendChild(dateSpan);

    const rightGroup = document.createElement("div");
    rightGroup.className = "order-card-right";

    const statusBadge = document.createElement("span");
    statusBadge.className = `order-status-badge ${statusMeta.className}`;
    statusBadge.textContent = statusMeta.label;

    const totalEl = document.createElement("strong");
    totalEl.className = "order-card-total";
    totalEl.textContent = formatCurrency(order.total);

    rightGroup.appendChild(statusBadge);
    rightGroup.appendChild(totalEl);

    header.appendChild(idGroup);
    header.appendChild(rightGroup);

    // Body
    const body = document.createElement("div");
    body.className = "order-card-body";

    // Customer panel
    const customerPanel = document.createElement("div");
    customerPanel.className = "order-detail-panel";

    const customerHeading = document.createElement("h4");
    customerHeading.textContent = "Cliente registrado";

    const dl = document.createElement("dl");
    dl.className = "order-customer-list";

    const customerFields = [
      ["Nombre:", customer.fullName],
      ["Cédula:", customer.documentId],
      ["Teléfono:", customer.phone],
      ["Correo:", customer.email],
      ["Dirección:", `${customer.address}, ${customer.city}`],
      ["Observaciones:", customer.notes || "Sin observaciones"]
    ];

    customerFields.forEach(([label, val]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = val || "—";
      row.appendChild(dt);
      row.appendChild(dd);
      dl.appendChild(row);
    });

    customerPanel.appendChild(customerHeading);
    customerPanel.appendChild(dl);

    // Products panel
    const itemsPanel = document.createElement("div");
    itemsPanel.className = "order-detail-panel";

    const itemsHeading = document.createElement("h4");
    itemsHeading.textContent = `Resumen de compra (${order.totalUnits || 0} ${(order.totalUnits || 0) === 1 ? "ud" : "uds"})`;

    const table = document.createElement("table");
    table.className = "order-items-table";

    const thead = document.createElement("thead");
    thead.innerHTML = `
      <tr>
        <th>Prenda</th>
        <th>Talla</th>
        <th>Cant.</th>
        <th>Subtotal</th>
      </tr>
    `;

    const tbody = document.createElement("tbody");
    (order.items || []).forEach((item) => {
      const tr = document.createElement("tr");

      const tdName = document.createElement("td");
      tdName.textContent = item.name;

      const tdSize = document.createElement("td");
      tdSize.textContent = item.size;

      const tdQty = document.createElement("td");
      tdQty.textContent = String(item.quantity);

      const tdSub = document.createElement("td");
      tdSub.textContent = formatCurrency(item.subtotal);

      tr.appendChild(tdName);
      tr.appendChild(tdSize);
      tr.appendChild(tdQty);
      tr.appendChild(tdSub);
      tbody.appendChild(tr);
    });

    table.appendChild(thead);
    table.appendChild(tbody);
    itemsPanel.appendChild(itemsHeading);
    itemsPanel.appendChild(table);

    body.appendChild(customerPanel);
    body.appendChild(itemsPanel);

    // Footer with payment/inventory & dispatch summary
    const footer = document.createElement("div");
    footer.className = "order-card-footer";

    const noteEl = document.createElement("span");
    noteEl.className = "order-payment-note";
    if (order.inventoryDeducted) {
      noteEl.innerHTML = `<strong>Inventario descontado</strong> · Pago aprobado (${order.paymentMethod || PAYMENT_METHODS[0]}) el ${formatDateTime(order.inventoryDeductedAt || order.paymentUpdatedAt)}.`;
    } else if (order.status === ORDER_STATUS_REJECTED) {
      noteEl.innerHTML = `<strong>Pago rechazado</strong> · Inventario sin descontar (${order.paymentNote || "Motivo simulado"}). Puedes reintentar en Pagos Simulados.`;
    } else {
      noteEl.innerHTML = `<strong>Pendiente de pago</strong> · El inventario se descontará una única vez al aprobar el pago.`;
    }

    const actionsEl = document.createElement("div");
    actionsEl.className = "order-card-actions";
    const jumpLink = document.createElement("a");
    jumpLink.href = order.status === ORDER_STATUS_APPROVED ? "#despacho" : "#pagos-simulados";
    jumpLink.className = "btn btn-secondary btn-sm";
    jumpLink.textContent =
      order.status === ORDER_STATUS_APPROVED
        ? "Ver seguimiento en Despacho"
        : order.status === ORDER_STATUS_REJECTED
          ? "Reintentar en Pagos"
          : "Simular pago";
    actionsEl.appendChild(jumpLink);

    footer.appendChild(noteEl);
    footer.appendChild(actionsEl);

    card.appendChild(header);
    card.appendChild(body);

    // Client tracking summary for approved orders
    if (order.status === ORDER_STATUS_APPROVED) {
      const dispatchMeta = getDispatchStatusMeta(order.dispatchStatus || DISPATCH_STATUS_PREPARING);
      const trackingBox = document.createElement("div");
      trackingBox.className = "order-tracking-box";

      const trackingHeader = document.createElement("div");
      trackingHeader.className = "order-tracking-header";

      const trackTitle = document.createElement("strong");
      trackTitle.textContent = "Seguimiento de despacho y entrega:";

      const dispBadge = document.createElement("span");
      dispBadge.className = `dispatch-status-badge ${dispatchMeta.className}`;
      dispBadge.textContent = dispatchMeta.label;

      trackingHeader.appendChild(trackTitle);
      trackingHeader.appendChild(dispBadge);
      trackingBox.appendChild(trackingHeader);

      const dHistory = Array.isArray(order.dispatchHistory) ? order.dispatchHistory : [];
      if (dHistory.length > 0) {
        const histUl = document.createElement("ul");
        histUl.className = "dispatch-history-list";
        dHistory.forEach((entry) => {
          const li = document.createElement("li");
          li.className = "dispatch-history-item";
          const left = document.createElement("span");
          left.innerHTML = `<strong>${entry.status}</strong>${entry.note ? ` · ${entry.note}` : ""}`;
          const right = document.createElement("span");
          right.className = "order-card-date";
          right.textContent = formatDateTime(entry.timestamp, true);
          li.appendChild(left);
          li.appendChild(right);
          histUl.appendChild(li);
        });
        trackingBox.appendChild(histUl);
      }

      card.appendChild(trackingBox);
    }

    card.appendChild(footer);
    grid.appendChild(card);
  });
}

function renderDispatchSection({
  state,
  dispatchFilter,
  dispatchSearchQuery,
  onSelectFilter,
  onChangeDispatchStatus
}) {
  const banner = document.getElementById("dispatchPermissionBanner");
  const permBadge = document.getElementById("dispatchPermissionBadge");
  const permTitle = document.getElementById("dispatchPermissionTitle");
  const permMsg = document.getElementById("dispatchPermissionMessage");
  const totalCountEl = document.getElementById("dispTotalCount");
  const preparingCountEl = document.getElementById("dispPreparingCount");
  const packedCountEl = document.getElementById("dispPackedCount");
  const shippedCountEl = document.getElementById("dispShippedCount");
  const deliveredCountEl = document.getElementById("dispDeliveredCount");
  const filtersContainer = document.getElementById("dispatchStatusFilters");
  const countLabel = document.getElementById("dispatchCountLabel");
  const emptyState = document.getElementById("dispatchEmptyState");
  const grid = document.getElementById("dispatchGrid");

  const editable = canEditDispatch(state.activeProfileId);
  const activeProfile = PROFILES.find((p) => p.id === state.activeProfileId) || PROFILES[0];

  if (banner) {
    banner.classList.toggle("is-editable", editable);
    banner.classList.toggle("is-readonly", !editable);
  }
  if (permBadge) {
    permBadge.textContent = editable ? "Edición habilitada" : "Solo lectura";
  }
  if (permTitle) {
    permTitle.textContent = editable
      ? "Rol Despacho activo: gestión logística completa"
      : `Rol ${activeProfile.name} activo: consulta de seguimiento por código`;
  }
  if (permMsg) {
    permMsg.textContent = editable
      ? "Puedes consultar los datos del pedido, cliente, dirección y productos, y avanzar su estado (EN PREPARACIÓN → EMPACADO → ENVIADO → ENTREGADO)."
      : "Solo el rol Despacho puede cambiar el estado de preparación, empaque, envío y entrega. Puedes consultar y buscar cualquier pedido aprobado por su código.";
  }

  const allOrders = Array.isArray(state.records?.pedidos) ? state.records.pedidos : [];
  const approvedOrders = allOrders
    .filter((o) => o.status === ORDER_STATUS_APPROVED)
    .map((o) => normalizeOrderDispatch(o));

  const preparingCount = approvedOrders.filter((o) => o.dispatchStatus === DISPATCH_STATUS_PREPARING).length;
  const packedCount = approvedOrders.filter((o) => o.dispatchStatus === DISPATCH_STATUS_PACKED).length;
  const shippedCount = approvedOrders.filter((o) => o.dispatchStatus === DISPATCH_STATUS_SHIPPED).length;
  const deliveredCount = approvedOrders.filter((o) => o.dispatchStatus === DISPATCH_STATUS_DELIVERED).length;

  if (totalCountEl) totalCountEl.textContent = String(approvedOrders.length);
  if (preparingCountEl) preparingCountEl.textContent = String(preparingCount);
  if (packedCountEl) packedCountEl.textContent = String(packedCount);
  if (shippedCountEl) shippedCountEl.textContent = String(shippedCount);
  if (deliveredCountEl) deliveredCountEl.textContent = String(deliveredCount);

  if (countLabel) {
    countLabel.textContent = `${approvedOrders.length} ${approvedOrders.length === 1 ? "pedido aprobado" : "pedidos aprobados"} · ${preparingCount} en preparación · ${packedCount} empacados · ${shippedCount} enviados · ${deliveredCount} entregados`;
  }

  if (filtersContainer) {
    filtersContainer.innerHTML = "";
    const countsByTab = {
      todos: approvedOrders.length,
      preparacion: preparingCount,
      empacado: packedCount,
      enviado: shippedCount,
      entregado: deliveredCount
    };

    DISPATCH_FILTER_TABS.forEach((tab) => {
      const isActive = tab.id === dispatchFilter;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill${isActive ? " is-active" : ""}`;
      btn.setAttribute("aria-pressed", String(isActive));
      btn.dataset.dispatchFilter = tab.id;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = tab.label;

      const countSpan = document.createElement("span");
      countSpan.className = "filter-pill-count";
      countSpan.textContent = String(countsByTab[tab.id] || 0);

      btn.appendChild(labelSpan);
      btn.appendChild(countSpan);
      btn.addEventListener("click", () => onSelectFilter(tab.id));
      filtersContainer.appendChild(btn);
    });
  }

  if (!grid || !emptyState) return;

  const query = String(dispatchSearchQuery || "").trim().toLowerCase();
  const filteredOrders = [...approvedOrders].reverse().filter((order) => {
    const meta = getDispatchStatusMeta(order.dispatchStatus);
    const matchesStatus = dispatchFilter === "todos" || meta.key === dispatchFilter;
    if (!matchesStatus) return false;
    if (!query) return true;
    const customer = order.customer || {};
    return (
      String(order.code || "").toLowerCase().includes(query) ||
      String(customer.fullName || "").toLowerCase().includes(query) ||
      String(customer.documentId || "").toLowerCase().includes(query)
    );
  });

  grid.innerHTML = "";

  if (filteredOrders.length === 0) {
    emptyState.hidden = false;
    const titleEl = emptyState.querySelector(".cart-empty-title");
    const copyEl = emptyState.querySelector(".cart-empty-copy");
    if (approvedOrders.length === 0) {
      titleEl.textContent = "No hay pedidos con pago aprobado para despacho";
      copyEl.textContent =
        "Cuando un pedido sea aprobado en el módulo de Pagos Simulados, aparecerá aquí en estado EN PREPARACIÓN.";
    } else if (query) {
      titleEl.textContent = "No se encontró ningún pedido aprobado con ese código";
      copyEl.textContent =
        "Verifica el código ingresado (ej. MNJ-...) o asegúrate de que el pedido ya tenga pago aprobado.";
    } else {
      titleEl.textContent = "No hay pedidos en este estado de despacho";
      copyEl.textContent = "Selecciona otro filtro para visualizar los pedidos aprobados.";
    }
    return;
  }

  emptyState.hidden = true;

  filteredOrders.forEach((order) => {
    const customer = order.customer || {};
    const statusMeta = getDispatchStatusMeta(order.dispatchStatus);
    const currentIndex = DISPATCH_FLOW.indexOf(order.dispatchStatus);
    const history = Array.isArray(order.dispatchHistory) ? order.dispatchHistory : [];

    const card = document.createElement("article");
    card.className = `dispatch-card${order.dispatchStatus === DISPATCH_STATUS_DELIVERED ? " is-delivered" : ""}`;
    card.dataset.dispatchOrderCode = order.code;

    // Header
    const header = document.createElement("div");
    header.className = "payment-card-header";

    const idGroup = document.createElement("div");
    idGroup.className = "order-card-id-group";

    const codeRow = document.createElement("div");
    codeRow.className = "payment-card-meta";

    const codePill = document.createElement("span");
    codePill.className = "order-code-pill";
    codePill.textContent = order.code;

    const customerStrong = document.createElement("strong");
    customerStrong.textContent = customer.fullName || "Cliente";

    const citySpan = document.createElement("span");
    citySpan.textContent = customer.city || "";

    codeRow.appendChild(codePill);
    codeRow.appendChild(customerStrong);
    if (customer.city) codeRow.appendChild(citySpan);

    const dateSpan = document.createElement("span");
    dateSpan.className = "order-card-date";
    dateSpan.textContent = `Pago aprobado: ${formatDateTime(order.paymentUpdatedAt || order.inventoryDeductedAt || order.createdAt, true)} · Última actualización: ${formatDateTime(order.dispatchUpdatedAt, true)}`;

    idGroup.appendChild(codeRow);
    idGroup.appendChild(dateSpan);

    const rightGroup = document.createElement("div");
    rightGroup.className = "order-card-right";

    const statusBadge = document.createElement("span");
    statusBadge.className = `dispatch-status-badge ${statusMeta.className}`;
    statusBadge.textContent = statusMeta.label;

    const totalEl = document.createElement("strong");
    totalEl.className = "order-card-total";
    totalEl.textContent = formatCurrency(order.total);

    rightGroup.appendChild(statusBadge);
    rightGroup.appendChild(totalEl);

    header.appendChild(idGroup);
    header.appendChild(rightGroup);

    // 4-step pipeline
    const stepper = document.createElement("div");
    stepper.className = "dispatch-stepper";
    stepper.setAttribute("aria-label", `Progreso de despacho para ${order.code}`);

    DISPATCH_FLOW.forEach((stepStatus, idx) => {
      const stepDiv = document.createElement("div");
      const isDone = idx < currentIndex || order.dispatchStatus === DISPATCH_STATUS_DELIVERED;
      const isCurrent = idx === currentIndex && order.dispatchStatus !== DISPATCH_STATUS_DELIVERED;
      stepDiv.className = `dispatch-step${isDone ? " is-done" : isCurrent ? " is-current" : ""}`;

      const stepTitle = document.createElement("span");
      stepTitle.className = "dispatch-step-title";
      stepTitle.textContent = `${idx + 1}. ${stepStatus}`;

      const matchedEntry = history.find((entry) => entry.status === stepStatus);
      const stepTime = document.createElement("span");
      stepTime.className = "dispatch-step-time";
      stepTime.textContent = matchedEntry
        ? formatDateTime(matchedEntry.timestamp, true)
        : "Pendiente";

      stepDiv.appendChild(stepTitle);
      stepDiv.appendChild(stepTime);
      stepper.appendChild(stepDiv);
    });

    // Body: Customer + Address + Products
    const body = document.createElement("div");
    body.className = "dispatch-card-body";

    const customerPanel = document.createElement("div");
    customerPanel.className = "order-detail-panel";
    const customerHeading = document.createElement("h4");
    customerHeading.textContent = "Datos del cliente y dirección de entrega";

    const dl = document.createElement("dl");
    dl.className = "order-customer-list";
    const customerFields = [
      ["Cliente:", customer.fullName],
      ["Cédula:", customer.documentId],
      ["Teléfono:", customer.phone],
      ["Correo:", customer.email],
      ["Dirección:", customer.address],
      ["Ciudad:", customer.city],
      ["Observaciones:", customer.notes || "Sin observaciones"]
    ];
    customerFields.forEach(([label, val]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = val || "—";
      row.appendChild(dt);
      row.appendChild(dd);
      dl.appendChild(row);
    });
    customerPanel.appendChild(customerHeading);
    customerPanel.appendChild(dl);

    const itemsPanel = document.createElement("div");
    itemsPanel.className = "order-detail-panel";
    const itemsHeading = document.createElement("h4");
    itemsHeading.textContent = `Productos a despachar (${order.totalUnits || 0} ${(order.totalUnits || 0) === 1 ? "ud" : "uds"})`;

    const table = document.createElement("table");
    table.className = "order-items-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>Prenda</th>
          <th>Talla</th>
          <th>Cant.</th>
          <th>Subtotal</th>
        </tr>
      </thead>
    `;
    const tbody = document.createElement("tbody");
    (order.items || []).forEach((item) => {
      const tr = document.createElement("tr");
      const tdName = document.createElement("td");
      tdName.textContent = item.name;
      const tdSize = document.createElement("td");
      tdSize.textContent = item.size;
      const tdQty = document.createElement("td");
      tdQty.textContent = String(item.quantity);
      const tdSub = document.createElement("td");
      tdSub.textContent = formatCurrency(item.subtotal);
      tr.appendChild(tdName);
      tr.appendChild(tdSize);
      tr.appendChild(tdQty);
      tr.appendChild(tdSub);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    itemsPanel.appendChild(itemsHeading);
    itemsPanel.appendChild(table);

    body.appendChild(customerPanel);
    body.appendChild(itemsPanel);

    // Tracking history
    const historyBox = document.createElement("div");
    historyBox.className = "dispatch-history-box";
    const historyHeading = document.createElement("h4");
    historyHeading.textContent = `Historial de seguimiento (${history.length})`;
    historyBox.appendChild(historyHeading);

    const historyList = document.createElement("ul");
    historyList.className = "dispatch-history-list";
    history.forEach((entry) => {
      const li = document.createElement("li");
      li.className = "dispatch-history-item";

      const left = document.createElement("span");
      left.innerHTML = `<strong>${entry.status}</strong>${entry.note ? ` · ${entry.note}` : ""}`;

      const right = document.createElement("span");
      right.className = "order-card-date";
      right.textContent = `${formatDateTime(entry.timestamp, true)} · Rol: ${entry.profileId || "sistema"}`;

      li.appendChild(left);
      li.appendChild(right);
      historyList.appendChild(li);
    });
    historyBox.appendChild(historyList);

    // Dispatch controls bar
    const controlsRow = document.createElement("div");
    controlsRow.className = "dispatch-controls-row";

    const noteWrap = document.createElement("div");
    noteWrap.className = "dispatch-note-wrap";
    const noteInput = document.createElement("input");
    noteInput.type = "text";
    noteInput.className = "dispatch-note-input";
    noteInput.placeholder = editable
      ? "Nota u observación de seguimiento (ej. Guía #MNJ-889 · Transportadora)..."
      : "Solo lectura: cambia al rol Despacho para actualizar estado";
    noteInput.disabled = !editable || order.dispatchStatus === DISPATCH_STATUS_DELIVERED;
    noteInput.setAttribute("aria-label", `Nota de seguimiento para ${order.code}`);
    noteWrap.appendChild(noteInput);

    const actionsGroup = document.createElement("div");
    actionsGroup.className = "dispatch-action-buttons";

    const transitions = [
      { target: DISPATCH_STATUS_PACKED, label: "Empacado", btnClass: "btn-primary" },
      { target: DISPATCH_STATUS_SHIPPED, label: "Enviado", btnClass: "btn-primary" },
      { target: DISPATCH_STATUS_DELIVERED, label: "Entregado", btnClass: "btn-success" }
    ];

    transitions.forEach(({ target, label, btnClass }) => {
      const targetIdx = DISPATCH_FLOW.indexOf(target);
      const isNextStep = targetIdx === currentIndex + 1;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn btn-sm ${isNextStep ? btnClass : "btn-secondary"}`;
      btn.textContent = `Marcar ${label}`;
      btn.disabled = !editable || !isNextStep;
      btn.title = !editable
        ? "Solo el rol Despacho puede modificar el estado"
        : isNextStep
          ? `Cambiar estado a ${target}`
          : targetIdx <= currentIndex
            ? `El estado ${target} ya fue completado`
            : `Debes avanzar paso a paso hasta ${target}`;
      btn.addEventListener("click", () => {
        onChangeDispatchStatus(order.code, target, noteInput.value);
      });
      actionsGroup.appendChild(btn);
    });

    controlsRow.appendChild(noteWrap);
    controlsRow.appendChild(actionsGroup);

    card.appendChild(header);
    card.appendChild(stepper);
    card.appendChild(body);
    card.appendChild(historyBox);
    card.appendChild(controlsRow);
    grid.appendChild(card);
  });
}

function matchesDashboardFilter(order, filterId) {
  if (filterId === "todos") return true;
  if (filterId === "pendiente") return order.status === ORDER_STATUS_PENDING;
  if (filterId === "rechazado") return order.status === ORDER_STATUS_REJECTED;
  if (filterId === "aprobado") return order.status === ORDER_STATUS_APPROVED;
  if (order.status !== ORDER_STATUS_APPROVED) return false;
  if (filterId === "preparacion") return order.dispatchStatus === DISPATCH_STATUS_PREPARING;
  if (filterId === "empacado") return order.dispatchStatus === DISPATCH_STATUS_PACKED;
  if (filterId === "enviado") return order.dispatchStatus === DISPATCH_STATUS_SHIPPED;
  if (filterId === "entregado") return order.dispatchStatus === DISPATCH_STATUS_DELIVERED;
  return true;
}

function buildUnifiedOrderTimeline(order) {
  const events = [];
  let seq = 0;

  events.push({
    status: "PEDIDO REGISTRADO",
    timestamp: order.createdAt,
    note: `Orden creada (${order.totalUnits || 0} ${(order.totalUnits || 0) === 1 ? "prenda" : "prendas"}) · Estado inicial ${ORDER_INITIAL_STATUS}`,
    role: "cliente",
    seq: seq++
  });

  (order.paymentHistory || []).forEach((p) => {
    const label =
      p.action === "APROBADO"
        ? "PAGO APROBADO"
        : p.action === "RECHAZADO"
          ? "PAGO RECHAZADO"
          : "REINTENTO DE PAGO";
    events.push({
      status: label,
      timestamp: p.timestamp,
      note: `${p.method || PAYMENT_METHODS[0]}${p.note ? ` · ${p.note}` : ""}`,
      role: "pagos",
      seq: seq++
    });
  });

  (order.dispatchHistory || []).forEach((d) => {
    events.push({
      status: d.status,
      timestamp: d.timestamp,
      note: d.note || `Estado logístico actualizado a ${d.status}`,
      role: d.profileId || "despacho",
      seq: seq++
    });
  });

  return events.sort((a, b) => {
    const ta = new Date(a.timestamp || 0).getTime();
    const tb = new Date(b.timestamp || 0).getTime();
    if (ta !== tb) return ta - tb;
    return a.seq - b.seq;
  });
}

function renderDashboardSection({
  state,
  dashboardFilter,
  dashboardSearchQuery,
  selectedOrderCode,
  onSelectFilter,
  onSelectOrder
}) {
  const totalEl = document.getElementById("dashTotalOrdersCount");
  const pendingEl = document.getElementById("dashPendingPaymentCount");
  const approvedEl = document.getElementById("dashApprovedPaymentCount");
  const preparingEl = document.getElementById("dashPreparingCount");
  const shippedEl = document.getElementById("dashShippedCount");
  const deliveredEl = document.getElementById("dashDeliveredCount");
  const salesTotalEl = document.getElementById("dashApprovedSalesTotal");
  const subtitleEl = document.getElementById("dashboardSubtitle");
  const filtersContainer = document.getElementById("dashboardStatusFilters");
  const tableCountEl = document.getElementById("dashboardTableCount");
  const tbody = document.getElementById("dashboardTableBody");
  const tableEmpty = document.getElementById("dashboardTableEmpty");

  const detailCodeEl = document.getElementById("dashDetailOrderCode");
  const detailEmptyEl = document.getElementById("dashDetailEmptyState");
  const detailContentEl = document.getElementById("dashDetailContent");
  const detailSummaryEl = document.getElementById("dashDetailSummary");
  const detailTimelineEl = document.getElementById("dashDetailTimeline");

  const rawOrders = Array.isArray(state.records?.pedidos) ? state.records.pedidos : [];
  const orders = rawOrders.map((order) => normalizeOrderDispatch(order));

  const pendingOrders = orders.filter((o) => o.status === ORDER_STATUS_PENDING);
  const approvedOrders = orders.filter((o) => o.status === ORDER_STATUS_APPROVED);
  const preparingOrders = approvedOrders.filter((o) => o.dispatchStatus === DISPATCH_STATUS_PREPARING);
  const shippedOrders = approvedOrders.filter((o) => o.dispatchStatus === DISPATCH_STATUS_SHIPPED);
  const deliveredOrders = approvedOrders.filter((o) => o.dispatchStatus === DISPATCH_STATUS_DELIVERED);
  const approvedSalesTotal = approvedOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  if (totalEl) totalEl.textContent = String(orders.length);
  if (pendingEl) pendingEl.textContent = String(pendingOrders.length);
  if (approvedEl) approvedEl.textContent = String(approvedOrders.length);
  if (preparingEl) preparingEl.textContent = String(preparingOrders.length);
  if (shippedEl) shippedEl.textContent = String(shippedOrders.length);
  if (deliveredEl) deliveredEl.textContent = String(deliveredOrders.length);
  if (salesTotalEl) salesTotalEl.textContent = formatCurrency(approvedSalesTotal);

  if (subtitleEl) {
    subtitleEl.textContent = `Calculado en vivo desde localStorage sobre ${orders.length} ${orders.length === 1 ? "pedido registrado" : "pedidos registrados"}.`;
  }

  if (filtersContainer) {
    filtersContainer.innerHTML = "";
    DASHBOARD_STATUS_FILTERS.forEach((tab) => {
      const count = orders.filter((o) => matchesDashboardFilter(o, tab.id)).length;
      const isActive = tab.id === dashboardFilter;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill${isActive ? " is-active" : ""}`;
      btn.setAttribute("aria-pressed", String(isActive));
      btn.dataset.dashboardFilter = tab.id;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = tab.label;

      const countSpan = document.createElement("span");
      countSpan.className = "filter-pill-count";
      countSpan.textContent = String(count);

      btn.appendChild(labelSpan);
      btn.appendChild(countSpan);
      btn.addEventListener("click", () => onSelectFilter(tab.id));
      filtersContainer.appendChild(btn);
    });
  }

  const query = String(dashboardSearchQuery || "").trim().toLowerCase();
  const filteredOrders = [...orders].reverse().filter((order) => {
    if (!matchesDashboardFilter(order, dashboardFilter)) return false;
    if (!query) return true;
    const customerName = String(order.customer?.fullName || "").toLowerCase();
    const orderCode = String(order.code || "").toLowerCase();
    return orderCode.includes(query) || customerName.includes(query);
  });

  if (tableCountEl) {
    tableCountEl.textContent = `${filteredOrders.length} de ${orders.length} ${orders.length === 1 ? "pedido" : "pedidos"}`;
  }

  if (tbody && tableEmpty) {
    tbody.innerHTML = "";
    if (filteredOrders.length === 0) {
      tableEmpty.hidden = false;
    } else {
      tableEmpty.hidden = true;
      filteredOrders.forEach((order) => {
        const isSelected = order.code === selectedOrderCode;
        const paymentMeta = getOrderStatusBadgeMeta(order.status);
        const tr = document.createElement("tr");
        if (isSelected) tr.className = "is-selected";
        tr.dataset.dashboardOrderCode = order.code;
        tr.addEventListener("click", () => onSelectOrder(order.code));

        const tdCode = document.createElement("td");
        tdCode.className = "dash-code-cell";
        tdCode.textContent = order.code;

        const tdCustomer = document.createElement("td");
        const nameSpan = document.createElement("span");
        nameSpan.className = "dash-customer-name";
        nameSpan.textContent = order.customer?.fullName || "—";
        const subSpan = document.createElement("span");
        subSpan.className = "dash-customer-sub";
        subSpan.textContent = order.customer?.city || "";
        tdCustomer.appendChild(nameSpan);
        if (order.customer?.city) tdCustomer.appendChild(subSpan);

        const tdDate = document.createElement("td");
        tdDate.textContent = formatDateTime(order.createdAt);

        const tdTotal = document.createElement("td");
        tdTotal.innerHTML = `<strong>${formatCurrency(order.total)}</strong>`;

        const tdStatus = document.createElement("td");
        const stack = document.createElement("div");
        stack.className = "dash-status-stack";

        const payBadge = document.createElement("span");
        payBadge.className = `order-status-badge ${paymentMeta.className}`;
        payBadge.textContent = paymentMeta.label;
        stack.appendChild(payBadge);

        if (order.status === ORDER_STATUS_APPROVED) {
          const dispMeta = getDispatchStatusMeta(order.dispatchStatus);
          const dispBadge = document.createElement("span");
          dispBadge.className = `dispatch-status-badge ${dispMeta.className}`;
          dispBadge.textContent = dispMeta.label;
          stack.appendChild(dispBadge);
        }
        tdStatus.appendChild(stack);

        const tdAction = document.createElement("td");
        const viewBtn = document.createElement("button");
        viewBtn.type = "button";
        viewBtn.className = `btn btn-sm ${isSelected ? "btn-primary" : "btn-secondary"}`;
        viewBtn.textContent = isSelected ? "Seleccionado" : "Ver historial";
        viewBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          onSelectOrder(order.code);
        });
        tdAction.appendChild(viewBtn);

        tr.appendChild(tdCode);
        tr.appendChild(tdCustomer);
        tr.appendChild(tdDate);
        tr.appendChild(tdTotal);
        tr.appendChild(tdStatus);
        tr.appendChild(tdAction);
        tbody.appendChild(tr);
      });
    }
  }

  // Detail / Tracking history panel
  const selectedOrder = orders.find((o) => o.code === selectedOrderCode) || null;
  if (!detailEmptyEl || !detailContentEl) return;

  if (!selectedOrder) {
    if (detailCodeEl) detailCodeEl.hidden = true;
    detailEmptyEl.hidden = false;
    detailContentEl.hidden = true;
    return;
  }

  if (detailCodeEl) {
    detailCodeEl.textContent = selectedOrder.code;
    detailCodeEl.hidden = false;
  }
  detailEmptyEl.hidden = true;
  detailContentEl.hidden = false;

  if (detailSummaryEl) {
    const payMeta = getOrderStatusBadgeMeta(selectedOrder.status);
    const currentStateLabel =
      selectedOrder.status === ORDER_STATUS_APPROVED
        ? `${payMeta.label} · ${selectedOrder.dispatchStatus}`
        : payMeta.label;

    detailSummaryEl.innerHTML = `
      <div class="dash-detail-row"><span>Cliente</span><strong>${selectedOrder.customer?.fullName || "—"}</strong></div>
      <div class="dash-detail-row"><span>Dirección</span><strong>${selectedOrder.customer?.address || "—"}, ${selectedOrder.customer?.city || ""}</strong></div>
      <div class="dash-detail-row"><span>Total</span><strong>${formatCurrency(selectedOrder.total)}</strong></div>
      <div class="dash-detail-row"><span>Estado actual</span><strong>${currentStateLabel}</strong></div>
    `;
  }

  if (detailTimelineEl) {
    detailTimelineEl.innerHTML = "";
    const timeline = buildUnifiedOrderTimeline(selectedOrder);
    timeline.forEach((item) => {
      const li = document.createElement("li");
      li.className = "dash-timeline-item";

      const top = document.createElement("div");
      top.className = "dash-timeline-top";

      const statusSpan = document.createElement("span");
      statusSpan.className = "dash-timeline-status";
      statusSpan.textContent = item.status;

      const timeSpan = document.createElement("span");
      timeSpan.className = "dash-timeline-time";
      timeSpan.textContent = formatDateTime(item.timestamp, true);

      top.appendChild(statusSpan);
      top.appendChild(timeSpan);

      const noteSpan = document.createElement("span");
      noteSpan.className = "dash-timeline-note";
      noteSpan.textContent = `${item.note} · Rol: ${item.role}`;

      li.appendChild(top);
      li.appendChild(noteSpan);
      detailTimelineEl.appendChild(li);
    });
  }
}

function renderPaymentsSection({
  state,
  paymentFilter,
  paymentSearchQuery,
  onSelectFilter,
  onApprovePayment,
  onRejectPayment,
  onRetryPayment
}) {
  const pendingCountEl = document.getElementById("payPendingCount");
  const rejectedCountEl = document.getElementById("payRejectedCount");
  const approvedCountEl = document.getElementById("payApprovedCount");
  const approvedTotalEl = document.getElementById("payApprovedTotal");
  const filtersContainer = document.getElementById("paymentStatusFilters");
  const countLabel = document.getElementById("paymentsCountLabel");
  const emptyState = document.getElementById("paymentsEmptyState");
  const grid = document.getElementById("paymentsGrid");
  const permBanner = document.getElementById("paymentPermissionBanner");
  const permBadge = document.getElementById("paymentPermissionBadge");
  const permTitle = document.getElementById("paymentPermissionTitle");
  const permMsg = document.getElementById("paymentPermissionMessage");

  const editable = canManagePayments(state.activeProfileId);
  const activeProfile = PROFILES.find((p) => p.id === state.activeProfileId) || PROFILES[0];

  if (permBanner) {
    permBanner.classList.toggle("is-editable", editable);
    permBanner.classList.toggle("is-readonly", !editable);
  }
  if (permBadge) {
    permBadge.textContent = editable ? "Edición habilitada" : "Solo lectura";
  }
  if (permTitle) {
    permTitle.textContent = editable
      ? "Rol Finanzas activo: aprobación y rechazo de pagos habilitado"
      : `Rol ${activeProfile.name} activo: solo consulta de pagos`;
  }
  if (permMsg) {
    permMsg.textContent = editable
      ? "Puedes aprobar pagos (descuenta inventario 1 vez), rechazar transacciones o habilitar reintentos."
      : "Solo el rol Finanzas puede aprobar, rechazar o reintentar pagos simulados. Cambia al perfil Finanzas para operar.";
  }

  const orders = Array.isArray(state.records?.pedidos) ? state.records.pedidos : [];
  const pendingOrders = orders.filter((o) => o.status === ORDER_STATUS_PENDING);
  const rejectedOrders = orders.filter((o) => o.status === ORDER_STATUS_REJECTED);
  const approvedOrders = orders.filter((o) => o.status === ORDER_STATUS_APPROVED);
  const queueOrders = orders.filter(
    (o) => o.status === ORDER_STATUS_PENDING || o.status === ORDER_STATUS_REJECTED
  );
  const approvedRevenue = approvedOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  if (pendingCountEl) pendingCountEl.textContent = String(pendingOrders.length);
  if (rejectedCountEl) rejectedCountEl.textContent = String(rejectedOrders.length);
  if (approvedCountEl) approvedCountEl.textContent = String(approvedOrders.length);
  if (approvedTotalEl) approvedTotalEl.textContent = formatCurrency(approvedRevenue);

  if (countLabel) {
    countLabel.textContent = `${pendingOrders.length} pendientes de pago · ${rejectedOrders.length} rechazados · ${approvedOrders.length} aprobados`;
  }

  if (filtersContainer) {
    filtersContainer.innerHTML = "";
    const countsByTab = {
      queue: queueOrders.length,
      pending: pendingOrders.length,
      rejected: rejectedOrders.length,
      approved: approvedOrders.length,
      all: orders.length
    };

    PAYMENT_FILTER_TABS.forEach((tab) => {
      const isActive = tab.id === paymentFilter;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill${isActive ? " is-active" : ""}`;
      btn.setAttribute("aria-pressed", String(isActive));
      btn.dataset.paymentFilter = tab.id;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = tab.label;

      const countSpan = document.createElement("span");
      countSpan.className = "filter-pill-count";
      countSpan.textContent = String(countsByTab[tab.id] || 0);

      btn.appendChild(labelSpan);
      btn.appendChild(countSpan);
      btn.addEventListener("click", () => onSelectFilter(tab.id));
      filtersContainer.appendChild(btn);
    });
  }

  if (!grid || !emptyState) return;

  const query = String(paymentSearchQuery || "").trim().toLowerCase();
  const statusFiltered = [...orders].reverse().filter((order) => {
    if (paymentFilter === "pending") return order.status === ORDER_STATUS_PENDING;
    if (paymentFilter === "rejected") return order.status === ORDER_STATUS_REJECTED;
    if (paymentFilter === "approved") return order.status === ORDER_STATUS_APPROVED;
    if (paymentFilter === "queue") {
      return order.status === ORDER_STATUS_PENDING || order.status === ORDER_STATUS_REJECTED;
    }
    return true;
  });

  const filtered = statusFiltered.filter((order) => {
    if (!query) return true;
    const customer = order.customer || {};
    return (
      String(order.code || "").toLowerCase().includes(query) ||
      String(customer.fullName || "").toLowerCase().includes(query) ||
      String(customer.documentId || "").toLowerCase().includes(query) ||
      String(customer.email || "").toLowerCase().includes(query)
    );
  });

  grid.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.hidden = false;
    const titleEl = emptyState.querySelector(".cart-empty-title");
    const copyEl = emptyState.querySelector(".cart-empty-copy");
    if (orders.length === 0) {
      titleEl.textContent = "Aún no hay pedidos para procesar pago";
      copyEl.textContent =
        "Registra un pedido desde el carrito para verlo aquí en estado PENDIENTE DE PAGO y simular su aprobación o rechazo.";
    } else if (query) {
      titleEl.textContent = "Sin coincidencias en Pagos Simulados";
      copyEl.textContent =
        "Ningún pedido coincide con el código, cliente o cédula buscada en este filtro.";
    } else if (paymentFilter === "queue" || paymentFilter === "pending") {
      titleEl.textContent = "No hay pedidos pendientes de pago";
      copyEl.textContent =
        "Todos los pedidos registrados ya fueron procesados. Puedes consultar el historial en las pestañas Aprobados o Todos.";
    } else if (paymentFilter === "rejected") {
      titleEl.textContent = "No hay pagos rechazados";
      copyEl.textContent = "Cuando rechaces un pago simulado, aparecerá aquí con la opción de reintentar.";
    } else {
      titleEl.textContent = "No hay pedidos aprobados todavía";
      copyEl.textContent = "Aprueba un pedido pendiente para verlo registrado aquí.";
    }
    return;
  }

  emptyState.hidden = true;

  filtered.forEach((order) => {
    const customer = order.customer || {};
    const statusMeta = getOrderStatusBadgeMeta(order.status);
    const isPending = order.status === ORDER_STATUS_PENDING;
    const isRejected = order.status === ORDER_STATUS_REJECTED;
    const isApproved = order.status === ORDER_STATUS_APPROVED;
    const stockCheck = validateItemsStockAvailability(state, order.items);
    const history = Array.isArray(order.paymentHistory) ? order.paymentHistory : [];

    const card = document.createElement("article");
    card.className = `payment-card${isApproved ? " is-approved" : isRejected ? " is-rejected" : ""}`;
    card.dataset.paymentOrderCode = order.code;

    // Header
    const header = document.createElement("div");
    header.className = "payment-card-header";

    const idGroup = document.createElement("div");
    idGroup.className = "order-card-id-group";

    const codeRow = document.createElement("div");
    codeRow.className = "payment-card-meta";

    const codePill = document.createElement("span");
    codePill.className = "order-code-pill";
    codePill.textContent = order.code;

    const customerSpan = document.createElement("strong");
    customerSpan.textContent = customer.fullName || "Cliente sin nombre";

    const docSpan = document.createElement("span");
    docSpan.textContent = `C.C. ${customer.documentId || "—"}`;

    codeRow.appendChild(codePill);
    codeRow.appendChild(customerSpan);
    codeRow.appendChild(docSpan);

    const dateSpan = document.createElement("span");
    dateSpan.className = "order-card-date";
    dateSpan.textContent = `Creado: ${formatDateTime(order.createdAt)} · ${order.totalUnits || 0} ${(order.totalUnits || 0) === 1 ? "prenda" : "prendas"}`;

    idGroup.appendChild(codeRow);
    idGroup.appendChild(dateSpan);

    const rightGroup = document.createElement("div");
    rightGroup.className = "order-card-right";

    const statusBadge = document.createElement("span");
    statusBadge.className = `order-status-badge ${statusMeta.className}`;
    statusBadge.textContent = statusMeta.label;

    const invBadge = document.createElement("span");
    invBadge.className = `payment-inventory-pill ${order.inventoryDeducted ? "is-deducted" : "is-untouched"}`;
    invBadge.textContent = order.inventoryDeducted
      ? "✓ Inventario descontado (1 vez)"
      : "Inventario sin descontar";

    const totalEl = document.createElement("strong");
    totalEl.className = "order-card-total";
    totalEl.textContent = formatCurrency(order.total);

    rightGroup.appendChild(statusBadge);
    rightGroup.appendChild(invBadge);
    rightGroup.appendChild(totalEl);

    header.appendChild(idGroup);
    header.appendChild(rightGroup);

    // Body
    const body = document.createElement("div");
    body.className = "payment-card-body";

    // Left box: items & stock check
    const itemsBox = document.createElement("div");
    itemsBox.className = "payment-box";
    const itemsHeading = document.createElement("h4");
    itemsHeading.textContent = "Detalle del pedido";
    itemsBox.appendChild(itemsHeading);

    const table = document.createElement("table");
    table.className = "order-items-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>Prenda</th>
          <th>Talla</th>
          <th>Cant.</th>
          <th>Subtotal</th>
        </tr>
      </thead>
    `;
    const tbody = document.createElement("tbody");
    (order.items || []).forEach((item) => {
      const tr = document.createElement("tr");
      const tdName = document.createElement("td");
      tdName.textContent = item.name;
      const tdSize = document.createElement("td");
      tdSize.textContent = item.size;
      const tdQty = document.createElement("td");
      tdQty.textContent = String(item.quantity);
      const tdSub = document.createElement("td");
      tdSub.textContent = formatCurrency(item.subtotal);
      tr.appendChild(tdName);
      tr.appendChild(tdSize);
      tr.appendChild(tdQty);
      tr.appendChild(tdSub);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    itemsBox.appendChild(table);

    if (!order.inventoryDeducted && !stockCheck.valid) {
      const warn = document.createElement("div");
      warn.className = "payment-stock-warning";
      warn.innerHTML = `<strong>Stock insuficiente para aprobar:</strong>`;
      const ul = document.createElement("ul");
      stockCheck.issues.forEach((issue) => {
        const li = document.createElement("li");
        li.textContent = issue.reason;
        ul.appendChild(li);
      });
      warn.appendChild(ul);
      itemsBox.appendChild(warn);
    }

    // Right box: payment simulation & history
    const simBox = document.createElement("div");
    simBox.className = "payment-box";
    const simHeading = document.createElement("h4");
    simHeading.textContent = "Simulación de pago";
    simBox.appendChild(simHeading);

    let methodSelect = null;
    let reasonSelect = null;

    if (isPending) {
      const controlsGrid = document.createElement("div");
      controlsGrid.className = "payment-controls-grid";

      const methodField = document.createElement("div");
      methodField.className = "payment-field";
      const methodLabel = document.createElement("label");
      const methodId = `pay-method-${order.code}`;
      methodLabel.htmlFor = methodId;
      methodLabel.textContent = "Método simulado";

      methodSelect = document.createElement("select");
      methodSelect.id = methodId;
      methodSelect.className = "payment-select";
      methodSelect.disabled = !editable;
      PAYMENT_METHODS.forEach((method) => {
        const opt = document.createElement("option");
        opt.value = method;
        opt.textContent = method;
        if (method === (order.paymentMethod || PAYMENT_METHODS[0])) {
          opt.selected = true;
        }
        methodSelect.appendChild(opt);
      });
      methodField.appendChild(methodLabel);
      methodField.appendChild(methodSelect);

      const reasonField = document.createElement("div");
      reasonField.className = "payment-field";
      const reasonLabel = document.createElement("label");
      const reasonId = `pay-reason-${order.code}`;
      reasonLabel.htmlFor = reasonId;
      reasonLabel.textContent = "Motivo (si se rechaza)";

      reasonSelect = document.createElement("select");
      reasonSelect.id = reasonId;
      reasonSelect.className = "payment-select";
      reasonSelect.disabled = !editable;
      PAYMENT_REJECTION_REASONS.forEach((reason) => {
        const opt = document.createElement("option");
        opt.value = reason;
        opt.textContent = reason;
        reasonSelect.appendChild(opt);
      });
      reasonField.appendChild(reasonLabel);
      reasonField.appendChild(reasonSelect);

      controlsGrid.appendChild(methodField);
      controlsGrid.appendChild(reasonField);
      simBox.appendChild(controlsGrid);
    } else if (isRejected) {
      const infoP = document.createElement("p");
      infoP.className = "order-payment-note";
      infoP.innerHTML = `Último intento rechazado con <strong>${order.paymentMethod || PAYMENT_METHODS[0]}</strong>: <strong>${order.paymentNote || "Pago rechazado"}</strong> (${formatDateTime(order.paymentUpdatedAt)}). El inventario no fue descontado.`;
      simBox.appendChild(infoP);
    } else if (isApproved) {
      const infoP = document.createElement("p");
      infoP.className = "order-payment-note";
      infoP.innerHTML = `Pago aprobado mediante <strong>${order.paymentMethod || PAYMENT_METHODS[0]}</strong> el <strong>${formatDateTime(order.paymentUpdatedAt)}</strong>. Inventario descontado una sola vez (bloqueado contra doble descuento).`;
      simBox.appendChild(infoP);
    }

    if (history.length > 0) {
      const histLabel = document.createElement("div");
      histLabel.className = "order-card-date";
      histLabel.style.marginTop = "0.7rem";
      histLabel.textContent = `Historial de intentos (${history.length}):`;
      simBox.appendChild(histLabel);

      const histList = document.createElement("ul");
      histList.className = "payment-history-list";
      [...history].reverse().slice(0, 5).forEach((entry) => {
        const li = document.createElement("li");
        li.className = "payment-history-item";
        const left = document.createElement("span");
        left.innerHTML = `<strong>${entry.action}</strong> · ${entry.method || ""}${entry.note ? ` — ${entry.note}` : ""}`;
        const right = document.createElement("span");
        right.textContent = formatDateTime(entry.timestamp);
        li.appendChild(left);
        li.appendChild(right);
        histList.appendChild(li);
      });
      simBox.appendChild(histList);
    }

    body.appendChild(itemsBox);
    body.appendChild(simBox);

    // Actions Bar
    const actionsBar = document.createElement("div");
    actionsBar.className = "payment-actions-bar";

    const statusInfo = document.createElement("span");
    statusInfo.className = "order-payment-note";
    if (isPending) {
      statusInfo.textContent = stockCheck.valid
        ? "Listo para aprobar y descontar inventario, o rechazar sin descontar."
        : "No se puede aprobar mientras falte inventario disponible.";
    } else if (isRejected) {
      statusInfo.textContent = "Puedes reintentar el pago para volver a evaluarlo.";
    } else {
      statusInfo.textContent = "Transacción finalizada. No se permiten nuevos cobros ni descuentos.";
    }

    const btnGroup = document.createElement("div");
    btnGroup.className = "payment-action-buttons";

    if (isPending && !order.inventoryDeducted) {
      const approveBtn = document.createElement("button");
      approveBtn.type = "button";
      approveBtn.className = "btn btn-success btn-sm";
      approveBtn.textContent = "Aprobar pago";
      approveBtn.disabled = !editable || !stockCheck.valid;
      approveBtn.title = !editable
        ? "Solo el rol Finanzas puede aprobar pagos"
        : stockCheck.valid
          ? "Aprobar pago simulado y descontar inventario una única vez"
          : "Stock insuficiente para aprobar este pedido";
      approveBtn.addEventListener("click", () => {
        onApprovePayment(
          order.code,
          methodSelect ? methodSelect.value : PAYMENT_METHODS[0],
          "Pago simulado aprobado"
        );
      });

      const rejectBtn = document.createElement("button");
      rejectBtn.type = "button";
      rejectBtn.className = "btn btn-danger-outline btn-sm";
      rejectBtn.textContent = "Rechazar pago";
      rejectBtn.disabled = !editable;
      rejectBtn.title = editable
        ? "Rechazar pago simulado sin descontar inventario"
        : "Solo el rol Finanzas puede rechazar pagos";
      rejectBtn.addEventListener("click", () => {
        onRejectPayment(
          order.code,
          methodSelect ? methodSelect.value : PAYMENT_METHODS[0],
          reasonSelect ? reasonSelect.value : PAYMENT_REJECTION_REASONS[0]
        );
      });

      btnGroup.appendChild(approveBtn);
      btnGroup.appendChild(rejectBtn);
    } else if (isRejected && !order.inventoryDeducted) {
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn btn-primary btn-sm";
      retryBtn.textContent = "Reintentar pago";
      retryBtn.disabled = !editable;
      retryBtn.title = editable
        ? "Habilitar reintento de pago"
        : "Solo el rol Finanzas puede habilitar reintentos";
      retryBtn.addEventListener("click", () => onRetryPayment(order.code));
      btnGroup.appendChild(retryBtn);
    } else if (isApproved) {
      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "btn btn-secondary btn-sm";
      doneBtn.textContent = "Pago aprobado";
      doneBtn.disabled = true;
      btnGroup.appendChild(doneBtn);
    }

    actionsBar.appendChild(statusInfo);
    actionsBar.appendChild(btnGroup);

    card.appendChild(header);
    card.appendChild(body);
    card.appendChild(actionsBar);
    grid.appendChild(card);
  });
}

function renderInventorySection({
  state,
  invCategoryFilter,
  invStatusFilter,
  invSearchQuery,
  onSelectCategory,
  onSelectStatus,
  onAddStock,
  onSetStock
}) {
  const banner = document.getElementById("inventoryPermissionBanner");
  const permBadge = document.getElementById("inventoryPermissionBadge");
  const permTitle = document.getElementById("inventoryPermissionTitle");
  const permMsg = document.getElementById("inventoryPermissionMessage");
  const totalProductsEl = document.getElementById("invTotalProducts");
  const totalUnitsEl = document.getElementById("invTotalUnits");
  const lowStockEl = document.getElementById("invLowStockCount");
  const outOfStockEl = document.getElementById("invOutOfStockCount");
  const alertsBox = document.getElementById("inventoryAlertsBox");
  const alertsSummary = document.getElementById("inventoryAlertsSummary");
  const alertsList = document.getElementById("inventoryAlertsList");
  const categoryFiltersEl = document.getElementById("inventoryCategoryFilters");
  const statusFiltersEl = document.getElementById("inventoryStatusFilters");
  const tbody = document.getElementById("inventoryTableBody");
  const emptyState = document.getElementById("inventoryEmptyState");
  const countLabel = document.getElementById("inventoryCountLabel");
  const movementsCount = document.getElementById("inventoryMovementsCount");
  const movementsEmpty = document.getElementById("inventoryMovementsEmpty");
  const movementsList = document.getElementById("inventoryMovementsList");

  const editable = canEditInventory(state.activeProfileId);
  const activeProfile =
    PROFILES.find((p) => p.id === state.activeProfileId) || PROFILES[0];

  if (banner) {
    banner.classList.toggle("is-editable", editable);
    banner.classList.toggle("is-readonly", !editable);
  }
  if (permBadge) {
    permBadge.textContent = editable ? "Edición habilitada" : "Solo lectura";
  }
  if (permTitle) {
    permTitle.textContent = editable
      ? "Perfil Inventario activo: administración completa"
      : `Perfil ${activeProfile.name} activo: consulta de disponibilidad`;
  }
  if (permMsg) {
    permMsg.textContent = editable
      ? "Puedes agregar nuevas existencias o modificar las cantidades disponibles. Todos los cambios se guardan en localStorage."
      : "Solo el perfil Inventario puede agregar o modificar existencias. Cambia al perfil Inventario para editar.";
  }

  const products = getCatalogProducts(state);
  const allRows = [];
  let totalUnits = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  const alertEntries = [];

  products.forEach((product) => {
    const productOut = isProductOutOfStock(product);
    Object.entries(product.sizes || {}).forEach(([size, rawQty]) => {
      const qty = Math.max(0, Math.floor(Number(rawQty) || 0));
      const statusInfo = getStockStatusInfo(qty);
      totalUnits += qty;

      if (qty === 0) {
        outOfStockCount += 1;
        alertEntries.push({ product, size, qty, statusInfo });
      } else if (qty <= LOW_STOCK_THRESHOLD) {
        lowStockCount += 1;
        alertEntries.push({ product, size, qty, statusInfo });
      }

      allRows.push({
        product,
        productOut,
        size,
        qty,
        statusInfo
      });
    });
  });

  if (totalProductsEl) totalProductsEl.textContent = `${products.length} / ${allRows.length}`;
  if (totalUnitsEl) totalUnitsEl.textContent = `${totalUnits} uds`;
  if (lowStockEl) lowStockEl.textContent = String(lowStockCount);
  if (outOfStockEl) outOfStockEl.textContent = String(outOfStockCount);

  if (alertsBox && alertsList && alertsSummary) {
    if (alertEntries.length === 0) {
      alertsBox.hidden = true;
    } else {
      alertsBox.hidden = false;
      alertsSummary.textContent = `Se detectaron ${outOfStockCount} tallas agotadas (0 uds) y ${lowStockCount} tallas con stock bajo (${LOW_STOCK_THRESHOLD} unidades o menos).`;
      alertsList.innerHTML = "";
      alertEntries.slice(0, 18).forEach(({ product, size, qty, statusInfo }) => {
        const li = document.createElement("li");
        li.className = `inventory-alert-chip ${statusInfo.key === "agotado" ? "is-out" : "is-low"}`;
        li.textContent = `${product.name} · Talla ${size}: ${qty === 0 ? "Agotado (0)" : `${qty} uds (Stock bajo)`}`;
        alertsList.appendChild(li);
      });
      if (alertEntries.length > 18) {
        const moreLi = document.createElement("li");
        moreLi.className = "inventory-alert-chip is-low";
        moreLi.textContent = `+${alertEntries.length - 18} alertas más en la tabla`;
        alertsList.appendChild(moreLi);
      }
    }
  }

  if (categoryFiltersEl) {
    categoryFiltersEl.innerHTML = "";
    CATEGORIES.forEach((cat) => {
      const count =
        cat.id === "todas"
          ? allRows.length
          : allRows.filter((row) => row.product.category === cat.id).length;
      const isActive = cat.id === invCategoryFilter;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill${isActive ? " is-active" : ""}`;
      btn.setAttribute("aria-pressed", String(isActive));
      btn.innerHTML = `<span>${cat.label}</span><span class="filter-pill-count">${count}</span>`;
      btn.addEventListener("click", () => onSelectCategory(cat.id));
      categoryFiltersEl.appendChild(btn);
    });
  }

  if (statusFiltersEl) {
    statusFiltersEl.innerHTML = "";
    INVENTORY_STATUS_FILTERS.forEach((st) => {
      const count =
        st.id === "todos"
          ? allRows.length
          : allRows.filter((row) => row.statusInfo.key === st.id).length;
      const isActive = st.id === invStatusFilter;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill${isActive ? " is-active" : ""}`;
      btn.setAttribute("aria-pressed", String(isActive));
      btn.innerHTML = `<span>${st.label}</span><span class="filter-pill-count">${count}</span>`;
      btn.addEventListener("click", () => onSelectStatus(st.id));
      statusFiltersEl.appendChild(btn);
    });
  }

  const query = String(invSearchQuery || "").trim().toLowerCase();
  const filteredRows = allRows.filter((row) => {
    const matchesCat = invCategoryFilter === "todas" || row.product.category === invCategoryFilter;
    const matchesStatus = invStatusFilter === "todos" || row.statusInfo.key === invStatusFilter;
    const matchesQuery =
      !query ||
      row.product.name.toLowerCase().includes(query) ||
      row.product.categoryLabel.toLowerCase().includes(query) ||
      row.size.toLowerCase().includes(query);
    return matchesCat && matchesStatus && matchesQuery;
  });

  if (countLabel) {
    countLabel.textContent = `Mostrando ${filteredRows.length} de ${allRows.length} registros de talla (${products.length} productos)`;
  }

  if (tbody && emptyState) {
    tbody.innerHTML = "";
    if (filteredRows.length === 0) {
      emptyState.hidden = false;
    } else {
      emptyState.hidden = true;
      filteredRows.forEach(({ product, productOut, size, qty, statusInfo }) => {
        const tr = document.createElement("tr");
        if (statusInfo.key === "agotado") tr.className = "is-out-of-stock";
        else if (statusInfo.key === "bajo") tr.className = "is-low-stock";

        // Producto
        const tdProduct = document.createElement("td");
        const prodCell = document.createElement("div");
        prodCell.className = "inv-product-cell";

        const thumb = document.createElement("img");
        thumb.className = "inv-thumb";
        thumb.src = product.image;
        thumb.alt = product.name;

        const prodMeta = document.createElement("div");
        const prodName = document.createElement("span");
        prodName.className = "inv-product-name";
        prodName.textContent = product.name;

        const prodSub = document.createElement("div");
        prodSub.className = "inv-product-sub";
        const totalProdSpan = document.createElement("span");
        totalProdSpan.textContent = `Total prenda: ${getTotalProductStock(product)} uds`;
        prodSub.appendChild(totalProdSpan);

        if (productOut) {
          const outTag = document.createElement("span");
          outTag.className = "inv-product-out-tag";
          outTag.textContent = "Producto agotado";
          prodSub.appendChild(outTag);
        }

        prodMeta.appendChild(prodName);
        prodMeta.appendChild(prodSub);
        prodCell.appendChild(thumb);
        prodCell.appendChild(prodMeta);
        tdProduct.appendChild(prodCell);

        // Categoría
        const tdCat = document.createElement("td");
        tdCat.textContent = product.categoryLabel;

        // Precio
        const tdPrice = document.createElement("td");
        tdPrice.textContent = formatCurrency(product.price);

        // Talla
        const tdSize = document.createElement("td");
        const sizeBadge = document.createElement("span");
        sizeBadge.className = "inv-size-badge";
        sizeBadge.textContent = size;
        tdSize.appendChild(sizeBadge);

        // Disponible
        const tdStock = document.createElement("td");
        const stockCell = document.createElement("div");
        stockCell.className = "inv-stock-cell";
        const qtyStrong = document.createElement("strong");
        qtyStrong.className = "inv-stock-qty";
        qtyStrong.textContent = `${qty} uds`;
        const statusPill = document.createElement("span");
        statusPill.className = `inv-stock-pill ${statusInfo.badgeClass}`;
        statusPill.textContent = statusInfo.label;
        stockCell.appendChild(qtyStrong);
        stockCell.appendChild(statusPill);
        tdStock.appendChild(stockCell);

        // Agregar existencias (+)
        const tdAdd = document.createElement("td");
        const addGroup = document.createElement("div");
        addGroup.className = "inv-action-group";

        const btnPlus1 = document.createElement("button");
        btnPlus1.type = "button";
        btnPlus1.className = "btn-inv btn-inv-quick";
        btnPlus1.textContent = "+1";
        btnPlus1.disabled = !editable;
        btnPlus1.title = editable ? "Agregar 1 unidad" : "Requiere perfil Inventario";
        btnPlus1.addEventListener("click", () => onAddStock(product.id, size, 1));

        const btnPlus5 = document.createElement("button");
        btnPlus5.type = "button";
        btnPlus5.className = "btn-inv btn-inv-quick";
        btnPlus5.textContent = "+5";
        btnPlus5.disabled = !editable;
        btnPlus5.title = editable ? "Agregar 5 unidades" : "Requiere perfil Inventario";
        btnPlus5.addEventListener("click", () => onAddStock(product.id, size, 5));

        const addInput = document.createElement("input");
        addInput.type = "number";
        addInput.min = "1";
        addInput.step = "1";
        addInput.value = "10";
        addInput.className = "inv-qty-input";
        addInput.disabled = !editable;
        addInput.setAttribute("aria-label", `Cantidad a agregar a ${product.name} talla ${size}`);

        const btnAddCustom = document.createElement("button");
        btnAddCustom.type = "button";
        btnAddCustom.className = "btn-inv";
        btnAddCustom.textContent = "Agregar";
        btnAddCustom.disabled = !editable;
        btnAddCustom.title = editable ? "Sumar unidades ingresadas" : "Requiere perfil Inventario";
        btnAddCustom.addEventListener("click", () => onAddStock(product.id, size, addInput.value));

        addGroup.appendChild(btnPlus1);
        addGroup.appendChild(btnPlus5);
        addGroup.appendChild(addInput);
        addGroup.appendChild(btnAddCustom);
        tdAdd.appendChild(addGroup);

        // Modificar cantidad (=)
        const tdSet = document.createElement("td");
        const setGroup = document.createElement("div");
        setGroup.className = "inv-action-group";

        const setInput = document.createElement("input");
        setInput.type = "number";
        setInput.min = "0";
        setInput.step = "1";
        setInput.value = String(qty);
        setInput.className = "inv-qty-input";
        setInput.disabled = !editable;
        setInput.setAttribute("aria-label", `Modificar stock exacto de ${product.name} talla ${size}`);

        const btnSaveSet = document.createElement("button");
        btnSaveSet.type = "button";
        btnSaveSet.className = "btn-inv";
        btnSaveSet.textContent = "Guardar";
        btnSaveSet.disabled = !editable;
        btnSaveSet.title = editable ? "Establecer cantidad exacta" : "Requiere perfil Inventario";
        btnSaveSet.addEventListener("click", () => onSetStock(product.id, size, setInput.value));

        setGroup.appendChild(setInput);
        setGroup.appendChild(btnSaveSet);
        tdSet.appendChild(setGroup);

        tr.appendChild(tdProduct);
        tr.appendChild(tdCat);
        tr.appendChild(tdPrice);
        tr.appendChild(tdSize);
        tr.appendChild(tdStock);
        tr.appendChild(tdAdd);
        tr.appendChild(tdSet);
        tbody.appendChild(tr);
      });
    }
  }

  // Movements log
  const movements = Array.isArray(state.records?.movimientosInventario)
    ? state.records.movimientosInventario
    : [];
  if (movementsCount) {
    movementsCount.textContent = `${movements.length} ${movements.length === 1 ? "movimiento registrado" : "movimientos registrados"}`;
  }
  if (movementsEmpty && movementsList) {
    if (movements.length === 0) {
      movementsEmpty.hidden = false;
      movementsList.hidden = true;
      movementsList.innerHTML = "";
    } else {
      movementsEmpty.hidden = true;
      movementsList.hidden = false;
      movementsList.innerHTML = "";
      movements.slice(0, 20).forEach((mov) => {
        const li = document.createElement("li");
        li.className = "inventory-movement-item";

        const left = document.createElement("span");
        const deltaStr = mov.delta > 0 ? `+${mov.delta}` : String(mov.delta);
        left.innerHTML = `<strong>${mov.type}</strong> · ${mov.productName} (Talla ${mov.size}): ${mov.previousQty} → <strong>${mov.newQty}</strong> (${deltaStr} uds)${mov.orderCode ? ` · Pedido ${mov.orderCode}` : ""}`;

        const right = document.createElement("span");
        right.className = "inventory-movement-meta";
        right.textContent = `${formatDateTime(mov.timestamp)} · Perfil: ${mov.profileId || "sistema"}`;

        li.appendChild(left);
        li.appendChild(right);
        movementsList.appendChild(li);
      });
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  let state = loadState();
  let storageAvailable = saveState(state);

  let activeCategory = "todas";
  let searchQuery = "";
  let dashboardFilter = "todos";
  let dashboardSearchQuery = "";
  let selectedDashboardOrderCode = null;
  let ordersSearchQuery = "";
  let paymentFilter = "queue";
  let paymentSearchQuery = "";
  let dispatchFilter = "todos";
  let dispatchSearchQuery = "";
  let invCategoryFilter = "todas";
  let invStatusFilter = "todos";
  let invSearchQuery = "";
  let lastConfirmedOrder = null;
  const selectedSizes = {};

  getCatalogProducts(state).forEach((product) => {
    selectedSizes[product.id] = getDefaultSize(product);
  });

  const customerForm = document.getElementById("customerOrderForm");
  const checkoutStockAlert = document.getElementById("checkoutStockAlert");
  const formFieldMap = {
    fullName: {
      input: document.getElementById("customerFullName"),
      error: document.getElementById("customerFullNameError")
    },
    documentId: {
      input: document.getElementById("customerDocumentId"),
      error: document.getElementById("customerDocumentIdError")
    },
    phone: {
      input: document.getElementById("customerPhone"),
      error: document.getElementById("customerPhoneError")
    },
    email: {
      input: document.getElementById("customerEmail"),
      error: document.getElementById("customerEmailError")
    },
    address: {
      input: document.getElementById("customerAddress"),
      error: document.getElementById("customerAddressError")
    },
    city: {
      input: document.getElementById("customerCity"),
      error: document.getElementById("customerCityError")
    },
    notes: {
      input: document.getElementById("customerNotes"),
      error: document.getElementById("customerNotesError")
    }
  };

  const renderCheckoutStockAlert = (issues = []) => {
    if (!checkoutStockAlert) return;
    if (!issues || issues.length === 0) {
      checkoutStockAlert.hidden = true;
      checkoutStockAlert.innerHTML = "";
      return;
    }
    checkoutStockAlert.hidden = false;
    checkoutStockAlert.innerHTML = `<strong>No es posible confirmar el pedido por falta de existencias:</strong>`;
    const ul = document.createElement("ul");
    issues.forEach((issue) => {
      const li = document.createElement("li");
      li.textContent = issue.reason;
      ul.appendChild(li);
    });
    checkoutStockAlert.appendChild(ul);
  };

  const setFieldError = (fieldName, message) => {
    const entry = formFieldMap[fieldName];
    if (!entry || !entry.input) return;
    const wrapper = entry.input.closest(".form-field");
    const hasErr = Boolean(message);
    if (wrapper) wrapper.classList.toggle("has-error", hasErr);
    entry.input.setAttribute("aria-invalid", String(hasErr));
    if (entry.error) {
      entry.error.textContent = message || "";
      if (hasErr) {
        entry.input.setAttribute("aria-describedby", entry.error.id);
      } else {
        entry.input.removeAttribute("aria-describedby");
      }
    }
  };

  const clearAllFormErrors = () => {
    Object.keys(formFieldMap).forEach((fieldName) => setFieldError(fieldName, ""));
  };

  const getFormValues = () => {
    const values = {};
    Object.entries(formFieldMap).forEach(([fieldName, entry]) => {
      values[fieldName] = entry.input ? entry.input.value : "";
    });
    return values;
  };

  const renderAll = () => {
    renderDashboardSection({
      state,
      dashboardFilter,
      dashboardSearchQuery,
      selectedOrderCode: selectedDashboardOrderCode,
      onSelectFilter: handleSelectDashboardFilter,
      onSelectOrder: handleSelectDashboardOrder
    });
    const catalogProducts = getCatalogProducts(state);
    renderCategoryFilters(activeCategory, handleSelectCategory, catalogProducts);
    renderCatalog({
      state,
      activeCategory,
      searchQuery,
      selectedSizes,
      onSelectSize: handleSelectSize,
      onAddToCart: handleAddToCart
    });
    renderCart({
      state,
      onUpdateQuantity: handleUpdateQuantity,
      onRemoveItem: handleRemoveItem
    });
    renderCheckoutSummary(state);
    renderOrderConfirmation(lastConfirmedOrder, state);
    renderOrdersList(state, ordersSearchQuery);
    renderPaymentsSection({
      state,
      paymentFilter,
      paymentSearchQuery,
      onSelectFilter: handleSelectPaymentFilter,
      onApprovePayment: handleApprovePayment,
      onRejectPayment: handleRejectPayment,
      onRetryPayment: handleRetryPayment
    });
    renderDispatchSection({
      state,
      dispatchFilter,
      dispatchSearchQuery,
      onSelectFilter: handleSelectDispatchFilter,
      onChangeDispatchStatus: handleChangeDispatchStatus
    });
    renderInventorySection({
      state,
      invCategoryFilter,
      invStatusFilter,
      invSearchQuery,
      onSelectCategory: handleSelectInventoryCategory,
      onSelectStatus: handleSelectInventoryStatus,
      onAddStock: handleAddStock,
      onSetStock: handleSetStock
    });
    renderProfiles(state, handleSelectProfile);
    renderPreview(state, storageAvailable);
  };

  const persistState = (nextState) => {
    state = {
      ...nextState,
      updatedAt: new Date().toISOString()
    };
    storageAvailable = saveState(state);
    renderAll();
  };

  const handleSelectProfile = (profileId) => {
    persistState({
      ...state,
      activeProfileId: profileId
    });
    const active = PROFILES.find((p) => p.id === profileId);
    if (active) {
      showToast(`Perfil activo cambiado a ${active.name}.`, "info");
    }
  };

  const handleSelectCategory = (categoryId) => {
    activeCategory = categoryId;
    renderCategoryFilters(activeCategory, handleSelectCategory, getCatalogProducts(state));
    renderCatalog({
      state,
      activeCategory,
      searchQuery,
      selectedSizes,
      onSelectSize: handleSelectSize,
      onAddToCart: handleAddToCart
    });
  };

  const handleSelectSize = (productId, size) => {
    selectedSizes[productId] = size;
    renderCatalog({
      state,
      activeCategory,
      searchQuery,
      selectedSizes,
      onSelectSize: handleSelectSize,
      onAddToCart: handleAddToCart
    });
  };

  const handleSelectPaymentFilter = (filterId) => {
    paymentFilter = filterId;
    renderPaymentsSection({
      state,
      paymentFilter,
      paymentSearchQuery,
      onSelectFilter: handleSelectPaymentFilter,
      onApprovePayment: handleApprovePayment,
      onRejectPayment: handleRejectPayment,
      onRetryPayment: handleRetryPayment
    });
  };

  const handleSelectDispatchFilter = (filterId) => {
    dispatchFilter = filterId;
    renderDispatchSection({
      state,
      dispatchFilter,
      dispatchSearchQuery,
      onSelectFilter: handleSelectDispatchFilter,
      onChangeDispatchStatus: handleChangeDispatchStatus
    });
  };

  const handleSelectDashboardFilter = (filterId) => {
    dashboardFilter = filterId;
    renderDashboardSection({
      state,
      dashboardFilter,
      dashboardSearchQuery,
      selectedOrderCode: selectedDashboardOrderCode,
      onSelectFilter: handleSelectDashboardFilter,
      onSelectOrder: handleSelectDashboardOrder
    });
  };

  const handleSelectDashboardOrder = (orderCode) => {
    selectedDashboardOrderCode = orderCode;
    renderDashboardSection({
      state,
      dashboardFilter,
      dashboardSearchQuery,
      selectedOrderCode: selectedDashboardOrderCode,
      onSelectFilter: handleSelectDashboardFilter,
      onSelectOrder: handleSelectDashboardOrder
    });
    if (window.innerWidth <= 1024) {
      const detailPanel = document.getElementById("dashboardDetailPanel");
      if (detailPanel) {
        detailPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  };

  const navLinks = Array.from(document.querySelectorAll(".main-nav-link"));
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((item) => item.classList.remove("is-active"));
      link.classList.add("is-active");
      if (link.getAttribute("href") === "#dashboard") {
        renderDashboardSection({
          state,
          dashboardFilter,
          dashboardSearchQuery,
          selectedOrderCode: selectedDashboardOrderCode,
          onSelectFilter: handleSelectDashboardFilter,
          onSelectOrder: handleSelectDashboardOrder
        });
      }
    });
  });

  const handleSelectInventoryCategory = (categoryId) => {
    invCategoryFilter = categoryId;
    renderInventorySection({
      state,
      invCategoryFilter,
      invStatusFilter,
      invSearchQuery,
      onSelectCategory: handleSelectInventoryCategory,
      onSelectStatus: handleSelectInventoryStatus,
      onAddStock: handleAddStock,
      onSetStock: handleSetStock
    });
  };

  const handleSelectInventoryStatus = (statusId) => {
    invStatusFilter = statusId;
    renderInventorySection({
      state,
      invCategoryFilter,
      invStatusFilter,
      invSearchQuery,
      onSelectCategory: handleSelectInventoryCategory,
      onSelectStatus: handleSelectInventoryStatus,
      onAddStock: handleAddStock,
      onSetStock: handleSetStock
    });
  };

  const handleAddToCart = (productId, size) => {
    if (!canShopAsClient(state.activeProfileId)) {
      showToast("Permiso denegado: solo el rol Cliente puede agregar prendas al carrito.", "warning");
      return;
    }

    const product = getProductById(productId, state);
    if (!product) return;

    const maxStock = getStockForSize(product, size);
    if (maxStock <= 0) {
      showToast(
        `No hay inventario disponible para ${product.name} en talla ${size}.`,
        "warning"
      );
      return;
    }

    const existingIndex = state.cart.findIndex(
      (item) => item.productId === productId && item.size === size
    );
    const currentQty = existingIndex >= 0 ? state.cart[existingIndex].quantity : 0;

    if (currentQty >= maxStock) {
      showToast(
        `Inventario máximo alcanzado: solo hay ${maxStock} ${maxStock === 1 ? "unidad disponible" : "unidades disponibles"} de ${product.name} (Talla ${size}).`,
        "warning"
      );
      return;
    }

    const nextCart = state.cart.map((item) => ({ ...item }));
    if (existingIndex >= 0) {
      nextCart[existingIndex].quantity += 1;
    } else {
      nextCart.push({
        productId,
        size,
        quantity: 1
      });
    }

    renderCheckoutStockAlert([]);
    persistState({
      ...state,
      cart: nextCart
    });

    showToast(`Agregado al carrito: ${product.name} (Talla ${size}).`, "success");
  };

  const handleUpdateQuantity = (productId, size, delta) => {
    if (!canShopAsClient(state.activeProfileId)) {
      showToast("Permiso denegado: solo el rol Cliente puede modificar el carrito.", "warning");
      return;
    }

    const product = getProductById(productId, state);
    if (!product) return;

    const index = state.cart.findIndex(
      (item) => item.productId === productId && item.size === size
    );
    if (index < 0) return;

    const currentItem = state.cart[index];
    const maxStock = getStockForSize(product, size);
    const nextQty = currentItem.quantity + delta;

    if (delta > 0 && nextQty > maxStock) {
      showToast(
        `No puedes agregar más unidades: inventario disponible máximo de ${maxStock} uds para ${product.name} (Talla ${size}).`,
        "warning"
      );
      return;
    }

    if (nextQty <= 0) {
      handleRemoveItem(productId, size);
      return;
    }

    const nextCart = state.cart.map((item, idx) =>
      idx === index ? { ...item, quantity: nextQty } : { ...item }
    );

    renderCheckoutStockAlert([]);
    persistState({
      ...state,
      cart: nextCart
    });
  };

  const handleRemoveItem = (productId, size) => {
    if (!canShopAsClient(state.activeProfileId)) {
      showToast("Permiso denegado: solo el rol Cliente puede modificar el carrito.", "warning");
      return;
    }

    const product = getProductById(productId, state);
    const nextCart = state.cart.filter(
      (item) => !(item.productId === productId && item.size === size)
    );

    renderCheckoutStockAlert([]);
    persistState({
      ...state,
      cart: nextCart
    });

    const label = product ? `${product.name} (Talla ${size})` : `Talla ${size}`;
    showToast(`Producto eliminado del carrito: ${label}.`, "info");
  };

  const handleAddStock = (productId, size, rawQty) => {
    if (!canEditInventory(state.activeProfileId)) {
      showToast("Permiso denegado: solo el perfil Inventario puede agregar existencias.", "warning");
      return;
    }

    const parsed = parseStrictPositiveInt(rawQty);
    if (!parsed.valid) {
      showToast(parsed.reason, "warning");
      return;
    }

    const nextProducts = normalizeInventoryProducts(state.records?.productos).map((item) => ({
      ...item,
      sizes: { ...item.sizes }
    }));
    const target = nextProducts.find((item) => item.id === productId);
    if (!target || !Object.prototype.hasOwnProperty.call(target.sizes, size)) return;

    const previousQty = getStockForSize(target, size);
    const newQty = previousQty + parsed.value;
    target.sizes[size] = newQty;

    const synced = syncCartWithInventory(state.cart, nextProducts);
    const nextMovements = recordInventoryMovement(state.records?.movimientosInventario, {
      type: "ENTRADA",
      productId: target.id,
      productName: target.name,
      size,
      delta: parsed.value,
      previousQty,
      newQty,
      profileId: state.activeProfileId,
      note: "Ingreso manual de existencias"
    });

    persistState({
      ...state,
      cart: synced.cart,
      records: {
        ...state.records,
        productos: nextProducts,
        movimientosInventario: nextMovements
      }
    });

    showToast(`Se agregaron +${parsed.value} uds a ${target.name} (Talla ${size}). Stock: ${newQty} uds.`, "success");
  };

  const handleSetStock = (productId, size, rawQty) => {
    if (!canEditInventory(state.activeProfileId)) {
      showToast("Permiso denegado: solo el perfil Inventario puede modificar existencias.", "warning");
      return;
    }

    const parsed = parseStrictNonNegativeInt(rawQty);
    if (!parsed.valid) {
      showToast(parsed.reason, "warning");
      return;
    }

    const nextProducts = normalizeInventoryProducts(state.records?.productos).map((item) => ({
      ...item,
      sizes: { ...item.sizes }
    }));
    const target = nextProducts.find((item) => item.id === productId);
    if (!target || !Object.prototype.hasOwnProperty.call(target.sizes, size)) return;

    const previousQty = getStockForSize(target, size);
    const newQty = parsed.value;
    if (previousQty === newQty) {
      showToast(`La talla ${size} de ${target.name} ya tiene ${newQty} uds.`, "info");
      return;
    }

    target.sizes[size] = newQty;
    const synced = syncCartWithInventory(state.cart, nextProducts);
    const nextMovements = recordInventoryMovement(state.records?.movimientosInventario, {
      type: "AJUSTE",
      productId: target.id,
      productName: target.name,
      size,
      delta: newQty - previousQty,
      previousQty,
      newQty,
      profileId: state.activeProfileId,
      note: "Ajuste manual de stock"
    });

    persistState({
      ...state,
      cart: synced.cart,
      records: {
        ...state.records,
        productos: nextProducts,
        movimientosInventario: nextMovements
      }
    });

    if (synced.adjusted) {
      showToast(
        `Stock actualizado a ${newQty} uds y carrito ajustado automáticamente según disponibilidad.`,
        "warning"
      );
    } else if (newQty === 0) {
      showToast(`${target.name} (Talla ${size}) marcado como AGOTADO (0 uds).`, "warning");
    } else if (newQty <= LOW_STOCK_THRESHOLD) {
      showToast(`Alerta stock bajo: ${target.name} (Talla ${size}) quedó con ${newQty} uds.`, "warning");
    } else {
      showToast(`Stock de ${target.name} (Talla ${size}) actualizado a ${newQty} uds.`, "success");
    }
  };

  const handleApprovePayment = (orderCode, method = PAYMENT_METHODS[0], note = "Pago simulado aprobado") => {
    if (!canManagePayments(state.activeProfileId)) {
      showToast("Permiso denegado: solo el rol Finanzas puede aprobar pagos.", "warning");
      return;
    }

    const existingOrders = Array.isArray(state.records?.pedidos) ? state.records.pedidos : [];
    const targetOrder = existingOrders.find((order) => order.code === orderCode);
    if (!targetOrder) return;

    if (targetOrder.inventoryDeducted || targetOrder.status === ORDER_STATUS_APPROVED) {
      showToast(
        `El pedido ${orderCode} ya tiene pago aprobado y su inventario ya fue descontado una vez.`,
        "warning"
      );
      return;
    }

    if (targetOrder.status !== ORDER_STATUS_PENDING) {
      showToast(
        `El pedido ${orderCode} está en estado ${targetOrder.status}. Usa "Reintentar pago" antes de aprobar.`,
        "warning"
      );
      return;
    }

    const stockCheck = validateItemsStockAvailability(state, targetOrder.items);
    if (!stockCheck.valid) {
      showToast(
        `No se pudo aprobar ${orderCode}: ${stockCheck.issues[0].reason}`,
        "warning"
      );
      return;
    }

    const now = new Date().toISOString();
    const nextProducts = normalizeInventoryProducts(state.records?.productos).map((item) => ({
      ...item,
      sizes: { ...item.sizes }
    }));
    let nextMovements = Array.isArray(state.records?.movimientosInventario)
      ? [...state.records.movimientosInventario]
      : [];

    (targetOrder.items || []).forEach((item) => {
      const prod = nextProducts.find((p) => p.id === item.productId);
      if (!prod) return;
      const previousQty = getStockForSize(prod, item.size);
      const qtyToDeduct = Math.max(0, Math.floor(Number(item.quantity) || 0));
      const newQty = Math.max(0, previousQty - qtyToDeduct);
      prod.sizes[item.size] = newQty;

      nextMovements = recordInventoryMovement(nextMovements, {
        type: "VENTA_APROBADA",
        productId: prod.id,
        productName: prod.name,
        size: item.size,
        delta: -qtyToDeduct,
        previousQty,
        newQty,
        orderCode: targetOrder.code,
        profileId: state.activeProfileId,
        note: `Descuento por pago aprobado (${method})`,
        timestamp: now
      });
    });

    const synced = syncCartWithInventory(state.cart, nextProducts);

    const nextOrders = existingOrders.map((order) => {
      if (order.code !== orderCode) return order;
      const history = Array.isArray(order.paymentHistory) ? [...order.paymentHistory] : [];
      history.push({
        id: `pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        action: "APROBADO",
        method,
        note,
        timestamp: now
      });
      return {
        ...order,
        status: ORDER_STATUS_APPROVED,
        inventoryDeducted: true,
        inventoryDeductedAt: now,
        paymentMethod: method,
        paymentNote: note,
        paymentUpdatedAt: now,
        paymentHistory: history,
        dispatchStatus: DISPATCH_STATUS_PREPARING,
        dispatchUpdatedAt: now,
        dispatchHistory: [
          {
            id: `disp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            status: DISPATCH_STATUS_PREPARING,
            timestamp: now,
            profileId: state.activeProfileId,
            note: "Pago aprobado · Pedido ingresado a preparación"
          }
        ]
      };
    });

    const nextDispatches = Array.isArray(state.records?.despachos)
      ? [...state.records.despachos]
      : [];
    nextDispatches.unshift({
      id: `disp-ev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      orderCode: targetOrder.code,
      status: DISPATCH_STATUS_PREPARING,
      profileId: state.activeProfileId,
      note: "Pago aprobado · Pedido ingresado a preparación",
      timestamp: now
    });

    const nextFin = Array.isArray(state.records?.movimientosFinancieros)
      ? [...state.records.movimientosFinancieros]
      : [];
    nextFin.unshift({
      id: `fin-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: "INGRESO_SIMULADO",
      orderCode: targetOrder.code,
      amount: targetOrder.total,
      method,
      profileId: state.activeProfileId,
      timestamp: now
    });

    if (lastConfirmedOrder && lastConfirmedOrder.code === orderCode) {
      lastConfirmedOrder = nextOrders.find((o) => o.code === orderCode) || lastConfirmedOrder;
    }

    persistState({
      ...state,
      cart: synced.cart,
      records: {
        ...state.records,
        productos: nextProducts,
        pedidos: nextOrders,
        movimientosInventario: nextMovements,
        movimientosFinancieros: nextFin.slice(0, 100),
        despachos: nextDispatches.slice(0, 100)
      }
    });

    showToast(
      `Pago aprobado para ${orderCode}. Inventario descontado y pedido enviado a Despacho (${DISPATCH_STATUS_PREPARING}).`,
      "success"
    );
    if (synced.adjusted) {
      showToast(
        "El carrito fue ajustado automáticamente según el nuevo inventario disponible.",
        "info"
      );
    }
  };

  const handleRejectPayment = (
    orderCode,
    method = PAYMENT_METHODS[0],
    reason = PAYMENT_REJECTION_REASONS[0]
  ) => {
    if (!canManagePayments(state.activeProfileId)) {
      showToast("Permiso denegado: solo el rol Finanzas puede rechazar pagos.", "warning");
      return;
    }

    const existingOrders = Array.isArray(state.records?.pedidos) ? state.records.pedidos : [];
    const targetOrder = existingOrders.find((order) => order.code === orderCode);
    if (!targetOrder) return;

    if (targetOrder.inventoryDeducted || targetOrder.status === ORDER_STATUS_APPROVED) {
      showToast(
        `No es posible rechazar ${orderCode} porque su pago ya fue aprobado.`,
        "warning"
      );
      return;
    }

    const now = new Date().toISOString();
    const nextOrders = existingOrders.map((order) => {
      if (order.code !== orderCode) return order;
      const history = Array.isArray(order.paymentHistory) ? [...order.paymentHistory] : [];
      history.push({
        id: `pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        action: "RECHAZADO",
        method,
        note: reason,
        timestamp: now
      });
      return {
        ...order,
        status: ORDER_STATUS_REJECTED,
        inventoryDeducted: false,
        paymentMethod: method,
        paymentNote: reason,
        paymentUpdatedAt: now,
        paymentHistory: history
      };
    });

    if (lastConfirmedOrder && lastConfirmedOrder.code === orderCode) {
      lastConfirmedOrder = nextOrders.find((o) => o.code === orderCode) || lastConfirmedOrder;
    }

    persistState({
      ...state,
      records: {
        ...state.records,
        pedidos: nextOrders
      }
    });

    showToast(
      `Pago rechazado para ${orderCode}. El inventario NO fue descontado; puedes reintentar cuando desees.`,
      "warning"
    );
  };

  const handleRetryPayment = (orderCode) => {
    if (!canManagePayments(state.activeProfileId)) {
      showToast("Permiso denegado: solo el rol Finanzas puede habilitar reintentos de pago.", "warning");
      return;
    }

    const existingOrders = Array.isArray(state.records?.pedidos) ? state.records.pedidos : [];
    const targetOrder = existingOrders.find((order) => order.code === orderCode);
    if (!targetOrder) return;

    if (targetOrder.inventoryDeducted || targetOrder.status === ORDER_STATUS_APPROVED) {
      showToast(`El pedido ${orderCode} ya fue aprobado.`, "info");
      return;
    }

    if (targetOrder.status !== ORDER_STATUS_REJECTED) return;

    const now = new Date().toISOString();
    const nextOrders = existingOrders.map((order) => {
      if (order.code !== orderCode) return order;
      const history = Array.isArray(order.paymentHistory) ? [...order.paymentHistory] : [];
      history.push({
        id: `pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        action: "REINTENTO",
        method: order.paymentMethod || PAYMENT_METHODS[0],
        note: "Reintento de pago habilitado",
        timestamp: now
      });
      return {
        ...order,
        status: ORDER_STATUS_PENDING,
        inventoryDeducted: false,
        paymentNote: "Reintento de pago habilitado",
        paymentUpdatedAt: now,
        paymentHistory: history
      };
    });

    if (lastConfirmedOrder && lastConfirmedOrder.code === orderCode) {
      lastConfirmedOrder = nextOrders.find((o) => o.code === orderCode) || lastConfirmedOrder;
    }

    persistState({
      ...state,
      records: {
        ...state.records,
        pedidos: nextOrders
      }
    });

    showToast(
      `Reintento habilitado para ${orderCode}. Ahora puedes aprobar o rechazar el pago.`,
      "info"
    );
  };

  const handleChangeDispatchStatus = (orderCode, nextStatus, rawNote = "") => {
    if (!canEditDispatch(state.activeProfileId)) {
      showToast(
        "Permiso denegado: solo el rol Despacho puede modificar el estado de despacho y entrega.",
        "warning"
      );
      return;
    }

    const existingOrders = Array.isArray(state.records?.pedidos) ? state.records.pedidos : [];
    const targetOrder = existingOrders.find((order) => order.code === orderCode);
    if (!targetOrder) return;

    if (targetOrder.status !== ORDER_STATUS_APPROVED) {
      showToast(
        `El pedido ${orderCode} no tiene pago aprobado. Solo se despachan pedidos con pago aprobado.`,
        "warning"
      );
      return;
    }

    const normalizedTarget = normalizeOrderDispatch(targetOrder);
    const currentIdx = DISPATCH_FLOW.indexOf(normalizedTarget.dispatchStatus);
    const nextIdx = DISPATCH_FLOW.indexOf(nextStatus);

    if (nextIdx !== currentIdx + 1) {
      showToast(
        `Transición no permitida: el pedido ${orderCode} está en ${normalizedTarget.dispatchStatus}.`,
        "warning"
      );
      return;
    }

    const now = new Date().toISOString();
    const note = String(rawNote || "").trim() || `Estado actualizado a ${nextStatus}`;

    const nextOrders = existingOrders.map((order) => {
      if (order.code !== orderCode) return order;
      const base = normalizeOrderDispatch(order);
      const history = Array.isArray(base.dispatchHistory) ? [...base.dispatchHistory] : [];
      history.push({
        id: `disp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        status: nextStatus,
        timestamp: now,
        profileId: state.activeProfileId,
        note
      });
      return {
        ...base,
        dispatchStatus: nextStatus,
        dispatchUpdatedAt: now,
        dispatchHistory: history
      };
    });

    const nextDispatches = Array.isArray(state.records?.despachos)
      ? [...state.records.despachos]
      : [];
    nextDispatches.unshift({
      id: `disp-ev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      orderCode,
      status: nextStatus,
      profileId: state.activeProfileId,
      note,
      timestamp: now
    });

    if (lastConfirmedOrder && lastConfirmedOrder.code === orderCode) {
      lastConfirmedOrder = nextOrders.find((o) => o.code === orderCode) || lastConfirmedOrder;
    }

    persistState({
      ...state,
      records: {
        ...state.records,
        pedidos: nextOrders,
        despachos: nextDispatches.slice(0, 100)
      }
    });

    showToast(`Pedido ${orderCode} actualizado a ${nextStatus}.`, "success");
  };

  const searchInput = document.getElementById("catalogSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value || "";
      renderCatalog({
        state,
        activeCategory,
        searchQuery,
        selectedSizes,
        onSelectSize: handleSelectSize,
        onAddToCart: handleAddToCart
      });
    });
  }

  const clearCartBtn = document.getElementById("clearCartBtn");
  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", () => {
      if (!canShopAsClient(state.activeProfileId)) {
        showToast("Permiso denegado: solo el rol Cliente puede vaciar el carrito.", "warning");
        return;
      }
      if (state.cart.length === 0) return;
      renderCheckoutStockAlert([]);
      persistState({
        ...state,
        cart: []
      });
      showToast("Se vació el carrito de compras.", "info");
    });
  }

  Object.entries(formFieldMap).forEach(([fieldName, entry]) => {
    if (!entry.input) return;
    entry.input.addEventListener("blur", () => {
      const errorMsg = validateCustomerField(fieldName, entry.input.value);
      setFieldError(fieldName, errorMsg);
    });
    entry.input.addEventListener("input", () => {
      const wrapper = entry.input.closest(".form-field");
      if (wrapper && wrapper.classList.contains("has-error")) {
        const errorMsg = validateCustomerField(fieldName, entry.input.value);
        setFieldError(fieldName, errorMsg);
      }
    });
  });

  if (customerForm) {
    customerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      renderCheckoutStockAlert([]);

      if (!canShopAsClient(state.activeProfileId)) {
        showToast("Permiso denegado: cambia al perfil Cliente para registrar pedidos.", "warning");
        return;
      }

      const { isValid, errors, sanitized } = validateCustomerFormData(getFormValues());
      Object.entries(errors).forEach(([fieldName, errorMsg]) => {
        setFieldError(fieldName, errorMsg);
      });

      if (!isValid) {
        const firstInvalid = Object.keys(errors).find((field) => errors[field]);
        if (firstInvalid && formFieldMap[firstInvalid]?.input) {
          formFieldMap[firstInvalid].input.focus();
        }
        showToast("Completa correctamente los campos obligatorios del cliente.", "warning");
        return;
      }

      if (state.cart.length === 0) {
        showToast(
          "No puedes generar un pedido porque el carrito está vacío. Agrega al menos una prenda.",
          "warning"
        );
        const emptyAlert = document.getElementById("checkoutEmptyCartAlert");
        if (emptyAlert) {
          emptyAlert.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      const items = buildOrderItemsFromCart(state.cart, state);
      if (items.length === 0) {
        showToast("No hay productos válidos en el carrito para procesar el pedido.", "warning");
        return;
      }

      const stockCheck = validateItemsStockAvailability(state, items);
      if (!stockCheck.valid) {
        renderCheckoutStockAlert(stockCheck.issues);
        showToast("Stock insuficiente para confirmar el pedido. Revisa las cantidades disponibles.", "warning");
        if (checkoutStockAlert) {
          checkoutStockAlert.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      const totals = calculateCartTotals(state.cart, state);
      const createdAt = new Date().toISOString();
      const existingOrders = Array.isArray(state.records?.pedidos) ? state.records.pedidos : [];
      const orderCode = generateUniqueOrderCode(existingOrders);

      const newOrder = {
        code: orderCode,
        createdAt,
        status: ORDER_INITIAL_STATUS,
        inventoryDeducted: false,
        inventoryDeductedAt: null,
        paymentMethod: PAYMENT_METHODS[0],
        paymentNote: "",
        paymentUpdatedAt: null,
        paymentHistory: [],
        customer: sanitized,
        items,
        totalUnits: totals.units,
        subtotal: totals.subtotal,
        shipping: 0,
        total: totals.total
      };

      const nextClients = upsertClientRecord(state.records?.clientes, sanitized, createdAt);
      const nextOrders = [...existingOrders, newOrder];

      lastConfirmedOrder = newOrder;
      persistState({
        ...state,
        cart: [],
        records: {
          ...state.records,
          clientes: nextClients,
          pedidos: nextOrders
        }
      });

      customerForm.reset();
      clearAllFormErrors();

      const confirmCard = document.getElementById("orderConfirmationCard");
      if (confirmCard) {
        confirmCard.scrollIntoView({ behavior: "smooth", block: "start" });
      }

      showToast(`Pedido ${newOrder.code} registrado (${ORDER_INITIAL_STATUS}).`, "success");
    });
  }

  const clearCustomerFormBtn = document.getElementById("clearCustomerFormBtn");
  if (clearCustomerFormBtn && customerForm) {
    clearCustomerFormBtn.addEventListener("click", () => {
      customerForm.reset();
      clearAllFormErrors();
      renderCheckoutStockAlert([]);
      showToast("Formulario de cliente limpiado.", "info");
    });
  }

  const confirmApprovePaymentBtn = document.getElementById("confirmApprovePaymentBtn");
  if (confirmApprovePaymentBtn) {
    confirmApprovePaymentBtn.addEventListener("click", () => {
      const code = confirmApprovePaymentBtn.dataset.orderCode;
      if (code) handleApprovePayment(code);
    });
  }

  const confirmRejectPaymentBtn = document.getElementById("confirmRejectPaymentBtn");
  if (confirmRejectPaymentBtn) {
    confirmRejectPaymentBtn.addEventListener("click", () => {
      const code = confirmRejectPaymentBtn.dataset.orderCode;
      if (code) handleRejectPayment(code);
    });
  }

  const confirmRetryPaymentBtn = document.getElementById("confirmRetryPaymentBtn");
  if (confirmRetryPaymentBtn) {
    confirmRetryPaymentBtn.addEventListener("click", () => {
      const code = confirmRetryPaymentBtn.dataset.orderCode;
      if (code) handleRetryPayment(code);
    });
  }

  const dismissConfirmationBtn = document.getElementById("dismissConfirmationBtn");
  if (dismissConfirmationBtn) {
    dismissConfirmationBtn.addEventListener("click", () => {
      lastConfirmedOrder = null;
      renderOrderConfirmation(null, state);
    });
  }

  const dashboardSearchInput = document.getElementById("dashboardSearchInput");
  if (dashboardSearchInput) {
    dashboardSearchInput.addEventListener("input", (event) => {
      dashboardSearchQuery = event.target.value || "";
      renderDashboardSection({
        state,
        dashboardFilter,
        dashboardSearchQuery,
        selectedOrderCode: selectedDashboardOrderCode,
        onSelectFilter: handleSelectDashboardFilter,
        onSelectOrder: handleSelectDashboardOrder
      });
    });
  }

  const ordersSearchInput = document.getElementById("ordersSearchInput");
  if (ordersSearchInput) {
    ordersSearchInput.addEventListener("input", (event) => {
      ordersSearchQuery = event.target.value || "";
      renderOrdersList(state, ordersSearchQuery);
    });
  }

  const paymentSearchInput = document.getElementById("paymentSearchInput");
  if (paymentSearchInput) {
    paymentSearchInput.addEventListener("input", (event) => {
      paymentSearchQuery = event.target.value || "";
      renderPaymentsSection({
        state,
        paymentFilter,
        paymentSearchQuery,
        onSelectFilter: handleSelectPaymentFilter,
        onApprovePayment: handleApprovePayment,
        onRejectPayment: handleRejectPayment,
        onRetryPayment: handleRetryPayment
      });
    });
  }

  const dispatchSearchInput = document.getElementById("dispatchSearchInput");
  if (dispatchSearchInput) {
    dispatchSearchInput.addEventListener("input", (event) => {
      dispatchSearchQuery = event.target.value || "";
      renderDispatchSection({
        state,
        dispatchFilter,
        dispatchSearchQuery,
        onSelectFilter: handleSelectDispatchFilter,
        onChangeDispatchStatus: handleChangeDispatchStatus
      });
    });
  }

  const inventorySearchInput = document.getElementById("inventorySearchInput");
  if (inventorySearchInput) {
    inventorySearchInput.addEventListener("input", (event) => {
      invSearchQuery = event.target.value || "";
      renderInventorySection({
        state,
        invCategoryFilter,
        invStatusFilter,
        invSearchQuery,
        onSelectCategory: handleSelectInventoryCategory,
        onSelectStatus: handleSelectInventoryStatus,
        onAddStock: handleAddStock,
        onSetStock: handleSetStock
      });
    });
  }

  const resetBtn = document.getElementById("resetStorageBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state = createDefaultState();
      storageAvailable = saveState(state);
      activeCategory = "todas";
      searchQuery = "";
      dashboardFilter = "todos";
      dashboardSearchQuery = "";
      selectedDashboardOrderCode = null;
      ordersSearchQuery = "";
      paymentFilter = "queue";
      paymentSearchQuery = "";
      dispatchFilter = "todos";
      dispatchSearchQuery = "";
      invCategoryFilter = "todas";
      invStatusFilter = "todos";
      invSearchQuery = "";
      lastConfirmedOrder = null;
      if (searchInput) searchInput.value = "";
      if (dashboardSearchInput) dashboardSearchInput.value = "";
      if (ordersSearchInput) ordersSearchInput.value = "";
      if (paymentSearchInput) paymentSearchInput.value = "";
      if (dispatchSearchInput) dispatchSearchInput.value = "";
      if (inventorySearchInput) inventorySearchInput.value = "";
      if (customerForm) customerForm.reset();
      clearAllFormErrors();
      renderCheckoutStockAlert([]);
      getCatalogProducts(state).forEach((product) => {
        selectedSizes[product.id] = getDefaultSize(product);
      });
      renderAll();
      showToast("Sesión local, catálogo, inventario, pedidos, pagos y despacho restablecidos.", "info");
    });
  }

  renderAll();
});
