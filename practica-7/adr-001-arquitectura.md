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
## Decision

Elegimos la **Opcion A: monolito modular**, con tres palancas de escala, solo las justificadas por el problema:

- **Cache (Redis)** para horarios, rutas y precios, porque nuestro problema es lectura repetida: son datos que cambian poco y se piden miles de veces en el pico.
- **Balanceador con 2 instancias stateless** del monolito, porque el pico de las 5 AM exige capacidad horizontal y que una instancia caida no tumbe el servicio.
- **Cola de mensajes** para el envio de boletos por correo y las notificaciones, que no necesitan responderse dentro de la compra.

No adoptamos microservicios: el problema es lectura repetida y un pico concentrado, no la organizacion de equipos, y no justifica la complejidad operativa extra. No agregamos replica de lectura por ahora: la cache absorbe las lecturas repetidas y se evaluara si las metricas lo piden.

```mermaid
flowchart TB
  usuario["Usuario<br/>(web / movil)"]
  lb["Balanceador de carga"]
  subgraph app["Monolito modular (2 instancias stateless)"]
    rutas["Modulo Rutas y horarios"]
    boletos["Modulo Boletos y pagos"]
    usuarios["Modulo Usuarios"]
  end
  cache[("Cache Redis<br/>horarios y precios")]
  bd[("Base de datos")]
  cola["Cola de mensajes"]
  worker["Worker de correos y notificaciones"]
  usuario -->|"HTTPS"| lb
  lb -->|"reparte carga"| app
  app -->|"lee horarios y precios"| cache
  app -->|"lee y escribe"| bd
  app -->|"encola correos"| cola
  cola -->|"entrega"| worker
```

## Consecuencias

Lo que aceptamos perder con esta decision:

- **Escalado independiente por modulo:** si "boletos" se satura, hay que escalar todo el monolito, no solo ese modulo.
- **Despliegues parciales:** cada cambio se despliega completo, asi que un error afecta a todo el sistema, lo cual mitigamos con pruebas y revision de PRs.
- **Datos ligeramente desactualizados:** la cache puede mostrar un precio o un horario con unos segundos de atraso (consistencia eventual).
- **Mas piezas que operar que un monolito simple:** ahora hay que mantener la cache, el balanceador y la cola.

Revisaremos esta decision si aparecen varios equipos que necesitan desplegar de forma independiente o si las metricas muestran que un modulo concreto necesita escalar aparte. Entonces se extraeria ese modulo como servicio, sin haber pagado la complejidad antes de necesitarla.