# Chihuahueños

Sistema web para la gestión de reservaciones de transporte, desarrollado con una arquitectura de frontend, backend y base de datos PostgreSQL, utilizando Docker Compose para facilitar su instalación y ejecución.

## 📋 Descripción del proyecto

Chihuahuenos es una aplicación web que integra servicios de backend y frontend para gestionar las operaciones relacionadas con viajes y reservaciones.

El proyecto está organizado en tres componentes principales:

- **Frontend:** interfaz web para la interacción con el sistema.
- **Backend:** API REST encargada de la lógica de negocio y el procesamiento de solicitudes.
- **Base de datos:** almacenamiento persistente de la información mediante PostgreSQL.

## 🛠️ Tecnologías utilizadas

| Componente | Tecnología |
|---|---|
| Frontend | Next.js |
| Backend | NestJS |
| Lenguaje | TypeScript |
| Base de datos | PostgreSQL 16 |
| ORM | TypeORM |
| Contenedores | Docker |
| Orquestación | Docker Compose |

## 📁 Estructura del proyecto

```text
Chihuahuenos/
│
├── docker-compose.yml
├── .env.example
├── .gitignore
├── README.md
│
├── chihuahuenos-api/
│   ├── Dockerfile
│   └── ...
│
└── chihuahuenos-front/
    ├── Dockerfile
    └── ...
```

## ⚙️ Requisitos previos

Antes de ejecutar el proyecto, es necesario contar con:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Docker Compose (incluido en Docker Desktop).
- Git.

Se recomienda utilizar Windows 10/11, Linux o macOS con Docker configurado correctamente.

## 🚀 Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/FerMoys/Chihuahuenos
```

Entrar al directorio del proyecto:

```bash
cd Chihuahuenos
```

### 2. Configurar las variables de entorno

Crear una copia del archivo de ejemplo `.env.example` y nombrarla `.env`.

En PowerShell:

```powershell
Copy-Item .env.example .env
```

Editar el archivo `.env` y configurar las variables necesarias:

```env
DATABASE_USER=postgres
DATABASE_PASSWORD=TU_CONTRASENA
DATABASE_NAME=chihuahuenos

JWT_SECRET=TU_CLAVE_SECRETA
JWT_EXPIRES_IN=1d

OBSERVE_APP_KEY=TU_OBSERVE_APP_KEY
OBSERVE_APP_SECRET=TU_OBSERVE_APP_SECRET
```

**Importante:** sustituir los valores de ejemplo por las credenciales correspondientes. El archivo `.env` no debe compartirse ni subirse al repositorio.

### 3. Construir y levantar los servicios

Desde la raíz del proyecto, ejecutar:

```bash
docker compose up --build -d
```

Este comando construye las imágenes y levanta automáticamente los tres servicios:

- PostgreSQL.
- Backend NestJS.
- Frontend Next.js.

Docker Compose también configura la red interna y el volumen persistente de la base de datos.

### 4. Verificar los contenedores

Para comprobar que los servicios están ejecutándose:

```bash
docker compose ps
```

Para consultar los registros de todos los servicios:

```bash
docker compose logs -f
```

Para consultar los registros de un servicio específico:

```bash
docker compose logs -f api
```

También se pueden consultar los registros de `frontend` y `db`.

## 🌐 Acceso a la aplicación

Una vez iniciados correctamente los servicios, se puede acceder mediante las siguientes direcciones:

| Servicio | Dirección |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:3005 |
| Documentación Swagger | http://localhost:3005/api/docs |

## 🗄️ Persistencia de datos

PostgreSQL utiliza un volumen de Docker para conservar la información de la base de datos aunque los contenedores se detengan o se reinicien.

El volumen se administra mediante Docker Compose:

```yaml
volumes:
  pgdata:
```

Esto permite mantener la información almacenada entre ejecuciones del proyecto.

## ⏹️ Detener la aplicación

Para detener los servicios sin eliminar los datos:

```bash
docker compose down
```

Para volver a iniciar los servicios:

```bash
docker compose up -d
```

**Nota:** no utilizar `docker compose down -v` si se desea conservar la información almacenada en PostgreSQL, ya que esa opción elimina los volúmenes asociados.

## 🔐 Seguridad

Para proteger la configuración del proyecto:

- No subir archivos `.env`.
- No publicar contraseñas ni claves JWT.
- No subir respaldos de bases de datos con información sensible.
- Utilizar `.env.example` para documentar las variables necesarias.
- Mantener las credenciales fuera del control de versiones.

## 👩‍💻 Desarrollo

El proyecto utiliza Docker Compose para centralizar la configuración y ejecución de sus componentes.

Los servicios se construyen a partir de sus respectivos Dockerfiles, permitiendo levantar la aplicación completa desde un único archivo de configuración.

---

**Chihuahuenos**  
Proyecto de desarrollo de software.
