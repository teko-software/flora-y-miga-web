/* =========================================================
   Flora & Miga · Café & Pastelería  (marca ficticia para video de teko software)
   Todos los datos del negocio están acá, separados del código.

   ⚠️ Lo que va después del signo = de abajo es JSON: comillas dobles, sin comentarios
   y sin coma después del último elemento. Así lo puede leer y editar el bot de teko
   (cambios por WhatsApp). Las explicaciones van en este bloque, no adentro.

   Campos:
   - whatsapp: vacío porque es un sitio de ejemplo publicado (WhatsApp deja elegir a quién
     mandarlo). Cliente real: 549 + característica sin 0 + número sin 15.
   - instagram: sin @. En el sitio de ejemplo apunta al Instagram de teko.
   - horarios: "HH:MM-HH:MM" por día (lun … dom); null = cerrado.
   - moneda, version: símbolo de precio y versión de los datos.
   - destacados: ids de productos del carrusel "Antojos de la casa".
   - galeria: fotos de la grilla de Instagram (carpeta img/).
   - categoriaCombos: categoría que se muestra aparte, en la sección oscura.
   - categorias: la carta. Cada producto: id, nombre, desc, precio (número, sin $ ni puntos),
     img y, opcionales, tag (etiqueta, por ejemplo "Más pedido") y pos (encuadre de la foto).
   ========================================================= */
