# Sistema de diseño Hospeadd

Hospeadd habla con calidez y claridad a las personas que gestionan alojamientos. La identidad combina una casa con un signo de suma: recibir y añadir valor a cada estancia. La guía visual está disponible en la raíz de la aplicación.

## Marca

- Logotipo: `public/brand/hospeadd-logo.svg`.
- Símbolo: `public/brand/hospeadd-symbol.svg`.
- Usa el símbolo cuando el espacio sea reducido y el logotipo completo cuando haya espacio suficiente. Conserva una separación alrededor equivalente al signo de suma. Evita deformarlo o cambiar sus colores sin una variante aprobada.
- El SVG del logotipo usa Manrope con Arial como alternativa; para reproducción exacta fuera de la app, convierte el texto a trazados en una herramienta vectorial.

## Fundamentos

| Token          | Valor     | Uso                                                  |
| -------------- | --------- | ---------------------------------------------------- |
| `--forest`     | `#214B40` | Acciones principales, marca y superficies destacadas |
| `--sage`       | `#B7CBB7` | Apoyos gráficos y superficies suaves                 |
| `--sand`       | `#F4ECDD` | Superficies cálidas y acentos de fondo               |
| `--terracotta` | `#D98763` | Acentos puntuales, no texto pequeño sobre blanco     |
| `--ink`        | `#203B33` | Texto principal                                      |
| `--canvas`     | `#F7F8F4` | Fondo general                                        |
| `--border`     | `#E5EAE3` | Bordes y separadores                                 |

Manrope se utiliza para títulos y marca; DM Sans para texto y controles. La escala de espaciado se basa en múltiplos de 4 px. Los controles usan esquinas de 8 px; las tarjetas, de 14 a 18 px. Los estados combinan color y texto: confirmada, pendiente y cancelada. No depender solo del color para comunicar información.

## Uso en producto

Los tokens CSS viven en `src/app/globals.css`. Utiliza `--forest` para la acción primaria, reserva los acentos para destacar información y mantén fondos claros para facilitar la lectura. Los ejemplos de botones, búsqueda, estados y tarjetas en la guía son muestras visuales; el panel de reservas es una vista conceptual con datos ficticios, no una interfaz operativa.
