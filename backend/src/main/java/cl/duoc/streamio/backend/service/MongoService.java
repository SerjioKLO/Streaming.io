package cl.duoc.streamio.backend.service;

import com.mongodb.client.result.DeleteResult;
import com.mongodb.client.result.UpdateResult;
import org.bson.Document;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Servicio para operaciones de catálogo y administración sobre la colección "contenidos" en MongoDB.
 */
@Service
public class MongoService {

    private static final String COLLECTION = "contenidos";

    private static final Set<String> ALLOWED_FIELDS = Set.of(
            "titulo",
            "tipo",
            "anio_lanzamiento",
            "clasificacion",
            "sinopsis",
            "generos",
            "calidad_maxima",
            "disponible",
            "duracion_min",
            "video_url",
            "idiomas",
            "poster_url",
            "backdrop_url",
            "productora",
            "director",
            "tematica",
            "narrador",
            "id_oracle",
            "reparto",
            "temporadas"
    );

    private final MongoTemplate mongoTemplate;

    public MongoService(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    /**
     * Busca contenidos disponibles aplicando filtros opcionales por tipo, género y título.
     */
    public List<Map<String, Object>> buscarCatalogo(String q, String tipo, String genero) {
        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("disponible").is(true));

        if (tipo != null && !tipo.isBlank()) {
            filters.add(Criteria.where("tipo").is(normalizarFiltroTipo(tipo)));
        }
        if (genero != null && !genero.isBlank()) {
            filters.add(Criteria.where("generos").is(genero.trim()));
        }
        if (q != null && !q.isBlank()) {
            filters.add(Criteria.where("titulo").regex(Pattern.quote(q.trim()), "i"));
        }

        Criteria criteria = filters.size() == 1
                ? filters.getFirst()
                : new Criteria().andOperator(filters);

        Query query = new Query(criteria);
        query.with(Sort.by(Sort.Direction.ASC, "titulo"));
        query.limit(60);

        List<Document> docs = mongoTemplate.find(query, Document.class, COLLECTION);
        return docs.stream().map(MongoService::toHexIdMap).toList();
    }

    /**
     * Lista los géneros distintos ordenados alfabéticamente.
     */
    public List<String> listarGeneros() {
        List<String> generos = mongoTemplate.findDistinct(new Query(), "generos", COLLECTION, String.class);
        return generos.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();
    }

    /**
     * Obtiene el documento completo de un contenido a partir de su ObjectId o de id_oracle numérico.
     */
    public Map<String, Object> obtenerDetalle(String id) {
        if (id != null && ObjectId.isValid(id)) {
            Document doc = mongoTemplate.findById(new ObjectId(id), Document.class, COLLECTION);
            if (doc == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Contenido no encontrado");
            }
            return toHexIdMap(doc);
        }

        if (id != null && id.matches("\\d+")) {
            Long idOracle = Long.parseLong(id);
            Document doc = mongoTemplate.findOne(
                    new Query(Criteria.where("id_oracle").is(idOracle)),
                    Document.class,
                    COLLECTION
            );
            if (doc == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Contenido no encontrado");
            }
            return toHexIdMap(doc);
        }

        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "ID de contenido inválido");
    }

    private static String normalizarFiltroTipo(String tipo) {
        String sinTildes = Normalizer.normalize(tipo.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        return sinTildes.toLowerCase(Locale.ROOT);
    }

    /**
     * Cuenta los documentos disponibles en la colección.
     */
    public long contarDisponibles() {
        return mongoTemplate.count(new Query(Criteria.where("disponible").is(true)), COLLECTION);
    }

    /**
     * Inserta un nuevo contenido filtrando campos permitidos y devuelve su _id en hexadecimal.
     */
    public String crearContenido(Map<String, Object> body) {
        if (body == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El cuerpo de la solicitud es obligatorio");
        }
        Object tituloObj = body.get("titulo");
        if (tituloObj == null || tituloObj.toString().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El campo titulo no puede estar vacío");
        }

        Document doc = new Document();
        for (Map.Entry<String, Object> entry : body.entrySet()) {
            if (ALLOWED_FIELDS.contains(entry.getKey())) {
                doc.put(entry.getKey(), entry.getValue());
            }
        }
        doc.putIfAbsent("disponible", true);
        doc.put("fecha_agregado", new Date());

        Document inserted = mongoTemplate.insert(doc, COLLECTION);
        ObjectId id = inserted.getObjectId("_id");
        return id != null ? id.toHexString() : null;
    }

    /**
     * Actualiza los campos permitidos de un contenido mediante $set y devuelve modifiedCount.
     */
    public long actualizarContenido(String id, Map<String, Object> body) {
        ObjectId objectId = parseObjectId(id);
        if (body == null || body.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe enviar campos para actualizar");
        }

        Update update = new Update();
        boolean hasAllowedField = false;
        for (Map.Entry<String, Object> entry : body.entrySet()) {
            if (ALLOWED_FIELDS.contains(entry.getKey())) {
                update.set(entry.getKey(), entry.getValue());
                hasAllowedField = true;
            }
        }
        if (!hasAllowedField) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No se enviaron campos permitidos para actualizar");
        }

        UpdateResult result = mongoTemplate.updateFirst(
                new Query(Criteria.where("_id").is(objectId)),
                update,
                COLLECTION
        );
        return result.getModifiedCount();
    }

    /**
     * Elimina un contenido por su ObjectId y devuelve deletedCount.
     */
    public long eliminarContenido(String id) {
        ObjectId objectId = parseObjectId(id);
        DeleteResult result = mongoTemplate.remove(
                new Query(Criteria.where("_id").is(objectId)),
                COLLECTION
        );
        return result.getDeletedCount();
    }

    private static ObjectId parseObjectId(String id) {
        if (id == null || !ObjectId.isValid(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "ID de contenido inválido");
        }
        return new ObjectId(id);
    }

    private static Map<String, Object> toHexIdMap(Document doc) {
        Map<String, Object> map = new LinkedHashMap<>(doc);
        Object id = map.get("_id");
        if (id instanceof ObjectId objectId) {
            map.put("_id", objectId.toHexString());
        } else if (id != null) {
            map.put("_id", id.toString());
        }
        return map;
    }
}
