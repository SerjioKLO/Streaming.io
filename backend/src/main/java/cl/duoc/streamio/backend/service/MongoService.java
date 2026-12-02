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

import java.util.ArrayList;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Pattern;

/**
 * Servicio de acceso a la colección MongoDB "contenidos" usando MongoTemplate.
 */
@Service
public class MongoService {

    private static final String COLLECTION = "contenidos";

    private final MongoTemplate mongoTemplate;

    public MongoService(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    /**
     * Busca en el catálogo filtrando disponibles, tipo, género y título (case-insensitive).
     */
    public List<Map<String, Object>> buscarCatalogo(String q, String tipo, String genero) {
        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("disponible").is(true));

        if (tipo != null && !tipo.isBlank()) {
            filters.add(Criteria.where("tipo").is(tipo.trim()));
        }
        if (genero != null && !genero.isBlank()) {
            filters.add(Criteria.where("generos").is(genero.trim()));
        }
        if (q != null && !q.isBlank()) {
            filters.add(Criteria.where("titulo").regex(Pattern.quote(q.trim()), "i"));
        }

        Criteria combined = filters.size() == 1
                ? filters.getFirst()
                : new Criteria().andOperator(filters);

        Query query = new Query(combined);
        query.fields()
                .include("titulo")
                .include("tipo")
                .include("anio_lanzamiento")
                .include("clasificacion")
                .include("generos")
                .include("id_oracle");
        query.with(Sort.by(Sort.Direction.ASC, "titulo"));
        query.limit(60);

        List<Document> docs = mongoTemplate.find(query, Document.class, COLLECTION);
        return docs.stream().map(MongoService::normalizeDocument).toList();
    }

    /**
     * Retorna los géneros distintos existentes en "contenidos" ordenados alfabéticamente.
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
     * Obtiene el documento completo de un contenido por su ObjectId.
     */
    public Map<String, Object> obtenerDetalle(String id) {
        ObjectId objectId = parseObjectId(id);
        Document doc = mongoTemplate.findById(objectId, Document.class, COLLECTION);
        if (doc == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Contenido no encontrado");
        }
        return normalizeDocument(doc);
    }

    /**
     * Cuenta la cantidad de contenidos marcados como disponibles.
     */
    public long contarDisponibles() {
        return mongoTemplate.count(new Query(Criteria.where("disponible").is(true)), COLLECTION);
    }

    /**
     * Inserta un nuevo contenido asignando fecha_agregado actual.
     */
    public Map<String, Object> crearContenido(Map<String, Object> body) {
        if (body == null || body.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El cuerpo del contenido es obligatorio");
        }
        Document doc = new Document(body);
        doc.remove("_id");
        doc.put("fecha_agregado", new Date());
        doc.putIfAbsent("disponible", true);
        Document inserted = mongoTemplate.insert(doc, COLLECTION);
        return normalizeDocument(inserted);
    }

    /**
     * Actualiza campos de un contenido existente mediante $set.
     */
    public Map<String, Object> actualizarContenido(String id, Map<String, Object> body) {
        ObjectId objectId = parseObjectId(id);
        if (body == null || body.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debe indicar al menos un campo para actualizar");
        }

        Update update = new Update();
        boolean hasFields = false;
        for (Map.Entry<String, Object> entry : body.entrySet()) {
            String key = entry.getKey();
            if ("_id".equals(key) || "id".equals(key)) {
                continue;
            }
            update.set(key, entry.getValue());
            hasFields = true;
        }
        if (!hasFields) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No hay campos válidos para actualizar");
        }

        UpdateResult result = mongoTemplate.updateFirst(
                new Query(Criteria.where("_id").is(objectId)),
                update,
                COLLECTION
        );
        if (result.getMatchedCount() == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Contenido no encontrado");
        }
        return obtenerDetalle(id);
    }

    /**
     * Elimina un contenido por su ObjectId.
     */
    public Map<String, Object> eliminarContenido(String id) {
        ObjectId objectId = parseObjectId(id);
        DeleteResult result = mongoTemplate.remove(
                new Query(Criteria.where("_id").is(objectId)),
                COLLECTION
        );
        if (result.getDeletedCount() == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Contenido no encontrado");
        }
        return Map.of("eliminado", true, "_id", id);
    }

    private static ObjectId parseObjectId(String id) {
        if (id == null || !ObjectId.isValid(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "ID de contenido inválido");
        }
        return new ObjectId(id);
    }

    private static Map<String, Object> normalizeDocument(Document doc) {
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
