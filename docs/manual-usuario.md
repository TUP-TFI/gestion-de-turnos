# Manual de usuario

Este manual explica cómo usar Gestión de turnos según el rol de cada persona:

- **Superadmin:** administra la plataforma. Da de alta los negocios y fija las reglas de reserva.
- **Administrador de empresa:** gestiona su negocio. Carga servicios, horarios y feriados, y atiende la agenda de turnos.
- **Cliente:** reserva, cancela y reprograma sus turnos desde la página pública del negocio.

## Índice

1. [Qué hace el sistema](#1-qué-hace-el-sistema)
2. [Cómo probarlo](#2-cómo-probarlo)
3. [Antes de empezar](#3-antes-de-empezar)
4. [Superadmin](#4-superadmin)
5. [Administrador: configurar el negocio](#5-administrador-configurar-el-negocio)
6. [Administrador: el día a día](#6-administrador-el-día-a-día)
7. [Cliente](#7-cliente)
8. [Qué no hace el sistema](#8-qué-no-hace-el-sistema)
9. [Problemas frecuentes](#9-problemas-frecuentes)

## 1. Qué hace el sistema

El diagrama muestra qué hace cada rol y cómo se conectan sus tareas.

```mermaid
flowchart LR
    subgraph SA["Superadmin"]
        SA1["Crea la empresa<br/>y su administrador"]
        SA2["Fija las reglas de reserva<br/>(Parámetros)"]
        SA3["Desactiva una empresa"]
    end

    subgraph AD["Administrador de empresa"]
        AD1["Activa su cuenta<br/>con el link"]
        AD2["Configura el negocio:<br/>servicios, horario,<br/>feriados y marca"]
        AD3["Atiende la agenda:<br/>carga y cancela turnos"]
    end

    subgraph CL["Cliente"]
        CL1["Entra a la página<br/>pública del negocio"]
        CL2["Reserva un turno"]
        CL3["Cancela o reprograma<br/>en Mis turnos"]
    end

    WA(["Aviso por WhatsApp<br/>con el mensaje ya escrito"])

    SA1 -- "link de activación" --> AD1
    AD1 --> AD2
    AD2 -- "horarios libres" --> CL1
    SA2 -. "plazos y límites" .-> CL2
    CL1 --> CL2
    CL2 --> AD3
    CL2 --> CL3
    CL3 --> AD3
    AD3 --> WA
    SA3 -- "cancela los turnos futuros" --> WA
    WA -. "llega al cliente" .-> CL
```

### Recorrido rápido

Así se usa el sistema desde que se da de alta un negocio hasta que atiende su primer turno:

1. **El superadmin crea la empresa.** Carga los datos del negocio y de su administrador, y le envía el link de activación por WhatsApp. Ver [Crear una empresa](#42-crear-una-empresa).
2. **El administrador activa su cuenta.** Abre el link y define su contraseña. Ver [Activar la cuenta](#51-activar-la-cuenta).
3. **El administrador configura el negocio.** Carga los servicios, el horario semanal y los feriados. Ver [Administrador: configurar el negocio](#5-administrador-configurar-el-negocio).
4. **Un cliente reserva.** Entra a la página pública del negocio, crea su cuenta y elige un horario libre. Ver [Reservar un turno](#73-reservar-un-turno).
5. **El administrador ve el turno en su agenda.** Desde ahí le avisa al cliente por WhatsApp y, si hace falta, lo cancela. Ver [Agenda de turnos](#62-agenda-de-turnos).

## 2. Cómo probarlo

El sistema está publicado en https://gestion-de-turnos-eight.vercel.app. Tiene cargados datos de demostración: dos negocios, Barbería Central y Estética Lumina, con servicios, horarios, clientes y turnos en todos los estados.

Los usuarios de demostración están en el Anexo A del [informe final](informe-final.pdf). Las contraseñas se entregan por separado.

| Para probar… | Ingresá con | Dónde |
|---|---|---|
| El panel de sistema: empresas, avisos y parámetros | El superadmin | `/login` |
| El panel de un negocio: agenda, carga de turnos y configuración | El administrador de Barbería Central | `/login` |
| La reserva, la cancelación y la reprogramación | Un cliente de Barbería Central | `/barberia-central` |

Sugerencia: reservá un turno como cliente y después buscalo en la agenda del administrador.

Para ver el sistema en uso antes de probarlo, está el [video de presentación](https://drive.google.com/file/d/1GownePiMzwVrl0_oINEEf4Bd9i49VTJ4/view), en inglés.

## 3. Antes de empezar

### Dónde ingresa cada rol

| Rol | Dónde ingresa |
|---|---|
| Superadmin | `/login` |
| Administrador de empresa | `/login`, después de activar su cuenta |
| Cliente | La página pública del negocio: `/{slug}`, por ejemplo `/barberia-central` |

El *slug* es la parte de la dirección que identifica a cada negocio. El sistema lo genera a partir del nombre de la empresa.

El backend usa el plan gratuito de Render, que se suspende después de 15 minutos sin uso. Por eso, el primer acceso puede tardar unos dos minutos.

### Horarios y zona horaria

Todos los horarios se muestran en la zona horaria del negocio, no en la del dispositivo de quien mira la pantalla.

### Reglas de reserva

El superadmin fija estas reglas para todas las empresas (ver [Parámetros](#45-parámetros)). Los valores iniciales son:

| Regla | Valor inicial |
|---|---|
| Anticipación mínima para reservar | 30 minutos |
| Anticipación máxima para reservar | 90 días |
| Plazo para cancelar o reprogramar | 3 horas antes del turno |
| Máximo de reprogramaciones por turno | 2 |

### Avisos por WhatsApp

El sistema no envía mensajes por su cuenta. Cuando hay que avisar algo, muestra un botón de WhatsApp que abre el chat con el mensaje ya escrito. La persona revisa el mensaje y lo envía. Para que funcione, el teléfono tiene que incluir el código de país, por ejemplo `+54 9 351 ...`.

## 4. Superadmin

### 4.1 Inicio

Al ingresar se ve el **Inicio** del panel de sistema, con dos indicadores:

- **Empresas:** cuántas están activas y cuántas inactivas. Las activas reciben reservas. Las inactivas están dadas de baja.
- **Turnos en la plataforma:** el total de turnos de todas las empresas, en cualquier estado.

El menú tiene tres secciones: **Inicio**, **Empresas** y **Parámetros**.

![Inicio del panel de sistema: empresas activas e inactivas y total de turnos de la plataforma](manual/img/01-superadmin-inicio.png)

### 4.2 Crear una empresa

1. Entrá a **Empresas** y tocá **Nueva empresa**.
2. Completá los **Datos de la empresa**:
   - **Nombre**, **Rubro** y **Zona horaria** son obligatorios. Para la zona horaria, escribí una ciudad o región, por ejemplo `Cordoba`, y elegila de la lista.
   - **Descripción**, **Dirección**, **Teléfono**, **Email de contacto** y **URL del logo** son opcionales. Se muestran en la página pública.
3. Completá los **Datos del admin**: **Nombre**, **Apellido**, **Email** y **Teléfono**. Son todos obligatorios.
4. Tocá **Crear empresa**.

El sistema crea la empresa y la cuenta del administrador. También genera el slug a partir del nombre: por ejemplo, "Barbería Central" queda en `/barberia-central`. El slug no se puede cambiar después.

La pantalla **Empresa creada** muestra el **Link de activación del admin**:

- **Enviar por WhatsApp** abre el chat con el administrador, con el link ya escrito.
- **Copiar link** copia el link para enviarlo por otro medio.

El link vence en 48 horas. Desde esa pantalla podés volver con **Ver empresas** o cargar otra con **Crear otra empresa**.

![Pantalla «Empresa creada» de Peluquería Norte, con el slug, la URL pública y los botones para enviar o copiar el link de activación](manual/img/02-empresa-creada.png)

### 4.3 Editar una empresa

En **Empresas**, tocá **Editar** en la fila del negocio. Se pueden cambiar todos los datos de la empresa menos el slug. Al terminar, tocá **Guardar cambios**.

En la misma pantalla, la sección **Administrador** muestra el email del administrador y su estado: **Pendiente** si todavía no activó su cuenta, o **Activo**. Si está pendiente, **Generar link nuevo** crea otro link de activación. El link anterior deja de servir.

### 4.4 Desactivar o reactivar una empresa

En **Empresas**, cada fila tiene el botón **Desactivar** si la empresa está activa, o **Reactivar** si está inactiva. Al desactivar una empresa:

- Su página pública deja de tomar reservas.
- Sus turnos futuros se cancelan.
- Su administrador y sus clientes ya no pueden ingresar, y las sesiones abiertas se cortan.

Una empresa inactiva tiene además el botón **Avisos**. Ahí está la lista de los turnos que se cancelaron al desactivarla, con la fecha, el cliente, el servicio y un botón de WhatsApp para avisarle a cada cliente. El sistema no registra a quién ya se le avisó.

Al reactivar una empresa vuelve a tomar reservas con los servicios y el horario que tenía, y su administrador y sus clientes pueden ingresar otra vez. Los turnos que se cancelaron al desactivarla siguen cancelados.

![Pantalla «Avisos de Barbería Central»: un turno futuro cancelado al desactivar la empresa, con el botón «Avisar por WhatsApp»](manual/img/11-avisos-empresa-desactivada.png)

### 4.5 Parámetros

En **Parámetros** se cambian las reglas de reserva de la plataforma:

- **Anticipación mínima para reservar**, en minutos. Un cliente no puede reservar un turno que empiece antes de este tiempo.
- **Anticipación máxima para reservar**, en días. Un cliente no puede reservar un turno más lejano que esto.
- **Plazo para cancelar o reprogramar**, en horas antes del turno. Pasado ese plazo, el cliente ya no puede cancelar ni reprogramar.
- **Máximo de reprogramaciones por turno**. Con 0, los turnos no se pueden reprogramar.

Los cambios rigen de inmediato para todas las empresas. Los turnos ya reservados no cambian, pero desde ese momento cancelarlos o reprogramarlos sigue los valores nuevos.

## 5. Administrador: configurar el negocio

Estas tareas se hacen al empezar y cada vez que cambia algo del negocio. Antes de recibir reservas, cargá al menos un servicio y el horario semanal. Sin servicios, la página pública no ofrece nada para reservar.

### 5.1 Activar la cuenta

El superadmin envía el link de activación, por WhatsApp o por otro medio.

1. Abrí el link.
2. Escribí tu contraseña dos veces. Tiene que tener entre 8 y 72 caracteres.
3. Tocá **Activar cuenta**.
4. Tocá **Iniciar sesión** e ingresá con tu email y tu contraseña.

Si el link venció o ya se usó, la pantalla lo avisa. En ese caso, pedile al superadmin un link nuevo.

![Pantalla «Activá tu cuenta», con los campos para definir y repetir la contraseña](manual/img/03-activar-cuenta.png)

### 5.2 Servicios

1. Entrá a **Servicios** y tocá **Nuevo servicio**.
2. Completá **Nombre**, **Precio** y **Duración en minutos**. La **Descripción** es opcional.
   - El precio va en pesos, con coma para los decimales. Por ejemplo, `1.500,99`.
   - La duración es lo que dura el turno. Por ejemplo, `30` para media hora.
3. Tocá **Crear servicio**.

En la lista, **Editar** cambia los datos de un servicio. **Desactivar** lo saca de la página pública sin borrarlo, y **Reactivar** lo vuelve a ofrecer. Los turnos ya reservados conservan el precio y la duración que tenían al reservarse.

Desactivar un servicio no cancela sus turnos ya reservados. Si el servicio tiene turnos próximos, la app avisa cuántos son y pide confirmar antes de desactivarlo. Si no los vas a atender, cancelalos desde **Turnos** y avisale a cada cliente (ver [Cancelar un turno](#64-cancelar-un-turno)).

### 5.3 Horario semanal

En **Horario** cada día de la semana se abre para cargar sus franjas. Una franja es un rango de horas en el que el negocio toma turnos.

1. Tocá el día y después **Agregar franja**.
2. Completá **Desde** y **Hasta**. Para una jornada partida, agregá una segunda franja, por ejemplo de 9:00 a 13:00 y de 16:00 a 20:00.
3. Elegí cada cuánto empiezan los turnos en **Turnos cada**. Si el valor que necesitás no está en la lista, elegí **Otro**.
4. Tocá **Guardar cambios**.

Tené en cuenta:

- Un día sin franjas queda **Cerrado**.
- Si cerrás a medianoche, poné `23:59` en **Hasta**.
- **Abierto las 24 horas** toma turnos durante todo el día.
- Un servicio que dura más que el tiempo entre turnos ocupa varios turnos seguidos.
- Si al guardar hay franjas superpuestas, o alguna termina antes de empezar, el día queda marcado con **Revisar**. Corregilo y volvé a guardar.
- Cambiar el horario no cancela los turnos ya reservados. Si alguno queda fuera del horario nuevo, la app avisa cuántos son y pide confirmar antes de guardar. Si no los vas a atender, cancelalos desde **Turnos** y avisale a cada cliente (ver [Cancelar un turno](#64-cancelar-un-turno)).

![Horario semanal de Barbería Central: el lunes abierto de 09:00 a 13:00 y de 16:00 a 20:00, con turnos cada 30 minutos](manual/img/05-horario-jornada-partida.png)

### 5.4 Feriados y días especiales

En estas fechas no se usa el horario semanal.

1. Entrá a **Feriados** y tocá **Nueva excepción**.
2. Elegí la **Fecha**.
3. Marcá **Cerrado todo el día**, o cargá el horario de ese día. También podés elegir **Abierto las 24 horas**.
4. Opcionalmente, escribí el **Motivo**, por ejemplo "Navidad".
5. Tocá **Crear excepción**.

En la lista, cada fecha tiene los botones **Editar** y **Borrar**.

Cargar o editar una excepción no cancela los turnos ya reservados para esa fecha. Si alguno queda fuera del horario de la excepción, la app avisa cuántos son y pide confirmar antes de guardar. Si no los vas a atender, cancelalos desde **Turnos** y avisale a cada cliente (ver [Cancelar un turno](#64-cancelar-un-turno)).

### 5.5 Marca

En **Marca** elegís cómo se ve tu página pública:

- **URL del logo:** la dirección de una imagen ya subida a internet, que empiece con `https://`.
- **Color principal:** elegilo con el selector o escribilo con el formato `#RRGGBB`, por ejemplo `#1A73E8`.

La **Vista previa** muestra cómo queda. Tocá **Guardar cambios** para aplicarlo. Si dejás los dos campos vacíos, la página usa el estilo por defecto.

## 6. Administrador: el día a día

Estas tareas son las de todos los días: revisar la agenda, avisar a los clientes y cargar o cancelar turnos.

### 6.1 Inicio

El **Inicio** del panel muestra la fecha de hoy y tres indicadores: **Turnos de hoy**, **Próximo turno** y **Completados hoy**. Debajo están:

- **Hoy:** los turnos del día, con la hora, el servicio, el cliente, el teléfono y el estado.
- **Próximos turnos:** los próximos cinco turnos.

Desde el Inicio también podés abrir tu página pública con **Ver mi página pública** y cargar un turno con **Nuevo turno**.

El menú tiene siete secciones: **Inicio**, **Turnos**, **Clientes**, **Servicios**, **Horario**, **Feriados** y **Marca**.

![Inicio del panel de empresa: turnos de hoy, próximo turno, completados hoy, la tabla de hoy y los próximos turnos](manual/img/04-admin-inicio.png)

### 6.2 Agenda de turnos

En **Turnos** está la agenda del negocio. Al abrirla muestra solo los turnos confirmados. Se puede filtrar por:

- **Estado:** **Confirmado**, **Completado**, **Cancelado** o **Todos**.
- **Origen:** **Online**, si lo reservó el cliente, o **Manual**, si lo cargó el administrador.
- **Reprogramado:** **Sí** o **No**.

**Limpiar filtros** vuelve a la vista inicial, con los turnos confirmados. Los turnos cancelados y los completados no se borran: para verlos, elegí otro valor en **Estado**.

Cada fila muestra la fecha y la hora, el servicio, el cliente con su teléfono, el origen, el estado y el precio. Un turno reprogramado muestra también su horario anterior. Uno cancelado muestra quién lo canceló y el motivo, si lo hay.

Los estados de un turno son:

- **Confirmado:** el turno está reservado y todavía no pasó.
- **Completado:** el turno ya terminó. El sistema lo marca solo cuando pasa su hora de fin.
- **Cancelado:** lo canceló el cliente o el negocio. No se puede volver a activar.

![Agenda de turnos con el filtro de estado en «Todos»: turnos confirmados, completados, reprogramados y cancelados, con quién canceló y el motivo](manual/img/06-agenda-turnos.png)

### 6.3 Avisar al cliente por WhatsApp

El botón **WhatsApp** abre el chat con el mensaje que corresponde al turno. Aparece solo en estos casos:

- **Confirmado:** mensaje de confirmación. Si el turno se reprogramó, mensaje de cambio de horario.
- **Cancelado por el negocio,** si el turno todavía no pasó: mensaje de cancelación.

Los turnos completados, los que canceló el cliente y los cancelados que ya pasaron no tienen botón. Si el cliente no tiene teléfono, aparece **Sin teléfono** en lugar del botón.

### 6.4 Cancelar un turno

1. Tocá **Cancelar** en la fila del turno, en **Turnos** o en el **Inicio**.
2. Opcionalmente, escribí el **Motivo**. Tiene hasta 200 caracteres.
3. Tocá **Cancelar turno**.

Después de cancelar aparece un aviso con el botón para avisarle al cliente por WhatsApp.

El plazo para cancelar solo vale para los clientes. El administrador puede cancelar un turno confirmado en cualquier momento, incluso uno que ya empezó, por ejemplo si el cliente no vino.

### 6.5 Cargar un turno

Sirve para los clientes que reservan por teléfono o en persona.

1. Tocá **Nuevo turno**, en **Turnos** o en el **Inicio**.
2. **1. Cliente.** Elegí una opción:
   - **Cliente con cuenta:** buscalo por nombre, email o teléfono. El turno aparece después en su sección «Mis turnos».
   - **Cliente sin cuenta:** escribí su **Nombre** y su **Teléfono**, con código de país.
3. **2. Servicio.** Elegí el servicio.
4. **3. Fecha y horario.** Elegí la fecha y uno de los horarios libres.
5. Tocá **Cargar turno**.

La carga manual sigue las mismas [reglas de reserva](#reglas-de-reserva) que la reserva online. Con los valores iniciales, no se puede cargar un turno que empiece en menos de 30 minutos ni a más de 90 días.

El aviso de confirmación tiene un botón para avisarle al cliente por WhatsApp y otro para ver el turno en la agenda.

![Pantalla «Nuevo turno» con un cliente sin cuenta, el servicio Corte de pelo y un horario elegido](manual/img/07-nuevo-turno.png)

### 6.6 Clientes

En **Clientes** está la lista de las personas que crearon una cuenta en tu negocio, con su nombre, email y teléfono. Se puede buscar por nombre, email o teléfono. Los datos no se editan desde acá: cada cliente los cargó al registrarse.

## 7. Cliente

### 7.1 La página del negocio

Cada negocio tiene su página en `/{slug}`, por ejemplo `/barberia-central`. Muestra el logo, los datos de contacto, el horario de atención y los servicios con su precio y su duración. Para ver la página no hace falta una cuenta.

<img src="manual/img/08-pagina-publica.png" width="360" alt="Página pública de Barbería Central en un celular: datos de contacto, servicios con precio y duración, y el paso para elegir día y horario">

### 7.2 Crear una cuenta

La cuenta es de cada negocio: si reservás en dos negocios distintos, necesitás una cuenta en cada uno.

1. En la página del negocio, tocá **Iniciar sesión** y después **Registrate**.
2. Completá **Nombre**, **Apellido**, **Email**, **Teléfono** y la contraseña dos veces. La contraseña tiene que tener entre 8 y 72 caracteres. El negocio usa el teléfono para avisarte de tus turnos por WhatsApp.
3. Tocá **Crear cuenta**.

Si ya tenés cuenta, tocá **Iniciar sesión** e ingresá con tu email y tu contraseña.

### 7.3 Reservar un turno

1. Elegí un servicio. Si hay muchos, podés usar **Buscar servicio**.
2. Elegí una fecha. Aparecen solo los horarios libres.
3. Tocá un horario.
4. Si todavía no iniciaste sesión, el sistema te pide que ingreses o que crees tu cuenta. Después vuelve a la reserva.
5. Revisá los datos en **Confirmá tu turno** y tocá **Confirmar**.

Cuando aparece «Tu turno quedó reservado», el turno está confirmado. Desde ahí, **Ver mis turnos** abre tu lista de turnos.

Si otra persona reservó el mismo horario un momento antes, el sistema lo avisa y tenés que elegir otro.

![Página pública con el servicio Corte de pelo elegido y los horarios libres de una fecha](manual/img/09-horarios-disponibles.png)

### 7.4 Mis turnos

En **Mis turnos** están tus turnos de ese negocio, separados en **Próximos** e **Historial**.

Para **cancelar** un turno:

1. Tocá **Cancelar**.
2. Confirmá con **Cancelar turno**. Un turno cancelado no se puede volver a activar.

Para **reprogramar** un turno:

1. Tocá **Reprogramar**.
2. Elegí la fecha y el horario nuevos.
3. Revisá la fecha actual y la nueva en **Confirmá el cambio** y tocá **Confirmar**.

Las dos opciones tienen límites. Si un límite no se cumple, el botón no aparece y la pantalla muestra uno de estos motivos:

| Motivo | Qué significa |
|---|---|
| «Pasó el plazo para cancelar y reprogramar» | Faltan menos horas para el turno que el plazo. El valor inicial es 3 horas. |
| «Pasó el plazo para cancelar» | El turno ya no se puede cancelar. |
| «Pasó el plazo para reprogramar» | El turno ya no se puede reprogramar. |
| «Llegaste al máximo de reprogramaciones» | El turno ya se reprogramó la cantidad máxima de veces. El valor inicial es 2. |

![«Mis turnos» de una clienta: un turno próximo con los botones Reprogramar y Cancelar, y dos turnos completados en el historial](manual/img/10-mis-turnos.png)

### 7.5 Cerrar sesión

Tocá **Cerrar sesión** en la parte de arriba de la página del negocio.

## 8. Qué no hace el sistema

- **No envía avisos automáticos.** Los mensajes de WhatsApp los envía una persona, con el botón que abre el chat con el texto ya escrito. El sistema tampoco envía emails.
- **No permite recuperar la contraseña.** Por ahora nadie puede recuperarla: ni el administrador ni el cliente. El superadmin solo puede generar un link nuevo mientras el administrador no activó su cuenta.
- **Un turno tiene un solo servicio.** Para dos servicios seguidos, se reservan dos turnos.
- **El administrador no reprograma turnos.** Puede cancelar un turno y cargar uno nuevo. La reprogramación la hace solo el cliente.

## 9. Problemas frecuentes

**La página tarda en cargar.** El backend se suspende después de 15 minutos sin uso. El primer acceso puede tardar unos dos minutos.

**Olvidé mi contraseña.** El sistema todavía no tiene recuperación de contraseña (ver [Qué no hace el sistema](#8-qué-no-hace-el-sistema)).

**El link de activación no funciona.** El link vence en 48 horas y deja de servir si se genera uno nuevo. Pedile al superadmin que genere otro desde **Editar empresa**.

**Al ingresar aparece «La empresa está desactivada».** El superadmin dio de baja el negocio. Mientras siga inactivo, ni el administrador ni los clientes pueden ingresar.

**No aparecen horarios para una fecha.** Puede que ese día el negocio esté cerrado, que todos los horarios estén ocupados o que la fecha esté fuera de la anticipación permitida.

**La página dice que el negocio «no está disponible por este medio».** El negocio está desactivado. La página muestra sus datos de contacto para comunicarse por otra vía.
