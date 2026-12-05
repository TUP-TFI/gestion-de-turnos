# 🛠️ 2. Tecnologías y Arquitectura

A continuación se detallan las herramientas, marcos de trabajo e infraestructura seleccionados para el desarrollo del proyecto, junto con la justificación técnica de cada elección:

## 📋 Matriz de Stack Tecnológico

| Capa | Tecnología | Motivo / Justificación Técnica |
| :--- | :--- | :--- |
| **Backend** | **Java + Spring Boot** | Stack ya utilizado en la cursada; ecosistema robusto y maduro para autenticación (`Spring Security` + `JWT`), manejo de transacciones y validaciones de negocio. |
| **Frontend** | **React + TypeScript (Vite)** | Arquitectura basada en componentes reutilizables (ideal para las páginas públicas de cada empresa); tipado fuerte para modelar las entidades del dominio de forma segura. |
| **Base de Datos** | **PostgreSQL** *(Neon)* | Motor relacional idóneo por las relaciones estrictas entre empresas, servicios, usuarios y turnos. Aporta además tres cosas que el modelo usa explícitamente: índices únicos parciales, constraints `CHECK` y constraints de **exclusión** sobre rangos temporales. |
| **ORM** | **Spring Data JPA / Hibernate** | Abstracción para el manejo de entidades y soporte de *locking* pesimista para evitar carreras de condición (*race conditions*) en reservas concurrentes. |
| **Migraciones** | **Flyway** | El esquema es la fuente de verdad y se versiona en SQL (`V<n>__<descripcion>.sql`). Ver justificación abajo. |
| **Autenticación** | **JWT (Spring Security)** | Dos JWT *stateless* independientes: uno para el panel de sistema (`SUPERADMIN` / `COMPANY_ADMIN`) y uno por sesión de cliente, atado a una `companyId` puntual. |
| **Avisos** | **WhatsApp Click to Chat** | Un link `wa.me` abre WhatsApp con el mensaje armado, y una persona lo envía. Sin proveedor, API ni costo. El sistema no envía mensajes ni guarda su estado. |
| **Deploy Backend** | **Render** *(Free Tier)* | Plataforma de despliegue gratuita adecuada para el alcance de la tesis. |
| **Deploy Frontend** | **Vercel** | Despliegue continuo de alto rendimiento y sin complicaciones de configuración para la escala del proyecto. |
| **CI/CD** | **GitHub Actions** | Automatización de flujos de trabajo para la ejecución de tests automáticos en cada *Pull Request*. |

---

## 🗄️ Migraciones: por qué Flyway y no `ddl-auto`

`spring.jpa.hibernate.ddl-auto` queda en **`validate`**: Hibernate verifica que el esquema coincida con las entidades, pero no lo modifica. El esquema lo definen las migraciones versionadas en `src/main/resources/db/migration`.

El motivo no es de estilo. Buena parte de las garantías del modelo de datos **Hibernate no las puede generar**:

| Garantía | Dónde vive |
| :--- | :--- |
| Índices únicos **parciales** (unicidad de email por empresa vs. global para superadmin) | Solo SQL |
| Constraints `CHECK` de coherencia (turno contactable, cancelación completa, rol vs. `companyId`) | Solo SQL |
| Constraint de **exclusión** contra superposición de turnos (`EXCLUDE USING gist`) | Solo SQL |
| **FK compuestas** que garantizan el aislamiento entre empresas | Solo SQL |
| Extensiones (`pgcrypto`, `btree_gist`) | Solo SQL |

Con `ddl-auto: update` esas constraints simplemente no existirían en la base, y el modelo perdería justamente lo que lo hace robusto. El DDL completo está en [esquema-bd.md](esquema-bd.md).

---

## 🔍 Detalle por Componente del Sistema

### ⚙️ Backend & Persistencia
* **Framework:** Java + Spring Boot
* **ORM:** Spring Data JPA / Hibernate
* **Base de Datos:** PostgreSQL
* **Migraciones:** Flyway (`ddl-auto: validate`)

#### Estrategia de concurrencia

Dos barreras, no una:

