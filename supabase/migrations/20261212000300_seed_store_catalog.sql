begin;

insert into public.aarach_products (slug, name, category, description, image, available) values
  ('netflix-premium', 'Netflix Premium', 'entretenimiento', 'Encuentra series, películas y documentales para tu próxima noche de streaming.', '/media/netflix-premium.webp', true),
  ('crunchyroll', 'Crunchyroll', 'entretenimiento', 'Un servicio de streaming dedicado al anime.', '/media/crunchyroll.webp', true),
  ('disney-plus', 'Disney+', 'entretenimiento', 'Películas, series y documentales en una plataforma de streaming.', '/media/disney-plus.webp', true),
  ('disney-plus-espn', 'Disney+ + ESPN', 'entretenimiento', 'Entretenimiento de Disney+ y contenido deportivo de ESPN.', '/media/disney-plus-espn.webp', true),
  ('hbo-max', 'HBO Max', 'entretenimiento', 'Streaming de series, películas y documentales de HBO Max.', '/media/hbo-max.webp', true),
  ('paramount-plus', 'Paramount+', 'entretenimiento', 'Series, películas y entretenimiento en streaming.', '/media/paramount-plus.webp', true),
  ('prime-video', 'Prime Video', 'entretenimiento', 'Descubre series y películas en la plataforma de streaming Prime Video.', '/media/prime-video.webp', true),
  ('directv-go-l1-max', 'DirecTV GO + L1 Max (TV)', 'entretenimiento', 'Una opción de televisión digital con DirecTV GO y L1 Max.', '/media/directv-go-l1-max.webp', true),
  ('spotify-premium', 'Spotify Premium', 'musica', 'Música y podcasts en la plataforma de audio Spotify.', '/media/spotify-premium.webp', true),
  ('canva-pro', 'Canva Pro', 'diseno', 'Crea presentaciones, publicaciones y otros proyectos de diseño visual.', '/media/canva-pro.webp', true),
  ('capcut-pro', 'CapCut Pro', 'diseno', 'Una herramienta para editar videos y dar forma a tus proyectos audiovisuales.', '/media/capcut-pro.webp', true),
  ('adobe-express', 'Adobe Express', 'diseno', 'Crea piezas gráficas y contenido para tus proyectos digitales.', '/media/adobe-express.webp', true),
  ('office-365', 'Office 365', 'productividad', 'Herramientas de productividad para documentos, hojas de cálculo y presentaciones.', '/media/office-365.webp', true),
  ('gemini-pro', 'Gemini Pro', 'productividad', 'Un asistente de inteligencia artificial para explorar ideas y trabajar con texto.', '/media/gemini-pro.webp', true),
  ('iptv', 'IPTV', 'television', 'Televisión distribuida a través de internet. Elige la duración de tu suscripción.', '/media/iptv.webp', true)
on conflict (slug) do nothing;

insert into public.aarach_plans (product_slug, code, name, months, price_cents) values
  ('netflix-premium', '1', 'Premium', 1, 1300),
  ('crunchyroll', '1', 'Suscripción', 1, 700),
  ('disney-plus', '1', 'Suscripción', 1, 800),
  ('disney-plus-espn', '1', 'Disney+ + ESPN', 1, 800),
  ('hbo-max', '1', 'Suscripción', 1, 800),
  ('paramount-plus', '1', 'Suscripción', 1, 800),
  ('prime-video', '1', 'Suscripción', 1, 700),
  ('directv-go-l1-max', '1', 'DirecTV GO + L1 Max (TV)', 1, 1500),
  ('spotify-premium', '1', 'Premium', 1, 850),
  ('canva-pro', '1', 'Pro', 1, 400),
  ('canva-pro', '3', 'Pro', 3, 500),
  ('canva-pro', '6', 'Pro', 6, 800),
  ('canva-pro', '12', 'Pro', 12, 1000),
  ('capcut-pro', '1', 'Pro', 1, 1100),
  ('adobe-express', '1', 'Suscripción', 1, 1500),
  ('office-365', '1', 'Suscripción', 1, 1000),
  ('gemini-pro', '18', 'Pro', 18, 1000),
  ('iptv', '1', 'Suscripción', 1, 550),
  ('iptv', '3', 'Suscripción', 3, 1200),
  ('iptv', '6', 'Suscripción', 6, 2100)
on conflict (product_slug, code) do nothing;

commit;
