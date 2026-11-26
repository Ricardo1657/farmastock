SET search_path TO farmastock;
-- Datos ficticios para una base nueva de demostración.
INSERT INTO cliente(nombre,apellido,documento,telefono,email,activo)
VALUES ('Ana','Rojas','DEMO-001','','',true),('Carlos','Méndez','DEMO-002','','',true);
INSERT INTO venta(cliente_id,concepto,total,fecha,estado)
SELECT id,'Venta de demostración',35.50,CURRENT_DATE,'BORRADOR' FROM cliente WHERE documento='DEMO-001';
