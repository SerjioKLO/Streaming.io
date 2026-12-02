package cl.duoc.streamio.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.dao.DataAccessException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.sql.SQLException;
import java.util.Map;

/**
 * Configuración web de CORS y manejo global de excepciones Oracle/HTTP.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:5173", "http://localhost:3000")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }

    /**
     * Intercepta excepciones SQL de Oracle (directas o envueltas por Spring JDBC)
     * y errores HTTP estructurados para devolver JSON uniforme.
     */
    @RestControllerAdvice
    public static class GlobalExceptionHandler {

        @ExceptionHandler(SQLException.class)
        public ResponseEntity<Map<String, String>> handleSqlException(SQLException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", cleanOracleMessage(ex)));
        }

        @ExceptionHandler(DataAccessException.class)
        public ResponseEntity<Map<String, String>> handleDataAccessException(DataAccessException ex) {
            SQLException sqlEx = findSqlException(ex);
            if (sqlEx != null) {
                return ResponseEntity.badRequest().body(Map.of("error", cleanOracleMessage(sqlEx)));
            }
            String message = ex.getMostSpecificCause() != null
                    ? ex.getMostSpecificCause().getMessage()
                    : ex.getMessage();
            return ResponseEntity.badRequest().body(Map.of("error", message != null ? message : "Error de acceso a datos"));
        }

        @ExceptionHandler(ResponseStatusException.class)
        public ResponseEntity<Map<String, String>> handleResponseStatus(ResponseStatusException ex) {
            String message = ex.getReason() != null ? ex.getReason() : ex.getMessage();
            return ResponseEntity.status(ex.getStatusCode()).body(Map.of("error", message != null ? message : "Error en la solicitud"));
        }

        private static SQLException findSqlException(Throwable ex) {
            Throwable current = ex;
            while (current != null) {
                if (current instanceof SQLException sqlEx) {
                    return sqlEx;
                }
                current = current.getCause();
            }
            return null;
        }

        private static String cleanOracleMessage(SQLException ex) {
            String msg = ex.getMessage();
            if (msg == null || msg.isBlank()) {
                return "Error en la base de datos Oracle";
            }
            String firstLine = msg.split("\\R", 2)[0].trim();
            return firstLine.replaceFirst("^ORA-\\d+:\\s*", "");
        }
    }
}
