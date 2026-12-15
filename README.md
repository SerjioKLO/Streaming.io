# Streamio

**Streamio** es una plataforma de streaming con arquitectura de base de datos híbrida que combina **Oracle Autonomous Database (PL/SQL)** para la lógica transaccional y analítica del negocio, junto con **MongoDB** para el catálogo multimedia polimórfico, todo integrado mediante un backend en **Spring Boot (Java 21)** y un frontend en **React + Vite**.

---

## Arquitectura general

La aplicación divide sus datos según la fortaleza de cada motor:

- **Oracle (Relacional + PL/SQL):** Gestiona usuarios, planes de suscripción, perfiles (adulto e infantil), calificaciones, historial de reproducción, reglas de negocio y auditoría. Aquí prima la integridad referencial estricta y la ejecución centralizada de reglas en el motor.
- **MongoDB (NoSQL Documental):** Almacena el catálogo de títulos en la colección `contenidos` (`streaming_platform`). Permite modelar documentos polimórficos: una película guarda `duracion_min` y `video_url` en la raíz, mientras que una serie embebe su arreglo jerárquico de `temporadas` y `episodios` en un solo documento.
- **Vínculo híbrido (`id_oracle`):** Los documentos de MongoDB se enlazan con la tabla `CONTENIDO` de Oracle mediante el campo numérico `id_oracle` (protegido por un índice único disperso), permitiendo cruzar metadatos del catálogo con calificaciones, historial y control parental.

```text
React (Frontend)
   │
   ▼  HTTP / REST (/api/*)
Spring Boot (Backend)
   ├──► OracleService (JDBC / HikariCP) ──► Oracle PL/SQL (Packages, SPs, Funciones, Triggers)
   └──► MongoService  (MongoTemplate)   ──► MongoDB Atlas (Catálogo polimórfico y CRUD)
```

---

## Estructura del proyecto

```text
Streaming.io/
├── database/
│   ├── oracle/
│   │   ├── 00_ejecutar_todo.sql      # Script maestro de despliegue (01 al 08)
│   │   ├── 01_tablas.sql             # Modelo relacional (PKs, FKs)
│   │   ├── 02_inserts.sql            # Datos iniciales de prueba
│   │   ├── 03_ajustes.sql            # Auditoría, secuencias y tipos OBJECT/VARRAY/TABLE
│   │   ├── 04_funcion_precio.sql     # Cálculo de suscripción con descuento
│   │   ├── 05_procedimiento_top.sql  # Reporte estratégico anual por consola
│   │   ├── 06_programas.sql          # Procedimientos, funciones, cursores y colecciones
│   │   ├── 07_paquete.sql            # Package pkg_gestion_streaming
│   │   ├── 08_triggers.sql           # Triggers a nivel de fila y de sentencia
│   │   └── sync_datos.sql            # Sincronización idempotente de títulos con MongoDB
│   ├── mongodb/
│   │   ├── seed_contenidos.js        # Carga inicial del catálogo documental
│   │   ├── crud_peliculas.mongodb.js # Ciclo CRUD para documentos tipo película
│   │   ├── crud_series.mongodb.js    # Ciclo CRUD jerárquico para documentos tipo serie
│   │   └── sync_contenidos.mongodb.js# Vinculación id_oracle, normalización e índice disperso
│   └── Wallet_streamio/              # Wallet de conexión para Oracle Autonomous DB
├── backend/                          # API REST Spring Boot 4.2.0 (Java 21)
├── frontend/                         # Interfaz React 19 + Vite + Tailwind CSS
├── .env_template                     # Plantilla de variables de entorno
└── start.sh                          # Script para levantar backend y frontend juntos
```

---

## Integración de bases de datos y funcionalidades

### 1. Autenticación, seguridad y auditoría (Oracle)
- Al iniciar sesión (`POST /api/login`), `OracleService.login` invoca el procedimiento **`sp_login`**, que valida las credenciales y controla la excepción `NO_DATA_FOUND` si el correo no existe.
- Si la contraseña falla, actualiza `intentos_fallidos`. Al llegar al tercer intento, el trigger de fila **`trg_bloqueo_cuenta`** cambia automáticamente `bloqueado = '1'`.
- Toda operación `INSERT`, `UPDATE` o `DELETE` sobre `USUARIO` dispara el trigger de sentencia **`trg_auditoria_usuario`**, que registra el evento en `AUDITORIA_USUARIO`.
- Antes de guardar o actualizar un usuario, **`tgr_validacion_datos_usuario`** normaliza el correo a minúsculas sin espacios y verifica su formato.
- Desde el panel de administración (`POST /api/admin/desbloquear`), **`sp_desbloquear_cuentas`** restablece los contadores y desbloquea las cuentas.

