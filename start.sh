#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

if [[ -f "$ROOT_DIR/.env" ]]; then
  echo "[streamio] Cargando variables desde .env..."
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
  set +a
else
  echo "[streamio] AVISO: No se encontro .env. Copia .env_template a .env y configura tus credenciales."
fi

if [[ ! -d "$FRONTEND_DIR/node_modules" ]]; then
  echo "[streamio] Instalando dependencias del frontend (npm install)..."
  (cd "$FRONTEND_DIR" && npm install)
fi

BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  echo ""
  echo "[streamio] Deteniendo servicios..."
  [[ -n "$FRONTEND_PID" ]] && kill "$FRONTEND_PID" 2>/dev/null || true
  [[ -n "$BACKEND_PID" ]] && kill "$BACKEND_PID" 2>/dev/null || true
  wait 2>/dev/null || true
  echo "[streamio] Servicios detenidos."
}

trap cleanup INT TERM EXIT

echo "[streamio] Levantando Backend (Spring Boot) en puerto ${SERVER_PORT:-8080}..."
(cd "$BACKEND_DIR" && chmod +x ./mvnw && ./mvnw spring-boot:run) &
BACKEND_PID=$!

echo "[streamio] Levantando Frontend (Vite + React)..."
(cd "$FRONTEND_DIR" && npm run dev) &
FRONTEND_PID=$!

echo "[streamio] Presiona Ctrl+C para detener ambos servicios."
wait "$BACKEND_PID" "$FRONTEND_PID"
