SELECT c.id, c.nombre, c.apellido, c.documento, v.id AS venta_id, v.concepto, v.total, v.estado
FROM farmastock.cliente c LEFT JOIN farmastock.venta v ON v.cliente_id=c.id
ORDER BY c.id, v.id;
SELECT table_name FROM information_schema.tables WHERE table_schema='farmastock';
