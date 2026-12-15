# Contenedores y espaciado

La geometría de página se define en `src/app/layout-system.css`. Se importa después
de los estilos de componentes y antes del documento imprimible. Las reglas de
contenedor están limitadas a pantalla para conservar el formato A4.

- Público: ancho exterior máximo 1440 px, margen interior 28 px; 20 px hasta 760 px.
- Lectura: máximo 850 px para documentos legales.
- Administración: máximo 1500 px dentro del área posterior a la barra lateral.
- Secciones: separación de 64 px en escritorio y 40 px en móvil.

Usar `Container` de `src/components/layout/container.tsx` para nuevas páginas y
secciones. Permite `as="main"`, `as="section"` y `size="reading"`. Los componentes
interiores no deben agregar otro contenedor de página ni un segundo margen lateral.
Los shells de administración y pie de página consumen los mismos tokens.

Componentes compartidos: StaySearch (buscador), PropertyCard (alojamientos),
StayImage (fotografías con proporciones conservadas), ReservationLookup (acceso al
portal de reservas), Button, Input y Panel. El acceso de reserva reutiliza el flujo
existente de `/mi-reserva`; no realiza una segunda consulta ni modifica el estado.

Los estilos de cada tarjeta conservan su padding interno. No resolver una
alineación de página añadiendo márgenes aislados en una tarjeta o un título.

ReservationLookup ahora acepta el enlace privado `/reserva/[token]` o su token de
48 caracteres. Consulta `/api/reservas/acceso` antes de navegar y distingue 404,
410 y fallos de conexión. No utiliza el código corto de seis dígitos como prueba
de identidad. La consulta lee los documentos publicados en el servidor mediante
el enlace/QR del dashboard; las reservas guardadas únicamente en localStorage no
se convierten automáticamente en documentos consultables.

La estancia se considera vencida cuando su salida es anterior al día actual en
America/Bogota, o cuando tiene estado completed. En la fecha de salida permanece
consultable mientras no esté marcada como finalizada. No se modifica la reserva.
