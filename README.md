# Sistema de Gestión de Seguros, Accidentes y Multas — Grupo 4

**Universidad Libre Seccional Pereira** · Facultad de Ingeniería  
**Asignatura:** Programación II — Cliente / Servidor (Semestre 2026-2)  
**Integrantes:** Sophia Villegas, Nicolas Gomez, Cristhian David Marín  

## Requisitos Previos
- **Node.js** v18.x o superior
- **MySQL** v8.x

## Instalación y Ejecución

### 1. Base de Datos MySQL
Ejecutar en MySQL Workbench o consola MySQL:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seeds.sql
```

### 2. Backend (Node.js + Express)
```bash
cd backend
cp .env.example .env
# Editar .env con tus credenciales locales de MySQL
npm install
npm run dev
```
El servidor quedará escuchando en `http://localhost:3001`.

### 3. Frontend (React + Vite + TailwindCSS)
```bash
cd frontend
npm install
npm run dev
```
La aplicación abrirá en `http://localhost:5173`.

## Credenciales de Acceso (Seeds)
- **Administrador:** `sophia.villegas` / `Admin123*`
- **Usuario estándar:** `nicolas.gomez` / `Admin123*`
- **Moderador:** `cristhian.marin` / `Admin123*`