```text
1ª barrera — Lock pesimista (capa de servicio)
   SELECT ... FOR UPDATE sobre la fila de `company`, dentro de la
   transacción que valida y guarda el turno. Serializa las reservas
   de ese negocio (y solo de ese negocio).
   → Produce el mensaje de negocio: "ese horario ya fue tomado".

2ª barrera — Constraint de exclusión (motor)
   EXCLUDE USING gist sobre (company_id, rango horario) en appointment.
   Impide físicamente dos turnos superpuestos en la misma empresa.
   → Actúa aunque el código falle: un job, una migración, un INSERT manual.
```

Se bloquea la fila de `company` porque el turno a crear todavía no existe y no hay fila propia que bloquear. La violación de la constraint llega a la aplicación como `DataIntegrityViolationException` (Spring envuelve el error de la base), y el manejador centralizado (`GlobalExceptionHandler`) la responde como **409 `SLOT_UNAVAILABLE`**.

### 🎨 Frontend & Interfaz de Usuario
* **Librería/Framework:** React
* **Lenguaje:** TypeScript
* **Bundler/Tooling:** Vite
* **Enfoque de UI:** Componentes modulares reutilizados entre el panel administrativo y las *landings* públicas por empresa.

### 🔐 Seguridad & Control de Acceso
* **Esquema:** JSON Web Tokens (JWT) vía Spring Security
* **Roles del Sistema:**
  1. `SUPERADMIN` — Gestión global de empresas y plataforma.
  2. `COMPANY_ADMIN` — Administración de agenda, precios, servicios y horarios propios.
  3. `CLIENT` — Consulta de disponibilidad y reserva/gestión de citas.

#### Aislamiento multi-tenant

Es la preocupación de seguridad más crítica del sistema, y es **transversal a todos los módulos**. Se sostiene en tres capas independientes:

```text
1. JWT           el token lleva el companyId de la sesión (fijo, no elegible por el cliente)
2. Repository    toda consulta de datos de empresa recibe companyId como parámetro
                 obligatorio: findByIdAndCompanyId(id, companyId), nunca findById(id)
3. Base de datos las FK compuestas de `appointment` impiden que un registro
                 mezcle entidades de dos empresas distintas
```

Sin la capa 2 el ataque es trivial: un cliente de la empresa A pide `GET /api/appointments/{id}` con el ID de un turno de la empresa B y lo ve completo. La capa 2 es más verbosa que un filtro implícito, pero es imposible de olvidar sin que el código deje de compilar — que es exactamente la propiedad que se busca.

Detalle completo en [esquema-bd.md §4](esquema-bd.md#4-aislamiento-multi-tenant).

#### Manejo de secretos

* Contraseñas: hash (nunca en texto plano).
* Tokens de activación: se persiste **el hash**, no el valor en claro. El valor en claro existe una sola vez, al armar el link.

### 🔔 Avisos por WhatsApp

```text
[ Turno confirmado / cancelado / reprogramado, alta de empresa ]
               │
               ▼
   back: datos del aviso (teléfono, servicio, fecha, zona; o link de activación)
               │
               ▼
   front: arma https://wa.me/<número>?text=<mensaje>
               │
               ▼
   admin o superadmin toca el link ──► WhatsApp ──► la persona envía
```

El sistema no envía mensajes ni sabe si salieron: no hay estados, reintentos ni llamadas a un proveedor dentro de la transacción del turno. La tabla `notification` queda sin uso, sin migración.

### ⏰ Trabajos programados

| Job | Qué hace | Frecuencia |
| :--- | :--- | :--- |
| Cierre de turnos | Pasa a `COMPLETED` los turnos `PENDING` cuyo `endDateTime` ya pasó | cada 5 min |
| Purga de tokens | Elimina los `user_token` vencidos y ya usados | diaria, a las 04:00 UTC |

### 🚀 Infraestructura & Integración Continua (DevOps)

* **Control de Versiones & CI/CD:** GitHub + GitHub Actions *(Ejecución automática de suites de prueba en PRs)*.
* **Hosting Frontend:** Vercel
* **Hosting Backend:** Render

> ⚠️ **Zona horaria del proceso:** toda conversión entre horas de pared y instantes usa `company.timezone`, no la del servidor. Igual, el backend fija UTC al arrancar (`TurnosApplication`), y el contenedor de Render también corre con `TZ=UTC` y `-Duser.timezone=UTC`. Así ningún `LocalDate.now()` accidental mete la zona de la máquina en un cálculo, y Hibernate guarda las horas igual en Render y en una compu en -03.
