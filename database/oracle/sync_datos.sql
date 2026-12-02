-- =============================================================================
-- Script de sincronizacion Oracle <-> MongoDB (idempotente)
-- Alinea los titulos adicionales de MongoDB (Dune: Parte Dos, Berserk) con
-- IDs numericos 51 y 52 en Oracle (CONTENIDO, CONTENIDO_CATEGORIA y CAPITULO)
-- para habilitar fn_perfil_apto y sp_registrar_reproduccion.
-- =============================================================================

-- 1. Productoras requeridas
MERGE INTO PRODUCTORA p
USING (SELECT 16 AS id_productora, 'Legendary Pictures' AS nombre, 'www.legendary.com' AS web FROM dual) src
ON (p.id_productora = src.id_productora)
WHEN NOT MATCHED THEN
  INSERT (id_productora, nombre, web) VALUES (src.id_productora, src.nombre, src.web);

MERGE INTO PRODUCTORA p
USING (SELECT 17 AS id_productora, 'OLM' AS nombre, 'www.olm.co.jp' AS web FROM dual) src
ON (p.id_productora = src.id_productora)
WHEN NOT MATCHED THEN
  INSERT (id_productora, nombre, web) VALUES (src.id_productora, src.nombre, src.web);

-- 2. Contenidos 51 (Dune: Parte Dos) y 52 (Berserk)
MERGE INTO CONTENIDO c
USING (
  SELECT 51 AS id_contenido,
         'Dune: Parte Dos' AS titulo,
         'Paul Atreides se une a Chani y a los Fremen mientras busca venganza contra los conspiradores que destruyeron a su familia.' AS sinopsis,
         2024 AS anio_lanzamiento,
         166 AS duracion_minutos,
         16 AS id_productora,
         1 AS id_tipo_contenido,
         3 AS id_clasif_edad
  FROM dual
) src
ON (c.id_contenido = src.id_contenido)
WHEN NOT MATCHED THEN
  INSERT (id_contenido, titulo, sinopsis, anio_lanzamiento, duracion_minutos, PRODUCTORA_id_productora, TIPO_CONTENIDO_id_tipo_contenido, CLASIF_EDAD_id_clasif_edad)
  VALUES (src.id_contenido, src.titulo, src.sinopsis, src.anio_lanzamiento, src.duracion_minutos, src.id_productora, src.id_tipo_contenido, src.id_clasif_edad);

MERGE INTO CONTENIDO c
USING (
  SELECT 52 AS id_contenido,
         'Berserk' AS titulo,
         'Guts, un solitario mercenario que blande una espada colosal, se une a la Banda del Halcón liderada por el carismático Griffith, forjando un destino marcado por la ambición y la traición.' AS sinopsis,
         1997 AS anio_lanzamiento,
         25 AS duracion_minutos,
         17 AS id_productora,
         2 AS id_tipo_contenido,
         5 AS id_clasif_edad
  FROM dual
) src
ON (c.id_contenido = src.id_contenido)
WHEN NOT MATCHED THEN
  INSERT (id_contenido, titulo, sinopsis, anio_lanzamiento, duracion_minutos, PRODUCTORA_id_productora, TIPO_CONTENIDO_id_tipo_contenido, CLASIF_EDAD_id_clasif_edad)
  VALUES (src.id_contenido, src.titulo, src.sinopsis, src.anio_lanzamiento, src.duracion_minutos, src.id_productora, src.id_tipo_contenido, src.id_clasif_edad);

-- 3. Categorias asociadas (Ciencia Ficcion=5, Aventura=10, Accion=1, Animacion=9, Drama=3, Fantasia=6)
MERGE INTO CONTENIDO_CATEGORIA cc
USING (SELECT 51 AS id_contenido, 5 AS id_categoria FROM dual) src
ON (cc.CONTENIDO_id_contenido = src.id_contenido AND cc.CATEGORIA_id_categoria = src.id_categoria)
WHEN NOT MATCHED THEN INSERT (CONTENIDO_id_contenido, CATEGORIA_id_categoria) VALUES (src.id_contenido, src.id_categoria);

MERGE INTO CONTENIDO_CATEGORIA cc
USING (SELECT 51 AS id_contenido, 10 AS id_categoria FROM dual) src
ON (cc.CONTENIDO_id_contenido = src.id_contenido AND cc.CATEGORIA_id_categoria = src.id_categoria)
WHEN NOT MATCHED THEN INSERT (CONTENIDO_id_contenido, CATEGORIA_id_categoria) VALUES (src.id_contenido, src.id_categoria);

MERGE INTO CONTENIDO_CATEGORIA cc
USING (SELECT 51 AS id_contenido, 1 AS id_categoria FROM dual) src
ON (cc.CONTENIDO_id_contenido = src.id_contenido AND cc.CATEGORIA_id_categoria = src.id_categoria)
WHEN NOT MATCHED THEN INSERT (CONTENIDO_id_contenido, CATEGORIA_id_categoria) VALUES (src.id_contenido, src.id_categoria);

MERGE INTO CONTENIDO_CATEGORIA cc
USING (SELECT 52 AS id_contenido, 9 AS id_categoria FROM dual) src
ON (cc.CONTENIDO_id_contenido = src.id_contenido AND cc.CATEGORIA_id_categoria = src.id_categoria)
WHEN NOT MATCHED THEN INSERT (CONTENIDO_id_contenido, CATEGORIA_id_categoria) VALUES (src.id_contenido, src.id_categoria);

