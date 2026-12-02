package cl.duoc.streamio.backend.service;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ContenidoNormalizerTest {

    @Test
    void normalizesPeliculaCombiningMongoAndOracleFields() {
        Map<String, Object> mongoDoc = Map.ofEntries(
                Map.entry("_id", "675000000000000000000001"),
                Map.entry("id_oracle", 51),
                Map.entry("titulo", "Dune: Parte Dos"),
                Map.entry("tipo", "pelicula"),
                Map.entry("anio_lanzamiento", 2024),
                Map.entry("clasificacion", "+13"),
                Map.entry("generos", List.of("Ciencia Ficción", "Aventura")),
                Map.entry("duracion_min", 166),
                Map.entry("calidad_maxima", "4K IMAX Enhanced"),
                Map.entry("video_url", "https://cdn.example/dune2.mp4"),
                Map.entry("reparto", List.of(
                        Map.of("actor", "Timothée Chalamet", "personaje", "Paul Atreides"),
                        Map.of("persona", "Denis Villeneuve", "rol", "Director")
                ))
        );

        Map<String, Object> oracleMeta = Map.of(
                "id_contenido", 51L,
                "titulo", "Dune: Parte Dos",
                "sinopsis", "Sinopsis desde Oracle CLOB",
                "anio_lanzamiento", 2024,
                "duracion_minutos", 166,
                "productora", "Legendary Pictures",
                "tipo_contenido", "Película",
                "clasificacion_edad", "13+",
                "nota", 4.8
        );

        Map<String, Object> result = ContenidoNormalizer.normalizar(mongoDoc, oracleMeta, null, false);

        assertEquals(51L, result.get("id"));
        assertEquals("675000000000000000000001", result.get("mongoId"));
        assertEquals("Dune: Parte Dos", result.get("titulo"));
        assertEquals("Sinopsis desde Oracle CLOB", result.get("sinopsis"));
        assertEquals(2024, result.get("anio"));
        assertEquals("pelicula", result.get("tipo"));
        assertEquals("13+", result.get("clasificacion"));
        assertEquals(List.of("Ciencia Ficción", "Aventura"), result.get("generos"));
        assertNull(result.get("posterUrl"));
        assertEquals(4.8, result.get("nota"));
        assertFalse((Boolean) result.get("restringido"));

        @SuppressWarnings("unchecked")
        Map<String, Object> detalles = (Map<String, Object>) result.get("detalles");
        assertEquals(166, detalles.get("duracionMin"));
        assertEquals("Denis Villeneuve", detalles.get("director"));
        assertEquals("Legendary Pictures", detalles.get("productora"));
        assertEquals("4K IMAX Enhanced", detalles.get("calidadMaxima"));
        assertEquals("https://cdn.example/dune2.mp4", detalles.get("videoUrl"));

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> reparto = (List<Map<String, Object>>) detalles.get("reparto");
        assertEquals(2, reparto.size());
        assertEquals("Timothée Chalamet", reparto.getFirst().get("nombre"));
    }

    @Test
    void normalizesSerieTemporadasAndEpisodios() {
        Map<String, Object> mongoDoc = Map.of(
                "_id", "675000000000000000000002",
                "id_oracle", 52,
                "titulo", "Berserk",
                "tipo", "serie",
                "anio_lanzamiento", 1997,
                "clasificacion", "+18",
                "generos", List.of("Animación", "Drama"),
                "temporadas", List.of(
                        Map.of(
                                "temporada", 1,
                                "anio", 1997,
                                "episodios", List.of(
                                        Map.of("num", 1, "titulo", "El Caballero Negro", "duracion_min", 25),
                                        Map.of("num", 2, "titulo", "La Banda del Halcón", "duracion_min", 25)
                                )
                        )
                )
        );

        Map<String, Object> result = ContenidoNormalizer.normalizar(mongoDoc, null, 4.9, true);

        assertEquals(52L, result.get("id"));
        assertEquals("serie", result.get("tipo"));
        assertEquals("18+", result.get("clasificacion"));
        assertTrue((Boolean) result.get("restringido"));

        @SuppressWarnings("unchecked")
        Map<String, Object> detalles = (Map<String, Object>) result.get("detalles");
        assertEquals(1, detalles.get("totalTemporadas"));
        assertEquals(2, detalles.get("totalEpisodios"));

        List<?> temporadas = assertInstanceOf(List.class, detalles.get("temporadas"));
        @SuppressWarnings("unchecked")
        Map<String, Object> temp1 = (Map<String, Object>) temporadas.getFirst();
        assertEquals(1, temp1.get("numero"));
        assertEquals(1997, temp1.get("anio"));

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> eps = (List<Map<String, Object>>) temp1.get("episodios");
        assertEquals(2, eps.size());
        assertEquals(1, eps.getFirst().get("numero"));
        assertEquals("El Caballero Negro", eps.getFirst().get("titulo"));
        assertEquals(25, eps.getFirst().get("duracionMin"));
    }

    @Test
    void normalizesDocumentalTematicaAndNarrador() {
        Map<String, Object> mongoDoc = Map.of(
                "_id", "675000000000000000000003",
                "titulo", "Planeta Azul",
                "tipo", "Documental",
                "anio_lanzamiento", 2020,
                "clasificacion", "L",
                "generos", List.of("Naturaleza", "Ciencia"),
                "duracion_min", 88,
                "reparto", List.of(Map.of("persona", "David Attenborough", "rol", "Narrador"))
        );

        Map<String, Object> result = ContenidoNormalizer.normalizar(mongoDoc, null, null, false);

        assertNull(result.get("id"));
        assertEquals("documental", result.get("tipo"));

        @SuppressWarnings("unchecked")
        Map<String, Object> detalles = (Map<String, Object>) result.get("detalles");
        assertEquals(88, detalles.get("duracionMin"));
        assertEquals("Naturaleza · Ciencia", detalles.get("tematica"));
        assertEquals("David Attenborough", detalles.get("narrador"));
    }
}