const CONFIG = {
  "negocio": "Flora & Miga",
  "rubro": "Café & Pastelería",
  "slogan": "Pequeños momentos, grandes sabores.",
  "descripcion": "Café recién hecho, pastelería de todos los días y meriendas para compartir. Pedí desde acá y lo armamos en el momento.",
  "whatsapp": "",
  "instagram": "teko.software",
  "direccion": "Calle de las Flores 123",
  "ciudad": "Oberá, Misiones",
  "horarios": {
    "lun": "08:00-20:00",
    "mar": "08:00-20:00",
    "mie": "08:00-20:00",
    "jue": "08:00-20:00",
    "vie": "08:00-20:00",
    "sab": "08:00-20:00",
    "dom": "09:00-13:00"
  },
  "moneda": "$",
  "version": 2,
  "destacados": [
    "cappuccino",
    "cheesecake",
    "merienda-verano",
    "iced-latte",
    "lemon-pie",
    "tostada-palta",
    "rol-canela",
    "matcha-latte"
  ],
  "galeria": [
    "merienda.jpg",
    "cheesecake.jpg",
    "iced-latte.jpg",
    "rol-canela.jpg",
    "local.jpg",
    "focaccia.jpg",
    "limonada.jpg",
    "lemon-pie.jpg"
  ],
  "categoriaCombos": "meriendas",
  "categorias": [
    {
      "id": "cafeteria",
      "nombre": "Cafetería",
      "nota": "Calentitos para cada momento.",
      "items": [
        {
          "id": "cappuccino",
          "nombre": "Cappuccino",
          "desc": "Espresso doble con leche espumada y arte latte.",
          "precio": 300000,
          "img": "cappuccino.jpg",
          "tag": "Más pedido"
        },
        {
          "id": "latte-macchiato",
          "nombre": "Latte macchiato",
          "desc": "Leche vaporizada con espresso, servido en vaso.",
          "precio": 5400,
          "img": "latte-macchiato.jpg"
        },
        {
          "id": "chocolate-caliente",
          "nombre": "Chocolate caliente",
          "desc": "Con crema batida y cacao por encima.",
          "precio": 5600,
          "img": "chocolate-caliente.jpg"
        },
        {
          "id": "te-hierbas",
          "nombre": "Té de hierbas florales",
          "desc": "Infusión caliente en saquito, con flores secas.",
          "precio": 3800,
          "img": "te-hierbas.jpg"
        }
      ]
    },
    {
      "id": "frias",
      "nombre": "Bebidas frías",
      "nota": "Para los días de calor.",
      "items": [
        {
          "id": "iced-latte",
          "nombre": "Iced latte",
          "desc": "Café frío con leche y mucho hielo.",
          "precio": 5800,
          "img": "iced-latte.jpg",
          "tag": "Más pedido"
        },
        {
          "id": "matcha-latte",
          "nombre": "Matcha latte frío",
          "desc": "Té matcha con leche fría y hielo.",
          "precio": 6800,
          "img": "matcha-latte.jpg"
        },
        {
          "id": "limonada",
          "nombre": "Limonada de frutos rojos",
          "desc": "Limón, frutos rojos, menta fresca y hielo.",
          "precio": 5500,
          "img": "limonada.jpg"
        },
        {
          "id": "licuado-durazno",
          "nombre": "Licuado de durazno",
          "desc": "Durazno y banana con hielo, bien cremoso.",
          "precio": 5900,
          "img": "licuado-durazno.jpg"
        }
      ]
    },
    {
      "id": "pasteleria",
      "nombre": "Pastelería",
      "nota": "Dulces para acompañar el café.",
      "items": [
        {
          "id": "medialunas-alfajor",
          "nombre": "Medialunas y alfajor",
          "desc": "Dos medialunas de manteca y un alfajor de maicena.",
          "precio": 5900,
          "img": "medialunas-alfajor.jpg"
        },
        {
          "id": "cheesecake",
          "nombre": "Cheesecake de frutos rojos",
          "desc": "Porción de cheesecake con salsa de frutos rojos.",
          "precio": 7200,
          "img": "cheesecake.jpg",
          "tag": "Más pedido"
        },
        {
          "id": "lemon-pie",
          "nombre": "Lemon pie",
          "desc": "Porción con crema de limón y merengue tostado.",
          "precio": 6900,
          "img": "lemon-pie.jpg"
        },
        {
          "id": "rol-canela",
          "nombre": "Rol de canela",
          "desc": "Tibio, con glaseado de azúcar.",
          "precio": 5500,
          "img": "rol-canela.jpg"
        }
      ]
    },
    {
      "id": "salados",
      "nombre": "Salados",
      "nota": "Para cuando el antojo es otro.",
      "items": [
        {
          "id": "croissant",
          "nombre": "Croissant de jamón y queso",
          "desc": "Croissant de manteca, jamón cocido y queso fundido.",
          "precio": 6800,
          "img": "croissant.jpg"
        },
        {
          "id": "tostada-palta",
          "nombre": "Tostada con palta y huevo",
          "desc": "Pan de masa madre, palta, huevo poché y tomatitos.",
          "precio": 9500,
          "img": "tostada-palta.jpg"
        },
        {
          "id": "focaccia",
          "nombre": "Sándwich de focaccia",
          "desc": "Jamón crudo, queso, tomate y rúcula.",
          "precio": 10500,
          "img": "focaccia.jpg"
        },
        {
          "id": "quiche",
          "nombre": "Quiche de espinaca",
          "desc": "Espinaca, tomate cherry y queso.",
          "precio": 8200,
          "img": "quiche.jpg"
        },
        {
          "id": "empanadas",
          "nombre": "Empanadas al horno x2",
          "desc": "Carne cortada a cuchillo o jamón y queso. Con limón.",
          "precio": 6400,
          "img": "empanadas.jpg"
        },
        {
          "id": "bagel",
          "nombre": "Bagel de salmón",
          "desc": "Salmón ahumado, queso crema, pepino y alcaparras.",
          "precio": 11800,
          "img": "bagel.jpg"
        }
      ]
    },
    {
      "id": "meriendas",
      "nombre": "Meriendas",
      "nota": "La hora más linda del día, resuelta.",
      "items": [
        {
          "id": "merienda-clasica",
          "nombre": "Merienda clásica",
          "desc": "Cappuccino y dos medialunas de manteca.",
          "precio": 11900,
          "img": "merienda.jpg",
          "pos": "30% 70%"
        },
        {
          "id": "merienda-torta",
          "nombre": "Merienda con torta",
          "desc": "Café con leche y una porción de cheesecake o lemon pie.",
          "precio": 13500,
          "img": "cheesecake.jpg"
        },
        {
          "id": "merienda-verano",
          "nombre": "Merienda de verano",
          "desc": "Iced latte y sándwich tostado de jamón y queso.",
          "precio": 15900,
          "img": "merienda-verano.jpg",
          "pos": "50% 62%",
          "tag": "De temporada"
        },
        {
          "id": "merienda-dos",
          "nombre": "Merienda para dos",
          "desc": "Dos bebidas calientes, cuatro medialunas y una porción para compartir.",
          "precio": 22500,
          "img": "medialunas-alfajor.jpg"
        }
      ]
    }
  ]
};
