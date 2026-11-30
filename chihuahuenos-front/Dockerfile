
# Etapa 1: Construcción
FROM node:20-alpine AS builder

WORKDIR /app

# Instalar dependencias
COPY package*.json ./
RUN npm ci

# Copiar el código del frontend
COPY . .

# URL del backend accesible desde el navegador
ARG NEXT_PUBLIC_API_URL=http://localhost:3005
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Compilar Next.js
RUN npm run build


# Etapa 2: Ejecución
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copiar la aplicación compilada y sus dependencias
COPY --from=builder /app ./

EXPOSE 3000

CMD ["npm", "run", "start"]
