# Práctica 8 - Pipeline verde + URL viva

**Nombre:** Michael Andre Salgado Leiva

## Run verde

![Run verde en GitHub Actions](run-verde.png)

## URL viva

https://michaelsalgado085-rgb.github.io/isw2-practicas/

## Qué corre el pipeline y qué agregaría después

1. En cada push y en cada PR, GitHub Actions levanta una máquina Ubuntu y descarga el repo.
2. Instala Node 20 y Python 3.12, y corre los tests de las prácticas 4 y 5; si uno falla, el run sale rojo.
3. El check verde es requisito de la branch protection para poder hacer merge a main.
4. Agregaría lint (ESLint) para atrapar errores de estilo antes de la revisión.
5. Agregaría pruebas E2E y un escaneo SAST, más caché de dependencias para acelerar el pipeline.