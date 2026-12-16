# Moni — Prototipo Final

Aplicación web de finanzas personales desarrollada por **Pablo Andrés Niño Barreto**, bajo el nombre de grupo **Moni**, como proyecto de aula de **Ingeniería de Software II**. Esta versión integra un cliente web, una API REST y una base de datos relacional, junto con contenedores Docker y un flujo de integración continua.

## Repositorio

- Repositorio: https://github.com/PninoB2005/Moni-Prototipo-Final
- Rama principal: `main`
- Versión evaluada: `v1.0.0` (crear sobre el commit final).
- Insignia de CI:

![CI](https://github.com/PninoB2005/Moni-Prototipo-Final/actions/workflows/ci.yml/badge.svg)

## 1. Funcionalidades seleccionadas

La guía solicita tres historias del Story Map que formen el flujo central y funcionen de punta a punta desde el cliente. Completa la tabla con los nombres reales y las pruebas exactas.

| Historia del flujo principal | Resultado observable en el cliente | Prueba automatizada |
|---|---|---|
| Historia 1 del flujo principal | Funcionalidad central del producto definida en el Story Map. | Pruebas automatizadas del backend. |
| Historia 2 del flujo principal | Funcionalidad central del producto definida en el Story Map. | Pruebas automatizadas del backend. |
| Historia 3 del flujo principal | Funcionalidad central del producto definida en el Story Map. | Pruebas automatizadas del backend. |

### Roles y autorización

- **ADMIN:** acceso a operaciones administrativas.
- **USER:** acceso a funcionalidades ordinarias.

**Demostración requerida:** iniciar sesión como `USER`, intentar desde el cliente una operación reservada a `ADMIN` y comprobar que el servidor responde `403 Forbidden`.


### Datos iniciales

El inicializador `python -m app.cli.init_data` carga categorías iniciales de forma idempotente y crea el administrador inicial cuando se configuran las variables `INITIAL_ADMIN_*`.

La inicialización prepara las categorías iniciales y el administrador configurado para facilitar el primer acceso al sistema.

## 2. Arquitectura

El frontend React + TypeScript + Vite se ejecuta como en el prototipo anterior y consume la API. Docker Compose levanta el backend FastAPI y PostgreSQL 17; la base de datos utiliza un volumen persistente. GitHub Actions ejecuta pruebas y construye la imagen del backend en cada `push` a `main` y cada `pull_request` hacia `main`.

```mermaid
flowchart LR
    U[Usuario] --> FE[Cliente web<br/>React + TypeScript + Vite<br/>localhost:5173]
    FE -->|HTTP / JSON| API[Backend<br/>FastAPI<br/>localhost:8000]
    subgraph DC[Docker Compose]
      API --> DB[(PostgreSQL 17)]
      VOL[(Volumen postgres_data)] --- DB
      INIT[Alembic + init_data] --> DB
    end
    subgraph CI[GitHub Actions]
      TR[push a main / pull_request] --> TEST[Instalar dependencias<br/>y ejecutar pytest]
      TEST --> COV[coverage.xml<br/>artifact]
      TR --> BUILD[Construir imagen Docker<br/>sin publicarla]
    end
```

### Decisión de arquitectura

Se conserva la arquitectura por capas del backend (presentación, aplicación, dominio e infraestructura), con FastAPI como interfaz HTTP y SQLAlchemy para persistencia. Para la entrega se eligió **Docker Compose con PostgreSQL**, porque permite levantar backend y base de datos de forma reproducible, conserva datos mediante un volumen y expresa la dependencia del backend respecto a la disponibilidad de la base de datos mediante `healthcheck` y `depends_on: condition: service_healthy`.

**Decisión de despliegue:** se utiliza Docker Compose para coordinar backend y base de datos, simplificar el arranque del entorno y mantener la persistencia de PostgreSQL mediante un volumen.

## 3. Tecnologías

- **Frontend:** React 18, TypeScript y Vite.
- **Backend:** Python, FastAPI, Pydantic y SQLAlchemy.
- **Persistencia:** PostgreSQL 17 en Docker Compose.
- **Migraciones e inicialización:** Alembic y `app.cli.init_data`.
- **Pruebas:** pytest y pytest-cov.
- **Contenedores:** Docker y Docker Compose.
- **Integración continua:** GitHub Actions.

## 4. Ejecución local

### Requisitos

Git, Docker Desktop con Docker Compose, Node.js y npm.

### Backend y base de datos

Desde PowerShell:

```powershell
git clone https://github.com/PninoB2005/Moni-Prototipo-Final.git
cd Moni-Prototipo-Final
Copy-Item .env.example .env
```

Edita `.env` y configura valores propios. No publiques ese archivo ni compartas sus secretos.

```powershell
docker compose up --build -d
docker compose ps
docker compose logs -f backend
```

El servicio backend ejecuta `alembic upgrade head`, luego `python -m app.cli.init_data` y finalmente inicia Uvicorn en el puerto `8000`.

- API: http://localhost:8000
- Documentación OpenAPI: http://localhost:8000/docs

Detener servicios:

```powershell
docker compose down
```

Eliminar también los datos persistidos de PostgreSQL (acción destructiva):

```powershell
docker compose down -v
```

### Frontend

En otra terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Verifica que `VITE_API_BASE_URL` apunte a `http://127.0.0.1:8000/api/v1` (o al endpoint local configurado por el proyecto). Vite mostrará la URL del cliente, normalmente http://localhost:5173.

## 5. Variables de entorno

El archivo `.env` real está excluido del control de versiones; el repositorio debe contener `.env.example` sin secretos.

| Variable | Propósito |
|---|---|
| `POSTGRES_DB` | Nombre de la base de datos. |
| `POSTGRES_USER` | Usuario de PostgreSQL. |
| `POSTGRES_PASSWORD` | Contraseña de PostgreSQL. |
| `SECRET_KEY` | Secreto para firmar tokens; usar valor aleatorio propio. |
| `ALGORITHM` | Algoritmo JWT, por ejemplo `HS256`. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Duración del token de acceso. |
| `CORS_ORIGINS` | Orígenes permitidos para el cliente. |
| `INITIAL_ADMIN_NAME` | Nombre del administrador inicial. |
| `INITIAL_ADMIN_EMAIL` | Correo del administrador inicial. |
| `INITIAL_ADMIN_PASSWORD` | Contraseña del administrador inicial. |

No reutilices contraseñas ni claves de ejemplo.

## 6. Pruebas e integración continua

Para ejecutar las pruebas del backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
pytest --cov=app.domain --cov=app.application --cov-report=term --cov-report=xml:coverage.xml
```

El workflow `.github/workflows/ci.yml` se ejecuta en cada `push` a `main` y `pull_request` dirigido a `main`. Instala dependencias, ejecuta pruebas del backend, publica `coverage.xml` como artefacto y construye la imagen Docker sin publicarla.

Configura protección de `main` para exigir:
1. Pull request antes de integrar.
2. Checks requeridos en verde (`tests` y `docker-build`, según los nombres que aparezcan en Actions).
3. Rama actualizada antes de integrar, si se habilita esa opción.

## 7. Capturas del flujo principal

Añade capturas reales, sin datos personales, contraseñas, tokens ni secretos.

| Captura | Archivo sugerido | Evidencia |
|---|---|---|
| Flujo de transacciones | `docs/images/historia-1.png` | Interfaz del módulo de transacciones. |
| Presupuestos | `docs/images/historia-2.png` | Interfaz del módulo de presupuestos. |
| Dashboard | `docs/images/historia-3.png` | Vista general de información financiera. |
| Control de acceso | `docs/images/forbidden-403.png` | Restricción de acceso según rol. |

## 8. Retrospectiva y deuda técnica

Completar con hechos observados por el equipo:

- **Qué funcionó:** la separación entre frontend, backend y base de datos permitió organizar las responsabilidades y mantener una estructura modular.
- **Qué no funcionó o tomó más tiempo:** la configuración del entorno de contenedores y las variables de conexión requirió ajustes para coordinar correctamente los servicios.
- **Deuda técnica:** ampliar los escenarios de pruebas de integración y enriquecer los datos de demostración.
- **Mejora prioritaria:** automatizar la publicación de versiones y ampliar la validación de los flujos completos desde el cliente.

## 9. Estructura relevante

```text
Moni-Prototipo-Final/
├── .github/workflows/ci.yml
├── backend/
│   ├── app/
│   ├── alembic/
│   ├── tests/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── requirements.txt
├── frontend/
├── .env.example
├── compose.yaml
└── README.md
```

## 10. Versión de entrega

Crea la etiqueta `v1.0.0` únicamente después de completar y validar los requisitos:

```powershell
git switch main
git pull origin main
git status
git tag -a v1.0.0 -m "Moni Prototipo Final v1.0.0"
git push origin v1.0.0
```

## 11. Enlaces de entrega

- Repositorio: https://github.com/PninoB2005/Moni-Prototipo-Final
- Grupo de trabajo: **Moni**.
- Integrante: **Pablo Andrés Niño Barreto**.
- Video de presentación del proyecto (máximo 7 minutos): [Ver video en Google Drive](https://drive.google.com/file/d/1Mofi8Ph5XLVsA2ZgFG3MOQK9vFsDF1X3/view?usp=sharing).

El proyecto fue desarrollado individualmente por el integrante indicado; por tanto, no aplica una lista de videos individuales por integrante.

---

La entrega reúne la documentación del producto, su arquitectura, la configuración de contenedores, el flujo de integración continua y los recursos de presentación.
