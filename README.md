# Hospedapp

> **Actualización de despliegue (15 diciembre 2026):** la aplicación ahora dispone de persistencia de servidor en PostgreSQL para reservas, clientes, borradores, chats, empresas, alojamientos, imágenes, solicitudes y documentos. Los apartados antiguos que describen localStorage o archivos locales documentan el prototipo anterior. Consulta [PRODUCTION.md](PRODUCTION.md) para la configuración vigente, pruebas y límites del entorno gratuito sin login. El despliegue en Render requiere completar la selección del espacio de trabajo; este repositorio no acredita que el servicio esté publicado.

MVP local de consulta de reservas. Portal Estancia para el huésped y dashboard Panorama con fichas completas de reserva y directorio de usuarios para administración. **Solo datos ficticios, sin Twilio ni despliegue.**

## Ejecutar

Node.js 22.12 o posterior compatible con las dependencias. Dependencias fijadas por `package-lock.json`.

```sh
npm ci
npm run dev
```

- Portal: http://127.0.0.1:3000/mi-reserva
- Dashboard: http://127.0.0.1:3000/admin
- Reservas: http://127.0.0.1:3000/admin/reservas
- Configuración pendiente: http://127.0.0.1:3000/admin/configuracion
- Catálogo visual: http://127.0.0.1:3000/design-system
- Storybook: `npm run storybook`

## Prototipo del huésped

`/mi-reserva` permite avanzar con campos vacíos o inventados. No llama a la API ni valida código o PIN: muestra siempre la estancia pública de Alex Rivera, código 071438. La verificación real queda pendiente de aprobación.

## Datos del repositorio de prueba (API y administración)

| Código | PIN ficticio | Reserva                   |
| ------ | ------------ | ------------------------- |
| 071438 | 2468         | Laura Gómez, confirmada   |
| 071428 | 1357         | Camila Rojas, finalizada  |
| 082019 | 8642         | Andrés Ruiz, confirmada   |
| 093106 | 4321         | Valentina Díaz, pendiente |
| 058903 | 5678         | Mariana Torres, cancelada |

La fecha de Panorama está fijada al 14 de diciembre de 2026 y marcada como demo. Los códigos se conservan como cadenas. Cambiar de código descarta la verificación y el resultado anteriores. Las consultas no escriben ni cambian el estado de una reserva.

## Arquitectura

- Next.js App Router, React, TypeScript estricto, Tailwind CSS.
- Primitivas reutilizables siguiendo el patrón shadcn: variantes con CVA, Radix Dialog, tokens semánticos y componentes propios del dominio.
- Manrope y DM Sans servidas localmente desde paquetes; sin dependencia de Google Fonts en tiempo de ejecución.
- `src/components/ui`: primitivas; `components/reservations`: estado, fechas, tabla y detalle; `features`: composición de pantallas.
- `src/lib/reservations/types.ts`: contrato `ReservationRepository`. La instancia se exporta únicamente por `lib/server/repository.ts`, protegida con `server-only`.
- API POST de consulta que verifica antes de devolver una proyección de datos autorizados. El portal visual está desconectado de esta API; sus pruebas de verificación se conservan para una fase posterior.
- `globals.css`: tokens semánticos, layouts adaptables y movimiento reducido.

