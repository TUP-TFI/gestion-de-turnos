## 3. Requerimientos funcionales

### Superadmin
- Login (panel de sistema).
- CRUD de empresas (alta, consulta, edición, desactivación — nunca eliminación física).
- Alta de empresa: formulario único que crea en la misma transacción la `Company` (estado `ACTIVE`) y el `User` admin asociado (estado `PENDING_ACTIVATION`), generando el slug de la URL pública —validado contra la lista de slugs reservados— y el link de activación, que el superadmin le manda al admin por WhatsApp o copia.
- Generar un link de activación nuevo si el admin no lo usó a tiempo (invalidando el anterior).
- **Configurar los parámetros globales de la plataforma:** anticipación mínima para reservar, plazo máximo de cancelación/reprogramación, máximo de reprogramaciones por turno y máximo de anticipación para reservar. Se editan desde el panel, sin necesidad de redeploy.
- Ver dashboard general de la plataforma: empresas activas/inactivas y total de turnos. Las altas por mes, el ranking de empresas por cantidad de turnos y la distribución por rubro quedaron fuera del MVP.
- Ver la lista de turnos cancelados al desactivar una empresa, para avisarle a cada cliente por WhatsApp.
- Ver la página pública de cualquier empresa (botón "Ver página pública"), sin poder reservar con esa sesión.

### Admin de empresa
- Login (panel de sistema).
- Definir su contraseña la primera vez, vía link de activación de un solo uso.
- Recuperar su contraseña vía link con token, disparado desde el propio login. *(Fuera del MVP: pospuesto.)*
- Ver dashboard de su propio negocio (turnos de hoy, próximos turnos).
- CRUD de servicios (nombre, descripción, precio, duración, estado activo/inactivo). Al desactivar un servicio con turnos futuros, éstos se mantienen y se atienden con normalidad.
- CRUD de horarios de atención: configuración recurrente por día de la semana (rango horario + intervalo), admitiendo **varias franjas por día** (jornada partida). Se configura una sola vez y es editable cuando haga falta. Al editarla, si hay turnos ya reservados fuera del nuevo rango, el sistema avisa que se mantienen igual (no se cancelan solos).
- **CRUD de excepciones de calendario:** feriados, vacaciones y jornadas con horario especial, cargados por fecha concreta. Una excepción reemplaza por completo la configuración semanal de esa fecha. Igual que al editar horarios, el sistema avisa cuántos turnos quedan fuera pero no los cancela.
- Personalización básica de su página pública (logo, color).
- Ver turnero/agenda de su empresa, filtrable por estado, por origen (reservado online / cargado manualmente) y por reprogramados.
- Avisarle a un cliente por WhatsApp la confirmación, la reprogramación o la cancelación de su turno, con el mensaje ya armado.
- **Ver el listado de clientes de su empresa**, con búsqueda por nombre, teléfono o email. Es una vista de solo lectura: alimenta el buscador de clientes al cargar un turno manual.
- Reservar un turno manualmente: si el cliente tiene cuenta, vincularlo buscándolo y seleccionándolo desde ese listado; si no tiene cuenta, cargar sus datos sueltos (nombre, teléfono).
- Cancelar cualquier turno pendiente de su empresa (reservado online o cargado manualmente), sin restricción horaria, con un motivo opcional. En el MVP el admin no reprograma: para mover un turno, lo cancela y carga uno nuevo.
- Ver "Mi página pública" (solo lectura, se arma sola con lo que carga acá).

### Cliente
- Registro/login, dentro de la página pública de una empresa puntual.
- Ver la página pública de una empresa (servicios y disponibilidad) sin necesidad de login.
- Reservar un turno (requiere estar logueado como cliente de esa empresa), respetando la anticipación mínima permitida.
- Ver "Mis turnos" (listado propio de esa empresa), separado en próximos e historial y distinguiendo los turnos que fueron reprogramados.
- Cancelar un turno propio, dentro del plazo permitido.
- Reprogramar un turno propio, dentro del plazo permitido y hasta el máximo de reprogramaciones configurado.
- Recibir por WhatsApp el aviso que manda el negocio ante confirmación, cancelación o reprogramación de sus turnos.

### Sistema
- Cálculo automático de disponibilidad en el momento (horario + intervalo − duración del servicio − turnos ya ocupados − excepciones de calendario), sin persistir una tabla de slots. (slots = cada horario de inicio candidato que el sistema podría ofrecer).
- Interpretación de todas las horas de pared de la agenda contra la zona horaria de la empresa (`company.timezone`), nunca contra la del servidor.
- Control de superposición de turnos con locking pesimista sobre la fila de la empresa (evita doble reserva concurrente), respaldado por una constraint de exclusión en la base de datos.
- Registro del precio y la duración del servicio en el propio turno al momento de reservar, para que editar el catálogo no altere turnos ya confirmados.
- Validación de anticipación mínima y máxima para reservar, de plazo máximo de cancelación/reprogramación y de máximo de reprogramaciones, tomando los cuatro valores de la configuración global.
- Aislamiento multi-tenant: toda consulta de datos de una empresa exige el `companyId` de la sesión, y la base impide por integridad referencial que un turno mezcle entidades de dos empresas distintas.
- Avisos por WhatsApp con Click to Chat ante reserva confirmada, cancelación y reprogramación: el admin abre desde su panel un link con el mensaje armado y lo envía. El sistema no envía mensajes ni registra si salieron.
- Cancelación automática de turnos pendientes cuando una empresa se desactiva, con una lista para que el superadmin avise por WhatsApp a cada cliente afectado.
- Transición automática de turnos a `COMPLETED` una vez pasado su horario, vía job programado (excepto los `CANCELLED`, que quedan como están).
