package cl.duoc.streamio.backend.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * Gestor en memoria de sesiones mediante tokens Bearer y verificación de rol administrador.
 */
@Component
public class SessionManager {

    public record UserSession(Long id, String email, boolean admin) {
    }

    private final Set<String> adminEmails;
    private final ConcurrentHashMap<String, UserSession> sessions = new ConcurrentHashMap<>();

    public SessionManager(@Value("${streamio.admin.emails:user1@mail.com}") String adminEmailsRaw) {
        this.adminEmails = Arrays.stream(adminEmailsRaw.split(","))
                .map(String::trim)
                .map(s -> s.toLowerCase(Locale.ROOT))
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toUnmodifiableSet());
    }

    /**
     * Crea y registra una nueva sesión para el usuario autenticado.
     */
    public String crearSesion(Long id, String email) {
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        String token = UUID.randomUUID().toString();
        sessions.put(token, new UserSession(id, normalizedEmail, esAdmin(normalizedEmail)));
        return token;
    }

    /**
     * Indica si el correo pertenece a la lista configurada de administradores.
     */
    public boolean esAdmin(String email) {
        if (email == null || email.isBlank()) {
            return false;
        }
        return adminEmails.contains(email.trim().toLowerCase(Locale.ROOT));
    }

    /**
     * Valida el encabezado Authorization y retorna la sesión activa o lanza 401.
     */
    public UserSession validar(String authHeader) {
        if (authHeader == null || authHeader.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token de autorización requerido");
        }
        String trimmed = authHeader.trim();
        String token = trimmed.regionMatches(true, 0, "Bearer ", 0, 7)
                ? trimmed.substring(7).trim()
                : trimmed;
        UserSession session = sessions.get(token);
        if (session == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sesión inválida o expirada");
        }
        return session;
    }

    /**
     * Valida la sesión y verifica privilegios de administrador; lanza 403 si no lo es.
     */
    public UserSession validarAdmin(String authHeader) {
        UserSession session = validar(authHeader);
        if (!session.admin()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Acceso restringido a administradores");
        }
        return session;
    }
}
