-- 1) FILA: normaliza y valida email/clave. (Corregido: el original no tenia FOR EACH ROW y no compilaba con :NEW)
CREATE OR REPLACE TRIGGER tgr_validacion_datos_usuario
BEFORE INSERT OR UPDATE OF email, contrasena ON USUARIO
FOR EACH ROW
BEGIN
  :NEW.email := LOWER(TRIM(REPLACE(:NEW.email, ' ', '')));
  IF :NEW.email NOT LIKE '%@%.%' THEN
    RAISE_APPLICATION_ERROR(-20001, 'ERROR DE FORMATO: El correo electronico ingresado no es valido.');
  END IF;
  :NEW.contrasena := TRIM(:NEW.contrasena);
END tgr_validacion_datos_usuario;
/
-- 2) FILA: bloquea la cuenta al llegar a 3 intentos fallidos
CREATE OR REPLACE TRIGGER trg_bloqueo_cuenta
BEFORE UPDATE OF intentos_fallidos ON USUARIO
FOR EACH ROW
BEGIN
  IF :NEW.intentos_fallidos >= 3 THEN :NEW.bloqueado := '1'; END IF;
END trg_bloqueo_cuenta;
/
-- 3) SENTENCIA: una fila de auditoria por cada INSERT/UPDATE/DELETE sobre USUARIO (sin :NEW/:OLD)
CREATE OR REPLACE TRIGGER trg_auditoria_usuario
AFTER INSERT OR UPDATE OR DELETE ON USUARIO
DECLARE v_op VARCHAR2(10);
BEGIN
  IF INSERTING THEN v_op := 'INSERT'; ELSIF UPDATING THEN v_op := 'UPDATE'; ELSE v_op := 'DELETE'; END IF;
  INSERT INTO AUDITORIA_USUARIO (operacion, usuario_bd) VALUES (v_op, USER);
END trg_auditoria_usuario;
/
-- 4) FILA: control parental. Usa la funcion publica del paquete.
CREATE OR REPLACE TRIGGER trg_control_parental
BEFORE INSERT ON HISTORIAL_REPRODUCCION
FOR EACH ROW
BEGIN
  IF pkg_gestion_streaming.fn_perfil_apto(:NEW.PERFIL_id_perfil, :NEW.CAPITULO_CONTENIDO_id_contenido) = 'N' THEN
    RAISE_APPLICATION_ERROR(-20010, 'Control parental: este perfil infantil no puede ver contenido con esa clasificacion.');
  END IF;
END trg_control_parental;
/
