# UOratoria — Landing page profesional + captura de leads

Landing page responsiva para **UOratoria (Universidad de la Oratoria)** con formulario de
registro de interesados, panel de administración y un backend propio (Node.js/Express con
MySQL o SQLite, más endpoints PHP alternativos para hosting compartido).

> **Proyecto individual** — diseñado y desarrollado por **Kelvin Atencio** ([@kelvinx29](https://github.com/kelvinx29)).

![Vista principal de UOratoria](docs/screenshots/uoratoria-home.png)

## Capturas

| Inicio | Registro |
|---|---|
| ![Inicio](docs/screenshots/uoratoria-home.png) | ![Registro](docs/screenshots/uoratoria-registro.png) |

Página completa: [`docs/screenshots/uoratoria-home-completa.png`](docs/screenshots/uoratoria-home-completa.png)

## Funcionalidades

- **Diseño responsivo** (móvil, tablet y escritorio) con paleta azul oscuro y verde corporativo.
- **Animaciones al hacer scroll** con AOS y **carrusel** con Swiper.
- **Secciones**: hero, ¿qué lograrás?, ¿qué es UOratoria?, beneficios, contenido de las clases,
  perfil del estudiante, momentos transformadores, bootcamps anteriores y contacto.
- **Captura de leads**: formulario de contacto/registro con validación y botón directo a WhatsApp.
- **Panel de administración** (`admin.html`) para consultar los registros almacenados.
- **API REST**:
  - `POST /api/register` — guarda o actualiza un registro (por correo).
  - `GET /api/registrations` — lista los registros ordenados por fecha.
- **Doble backend**:
  - Node.js/Express con MySQL (`mysql2`) y *fallback* automático a SQLite si MySQL no está disponible.
  - Endpoints PHP (`api/register.php`, `api/registrations.php`) para desplegar en hosting compartido.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (vanilla), AOS, Swiper (CDN) |
| Backend | Node.js, Express, body-parser |
| Base de datos | MySQL / MariaDB (`mysql2`) con respaldo en SQLite (`sqlite3`) |
| Hosting alternativo | PHP + MySQLi (`api/*.php`) |

## Estructura del proyecto

```
uoratoria-landing/
├── index.html                  # Landing principal
├── styles.css                  # Estilos
├── script.js                   # Interactividad (menú, scroll, Swiper)
├── register.html               # Formulario de registro
├── admin.html                  # Panel de registros
├── server.js                   # Servidor Express + API
├── package.json
├── create_registrations_table.sql
├── api/
│   ├── register.php            # Endpoint PHP para hosting compartido
│   └── registrations.php
├── imagenes/                   # Logos e imágenes del sitio
└── docs/screenshots/           # Capturas para documentación
```

## Instalación y uso (Node.js)

Requisitos: Node.js 18+.

```bash
npm install
npm start
```

El servidor queda disponible en `http://localhost:3000`.

- Si defines las variables de entorno de MySQL, el servidor usa MySQL.
- Si MySQL no responde, crea automáticamente `data.db` (SQLite) para que la demo siga funcionando.

### Variables de entorno

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `DB_HOST` | Host de MySQL | `localhost` |
| `DB_USER` | Usuario de MySQL | `tu_usuario_mysql` |
| `DB_PASS` | Contraseña de MySQL | `tu_password_mysql` |
| `DB_NAME` | Nombre de la base de datos | `uoratoria_db` |
| `PORT` | Puerto del servidor | `3000` |

> No hay credenciales reales en el repositorio: la configuración se toma de variables de entorno.

### Base de datos

La tabla `registrations` se crea automáticamente al iniciar el servidor. También puedes crearla
manualmente ejecutando [`create_registrations_table.sql`](create_registrations_table.sql) en
phpMyAdmin o MySQL.

### Alternativa PHP (hosting compartido)

Los archivos de `api/` exponen los mismos endpoints usando PHP + MySQLi y leen la conexión de las
mismas variables de entorno (`DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME`).

## Notas

- El botón de WhatsApp de la landing apunta al número de contacto del proyecto.
- Las imágenes de `imagenes/` pertenecen a los eventos de UOratoria.

## Autor

**Kelvin Atencio** — Estudiante de Licenciatura en Desarrollo y Gestión de Software (UTP).
- GitHub: [@kelvinx29](https://github.com/kelvinx29)
- Correo: kelvinatencio65@gmail.com

## Licencia

MIT — ver [`LICENSE`](LICENSE).
