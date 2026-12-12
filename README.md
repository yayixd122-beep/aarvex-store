# AARACH

Tienda de suscripciones y servicios digitales con Next.js App Router.

## Desarrollo

```sh
npm install
npm run dev
npm run lint
npm run build
npm start
```

El dominio oficial de AARACH es `https://aarach.store`. La URL se configura en `src/lib/seo.ts` y se usa para `metadataBase`, las etiquetas canónicas, Open Graph, los datos estructurados y las URL de `sitemap.xml` y `robots.txt`. `NEXT_PUBLIC_SITE_URL` ya no interviene en la configuración SEO. Las vistas previas de Vercel solicitan a los robots que omitan la indexación.

El catálogo se gestiona en `src/lib/catalog.ts` y el WhatsApp comercial en `src/lib/commercial.ts`. Los precios se registran en céntimos de sol. Cada servicio usa su propia ruta y una ilustración WebP en `public/media`. Para añadir una variante con la misma duración que otra, usa identificadores de plan distintos.

El navegador conserva el carrito, el borrador de AARACH WEB, los favoritos y la comparación. Finalizar un pedido abre WhatsApp con el resumen para que el cliente revise y envíe el mensaje.

Los niveles, las exclusiones y los combos prediseñados se gestionan en `src/lib/web-config.ts`. Los servicios elegibles distintos determinan el nivel y el descuento se aplica a su subtotal en céntimos. Una exclusión con `slug` cubre un servicio completo. Si incluye `planId`, cubre ese plan. Activa un combo con `active: true` tras su aprobación comercial.

## Recursos gráficos

Las ilustraciones de `public/media` se generaron con ImageGen para AARACH. La portada representa placas de grafito y metal cepillado con símbolos genéricos de reproducción, sonido, creatividad y televisión sobre fondo negro. El catálogo utiliza una cuadrícula de piezas de metal con símbolos independientes para cada servicio. Las fuentes Inter e Inter Tight y sus licencias OFL se alojan en `public/fonts`.

<details>
<summary>Prompts de ImageGen</summary>

**Portada**

> Use case stylized-concept. Generate a single widescreen cinematic photorealistic 3D hero backdrop for a premium digital subscription store named AARACH, no lettering anywhere. Pure absolute black background (#000000), upper 38% uninterrupted pure black for existing website headline overlay. Lower 62% dramatic striking wide close-up cluster of five precision-machined dark graphite and brushed silver rounded rectangular tiles floating and overlapping with tilted perspective, like luxury technology objects. Center prominent polished silver dimensional play triangle inset into a charcoal tile, supporting generic glyphs such as sound waves, four point star, and digital screen subtly engraved on nearby tiles. One blue anodized edge as restrained hint of color. Product photography with realistic crisp metallic reflections and black negative space, not neon. Makes original proprietary-free tech artwork. No brands, no words, no logos, no watermark, no website UI. Strong visual mass in the lower central region and pure black borders.

**Catálogo**

> Use case product-mockup. One perfectly regular 4 columns by 4 rows contact sheet of 16 separate photographic 3D catalog illustrations, square canvas, edge-to-edge equal cells, NO gutters, NO borders, NO text, no logos, no lettering, each object centered exactly within its own cell with 20% surrounding space. Consistent premium minimal brushed-metal studio-lit rounded square app-like objects on near-black cell backgrounds, varied restrained accents and embossed distinct physical symbols. Row one left to right: crimson play triangle, burnt orange crescent spiral, deep navy shooting star, rich blue sports ball. Row two: purple cinematic aperture, cobalt mountain, azure fast-forward, amber monitor. Row three: green sound waves, turquoise brush nib, silver editing scissors, coral stacked shapes. Row four: orange document grid, cool blue four-point star, muted cyan vintage television, graphite headphones. Original non-branded imagery. Keep every icon separate and no object crosses cells, intentional high contrast for small cards.

</details>