### 2. Catálogo híbrido y control parental (MongoDB + Oracle + Frontend)
- Al consultar el catálogo (`GET /api/catalogo`), **`MongoService.buscarCatalogo`** filtra los documentos en MongoDB por texto, tipo (`pelicula`, `serie`, `documental`, `cortometraje`) y género.
- En paralelo, **`OracleService`** obtiene las calificaciones promedio usando la función **`fn_promedio_calificacion`** dentro de una consulta `SELECT` y evalúa la aptitud para el perfil activo mediante **`pkg_gestion_streaming.fn_perfil_apto`**.
- En el frontend, si el usuario entra con un perfil infantil (`es_infantil = '1'`), se ocultan por defecto los títulos restringidos y se bloquea la solicitud de reproducción antes de enviarla si el contenido no es apto (`L`, `TP`, `7+`).
- A nivel de base de datos, al registrar una reproducción (`POST /api/reproducir`), **`sp_registrar_reproduccion`** inserta en `HISTORIAL_REPRODUCCION`, momento en el que **`trg_control_parental`** vuelve a validar con `fn_perfil_apto`; si el contenido no es apto, lanza el error `ORA-20010`, capturado por la excepción definida por el usuario `e_parental` (`PRAGMA EXCEPTION_INIT`).

### 3. Cuenta, planes y límites de perfiles (Oracle)
- En la vista de cuenta (`GET /api/cuenta`), **`OracleService.obtenerEstadoCuenta`** ejecuta la función **`CALCULAR_PRECIO_SUSCRIPCION`** para aplicar descuentos validados (entre 0% y 100%) sobre el plan del usuario.
- El package **`pkg_gestion_streaming`** centraliza la auditoría de perfiles:
  - Expone la función pública **`fn_perfiles_disponibles`** y el procedimiento sobrecargado **`sp_auditar_perfiles`** (una versión para salida por consola y otra con parámetros `OUT` consumida por Java).
  - Encapsula en el `BODY` la función privada **`fn_limite_plan`**, que define el máximo de perfiles por plan (1, 2, 4 o 5) sin exponer esa lógica fuera del package.

### 4. Reportes y analítica (Oracle)
- **KPIs (`GET /api/kpis`):** Combina `fn_total_reproducciones` en Oracle con `contarDisponibles` en MongoDB.
- **Ranking de contenidos (`GET /api/reportes/ranking`):** **`sp_ranking_contenidos`** utiliza un `RECORD` y un `VARRAY(10)` (`t_varray_ranking`) para devolver el top de títulos más vistos mediante un `SYS_REFCURSOR`.
- **Informe jerárquico de cuentas (`GET /api/reportes/cuentas`):** **`sp_informe_cuentas`** recorre tres cursores explícitos con parámetros en tres ciclos `LOOP` anidados (**Plan → Usuarios → Perfiles**).
- **Reporte anual (`GET /api/reportes/anual`):** **`SP_REPORTE_TOP_CONTENIDOS`** genera el resumen estratégico por año usando `DBMS_OUTPUT`.

### 5. Administración del catálogo (MongoDB)
- Desde el panel de administración (`/api/admin/contenidos`), **`MongoService`** ejecuta operaciones `insertOne`, `updateOne` y `deleteOne` directamente sobre la colección `contenidos`, manteniendo la estructura polimórfica de películas y series y su vínculo opcional `id_oracle`.

---

## Puesta en marcha local

1. **Configurar variables de entorno:**
   Copia la plantilla y completa tus credenciales de Oracle y MongoDB:
   ```bash
   cp .env_template .env
   ```
   *(Asegúrate de indicar la ruta absoluta hacia `database/Wallet_streamio` en `ORACLE_TNS_ADMIN`)*.

2. **Ejecutar la aplicación:**
   Desde la raíz del proyecto, inicia backend y frontend con un solo comando:
   ```bash
   ./start.sh
   ```
   - Backend disponible en `http://localhost:8080`
   - Frontend disponible en `http://localhost:5173`
