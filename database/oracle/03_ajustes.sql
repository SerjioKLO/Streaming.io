-- Ajustes necesarios para integrar la base de datos con la aplicacion (Oracle 12.2+)
-- Bloqueo de cuenta: contador de intentos fallidos + estado
ALTER TABLE USUARIO ADD (intentos_fallidos NUMBER DEFAULT 0 NOT NULL, bloqueado CHAR(1) DEFAULT '0' NOT NULL);
-- Tabla de auditoria (la llena un trigger a nivel de sentencia)
CREATE TABLE AUDITORIA_USUARIO (
  id_auditoria NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  operacion VARCHAR2(10) NOT NULL, fecha DATE DEFAULT SYSDATE NOT NULL, usuario_bd VARCHAR2(50));
-- Secuencias (los datos de prueba usan ids < 1000)
CREATE SEQUENCE seq_historial START WITH 1000;
CREATE SEQUENCE seq_perfil    START WITH 1000;
-- Tipos de coleccion a nivel de esquema (necesarios para usar TABLE() dentro de un SELECT)
CREATE OR REPLACE TYPE t_obj_ranking AS OBJECT (puesto NUMBER, id_contenido NUMBER, titulo VARCHAR2(150), tipo VARCHAR2(100), reproducciones NUMBER);
/
CREATE OR REPLACE TYPE t_varray_ranking AS VARRAY(10) OF t_obj_ranking;   -- VARRAY: maximo 10 puestos
/
CREATE OR REPLACE TYPE t_obj_cuenta AS OBJECT (nombre_plan VARCHAR2(100), id_usuario NUMBER, email VARCHAR2(150), perfil VARCHAR2(50), es_infantil CHAR(1), reproducciones NUMBER);
/
CREATE OR REPLACE TYPE t_tabla_cuentas AS TABLE OF t_obj_cuenta;
/
COMMIT;
