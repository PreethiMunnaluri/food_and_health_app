# Stage 1: Build React App
FROM node:20-alpine AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Flask App
FROM python:3.11-slim
WORKDIR /app

# Copy requirements and install
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy Flask backend
COPY backend/ ./backend

# Copy built React app from Stage 1
COPY --from=build /app/frontend/dist /app/frontend/dist

# Expose port (Cloud Run sets PORT env var)
ENV PORT 8080
EXPOSE 8080

# Run the app via waitress
WORKDIR /app/backend
CMD ["python", "app.py"]