MERGE INTO CONTENIDO_CATEGORIA cc
USING (SELECT 52 AS id_contenido, 3 AS id_categoria FROM dual) src
ON (cc.CONTENIDO_id_contenido = src.id_contenido AND cc.CATEGORIA_id_categoria = src.id_categoria)
WHEN NOT MATCHED THEN INSERT (CONTENIDO_id_contenido, CATEGORIA_id_categoria) VALUES (src.id_contenido, src.id_categoria);

MERGE INTO CONTENIDO_CATEGORIA cc
USING (SELECT 52 AS id_contenido, 6 AS id_categoria FROM dual) src
ON (cc.CONTENIDO_id_contenido = src.id_contenido AND cc.CATEGORIA_id_categoria = src.id_categoria)
WHEN NOT MATCHED THEN INSERT (CONTENIDO_id_contenido, CATEGORIA_id_categoria) VALUES (src.id_contenido, src.id_categoria);

-- 4. Temporada 21 (Berserk 1997) y Capitulos requeridos por sp_registrar_reproduccion
MERGE INTO TEMPORADA t
USING (SELECT 21 AS id_temporada, 1 AS numero_temporada, 'Temporada 1' AS titulo, 1997 AS anio_lanzamiento FROM dual) src
ON (t.id_temporada = src.id_temporada)
WHEN NOT MATCHED THEN
  INSERT (id_temporada, numero_temporada, titulo, anio_lanzamiento)
  VALUES (src.id_temporada, src.numero_temporada, src.titulo, src.anio_lanzamiento);

MERGE INTO CAPITULO cap
USING (SELECT 51 AS id_capitulo, 1 AS numero_episodio, 'Dune: Parte Dos' AS titulo, 166 AS duracion_minutos, 'Largometraje completo' AS sinopsis, 20 AS id_temporada, 1 AS id_audio, 10 AS id_subtitulos, 51 AS id_contenido FROM dual) src
ON (cap.id_capitulo = src.id_capitulo AND cap.PISTA_AUDIO_id_audio = src.id_audio AND cap.CONTENIDO_id_contenido = src.id_contenido)
WHEN NOT MATCHED THEN
  INSERT (id_capitulo, numero_episodio, titulo, duracion_minutos, sinopsis, TEMPORADA_id_temporada, PISTA_AUDIO_id_audio, PISTA_SUBTITULOS_id_subtitulos, CONTENIDO_id_contenido)
  VALUES (src.id_capitulo, src.numero_episodio, src.titulo, src.duracion_minutos, src.sinopsis, src.id_temporada, src.id_audio, src.id_subtitulos, src.id_contenido);

MERGE INTO CAPITULO cap
USING (SELECT 52 AS id_capitulo, 1 AS numero_episodio, 'El Caballero Negro' AS titulo, 25 AS duracion_minutos, 'Inicio de Berserk' AS sinopsis, 21 AS id_temporada, 6 AS id_audio, 10 AS id_subtitulos, 52 AS id_contenido FROM dual) src
ON (cap.id_capitulo = src.id_capitulo AND cap.PISTA_AUDIO_id_audio = src.id_audio AND cap.CONTENIDO_id_contenido = src.id_contenido)
WHEN NOT MATCHED THEN
  INSERT (id_capitulo, numero_episodio, titulo, duracion_minutos, sinopsis, TEMPORADA_id_temporada, PISTA_AUDIO_id_audio, PISTA_SUBTITULOS_id_subtitulos, CONTENIDO_id_contenido)
  VALUES (src.id_capitulo, src.numero_episodio, src.titulo, src.duracion_minutos, src.sinopsis, src.id_temporada, src.id_audio, src.id_subtitulos, src.id_contenido);

MERGE INTO CAPITULO cap
USING (SELECT 53 AS id_capitulo, 2 AS numero_episodio, 'La Banda del Halcón' AS titulo, 25 AS duracion_minutos, 'Encuentro con Griffith' AS sinopsis, 21 AS id_temporada, 6 AS id_audio, 10 AS id_subtitulos, 52 AS id_contenido FROM dual) src
ON (cap.id_capitulo = src.id_capitulo AND cap.PISTA_AUDIO_id_audio = src.id_audio AND cap.CONTENIDO_id_contenido = src.id_contenido)
WHEN NOT MATCHED THEN
  INSERT (id_capitulo, numero_episodio, titulo, duracion_minutos, sinopsis, TEMPORADA_id_temporada, PISTA_AUDIO_id_audio, PISTA_SUBTITULOS_id_subtitulos, CONTENIDO_id_contenido)
  VALUES (src.id_capitulo, src.numero_episodio, src.titulo, src.duracion_minutos, src.sinopsis, src.id_temporada, src.id_audio, src.id_subtitulos, src.id_contenido);

MERGE INTO CAPITULO cap
USING (SELECT 54 AS id_capitulo, 3 AS numero_episodio, 'Bautismo de fuego' AS titulo, 25 AS duracion_minutos, 'Primera batalla' AS sinopsis, 21 AS id_temporada, 6 AS id_audio, 10 AS id_subtitulos, 52 AS id_contenido FROM dual) src
ON (cap.id_capitulo = src.id_capitulo AND cap.PISTA_AUDIO_id_audio = src.id_audio AND cap.CONTENIDO_id_contenido = src.id_contenido)
WHEN NOT MATCHED THEN
  INSERT (id_capitulo, numero_episodio, titulo, duracion_minutos, sinopsis, TEMPORADA_id_temporada, PISTA_AUDIO_id_audio, PISTA_SUBTITULOS_id_subtitulos, CONTENIDO_id_contenido)
  VALUES (src.id_capitulo, src.numero_episodio, src.titulo, src.duracion_minutos, src.sinopsis, src.id_temporada, src.id_audio, src.id_subtitulos, src.id_contenido);

COMMIT;
