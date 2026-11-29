# ADR-001: Arquitectura del sistema de la cooperativa de buses

- **Estado:** Aceptado
- **Fecha:** 2026-11-28

## Contexto

La cooperativa de buses crecio hasta 50,000 usuarios y vende la mayoria de boletos en un pico a las 5 AM. El gerente pide "microservicios porque lo leyo en LinkedIn". Antes de decidir, estos son los atributos de calidad priorizados para ESTE caso:

1. **Disponibilidad en el pico de las 5 AM:** si el sistema cae a esa hora se pierde el grueso de las ventas del dia.
2. **Rendimiento de lectura:** la mayoria del trafico consulta horarios, rutas y precios, que cambian poco y se piden una y otra vez.
3. **Mantenibilidad:** el equipo es pequeno, asi que cada pieza extra que operar cuesta mucho.
4. **Costo:** es una cooperativa, no una empresa con presupuesto de infraestructura grande.

El problema real es lectura repetida y un pico concentrado, no la organizacion de varios equipos trabajando en paralelo.

## Opciones

### Opcion A: Monolito modular

- **Pros:** un solo despliegue y una sola base de datos, lo que da simplicidad operativa y transacciones directas al vender un boleto. Los modulos internos (rutas, boletos, usuarios) mantienen el codigo ordenado y se pueden separar despues. Es barato de operar para un equipo pequeno.
- **Contras:** escala todo junto, no cada modulo por separado, y un despliegue defectuoso afecta a todo el sistema.

### Opcion B: Microservicios

- **Pros:** escalado independiente por servicio, aislamiento de fallos y despliegues por equipo.
- **Contras:** para este caso pesan mucho: requiere red entre servicios, trazabilidad distribuida, varios despliegues y consistencia de datos entre servicios al vender un boleto. Resuelve un problema de organizacion de equipos que esta cooperativa no tiene, y con un equipo pequeno la complejidad operativa supera el beneficio.

### Opcion C: Serverless

- **Pros:** escala solo con el trafico y se paga por uso, lo cual encaja con un pico corto a las 5 AM.
- **Contras:** el cold start en el momento del pico agrega latencia justo cuando mas importa, hay dependencia del proveedor y las conexiones a la base de datos se vuelven un cuello de botella al escalar muchas funciones a la vez.