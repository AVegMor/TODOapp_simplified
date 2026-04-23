# TODO App (Spring Boot + PostgreSQL)

Aplicacion simple para gestionar tareas: listar, crear, marcar completada/incompleta y eliminar.

## Stack
- Java 21
- Spring Boot
- Maven
- PostgreSQL
- Bootstrap 5 (via CDN, frontend estatico minimal)
- Docker / Docker Compose
- GitHub Actions
- Kubernetes YAML simple

## Estructura
- `src/main/java`: API y logica de negocio
- `src/main/resources/static`: frontend HTML/JS (opcional)
- `src/main/resources/db`: `schema.sql` y seed opcional
- `k8s/`: manifiestos Kubernetes
- `.github/workflows/ci.yml`: pipeline CI/CD

## Variables de entorno
- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `SERVER_PORT`
- `SPRING_PROFILES_ACTIVE` (opcional: `api` para desactivar el front estatico)

## Uso local con Docker Compose

Modo por defecto (API + frontend):
```bash
docker compose up --build
```
Abrir [http://localhost:8080](http://localhost:8080) en el navegador.

Modo "solo backend" (sin frontend, ideal para Postman / curl):
```bash
SPRING_PROFILES_ACTIVE=api docker compose up --build
```
En este modo `/` devuelve 404 y solo responden los endpoints de la API.

## Endpoints de la API

Base: `http://localhost:8080`

| Metodo | Ruta              | Body                         | Respuesta                 |
|--------|-------------------|------------------------------|---------------------------|
| GET    | `/health`         | -                            | `{"status":"ok"}`         |
| GET    | `/api/tasks`      | -                            | `[Task, ...]`             |
| POST   | `/api/tasks`      | `{"title":"..."}`            | `201 Created` + `Task`    |
| PATCH  | `/api/tasks/{id}` | `{"completed":true\|false}`  | `200 OK` + `Task`         |
| DELETE | `/api/tasks/{id}` | -                            | `204 No Content`          |

Formato de `Task`:
```json
{
  "id": 1,
  "title": "Aprender Spring Boot",
  "completed": false,
  "createdAt": "2026-04-22T10:15:30Z"
}
```

### Ejemplos con curl
```bash
curl http://localhost:8080/api/tasks

curl -X POST http://localhost:8080/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Mi primera tarea"}'

curl -X PATCH http://localhost:8080/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

curl -X DELETE http://localhost:8080/api/tasks/1 -i
```

### Uso con Postman
1. Importar una coleccion nueva con las 5 llamadas de la tabla.
2. Variable de entorno `baseUrl = http://localhost:8080`.
3. Para POST/PATCH, pestana **Body -> raw -> JSON**.

## Tests con Maven
```bash
mvn test
```

## Build Docker
```bash
docker build -t your-dockerhub-user/todoapp_simplified:latest .
```

## GitHub Actions y Docker Hub
- En PR: tests Maven + build Docker (sin push).
- En push: tests Maven + build Docker.
- Solo en `main`: login y push a Docker Hub (`latest` + SHA corto).

Secrets requeridos en GitHub:
- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`

## Kubernetes en otro PC
1. Ajustar imagen en `k8s/deployment.yaml`.
2. Revisar `k8s/configmap.yaml` (por defecto usa `postgres` dentro del cluster).
3. Editar `k8s/secret.example.yaml` con tus credenciales.
4. Aplicar manifiestos:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.example.yaml
kubectl apply -f k8s/postgres-pvc.yaml
kubectl apply -f k8s/postgres-deployment.yaml
kubectl apply -f k8s/postgres-service.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/ingress.yaml
```

Verificar:
```bash
kubectl get pods -n todoapp
kubectl get svc -n todoapp
kubectl logs -n todoapp deploy/postgres
kubectl logs -n todoapp deploy/todoapp
```