## Validación

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run build-storybook
npx playwright install chromium
npm run test:e2e
```

Las pruebas verifican códigos con cero inicial, independencia de credenciales, aislamiento de alojamiento, no modificación, filtros de fechas, errores sin revelar identidad y el flujo del navegador.

## Antes de usar datos reales

Esta demo no es un sistema de autenticación: el dashboard es público y el PIN es ficticio. No introducir reservas ni datos personales reales. Definir e implementar autenticación administrativa, autorización por alojamiento, verificación del huésped, límites de intentos y sesiones. Conectar la fuente de reservas existente como única autoridad. Definir respaldo real, tratamiento y retención de datos, observabilidad y persistencia. La creación administrativa funciona solo en el entorno local. No hay calendario editable, cancelación ni cobros.

La página de configuración documenta decisiones pendientes; no finge guardar opciones. La interfaz del repositorio permite reemplazar la fuente ficticia sin rehacer las vistas.

## Dirección visual

Estancia + Panorama con detalle lateral. Skill aplicada: Frontend Design, publicada oficialmente por Anthropic: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md . Marca petróleo, superficies claras, estados semánticos, densidad mayor en administración y jerarquía más espaciosa en el portal.

## Web pública y catálogo

La portada `/` presenta una colección ficticia con fotografía de referencia. `/alojamientos` permite filtrar por destino, tipo y capacidad; cada espacio tiene una ficha propia. Estos filtros no consultan disponibilidad ni permiten crear reservas. Las fotografías se cargan directamente desde Unsplash, con alternativa visual si no están disponibles; no son imágenes de propiedades reales de Hospedapp.

`/verificar` conduce al prototipo visual. Al completar los pasos sin verificación real, se puede copiar el código o imprimir/guardar como PDF el resumen ficticio. No se generan comprobantes de pago ni se afirma que el resumen acredite una reserva real.

La estructura comercial se inspiró en la referencia Euronest aportada por el usuario, con diseño, textos y catálogo propios. No se copiaron datos personales, documentos, precios ni imágenes del sitio de referencia. No se implementó acceso a datos mediante un enlace secreto sin verificación.

## Fichas de alojamiento ampliadas

El catálogo conserva los tres espacios iniciales y añade diez, para un total de 13. Las fichas comparten una estructura inspirada en los anuncios de Airbnb: galería de cinco imágenes con visor accesible, administración de Hospedapp, características, distribución de dormitorios, servicios, reseñas vacías, referencia de ubicación y normas de muestra. Fotografías de stock compartidas entre fichas: no representan una misma propiedad real.

El panel lateral calcula noches y un total ficticio en COP, incluida una limpieza de prueba. No consulta inventario, no crea reservas ni realiza cobros. Los datos y precios de demostración están centralizados en `src/lib/catalog/properties.ts`; el cálculo puro está en `src/lib/catalog/estimate.ts`. Al cambiar fechas o huéspedes se descarta el resultado anterior. Se admiten entre 1 y 90 noches por simulación.

La interfaz omite avisos de demostración por decisión de diseño; el portal sigue mostrando un registro local fijo, sin autenticar ni consultar reservas reales. La tipografía global usa los tokens `--text-caption`, `--text-small`, `--text-body` y `--text-lead`; la impresión del resumen incluye fotografía en una hoja A4.

## Usuarios y fichas administrativas

`/admin/usuarios` permite crear, editar y buscar perfiles de clientes por nombre, correo, teléfono, WhatsApp, documento y ubicación. Los titulares de las seis reservas aparecen con perfiles ficticios completos: contacto, documento, dirección, contacto de emergencia y notas. El formulario recoge identidad, contacto, dirección, contacto de emergencia y notas; exige nombre y al menos correo o teléfono, y evita duplicados por correo o documento.

El código de cada fila y las llegadas del dashboard abren `/admin/reservas/[code]`. La acción **Ver reserva** abre `/admin/reservas/[code]/resumen`, el documento imprimible con acceso a la ficha de gestión. La ficha reúne cliente, estancia, alojamiento, estado, información del registro, campos pendientes de pagos y notas. Editar el contacto actualiza también el directorio. Los datos de tarifas, pagos y canal que la fuente no proporciona se muestran sin registrar.

Los contactos editados o creados y las notas se guardan en `localStorage` del navegador y se conservan entre recargas, con sincronización entre pestañas del mismo origen. No se comparten entre navegadores ni se guardan en un servidor. Los perfiles son clientes, no cuentas de acceso. Se mantiene el entorno local con datos ficticios; no se implementan cobros ni cambios de estado de la reserva.

## Solicitudes de reserva

Las fichas permiten solicitar una estancia con nombre, teléfono y correo. POST `/api/solicitudes` valida fechas, capacidad y contacto, calcula el importe en servidor y guarda cada solicitud pendiente en `.data/requests` (excluido de Git). Los reintentos con el mismo identificador no duplican la solicitud. El dashboard lee ese almacén; el botón Actualizar solicitudes recarga la lista. No modifica reservas ni inventario. Este almacén es local y el dashboard sigue sin autenticación: antes de publicar, incorporar acceso administrativo, permisos por alojamiento y persistencia de producción.

## Catálogo administrable

`/admin/alojamientos` permite crear y editar hospedajes, sus fotos (1–5 URL HTTPS), servicios, capacidad, tarifas y puntuación entera de 0 a 5 estrellas. La puntuación es editorial del alojamiento, no una media de reseñas. La casilla «Mostrar en la web pública» permite guardar borradores.

El repositorio `src/lib/server/catalog.ts` combina las 13 fichas iniciales con los cambios persistidos en `.data/properties`. La portada, el catálogo, las fichas y la API de solicitudes consultan esa misma fuente. Las páginas públicas son dinámicas; un borrador no aparece en listados ni en su URL directa. El almacenamiento sigue siendo local y requiere autenticación y permisos administrativos antes de desplegarse.

En la ficha, adultos y niños usan contadores. Los niños tienen edades obligatorias de 0 a 12 años; 0 corresponde a menos de un año. Todos cuentan para la capacidad. El servidor valida la composición del grupo y conserva las edades en la solicitud y en el dashboard. No se aplican descuentos por edad sin una regla tarifaria definida.

## Centro del cliente y reservas desde administración

La acción **Ver** de Usuarios abre `/admin/usuarios/[id]`: datos completos editables, métricas de estancias e historial de todas las reservas del cliente. El enlace **Crear reserva** preselecciona a ese cliente. La relación usa un `customerId` estable, permite múltiples reservas y conserva los identificadores de los perfiles existentes; nunca agrupa personas por nombre o correo.

`/admin/reservas/nueva`, accesible desde Reservas y Panorama, permite elegir un cliente con buscador, crear un usuario sin salir del formulario o reservar para un invitado. Crear un usuario lo guarda inmediatamente en el directorio, aunque después se cancele la reserva. Los invitados guardan su contacto en la reserva sin crear un perfil. Los resultados de clientes solo aparecen al escribir. El alojamiento se elige desde el catálogo persistido, con búsqueda por nombre, destino o zona y actualización sin salir del formulario. El catálogo se vuelve a consultar al guardar. El formulario recoge fechas, adultos, niños, una ficha por persona (nombre, documento, nacionalidad y contacto; edad de 0 a 17 años para niños), hora, estado inicial y notas. El titular puede reservar sin hospedarse.

Las reservas administrativas se guardan en `hospedapp.reservations.v1` en el navegador y se incorporan al listado, Panorama, ficha individual e historial del cliente; pueden abrirse por URL y recargarse en ese mismo navegador. Se validan fechas reales, estancias de 1 a 90 noches, huéspedes enteros positivos, fichas individuales, capacidad total incluidos niños y coincidencias de fechas para el mismo identificador de alojamiento (excluyendo canceladas y no presentadas). Se permite una entrada el día de salida de otra reserva. El bloqueo entre pestañas y un identificador de envío evitan duplicar la misma operación. Esta disponibilidad solo considera las reservas del entorno local; no consulta inventarios externos.

El código de seis dígitos es una referencia, no una credencial. Estas reservas no se conectan aún al portal del huésped, al servicio de verificación ni a cobros. Contactos y notas siguen guardándose en este navegador; las solicitudes enviadas desde el catálogo conservan su flujo independiente en el servidor local.

## Moneda y operación

La aplicación usa EUR, centralizado en `src/lib/catalog/money.ts`, con dos decimales y redondeo a céntimos. Tarifas y solicitudes nuevas guardan `currency: "EUR"`. El catálogo inicial usa tarifas de muestra en euros (60–120 EUR/noche y 15 EUR de limpieza), sin conversión de divisas. No había propiedades ni solicitudes persistidas al efectuar el cambio. Hospedapp administra todas las propiedades; las fichas no muestran anfitriones individuales.

Los encabezados de sección muestran solo su título, sin etiquetas superiores ni subtítulos introductorios. Los perfiles de muestra usan correos `example.com`, documentos con prefijo `DEMO` y teléfonos ficticios. Una actualización única completa campos vacíos de contactos ya guardados sin sustituir los valores existentes; las ediciones posteriores se conservan.

El documento administrativo comparte el contenido en pantalla y en impresión tamaño carta mediante **Imprimir / guardar PDF**. Incluye titular, alojamiento, fechas, ocupación, huéspedes y observaciones actualizadas; admite varias páginas. El alojamiento se conserva como una instantánea de la reserva. Los registros anteriores siguen siendo compatibles y señalan cuando no se registraron las fichas de huéspedes. No acredita pagos.

### Propietarios, PQRS y páginas legales

`/administrar-mi-inmueble` y `/pqrs` envían mensajes a `/api/contactos`.
Se validan en servidor y se conservan en `.data/contact-messages` con referencia,
fecha y versión de autorización. El dashboard `/admin` muestra ambas bandejas;
el botón Actualizar bandeja recoge nuevos mensajes. El almacenamiento es local,
no envía correos ni sustituye una integración de atención. Los reintentos con el
mismo identificador no crean duplicados.

Las páginas `/legal/privacidad`, `/legal/terminos` y `/legal/cookies` contienen
una base informativa. Antes de publicar: completar razón social, NIT, domicilio,
contacto del responsable, conservación, proveedores, condiciones comerciales y
registros aplicables, y validar los textos. El dashboard local aún requiere
control de acceso antes de recibir datos reales.

Verificación: `npm run test:e2e -- tests/e2e/contact-navigation.spec.ts` cubre
envío, persistencia, reintentos, autorización, errores y navegación en móvil y
escritorio.

## Documento de reserva y enlace del cliente

La reserva ficticia `071438` muestra una familia de dos adultos y dos niños (8 y 5 años), con fotografía del catálogo. Alojamientos permite editar dirección exacta, horarios, teléfono de recepción e indicaciones de llegada. Estos campos se incorporan a las reservas nuevas; los documentos antiguos completan los datos que falten desde el catálogo.

Al abrir el documento administrativo se guarda una copia de su contenido en `.data/reservation-documents`. El QR se genera localmente con `qrcode` y abre `/reserva/[token]`: una vista de consulta imprimible, sin controles de administración y sin depender de localStorage. El token aleatorio de 192 bits es estable para esa reserva. El enlace permite ver el contenido del documento a quien lo tenga; las notas privadas y los contactos de emergencia del perfil quedan fuera. Al reabrir el documento administrativo se actualiza la copia con los datos mostrados. Las solicitudes simultáneas conservan un único token.

`PUBLIC_SITE_URL` permite configurar el dominio accesible por los clientes. Sin esa variable se usa el origen del navegador. Un QR con `127.0.0.1` o `localhost` solo abre el servidor en esa misma máquina: para escanear desde un móvil se necesita un servidor y una dirección accesibles desde ese dispositivo. La versión local mantiene las limitaciones de autenticación y almacenamiento indicadas arriba; no se ha desplegado.

La vista administrativa y la del cliente usan una hoja carta (8,5 × 11 pulgadas; 816 × 1056 píxeles CSS a 96 ppp), ampliada al 125 % en escritorio hasta 1020 píxeles de ancho. La impresión usa una página nombrada `reservation-letter` para conservar el tamaño de otros documentos. Los datos del inmueble se agrupan junto al título, los servicios aparecen en pills y la tabla de huéspedes incluye tipo y número de identificación, edad, nacionalidad y contacto. Las instrucciones de llegada aparecen después de la tabla. En móvil, la tabla permite desplazamiento horizontal sin desbordar la página; en impresión repite encabezados cuando necesita varias páginas.
