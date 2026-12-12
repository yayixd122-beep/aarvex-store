# Panel administrativo de AARACH

El panel está disponible en `/admin` y el acceso en `/admin/login`. El entorno local usa `.env.local` con `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. El archivo está ignorado por Git. El panel no necesita una clave secreta ni una clave `service_role`.

## Crear la primera cuenta

1. En Supabase, abre **Authentication → Sign In / Providers**. Desactiva **Allow new users to sign up** y mantén habilitado el proveedor **Email**. La creación manual desde el panel de Supabase seguirá disponible. [Configuración general de Auth](https://supabase.com/docs/guides/auth/general-configuration)
2. En **SQL Editor**, abre una consulta, pega el contenido de [la migración de administradores](supabase/migrations/20261212000100_create_admin_users.sql) y ejecútalo una vez. Alternativamente, puedes aplicarla con el flujo de migraciones de la CLI usando el proyecto vinculado. [Migraciones de Supabase](https://supabase.com/docs/guides/deployment/database-migrations)
3. En **Authentication → Users → Add user**, crea un usuario con tu correo y contraseña. Confirma el correo de la cuenta que acabas de crear, mediante la opción de confirmación al crearla o mediante la confirmación de Auth que use el proyecto. Guarda el UUID que aparece en la ficha del usuario. [Usuarios de Supabase Auth](https://supabase.com/docs/guides/auth/users)
4. En **SQL Editor**, ejecuta la siguiente instrucción sustituyendo `TU_UUID_DE_AUTH` por el UUID real. La fila concede acceso exclusivamente a esa cuenta.

```sql
insert into public.admin_users (user_id, role)
values ('TU_UUID_DE_AUTH'::uuid, 'admin')
on conflict (user_id) do nothing;
```

5. Ejecuta `npm.cmd run dev` y abre `http://localhost:3000/admin/login`, o el puerto que indique Next. Prueba la cuenta autorizada, comprueba que una cuenta sin fila de administrador no entra y confirma que tras cerrar sesión una visita directa a `/admin` redirige al login. Haz estas pruebas con el proyecto alojado antes de publicar.

Para quitar acceso al panel, elimina la fila del UUID en `public.admin_users` desde SQL Editor. La autorización consulta la membresía en cada render protegido. Eliminar el usuario de Auth elimina su membresía por clave foránea.

## Permisos y alcance

- El servidor verifica la identidad con Supabase Auth y comprueba el rol en la tabla. Las cuentas autenticadas solo pueden leer su propia membresía. No hay permisos de insertar, editar o borrar desde la aplicación. `anon` no tiene acceso a la tabla. [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- Supabase SSR guarda la sesión administrativa en cookies `HttpOnly` limitadas a `/admin`, con `SameSite=Lax` y `Secure` en producción. El Proxy renueva las cookies solo en rutas administrativas. El servidor vuelve a comprobar identidad y rol antes de renderizar el panel. Las respuestas administrativas indican `private, no-store` y `noindex, nofollow`. [Supabase SSR y cookies](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- El cliente de navegador está configurado para acceso público sin persistencia de sesión. El panel ejecuta el inicio de sesión, el cierre de sesión y las lecturas protegidas en el servidor. Los permisos de base de datos se evalúan con el token del usuario y RLS.
- La membresía administrativa proviene de la primera migración. Las tablas comerciales permiten acceso únicamente con RLS y rol de administrador. Los cambios de pedidos y suscripciones pasan por funciones transaccionales. Las futuras tablas deberán declarar sus permisos y políticas en su propia migración.

## Activar los módulos comerciales

1. En el **SQL Editor** del mismo proyecto, conserva la migración de administradores que ya aplicaste. Ejecuta primero [las tablas, permisos y funciones comerciales](supabase/migrations/20261212000200_aarach_commerce.sql) y luego [la copia inicial del catálogo](supabase/migrations/20261212000300_seed_store_catalog.sql). Si administras las migraciones mediante CLI, usa el historial de tu proyecto y aplica las pendientes en el mismo orden. [Migraciones de Supabase](https://supabase.com/docs/guides/deployment/database-migrations)
2. Ejecuta `npm.cmd run dev` y entra al panel. En **Productos** deben aparecer los 15 productos y sus 20 planes originales. La copia inicial conserva el identificador público de cada producto y plan, así como su descripción, imagen, categoría, duración, precio y disponibilidad. Reaplicar el archivo del catálogo conserva los registros ya editados.
3. Para revisar también la tienda pública **local**, agrega `AARACH_CATALOG_SOURCE=supabase` a `.env.local` después de aplicar ambas migraciones y reinicia Next.js. Para una compilación en ese modo, la API de Supabase debe estar accesible durante el build. Con el modo activado, las ediciones se reflejan en los productos, planes, carrito, AARACH WEB, pedidos por WhatsApp, enlaces del sitemap y el WhatsApp de soporte. Sin la variable, la tienda sigue usando su catálogo local. El proyecto desplegado en producción no cambia por completar estos pasos.
4. Prueba con datos de prueba en una base separada. Registra un cliente y un pedido, pásalo de pendiente a pagado y luego a entregado y revisa la suscripción generada. Verifica también la exclusión del estado cancelado y consulta **Ajustes** para cambiar los días del aviso.

### Criterios del panel

- **Inicio.** Las ventas cuentan pedidos pagados o entregados y el ingreso suma sus importes en céntimos de sol. Los pedidos cancelados quedan excluidos. El total de clientes cuenta registros reales y las suscripciones vigentes se calculan con la fecha de Perú. Los avisos incluyen las suscripciones que vencen hoy o dentro del plazo configurado y se muestran en el panel.
- **Pedidos.** La creación es manual. Guarda el producto, plan, duración y precio de cada línea en el momento de registrarla. Los pedidos empiezan en pendiente. Un pedido pendiente puede pagarse o cancelarse y uno pagado puede entregarse o cancelarse. Cancelar en el panel no devuelve dinero automáticamente.
- **Suscripciones.** La entrega crea una suscripción por unidad contratada. El vencimiento marca el primer día sin servicio. Una renovación extiende la suscripción desde el vencimiento vigente o desde hoy si ya venció, y deja el historial de fechas. Registrar una renovación por sí sola no crea un cobro ni un pedido. El panel no envía avisos externos.
- **Ajustes.** El WhatsApp comercial se publica en el flujo de la tienda solo al activar el modo Supabase. El correo de contacto y las instrucciones de pago quedan para uso del panel. No hay campos para contraseñas de servicios digitales.
