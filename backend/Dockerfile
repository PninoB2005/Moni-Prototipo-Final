
# ==========================================
# ETAPA 1: CONSTRUCCIÓN DE DEPENDENCIAS
# ==========================================
FROM python:3.12-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /build

COPY requirements.txt .

RUN pip install --no-cache-dir --prefix=/install -r requirements.txt


# ==========================================
# ETAPA 2: IMAGEN DE EJECUCIÓN
# ==========================================
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app

WORKDIR /app

# Copiar dependencias de la etapa anterior
COPY --from=builder /install /usr/local

# Copiar aplicación y migraciones
COPY app/ ./app/
COPY alembic/ ./alembic/
COPY alembic.ini .

# Crear usuario sin privilegios
RUN groupadd --system moni && \
    useradd --system --gid moni --home-dir /app moni && \
    chown -R moni:moni /app

USER moni

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
