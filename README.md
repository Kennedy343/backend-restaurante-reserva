# 🍽️ NestJS Restaurant Reservation Backend API

API backend completa para la **gestión de reservas de un restaurante**, construida con **NestJS (TypeScript)**.  
Incluye base de datos **PostgreSQL** con **TypeORM**, autenticación **JWT** y control de acceso basado en roles con **CASL**.

---

## 📋 Requisitos Previos

Asegúrate de tener instalados los siguientes componentes:

- **Node.js** (v18 o superior)
- **npm**
- **PostgreSQL** (servidor en ejecución)
- **Visual Studio Code** con la extensión **REST Client** (para ejecutar archivos `.http`)

---

## 🚀 1. Instalación y Configuración

### 🧩 1.1. Clonar el Repositorio e Instalar Dependencias

```bash
# Clona el proyecto (reemplaza la URL con la real)
git clone https://github.com/usuario/api-reservas.git
cd api-reservas

# Instala las dependencias
npm install
```

---

### 🗄️ 1.2. Configurar la Base de Datos

1. Crea una base de datos vacía en PostgreSQL (por ejemplo: `reservas_db`).
2. En la raíz del proyecto, crea un archivo **.env** con las siguientes variables:

```bash
# Configuración de PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_password
DB_NAME=reservas_db

# Secreto para la firma de JWT (usa una frase segura)
JWT_SECRET=MiFraseSecretaSuperDificilDeAdivinar123456
```

---

### ▶️ 1.3. Iniciar el Servidor

Ejecuta el siguiente comando en modo desarrollo:

```bash
npm run start:dev
```

---

## 🔒 2. Orden de Ejecución y Pruebas (`.http`)

El orden de ejecución es **crítico** para garantizar la seguridad y la integridad de los datos.  
Ejecuta los archivos `.http` en el siguiente orden utilizando **REST Client**:

---

### 🧍‍♂️ A. Preparación y Datos Base

| Archivo | Ruta | Propósito |
|----------|------|-----------|
| `test-usuarios.http` | `POST /usuarios` | **CRÍTICO:** crea los usuarios `ADMIN` y `STAFF` con contraseñas encriptadas. |
| `test-cliente.http` | `POST /clientes` | Crea clientes para asociar a las reservas. |
| `test-endpoints-mesa.http` | `POST /mesas` | Crea mesas con capacidad y ubicación. |
| `test-config-auth.http` | `GET /configuracion` | Crea la configuración por defecto (horarios). |

---

### 🔑 B. Autenticación y Autorización (JWT / CASL)

| Archivo | Ruta | Descripción |
|----------|------|-------------|
| `test-auth.http` | `POST /auth/login` | Inicia sesión como `ADMIN` y `STAFF`. Copia los tokens en las variables `@adminToken` y `@staffToken`. |
| `test-config-auth.http` | `GET /configuracion` | Prueba la seguridad:<br>1️⃣ Sin token → 401 Unauthorized.<br>2️⃣ Token STAFF → 403 Forbidden.<br>3️⃣ Token ADMIN → 200 OK. |

---

### 📅 C. Lógica de Negocio y Consultas

| Archivo | Ruta | Propósito | Notas |
|----------|------|-----------|-------|
| `test-reserva.http` | `POST /reservas` | Crea reservas. | Prueba validaciones de capacidad y doble reserva. |
| `test-horarios.http` | `POST /reservas` | Verifica la lógica de horarios. | Intenta reservar fuera del horario permitido (debe dar 400 Bad Request). |
| `test-consultas.http` | `GET /consultas/...` | Prueba disponibilidad de mesas y historial de clientes. | Requiere un token válido. |

---

## 🧠 Tecnologías Clave

- **NestJS** — Framework modular para Node.js.
- **TypeORM** — ORM para bases de datos relacionales.
- **PostgreSQL** — Base de datos relacional.
- **JWT (JSON Web Token)** — Autenticación segura.
- **CASL** — Control de acceso basado en roles y habilidades.

---


