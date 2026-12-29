# Con lo que hay

Marcás las botellas que tenés en casa y la página te muestra qué tragos podés preparar, con la receta ilustrada paso a paso. Está pensada con bebidas que se consiguen en Argentina.

## Qué hace

- Muestra las recetas que salen con tus botellas y las que destrabás sumando una más.
- Dibuja el vaso y lo va llenando a medida que avanzás en la receta.
- Calcula las cantidades para 1, 2 o 4 tragos.
- Junta los tragos de verano en una sección propia y permite buscar por ingrediente.
- Filtra por sabor y elige un trago por vos si no te decidís.
- Recuerda tus botellas en el navegador.

## Cómo correrla

Es HTML, CSS y JavaScript, sin dependencias ni compilación. Como usa módulos de JavaScript, hay que abrirla desde un servidor local:

```bash
python -m http.server 8000
```

Después entrá a `http://localhost:8000`.

## Cómo agregar un trago

Las botellas y las recetas están en `js/datos.js`. Sumá un objeto a `RECETAS` siguiendo el formato explicado en ese archivo: el dibujo se genera solo.

## Tipografías

[Sansita](https://github.com/Omnibus-Type/Sansita) y [Asap](https://github.com/Omnibus-Type/Asap), de Omnibus-Type, con licencia SIL Open Font License.
