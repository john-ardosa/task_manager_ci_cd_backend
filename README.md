# 🚀 Task Manager – Docker Development Setup

This project runs a **frontend (Vite)**, **backend (NestJS)**, and **PostgreSQL database** in **Docker** for easy local development.

---

## 📦 What’s Inside

- **frontend** → Runs Vite dev server (hot reload enabled) on **port 3001**
- **api** → Runs NestJS backend in dev mode on **port 3000**
- **db** → PostgreSQL database exposed on **port 5433**

---

## ✅ Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running
- [Node.js 20+](https://nodejs.org) installed **locally** (for editor tools like ESLint/TypeScript autocomplete)

---

## ⚙️ Local Setup

1️⃣ **Clone both repos into sibling folders:**

```bash
/project-root
  ├── task_manager_ci_cd_frontend          # Frontend (Vite)
  ├── task_manager_ci_cd_backend  # Backend (NestJS, docker-compose lives here)
```

2️⃣ **Create `.env.local` files**

- **Frontend: `task_manager/.env.local`**

  ```env
  VITE_API_ENDPOINT=http://api:3000
  ```

- **Backend: `task_manager_ci_cd_backend/.env.local`**

  ```env
  DB_HOST=db
  DB_PORT=5432
  DB_NAME=task_manager_db
  DB_USERNAME=postgres
  DB_PASSWORD=postgres
  DB_SYNC=true # IMPORTANT: false in production
  JWT_SECRET=Secret!
  EXPIRATION_IN_DAYS=8
  ```

3️⃣ **(Optional but recommended) Install local `node_modules` for editor tooling:**

  ```bash
  cd task_manager_ci_cd_frontend && pnpm i
  cd ../task_manager_ci_cd_backend && pnpm i
  ```

This gives you autocompletion, ESLint, and TS type checking locally.
(Docker will still install its own node_modules internally.)

## 🐳 Run Everything in Docker

### 🛑 Stop all containers

  ```bash
  docker-compose down
  ```

### 🧹 Stop & remove everything (including database volume)

  ```bash
  docker-compose down -v
  ```

### 🏗 Rebuild after changing a Dockerfile

  ```bash
  docker-compose up --build
  ```

## 📌 Notes

- Database persistence: Data is stored in the db_data volume and survives restarts.
To reset DB, run docker-compose down -v.
- Hot reload: Both frontend (Vite) and backend (NestJS) watch your code via volume mounts — no need to rebuild for every code change.
- node_modules: Containers have their own node_modules. Your local node_modules is just for IDE support.
