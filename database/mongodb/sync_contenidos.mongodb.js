// =============================================================================
// Sincronizacion MongoDB <-> Oracle (idempotente)
// Ejecutar con: mongosh sync_contenidos.mongodb.js
// 1. Vincula id_oracle = 51 ('Dune: Parte Dos') e id_oracle = 52 ('Berserk')
//    (hace upsert para dejarlos alineados con database/oracle/sync_datos.sql).
// 2. Normaliza clasificaciones '+13' -> '13+' y '+18' -> '18+' segun CLASIF_EDAD.
// 3. Normaliza reparto { actor } -> { persona, rol: 'Actor' }.
// 4. Crea indice unico disperso sobre id_oracle.
// =============================================================================
use('streaming_platform');

db.contenidos.updateOne(
  { titulo: 'Dune: Parte Dos', tipo: 'pelicula' },
  {
    $set: {
      id_oracle: NumberInt('51'),
      clasificacion: '13+',
      productora: 'Legendary Pictures',
      disponible: true
    },
    $setOnInsert: {
      titulo: 'Dune: Parte Dos',
      tipo: 'pelicula',
      anio_lanzamiento: NumberInt('2024'),
      sinopsis: 'Paul Atreides se une a Chani y a los Fremen mientras busca venganza contra los conspiradores que destruyeron a su familia.',
      generos: ['Ciencia Ficción', 'Aventura', 'Acción'],
      calidad_maxima: '4K IMAX Enhanced',
      duracion_min: NumberInt('166'),
      video_url: 'https://cdn.hbo.com/movies/dune2_4k.mp4',
      fecha_agregado: new Date('2024-04-10T00:00:00.000Z'),
      reparto: [
        { persona: 'Timothée Chalamet', rol: 'Actor', personaje: 'Paul Atreides' },
        { persona: 'Zendaya', rol: 'Actor', personaje: 'Chani' },
        { persona: 'Rebecca Ferguson', rol: 'Actor', personaje: 'Lady Jessica' }
      ],
      idiomas: {
        audio: ['Español Latino', 'Inglés (Dolby Atmos)', 'Francés'],
        subtitulos: ['Español', 'Inglés', 'Francés']
      }
    }
  },
  { upsert: true }
);

db.contenidos.updateOne(
  { titulo: 'Berserk', tipo: 'serie' },
  {
    $set: {
      id_oracle: NumberInt('52'),
      clasificacion: '18+',
      productora: 'OLM',
      disponible: true
    },
    $setOnInsert: {
      titulo: 'Berserk',
      tipo: 'serie',
      anio_lanzamiento: NumberInt('1997'),
      sinopsis: 'Guts, un solitario mercenario que blande una espada colosal, se une a la Banda del Halcón liderada por el carismático Griffith, forjando un destino marcado por la ambición y la traición.',
      generos: ['Animación', 'Fantasía', 'Acción', 'Drama'],
      calidad_maxima: '1080p Full HD',
      fecha_agregado: new Date('2026-11-10T00:00:00.000Z'),
      reparto: [
        { persona: 'Nobutoshi Canna', rol: 'Actor', personaje: 'Guts' },
        { persona: 'Toshiyuki Morikawa', rol: 'Actor', personaje: 'Griffith' },
        { persona: 'Yūko Miyamura', rol: 'Actor', personaje: 'Casca' }
      ],
      idiomas: {
        audio: ['Japonés (Original)', 'Español Latino', 'Inglés'],
        subtitulos: ['Español', 'Inglés', 'Portugués']
      },
      temporadas: [
        {
          temporada: NumberInt('1'),
          anio: NumberInt('1997'),
          episodios: [
            { num: NumberInt('1'), titulo: 'El Caballero Negro', duracion_min: NumberInt('25'), video_url: 'https://cdn.stream.com/berserk/s01e01.mp4' },
            { num: NumberInt('2'), titulo: 'La Banda del Halcón', duracion_min: NumberInt('25'), video_url: 'https://cdn.stream.com/berserk/s01e02.mp4' },
            { num: NumberInt('3'), titulo: 'Bautismo de fuego', duracion_min: NumberInt('25'), video_url: 'https://cdn.stream.com/berserk/s01e03.mp4' }
          ]
        }
      ]
    }
  },
  { upsert: true }
);

// Normalizar clasificaciones con formato '+NN' -> 'NN+' para alinearlas con CLASIF_EDAD de Oracle
db.contenidos.updateMany({ clasificacion: '+7' }, { $set: { clasificacion: '7+' } });
db.contenidos.updateMany({ clasificacion: '+13' }, { $set: { clasificacion: '13+' } });
db.contenidos.updateMany({ clasificacion: '+16' }, { $set: { clasificacion: '16+' } });
db.contenidos.updateMany({ clasificacion: '+18' }, { $set: { clasificacion: '18+' } });

// Indice unico disperso para acelerar y proteger el enlace hibrido id_oracle
db.contenidos.createIndex({ id_oracle: 1 }, { unique: true, sparse: true });
