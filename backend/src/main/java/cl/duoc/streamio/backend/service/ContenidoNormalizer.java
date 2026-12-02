package cl.duoc.streamio.backend.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;

/**
 * Normaliza y unifica documentos polimórficos de MongoDB junto con metadata relacional de Oracle
 * en un contrato JSON consistente para el frontend.
 */
public final class ContenidoNormalizer {

    private ContenidoNormalizer() {
    }

    /**
     * Combina el documento de MongoDB y la metadata de Oracle en la estructura unificada.
     */
    public static Map<String, Object> normalizar(
            Map<String, Object> mongoDoc,
            Map<String, Object> oracleMeta,
            Double notaOverride,
            boolean restringido
    ) {
        Map<String, Object> mongo = mongoDoc != null ? mongoDoc : Map.of();
        Map<String, Object> oracle = oracleMeta != null ? oracleMeta : Map.of();

        Long id = firstLong(mongo.get("id_oracle"), oracle.get("id_contenido"));
        String mongoId = firstNonBlank(mongo.get("_id"), mongo.get("mongoId"));
        String titulo = firstNonBlank(mongo.get("titulo"), oracle.get("titulo"));
        String sinopsis = firstNonBlank(mongo.get("sinopsis"), oracle.get("sinopsis"));
        Integer anio = firstInt(
                mongo.get("anio_lanzamiento"),
                mongo.get("anio"),
                oracle.get("anio_lanzamiento")
        );
        String tipo = normalizarTipo(firstNonBlank(mongo.get("tipo"), oracle.get("tipo_contenido")));
        String clasificacion = normalizarClasificacion(
                firstNonBlank(mongo.get("clasificacion"), oracle.get("clasificacion_edad"))
        );
        List<String> generos = normalizarListaStrings(mongo.get("generos"));
        String posterUrl = firstNonBlank(
                mongo.get("posterUrl"),
                mongo.get("poster_url"),
                mongo.get("imagen_url"),
                mongo.get("backdropUrl"),
                mongo.get("backdrop_url")
        );
        Double nota = notaOverride != null ? notaOverride : toDouble(oracle.get("nota"));

        Map<String, Object> detalles = construirDetalles(tipo, mongo, oracle, generos, posterUrl);

        Map<String, Object> unificado = new LinkedHashMap<>();
        unificado.put("id", id);
        unificado.put("mongoId", mongoId);
        unificado.put("titulo", titulo);
        unificado.put("sinopsis", sinopsis);
        unificado.put("anio", anio);
        unificado.put("tipo", tipo);
        unificado.put("clasificacion", clasificacion);
        unificado.put("generos", generos);
        unificado.put("posterUrl", posterUrl);
        unificado.put("nota", nota);
        unificado.put("restringido", restringido);
        unificado.put("detalles", detalles);
        return unificado;
    }

