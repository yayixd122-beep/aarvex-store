# Auditoría técnica de AARACH

12 de diciembre de 2026. Línea base en aarach.store antes de aplicar las correcciones y verificación en una compilación local de producción. Las seis páginas legales permanecen en la vista privada de Vercel.

## Estabilidad visual

Se midió CLS en Chrome a 1440 × 900 px con la API Layout Instability. Para portada, tienda y AARACH WEB se usó caché desactivada, 100 ms de latencia y 160 kB/s de transferencia. El pedido directo se midió con la conexión normal en la línea base y con la misma limitación de red en la compilación corregida. Las cifras corresponden a las sesiones de laboratorio observadas.

| Ruta | Sitio público | Compilación corregida |
| --- | ---: | ---: |
| Portada | 0.21518 | 0.00141 |
| Tienda | 0.21518 | 0.00036 |
| AARACH WEB | 0.30688 | 0.00070 |
| Finalizar pedido directo | 0.10298 | 0.00013 |

La pantalla de carga global dejaba inicialmente visible el footer a media altura. Al renderizar la página, el footer salía del área visible y el espacio de la barra de desplazamiento cambiaba. Se retiró esa pantalla global, se reservó el espacio de la barra donde corresponde y se mantuvieron estados de carga locales. En Tienda y AARACH WEB, esos estados reutilizan la estructura inicial de los controles y permanecen inactivos hasta que la vista interactiva está disponible. El paso de finalizar pedido reserva altura en escritorio. Las fuentes Inter e Inter Tight se precargan con `next/font/local` y mantienen sus archivos existentes.

Queda por medir el percentil 75 de escritorio con tráfico real tras un futuro despliegue de las correcciones. [Método y umbrales de CLS](https://web.dev/articles/cls)

## Imágenes y accesibilidad

- Todas las imágenes HTML inspeccionadas tienen atributo `alt`. La ilustración principal y los iconos de planes repiten o decoran información ya expresada por texto, por lo que conservan `alt=""`. Las imágenes de vista previa social llevan una descripción de la ilustración o del servicio.
- La imagen principal conservó sus 1600 × 900 px. Su WebP fuente pasó de 69 654 a 53 238 bytes, un 24 % menos. En la muestra de escritorio, la versión WebP servida pasó de 32 008 a 25 364 bytes, un 21 % menos. El navegador pasó a seleccionar una variante de 1440 px para esa vista. Se ajustaron tamaños responsivos de la portada y fichas y se conservaron las dimensiones intrínsecas de las tarjetas.
- El borde del buscador global pasó de aproximadamente 1.42:1 a 4.12:1 frente al fondo del campo. En los pares de texto comprobados se obtuvieron 4.73:1 en el botón principal, 4.66:1 para texto secundario sobre el fondo claro y 5.79:1 para enlaces sobre ese fondo. [WCAG 2.2 sobre contraste del texto](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) · [Contraste de componentes](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast)
- Se ordenaron los niveles de encabezados del catálogo y se asocian los controles de navegación con los paneles que abren. El foco del buscador se restaura al reabrirlo incluso durante la animación de cierre. Axe-core no reportó infracciones automáticas en las páginas y estados analizados en reposo. Esta revisión no equivale a una certificación WCAG.

## Rutas, formularios y WhatsApp

- Se rastrearon 25 rutas y 70 destinos internos distintos, incluidos fragmentos y enlaces con parámetros. Se comprobaron 16 mensajes o enlaces de WhatsApp distintos. No se encontraron enlaces internos rotos en este alcance.
- Se conservó la 404 personalizada. Devuelve HTTP 404 y marca `noindex` para rutas inexistentes. La ficha dinámica espera el resultado estático para entregar un 404 también en la primera visita a un servicio inexistente.
- El único formulario público es el buscador GET. No escribe datos ni envía mensajes. Las búsquedas se limitan a 120 caracteres en los dos controles y al leer el parámetro de la URL. El Libro privado carece de envío, y los pedidos abren un enlace de WhatsApp para que el cliente decida si envía el mensaje. No existe un endpoint de recepción que necesite CAPTCHA o protección antispam en este estado.
- `wa.me` respondió con una redirección al número +51 917 974 811 y preservó el texto codificado. Se comprobaron consultas, enlaces de fichas y el contenido del pedido. Las pruebas no enviaron mensajes. [Formato oficial de enlaces de WhatsApp](https://faq.whatsapp.com/5913398998672934/?locale=es_LA)

## Seguridad y dependencias

- Se añadieron encabezados contra incrustación externa, interpretación incorrecta de MIME y divulgación de la URL completa al seguir enlaces externos. Se restringieron el destino de formularios, el elemento `base`, los objetos embebidos y los permisos de cámara, micrófono y ubicación. Las respuestas ya no anuncian `X-Powered-By`. Vercel ya entrega HSTS en el dominio público. [Referencia de encabezados de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)
- El optimizador admite las imágenes WebP locales de `/media/`. No se habilitaron orígenes remotos. Se revisaron el JSON-LD, que se serializa y escapa, y los enlaces externos que abren una pestaña aparte.
- `npm audit --json` informó cero vulnerabilidades conocidas en el registro consultado. Dependencias y archivo de bloqueo siguen iguales.
- El endpoint de plataforma `/_vercel/insights/script.js` devuelve 404 con `next start` fuera de Vercel. El endpoint público respondió correctamente y la integración quedó intacta.

## Verificación

- `npm.cmd run build`, `npm.cmd run lint` y `git diff --check`.
- Chrome a 320, 390, 768 y 1440 px. No se observó desbordamiento horizontal ni fallos de carga de las imágenes comprobadas.
- Chrome con vista móvil de 390 px y Edge a 1440 px completaron la búsqueda con teclado, navegación por categoría, guardado en favoritos y comparación, carrito individual, descuento de AARACH WEB, pedido de grupo y vista previa del mensaje. Se verificó la preferencia de movimiento reducido. Queda fuera de esta muestra la prueba en Safari, Firefox y dispositivos móviles físicos.
- La vista legal privada continúa requiriendo sesión. Las rutas legales siguen fuera del dominio público.
