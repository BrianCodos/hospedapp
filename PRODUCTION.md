# Hospedapp: despliegue de pruebas con PostgreSQL

Actualizado el 15 de diciembre de 2026. El usuario eligió Render + PostgreSQL y el
alojamiento de menor coste. `render.yaml` prepara una web gratuita y una base de
datos gratuita en Virginia, con acceso a PostgreSQL solo por red privada. El proyecto de destino confirmado es `hospedapp`
(`prj-dcgpnc8473hc73b6j7eg`), en My Workspace. Se utiliza un entorno `staging`.

## Coste y alcance

- Web free: US$0, se suspende tras inactividad y puede tardar en responder al despertar.
- PostgreSQL free: US$0, 1 GB, **caduca 30 días después de crearlo**. No es almacenamiento
  permanente: tras caducar queda inaccesible y Render lo borra después de la prórroga
  de 14 días si no se cambia de plan.
- Alternativa sin caducidad: PostgreSQL `0.1c-256mb` desde US$6/mes más almacenamiento
  (US$0,30/GB/mes según tarifa consultada). Al cambiar, especificar `diskSizeGB: 1`
  para evitar el tamaño predeterminado de 15 GB. El cambio de pago requiere aprobación.
- Una web siempre encendida añade el coste de su plan; no está activada.

Fuentes: https://render.com/docs/free y https://render.com/pricing.
GitHub almacena el código y ejecuta CI. GitHub Pages no ejecuta las API de Next.js
ni es el alojamiento elegido para esta aplicación comercial.

## Arquitectura implementada

Next.js App Router, React, TypeScript estricto y Zod. El controlador `pg` utiliza
consultas parametrizadas, un pool de cinco conexiones y credenciales exclusivamente
de servidor. No se envía la conexión de PostgreSQL al navegador.

- `reservations`: identidad y código únicos por empresa, fechas, estado y datos de la
  reserva. Una exclusión GiST impide solapamientos de reservas activas por alojamiento.
- Las escrituras de reservas usan una transacción y bloqueo por empresa; validan
  clientes, capacidad, composición del grupo, catálogo y fechas desde el servidor.
- El identificador de envío evita duplicados por reintentos. Las actualizaciones
  comprueban la versión anterior (`updatedAt`) y rechazan cambios obsoletos.
- La reserva y su documento se guardan juntos. Borrar revoca su enlace. Generar un
  documento vuelve a leer los datos del servidor para evitar copias obsoletas.
- `app_records`: clientes, borradores, conversaciones, empresas, catálogo, solicitudes
  de estancia y mensajes de contacto. Las solicitudes son pendientes, no reservas
  confirmadas: no hay cobros ni confirmación automática.
- `reservation_documents`: enlaces aleatorios de 192 bits y revocación persistente.
- `property_images`: imágenes WebP procesadas y guardadas en PostgreSQL para que no
  desaparezcan al reiniciar el servicio gratuito. Para mayor volumen, migrarlas a
  almacenamiento de objetos; aquí consumen parte del límite de 1 GB.
- El navegador consulta API y mantiene solo caché en memoria. Los registros operativos
  ya no se guardan en localStorage. Se recargan al enfocar y cada 15 segundos.
- La alternativa de archivos locales solo está disponible fuera del despliegue. En
  Render o con `DATABASE_REQUIRED=true`, la falta de conexión no cae silenciosamente
  al disco efímero.

Los datos antiguos en `.data` y localStorage se conservan en sus ubicaciones originales,
pero **no se importan ni se suben automáticamente**. Las pruebas desplegadas comienzan
con el catálogo de muestra y las reservas ficticias incluidas en el código. Una futura
migración de datos reales requiere un proceso explícito y acceso autenticado.

## Seguridad y límites pendientes

El administrador continúa sin login por petición del usuario. Solo se permite el
bypass cuando `APP_ENV=staging` y `ALLOW_UNAUTHENTICATED_ADMIN=true`. La interfaz muestra
un aviso de datos ficticios. `APP_ENV=production` bloquea la administración y la
consulta por seis dígitos hasta implementar autenticación; la bandera de pruebas
por sí sola no desbloquea producción. Un build de producción sin entorno explícito
también bloquea esas rutas.

Esta fase **no es segura para datos personales reales**: cualquiera que acceda al
entorno de pruebas puede operar como administrador y seleccionar una empresa. El
filtrado por empresa evita mezclas accidentales pero no autentica a un usuario.
La consulta por seis dígitos permanece solo para las pruebas; el acceso real del huésped
necesita verificación privada y controles de intentos antes de producción.

Implementado: comprobación de origen, lectura acotada de cuerpos JSON, validación Zod,
SQL parametrizado, cabeceras antimarcos y `nosniff`, política de referencia privada,
no-cache en datos privados, exclusión de indexación y CSP parcial. La CSP aún no
restringe scripts con nonces. Los límites compartidos de PostgreSQL frenan escrituras
(300/minuto), consultas públicas (60/minuto) e imágenes (15/minuto). Son límites globales
del entorno de pruebas, no protección completa contra ataques dirigidos o DDoS.

Antes de producción real: identidad administrativa robusta, permisos por empresa y
rol en la capa de datos, verificación privada del huésped, límites por identidad/IP
confiable, respaldo y restauración probados, monitorización, retención y textos legales
adaptados a la operación. No hay pagos ni envío real de mensajes del chat.

## Ejecutar con base de datos

```sh
npm ci --no-audit
# Configurar DATABASE_URL en el entorno o en .env.local (no versionado).
# Los scripts Node de migración necesitan la variable exportada en el proceso.
npm run db:migrate
npm run dev
```

En Render se utiliza el dominio de `RENDER_EXTERNAL_URL`. Para un dominio propio,
configurar `PUBLIC_SITE_URL=https://dominio.example`. La conexión interna la resuelve
`fromDatabase` en `render.yaml`; no se copia ninguna contraseña al repositorio.

`npm run start:render` ejecuta migraciones con bloqueo y luego inicia Next en
`0.0.0.0` con el puerto de Render. La migración se ejecuta al arrancar porque el plan
free no incluye pre-deploy commands. `/api/health` comprueba esquema y conexión.
Las migraciones registradas no se vuelven a ejecutar.

## Validación

```sh
npm run lint
npm run typecheck
npm test
npm run build

# Base de pruebas independiente, después de aplicar migraciones en ella:
DATABASE_TEST_URL=postgresql://.../hospedapp_test npm test
# Con el build conectado a esa base y servido en 127.0.0.1:3100:
npm run test:e2e:persistence
```

La compilación usa webpack: Turbopack quedó detenido en este entorno y el build de
webpack pasó. Se añadieron pruebas de PostgreSQL real para transacciones, concurrencia,
idempotencia, cancelaciones, conflicto de actualización, revocación, exclusión SQL y
separación por empresa. La prueba de navegador crea cliente y reserva por la interfaz,
los abre en otra sesión y consulta el enlace en una tercera sesión sin localStorage.
Las pruebas antiguas que escriben fixtures en `.data` pertenecen al prototipo local;
no deben ejecutarse contra una base remota compartida.

La configuración de Render se valida con el esquema oficial. La validación remota del
CLI exige confirmar el workspace. CI en GitHub arranca PostgreSQL 16, ejecuta migraciones,
lint, pruebas, build y TypeScript; los despliegues siguientes esperan esos checks.

`npm audit` sigue pendiente: la revisión automática rechazó el envío del árbol de
dependencias al registro de npm. No se afirma que la auditoría de dependencias esté
aprobada ni completa.