    /**
     * Normaliza nombres de tipo desde Oracle ('Película') o MongoDB ('pelicula') a clave canónica.
     */
    public static String normalizarTipo(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String clean = Normalizer.normalize(raw.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .toLowerCase(Locale.ROOT);
        return switch (clean) {
            case "pelicula", "peliculas", "movie" -> "pelicula";
            case "serie", "series" -> "serie";
            case "documental", "documentales" -> "documental";
            case "cortometraje", "cortometrajes", "corto" -> "cortometraje";
            default -> clean;
        };
    }

    /**
     * Normaliza formatos de clasificación ('+13' -> '13+', '+18' -> '18+') al estándar CLASIF_EDAD de Oracle.
     */
    public static String normalizarClasificacion(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String trimmed = raw.trim().toUpperCase(Locale.ROOT);
        if (trimmed.matches("^\\+\\d+$")) {
            return trimmed.substring(1) + "+";
        }
        return trimmed;
    }

    private static Map<String, Object> construirDetalles(
            String tipo,
            Map<String, Object> mongo,
            Map<String, Object> oracle,
            List<String> generos,
            String posterUrl
    ) {
        Map<String, Object> detalles = new LinkedHashMap<>();

        String productora = firstNonBlank(mongo.get("productora"), oracle.get("productora"));
        String calidadMaxima = firstNonBlank(mongo.get("calidadMaxima"), mongo.get("calidad_maxima"));
        String videoUrl = firstNonBlank(mongo.get("videoUrl"), mongo.get("video_url"));
        String backdropUrl = firstNonBlank(
                mongo.get("backdropUrl"),
                mongo.get("backdrop_url"),
                mongo.get("imagen_url"),
                posterUrl
        );
        Integer duracionMin = firstInt(
                mongo.get("duracionMin"),
                mongo.get("duracion_min"),
                oracle.get("duracion_minutos")
        );

        List<Map<String, Object>> reparto = normalizarReparto(mongo.get("reparto"));
        Map<String, List<String>> idiomas = normalizarIdiomas(mongo.get("idiomas"));

        String director = firstNonBlank(mongo.get("director"), extraerPorRol(reparto, "Director"));
        String narrador = firstNonBlank(mongo.get("narrador"), extraerPorRol(reparto, "Narrador"));

        if ("serie".equals(tipo) || mongo.get("temporadas") instanceof List<?>) {
            List<Map<String, Object>> temporadas = normalizarTemporadas(mongo.get("temporadas"));
            int totalEpisodios = temporadas.stream()
                    .mapToInt(t -> t.get("episodios") instanceof List<?> eps ? eps.size() : 0)
                    .sum();
            detalles.put("temporadas", temporadas);
            detalles.put("totalTemporadas", temporadas.size());
            detalles.put("totalEpisodios", totalEpisodios);
            if (duracionMin != null) {
                detalles.put("duracionMin", duracionMin);
            }
            putIfNotBlank(detalles, "director", director);
        } else if ("documental".equals(tipo)) {
            if (duracionMin != null) {
                detalles.put("duracionMin", duracionMin);
            }
            String tematica = firstNonBlank(
                    mongo.get("tematica"),
                    generos.isEmpty() ? null : String.join(" · ", generos)
            );
            putIfNotBlank(detalles, "tematica", tematica);
            putIfNotBlank(detalles, "narrador", narrador);
            putIfNotBlank(detalles, "director", director);
        } else {
            if (duracionMin != null) {
                detalles.put("duracionMin", duracionMin);
            }
            putIfNotBlank(detalles, "director", director);
        }

        putIfNotBlank(detalles, "productora", productora);
        putIfNotBlank(detalles, "calidadMaxima", calidadMaxima);
        putIfNotBlank(detalles, "videoUrl", videoUrl);
        putIfNotBlank(detalles, "backdropUrl", backdropUrl);

        if (!idiomas.isEmpty()) {
            detalles.put("idiomas", idiomas);
        }
        if (!reparto.isEmpty()) {
            detalles.put("reparto", reparto);
        }

        return detalles;
    }

    private static List<Map<String, Object>> normalizarTemporadas(Object raw) {
        if (!(raw instanceof List<?> list)) {
            return List.of();
        }
        List<Map<String, Object>> resultado = new ArrayList<>();
        int index = 1;
        for (Object item : list) {
            if (!(item instanceof Map<?, ?> rawTemp)) {
                index++;
                continue;
            }
            Integer numero = firstInt(rawTemp.get("numero"), rawTemp.get("temporada"), rawTemp.get("numero_temporada"));
            Integer anio = firstInt(rawTemp.get("anio"), rawTemp.get("anio_lanzamiento"));
            List<Map<String, Object>> episodios = normalizarEpisodios(rawTemp.get("episodios"));

            Map<String, Object> temp = new LinkedHashMap<>();
            temp.put("numero", numero != null ? numero : index);
            if (anio != null) {
                temp.put("anio", anio);
            }
            temp.put("episodios", episodios);
            resultado.add(temp);
            index++;
        }
        return resultado;
    }

    private static List<Map<String, Object>> normalizarEpisodios(Object raw) {
        if (!(raw instanceof List<?> list)) {
            return List.of();
        }
        List<Map<String, Object>> resultado = new ArrayList<>();
        int index = 1;
        for (Object item : list) {
            if (!(item instanceof Map<?, ?> rawEp)) {
                index++;
                continue;
            }
            Integer numero = firstInt(rawEp.get("numero"), rawEp.get("num"), rawEp.get("numero_episodio"));
            String titulo = firstNonBlank(rawEp.get("titulo"));
            Integer duracionMin = firstInt(rawEp.get("duracionMin"), rawEp.get("duracion_min"), rawEp.get("duracion_minutos"));
            String videoUrl = firstNonBlank(rawEp.get("videoUrl"), rawEp.get("video_url"));

            Map<String, Object> ep = new LinkedHashMap<>();
            ep.put("numero", numero != null ? numero : index);
            putIfNotBlank(ep, "titulo", titulo);
            if (duracionMin != null) {
                ep.put("duracionMin", duracionMin);
            }
            putIfNotBlank(ep, "videoUrl", videoUrl);
            resultado.add(ep);
            index++;
        }
        return resultado;
    }

    private static List<Map<String, Object>> normalizarReparto(Object raw) {
        if (!(raw instanceof List<?> list)) {
            return List.of();
        }
        List<Map<String, Object>> resultado = new ArrayList<>();
        for (Object item : list) {
            if (!(item instanceof Map<?, ?> rawEntry)) {
                continue;
            }
            String nombre = firstNonBlank(
                    rawEntry.get("nombre"),
                    rawEntry.get("persona"),
                    rawEntry.get("actor"),
                    rawEntry.get("nombre_completo")
            );
            String rol = firstNonBlank(rawEntry.get("rol"), rawEntry.get("nombre_rol"));
            String personaje = firstNonBlank(rawEntry.get("personaje"), rawEntry.get("nombre_personaje"));

            if (nombre == null && rol == null && personaje == null) {
                continue;
            }

            Map<String, Object> entry = new LinkedHashMap<>();
            putIfNotBlank(entry, "nombre", nombre);
            putIfNotBlank(entry, "rol", rol);
            putIfNotBlank(entry, "personaje", personaje);
            resultado.add(entry);
        }
        return resultado;
    }

    private static Map<String, List<String>> normalizarIdiomas(Object raw) {
        if (!(raw instanceof Map<?, ?> rawIdiomas)) {
            return Map.of();
        }
        List<String> audio = normalizarListaStrings(rawIdiomas.get("audio"));
        List<String> subtitulos = normalizarListaStrings(rawIdiomas.get("subtitulos"));
        if (audio.isEmpty() && subtitulos.isEmpty()) {
            return Map.of();
        }
        Map<String, List<String>> idiomas = new LinkedHashMap<>();
        idiomas.put("audio", audio);
        idiomas.put("subtitulos", subtitulos);
        return idiomas;
    }

    private static String extraerPorRol(List<Map<String, Object>> reparto, String rolBuscado) {
        List<String> nombres = reparto.stream()
                .filter(r -> r.get("rol") instanceof String rol && rolBuscado.equalsIgnoreCase(rol.trim()))
                .map(r -> r.get("nombre"))
                .filter(String.class::isInstance)
                .map(String.class::cast)
                .toList();
        return nombres.isEmpty() ? null : String.join(", ", nombres);
    }

    private static List<String> normalizarListaStrings(Object raw) {
        if (!(raw instanceof List<?> list)) {
            return List.of();
        }
        return list.stream()
                .filter(Objects::nonNull)
                .map(Object::toString)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    private static void putIfNotBlank(Map<String, Object> target, String key, String value) {
        if (value != null && !value.isBlank()) {
            target.put(key, value);
        }
    }

    private static String firstNonBlank(Object... values) {
        for (Object value : values) {
            if (value != null) {
                String str = value.toString().trim();
                if (!str.isEmpty()) {
                    return str;
                }
            }
        }
        return null;
    }

    private static Long firstLong(Object... values) {
        for (Object value : values) {
            if (value instanceof Number num) {
                return num.longValue();
            }
            if (value instanceof String str && str.trim().matches("\\d+")) {
                return Long.parseLong(str.trim());
            }
        }
        return null;
    }

    private static Integer firstInt(Object... values) {
        for (Object value : values) {
            if (value instanceof Number num) {
                return num.intValue();
            }
            if (value instanceof String str && str.trim().matches("-?\\d+")) {
                return Integer.parseInt(str.trim());
            }
        }
        return null;
    }

    private static Double toDouble(Object value) {
        if (value instanceof Number num) {
            return num.doubleValue();
        }
        return null;
    }
}
