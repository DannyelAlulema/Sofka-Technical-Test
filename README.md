# 🏦 Sofka Technical Test - Banking Microservices Platform

<div align="center">

![Java](https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2-green?style=for-the-badge&logo=spring)
![NestJS](https://img.shields.io/badge/NestJS-11-red?style=for-the-badge&logo=nestjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.12-FF6600?style=for-the-badge&logo=rabbitmq)

**Autor:** Dannyel Alulema  
**Fecha:** Enero 2025  
**Nivel:** Senior  

</div>

---

## 📋 Resumen Ejecutivo

Solución enterprise-grade de microservicios bancarios construida con **Arquitectura Hexagonal** (Ports & Adapters), comunicación asíncrona vía **RabbitMQ**, y un **API Gateway** con patrón **Circuit Breaker** para máxima resiliencia.

### Características Principales
- ✅ **2 Microservicios** separados por dominio (Customer + Account)
- ✅ **API Gateway** como punto único de entrada con Circuit Breaker
- ✅ **Arquitectura Hexagonal** en los 3 proyectos
- ✅ **26+ archivos de tests** (unitarios, integración, property-based)
- ✅ **Comunicación asíncrona** con RabbitMQ
- ✅ **Documentación completa** con Swagger/OpenAPI
- ✅ **Despliegue Docker** con orquestación y health checks

---

## ✅ Cumplimiento de Requisitos

| ID | Funcionalidad | Estado | Implementación |
|----|---------------|:------:|----------------|
| **F1** | CRUD (Cliente, Cuenta, Movimiento) | ✅ | Controllers REST en ambos microservicios |
| **F2** | Registro de movimientos con actualización de saldo | ✅ | `MovementUseCase.java` con Strategy Pattern |
| **F3** | Mensaje "Saldo no disponible" | ✅ | `InsufficientBalanceException.java` |
| **F4** | Reporte Estado de Cuenta por fechas | ✅ | `ReportController.java` → `/reportes` |
| **F5** | Pruebas Unitarias (dominio Cliente) | ✅ | Tests en `customer/` + `account/` + `api-gateway/` |
| **F6** | Pruebas de Integración | ✅ | 6 archivos E2E en `api-gateway/test/` |
| **F7** | Despliegue en Docker | ✅ | `docker-compose.yml` con 5 servicios |

### Requisitos Senior Adicionales
| Requisito | Estado | Evidencia |
|-----------|:------:|-----------|
| 2 microservicios separados | ✅ | `customer/` (8081) + `account/` (8082) |
| Comunicación asíncrona | ✅ | RabbitMQ con eventos `customerCreated/Updated/Deleted` |
| Rendimiento | ✅ | Connection pooling, async processing |
| Escalabilidad | ✅ | Stateless design, Docker orchestration |
| Resiliencia | ✅ | Circuit Breaker, Health Checks, Graceful degradation |

---

## 🏗️ Arquitectura

### Diagrama C4 - Nivel Contenedor

![Diagrama C4 Contenedores](C4-Contenedores.png)

### Diagrama C4 - Contexto del Sistema

![Diagrama C4 Contexto](C4-Contexto.png)

### Arquitectura Hexagonal (Ports & Adapters)

Cada microservicio implementa una **Arquitectura Hexagonal** con tres capas claramente separadas:

```
┌─────────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE LAYER                         │
│  ┌─────────────────┐                    ┌─────────────────────┐ │
│  │  REST Controllers│                    │  JPA Repositories   │ │
│  │  (Driving Adapter)│                   │  (Driven Adapter)   │ │
│  └────────┬─────────┘                    └──────────┬──────────┘ │
│           │                                         │            │
│           ▼                                         ▼            │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    APPLICATION LAYER                         ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  ││
│  │  │  Use Cases  │  │    DTOs     │  │  MapStruct Mappers  │  ││
│  │  └──────┬──────┘  └─────────────┘  └─────────────────────┘  ││
│  │         │                                                    ││
│  │         ▼                                                    ││
│  │  ┌─────────────────────────────────────────────────────────┐││
│  │  │                     DOMAIN LAYER                         │││
│  │  │  ┌──────────┐  ┌────────────┐  ┌───────────────────┐    │││
│  │  │  │  Models  │  │   Ports    │  │ Domain Exceptions │    │││
│  │  │  └──────────┘  └────────────┘  └───────────────────┘    │││
│  │  └─────────────────────────────────────────────────────────┘││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

#### Estructura de Carpetas (Ejemplo: Customer Service)

```
customer/src/main/java/com/sofka/customer/
├── domain/                          # 🎯 NÚCLEO - Sin dependencias externas
│   ├── model/
│   │   ├── Customer.java            # Entidad de dominio
│   │   └── Person.java              # Entidad base (herencia)
│   ├── port/
│   │   ├── in/                      # Puertos de entrada (casos de uso)
│   │   │   └── CustomerServicePort.java
│   │   └── out/                     # Puertos de salida (repositorios, eventos)
│   │       ├── CustomerRepositoryPort.java
│   │       └── CustomerEventPublisherPort.java
│   └── exception/
│       ├── CustomerNotFoundException.java
│       ├── DuplicateIdentificationException.java
│       └── InvalidCustomerDataException.java
│
├── application/                     # 📋 CASOS DE USO
│   ├── usecase/
│   │   └── CustomerUseCase.java     # Implementa CustomerServicePort
│   ├── dto/
│   │   ├── CreateCustomerCommand.java
│   │   ├── UpdateCustomerCommand.java
│   │   └── CustomerResponse.java
│   └── mapper/
│       └── CustomerMapper.java      # MapStruct
│
└── infrastructure/                  # 🔧 ADAPTADORES
    ├── adapter/
    │   ├── in/rest/
    │   │   ├── CustomerController.java      # Driving adapter
    │   │   └── GlobalExceptionHandler.java
    │   └── out/
    │       ├── persistence/
    │       │   ├── CustomerRepositoryAdapter.java  # Driven adapter
    │       │   ├── CustomerJpaRepository.java
    │       │   └── entity/
    │       │       ├── CustomerJpaEntity.java
    │       │       └── PersonJpaEntity.java
    │       └── messaging/
    │           └── CustomerEventPublisherAdapter.java
    └── config/
        ├── BeanConfiguration.java
        └── OpenApiConfig.java
```

---

## 🌟 Valores Agregados

### 1. 🚪 API Gateway (NestJS)

> **Valor agregado completo**: Punto único de entrada que abstrae la complejidad de los microservicios.

**Ubicación:** `api-gateway/`

**Características implementadas:**
- ✅ Enrutamiento inteligente a microservicios
- ✅ Circuit Breaker para resiliencia
- ✅ Bounded Contexts (separación por dominio)
- ✅ Health checks con estado de servicios downstream
- ✅ Logging centralizado con tiempos de respuesta
- ✅ Manejo global de excepciones
- ✅ Validación con class-validator
- ✅ Documentación Swagger/OpenAPI

```typescript
// api-gateway/src/main.ts
SwaggerModule.setup('api/docs', app, document);
```

**Bounded Contexts en el Gateway:**
```
api-gateway/src/
├── customer/                    # 👤 Bounded Context: Clientes
│   ├── domain/ports/
│   ├── application/
│   └── infrastructure/
│       ├── controllers/
│       ├── adapters/
│       └── dto/
│
├── account/                     # 💰 Bounded Context: Cuentas
│   ├── domain/ports/
│   ├── application/
│   └── infrastructure/
│       ├── controllers/
│       ├── adapters/
│       └── dto/
│
└── shared/                      # 🔄 Cross-cutting concerns
    ├── circuit-breaker/
    ├── filters/
    ├── interceptors/
    ├── health/
    └── logging/
```

---

### 2. 🔌 Circuit Breaker Pattern

> **Valor agregado de resiliencia**: Previene fallos en cascada cuando un servicio downstream no responde.

**Ubicación:** `api-gateway/src/shared/circuit-breaker/`

**Implementación propia desde cero** (sin librerías externas como Hystrix):

```
circuit-breaker/
├── domain/
│   ├── models/
│   │   ├── circuit-state.enum.ts        # CLOSED, OPEN, HALF_OPEN
│   │   └── circuit-breaker-config.model.ts
│   └── ports/
│       └── circuit-breaker.port.ts      # Interface del puerto
└── infrastructure/
    └── adapters/
        └── circuit-breaker.adapter.ts   # Implementación
```

**Estados del Circuit Breaker:**

```
    ┌──────────────────────────────────────────────────────┐
    │                                                      │
    ▼                                                      │
┌────────┐    failure threshold    ┌────────┐    timeout   │
│ CLOSED │ ──────────────────────► │  OPEN  │ ───────────►│
└────────┘                         └────────┘              │
    ▲                                   │                  │
    │                                   ▼                  │
    │   success threshold         ┌───────────┐           │
    └─────────────────────────────│ HALF_OPEN │───────────┘
                                  └───────────┘    failure
```

**Configuración (variables de entorno):**
```yaml
CIRCUIT_BREAKER_FAILURE_THRESHOLD: 5    # Fallos antes de abrir
CIRCUIT_BREAKER_SUCCESS_THRESHOLD: 2    # Éxitos para cerrar
CIRCUIT_BREAKER_TIMEOUT: 60000          # Tiempo en OPEN (ms)
CIRCUIT_BREAKER_RESET_TIMEOUT: 30000    # Tiempo para probar (ms)
```

**Uso en adaptadores HTTP:**
```typescript
// api-gateway/src/account/infrastructure/adapters/http-account-service.adapter.ts
async getAllAccounts(): Promise<AccountResponse[]> {
  return this.circuitBreaker.execute('account-service', async () => {
    const response = await firstValueFrom(
      this.httpService.get<AccountResponse[]>(`${this.baseUrl}/cuentas`),
    );
    return response.data;
  });
}
```

---

### 3. 🎨 Patrones de Diseño Implementados

| Patrón | Ubicación | Propósito |
|--------|-----------|-----------|
| **Strategy** | `account/.../domain/service/strategy/` | Diferentes algoritmos para depósitos y retiros |
| **Repository** | `*/port/out/*RepositoryPort.java` | Abstracción de acceso a datos |
| **Adapter** | `*/infrastructure/adapter/` | Traducción entre interfaces |
| **Port & Adapters** | Estructura de carpetas | Arquitectura Hexagonal |
| **Builder** | DTOs con `@Builder` (Lombok) | Construcción flexible de objetos |
| **Factory** | `Movement.createDeposit/Withdrawal()` | Encapsular creación de objetos |
| **Circuit Breaker** | `api-gateway/src/shared/circuit-breaker/` | Resiliencia ante fallos |
| **Interceptor** | `logging.interceptor.ts` | Cross-cutting concerns |
| **Filter** | `http-exception.filter.ts` | Manejo global de excepciones |

#### Strategy Pattern - Movimientos

**Ubicación:** `account/src/main/java/com/sofka/account/domain/service/strategy/`

```java
// MovementStrategy.java (Interface)
public interface MovementStrategy {
    BigDecimal calculate(BigDecimal currentBalance, BigDecimal amount);
    void validate(BigDecimal currentBalance, BigDecimal amount);
}

// DepositStrategy.java
@Component
public class DepositStrategy implements MovementStrategy {
    @Override
    public BigDecimal calculate(BigDecimal currentBalance, BigDecimal amount) {
        return currentBalance.add(amount);
    }
}

// WithdrawalStrategy.java  
@Component
public class WithdrawalStrategy implements MovementStrategy {
    @Override
    public void validate(BigDecimal currentBalance, BigDecimal amount) {
        if (currentBalance.compareTo(amount) < 0) {
            throw new InsufficientBalanceException("Saldo no disponible");
        }
    }
}
```

---

### 4. 📨 Comunicación Asíncrona (RabbitMQ)

> **Valor agregado de desacoplamiento**: Los microservicios se comunican mediante eventos sin dependencia directa.

**Configuración:**
```yaml
Exchange: customer.exchange (topic)
Queue: customer.queue
Routing Key: customer.routing.key
```

**Eventos publicados:**
- `customerCreated` - Cuando se crea un cliente
- `customerUpdated` - Cuando se actualiza un cliente
- `customerDeleted` - Cuando se elimina un cliente

**Publisher (Customer Service):**
```
customer/src/main/java/com/sofka/customer/infrastructure/adapter/out/messaging/
└── CustomerEventPublisherAdapter.java
```

**Consumer (Account Service):**
```
account/src/main/java/com/sofka/account/infrastructure/adapter/in/messaging/
└── CustomerEventListener.java
```

---

### 5. 🧪 Testing Extensivo

#### Resumen de Cobertura

| Proyecto | Tipo | Archivos | Comando |
|----------|------|:--------:|---------|
| Customer Service | Unit | 1 | `cd customer && ./mvnw test` |
| Account Service | Unit | 2 | `cd account && ./mvnw test` |
| API Gateway | Unit | 20 | `cd api-gateway && npm test` |
| API Gateway | E2E/Integration | 6 | `cd api-gateway && npm run test:e2e` |

#### Tests del API Gateway (26 archivos)

**Unit Tests (src/\*\*/\*.spec.ts):**
```
├── account/
│   ├── application/account.use-cases.spec.ts
│   └── infrastructure/
│       ├── adapters/http-account-service.adapter.spec.ts
│       └── controllers/
│           ├── account.controller.spec.ts
│           ├── movement.controller.spec.ts
│           └── report.controller.spec.ts
├── customer/
│   ├── application/customer.use-cases.spec.ts
│   └── infrastructure/
│       ├── adapters/http-customer-service.adapter.spec.ts
│       ├── adapters/http-customer-service.property.spec.ts  # Property-based
│       └── controllers/customer.controller.spec.ts
└── shared/
    ├── circuit-breaker/
    │   └── infrastructure/adapters/
    │       ├── circuit-breaker.adapter.spec.ts
    │       └── circuit-breaker.property.spec.ts  # Property-based
    ├── filters/
    │   ├── http-exception.filter.spec.ts
    │   └── http-exception.property.spec.ts  # Property-based
    ├── health/
    │   ├── health.controller.spec.ts
    │   └── health.controller.property.spec.ts  # Property-based
    ├── interceptors/
    │   ├── logging.interceptor.spec.ts
    │   └── logging.interceptor.property.spec.ts  # Property-based
    └── logging/
        └── infrastructure/adapters/logger.adapter.spec.ts
```

**Integration/E2E Tests (test/\*.e2e-spec.ts):**
```
test/
├── customer.e2e-spec.ts      # Tests de integración de clientes
├── account.e2e-spec.ts       # Tests de integración de cuentas
├── movement.e2e-spec.ts      # Tests de integración de movimientos
├── report.e2e-spec.ts        # Tests de integración de reportes
├── health.e2e-spec.ts        # Tests de health checks
├── circuit-breaker.e2e-spec.ts  # Tests del circuit breaker
├── jest-e2e.json             # Configuración Jest E2E
└── test-utils.ts             # Utilidades de testing
```

**Property-Based Testing (fast-check):**
Los archivos `*.property.spec.ts` usan la librería `fast-check` para generar casos de prueba automáticamente.

#### Resultados de Tests

**Customer Service:**
![Customer Test Results](customer-test-result.png)

**Account Service:**
![Account Test Results](account-test-result.png)

**API Gateway:**
![API Gateway Test Results](api-gateway-test-result.png)

---

### 6. 📚 Documentación API (Swagger/OpenAPI)

| Servicio | URL Swagger |
|----------|-------------|
| **API Gateway** | http://localhost:3000/api/docs |
| **Customer Service** | http://localhost:8081/swagger-ui.html |
| **Account Service** | http://localhost:8082/swagger-ui.html |

#### Screenshots

**API Gateway Swagger:**
![API Gateway Swagger](api-gateway-swagger.png)

**Customer Service Swagger:**
![Customer Swagger](customer-swagger.png)

**Account Service Swagger:**
![Account Swagger](account-swagger.png)

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Versión |
|------|------------|---------|
| **Backend Services** | Java + Spring Boot | 21 / 3.2 |
| **API Gateway** | NestJS + TypeScript | 11 / 5.7 |
| **Base de Datos** | MySQL | 8.0 |
| **Message Broker** | RabbitMQ | 3.12 |
| **Containerización** | Docker + Docker Compose | Latest |
| **Testing** | JUnit 5 / Jest + Supertest | 5 / 30 |
| **Documentación** | Swagger/OpenAPI | 3.0 |
| **Mapping** | MapStruct | 1.5 |
| **Build Tools** | Maven / npm | 3.9 / 10 |

---

## 🚀 Cómo Ejecutar

### Opción 1: Docker Compose (Recomendado)

```bash
# Clonar el repositorio
git clone <repository-url>
cd Sofka-Technical-Test

# Iniciar todos los servicios
docker-compose up -d

# Verificar que todos los servicios estén healthy
docker-compose ps
```

**Resultado esperado:**

![Docker Execution](docker-execution.png)

### Opción 2: Ejecución Local

```bash
# 1. Iniciar infraestructura (MySQL + RabbitMQ)
docker-compose up -d mysql rabbitmq

# 2. Esperar a que MySQL esté listo (30 segundos aprox)
sleep 30

# 3. Iniciar Customer Service (Terminal 1)
cd customer
./mvnw spring-boot:run

# 4. Iniciar Account Service (Terminal 2)
cd account
./mvnw spring-boot:run

# 5. Iniciar API Gateway (Terminal 3)
cd api-gateway
npm install
npm run start:dev
```

### Verificar Servicios

| Servicio | Health Check URL |
|----------|------------------|
| API Gateway | http://localhost:3000/health |
| Customer Service | http://localhost:8081/actuator/health |
| Account Service | http://localhost:8082/actuator/health |
| RabbitMQ UI | http://localhost:15672 (guest/guest) |

---

## 📡 API Endpoints

### Vía API Gateway (Puerto 3000) - Recomendado

#### Clientes
| Method | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/customers` | Crear cliente |
| GET | `/api/customers` | Listar clientes |
| GET | `/api/customers/:id` | Obtener cliente por ID |
| PUT | `/api/customers/:id` | Actualizar cliente |
| DELETE | `/api/customers/:id` | Eliminar cliente |

#### Cuentas
| Method | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/cuentas` | Crear cuenta |
| GET | `/api/cuentas` | Listar cuentas |
| GET | `/api/cuentas/:id` | Obtener cuenta por ID |
| PUT | `/api/cuentas/:id` | Actualizar cuenta |
| DELETE | `/api/cuentas/:id` | Eliminar cuenta |

#### Movimientos
| Method | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/movimientos` | Registrar movimiento |
| GET | `/api/movimientos/:id` | Obtener movimiento |
| GET | `/api/movimientos/cuenta/:cuentaId` | Obtener movimientos por cuenta |
| DELETE | `/api/movimientos/:id` | Eliminar movimiento |

#### Reportes
| Method | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/reportes?clienteId=X&fechaInicio=YYYY-MM-DD&fechaFin=YYYY-MM-DD` | Estado de cuenta |

### Acceso Directo a Microservicios

#### Customer Service (Puerto 8081)
- Base URL: `http://localhost:8081`
- Endpoints: `/clientes`, `/clientes/{id}`, `/clientes/cliente/{clienteId}`

#### Account Service (Puerto 8082)
- Base URL: `http://localhost:8082`
- Endpoints: `/cuentas`, `/movimientos`, `/reportes`

---

## 🧪 Ejecutar Tests

### Tests Unitarios

```bash
# Customer Service
cd customer && ./mvnw test

# Account Service
cd account && ./mvnw test

# API Gateway
cd api-gateway && npm test
```

### Tests de Integración (E2E)

```bash
# API Gateway (usa nock para mockear servicios)
cd api-gateway && npm run test:e2e
```

### Tests con Cobertura

```bash
# API Gateway
cd api-gateway && npm run test:cov
```

---

## 📁 Estructura del Proyecto

```
Sofka-Technical-Test/
│
├── customer/                        # 👤 Microservicio de Clientes
│   ├── src/main/java/com/sofka/customer/
│   │   ├── domain/                  # Capa de Dominio
│   │   ├── application/             # Capa de Aplicación
│   │   └── infrastructure/          # Capa de Infraestructura
│   └── src/test/                    # Tests unitarios
│
├── account/                         # 💰 Microservicio de Cuentas
│   ├── src/main/java/com/sofka/account/
│   │   ├── domain/
│   │   │   └── service/strategy/    # 🎯 Strategy Pattern
│   │   ├── application/
│   │   └── infrastructure/
│   └── src/test/
│
├── api-gateway/                     # 🚪 API Gateway (NestJS)
│   ├── src/
│   │   ├── customer/                # Bounded Context: Clientes
│   │   ├── account/                 # Bounded Context: Cuentas
│   │   └── shared/                  # Cross-cutting concerns
│   │       ├── circuit-breaker/     # 🔌 Circuit Breaker
│   │       ├── filters/             # Exception handling
│   │       ├── interceptors/        # Logging
│   │       ├── health/              # Health checks
│   │       └── logging/             # Logger adapter
│   └── test/                        # Tests E2E
│
├── docker-compose.yml               # 🐳 Orquestación Docker
├── ddl.sql                          # Schema de base de datos
├── dql.sql                          # Datos iniciales
│
├── Sofka Technical Test API.postman_collection.json  # 📬 Postman
│
├── C4-Contexto.png                  # 📊 Diagrama C4 Contexto
├── C4-Contenedores.png              # 📊 Diagrama C4 Contenedores
├── arquitectura-c4-diagrama.drawio  # Fuente de diagramas
│
└── README.md                        # 📖 Esta documentación
```

---

## 📬 Postman Collection

Importa el archivo `Sofka Technical Test API.postman_collection.json` en Postman.

**Variables configuradas:**
| Variable | Valor |
|----------|-------|
| `gateway_url` | `http://localhost:3000` |
| `customer_base_url` | `http://localhost:8081` |
| `account_base_url` | `http://localhost:8082` |

**Colecciones incluidas:**
- Customer Service (acceso directo)
- Account Service (acceso directo)
- API Gateway (punto único de entrada)
  - Customers
  - Accounts
  - Movements
  - Reports
  - Health Check

---

## 🎯 Decisiones de Diseño

### ¿Por qué Arquitectura Hexagonal?
- **Testabilidad**: El dominio puede testearse sin infraestructura
- **Flexibilidad**: Cambiar base de datos o framework sin afectar el dominio
- **Mantenibilidad**: Código organizado por responsabilidades

### ¿Por qué un API Gateway separado?
- **Punto único de entrada**: Simplifica el consumo de la API
- **Resiliencia**: Circuit Breaker protege contra fallos en cascada
- **Cross-cutting concerns**: Logging, CORS, validación centralizada

### ¿Por qué Circuit Breaker propio?
- **Control total**: Configuración específica para nuestras necesidades
- **Sin dependencias**: No dependemos de librerías externas
- **Educativo**: Demuestra comprensión profunda del patrón

### ¿Por qué RabbitMQ?
- **Desacoplamiento**: Customer y Account se comunican sin dependencia directa
- **Resiliencia**: Los mensajes persisten si un servicio está caído
- **Escalabilidad**: Múltiples consumidores pueden procesar eventos

---

## 🔮 Posibles Mejoras Futuras

- [ ] **Autenticación**: Implementar JWT/OAuth2
- [ ] **Caché**: Redis para datos frecuentemente accedidos
- [ ] **Trazabilidad Distribuida**: Jaeger o Zipkin
- [ ] **Métricas**: Prometheus + Grafana
- [ ] **Service Mesh**: Istio para gestión avanzada de tráfico
- [ ] **API Versioning**: Soporte para múltiples versiones
- [ ] **Rate Limiting**: Protección contra abuso de API
- [ ] **CQRS**: Separar comandos de consultas en Account Service

---

## 📄 Licencia

Este proyecto fue desarrollado como prueba técnica para Sofka Technologies.

---

<div align="center">

**Desarrollado con ❤️ por Dannyel Alulema**

*Enero 2025*

</div>
