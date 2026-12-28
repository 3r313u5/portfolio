# Portada del portfolio

Este piloto se limita a `#inicio` en `/`. Quien valora contratar a Daniel Martín debe poder identificar qué construye, reconocer un ejemplo concreto y llegar a su trabajo. En la vista inicial de Empleo, «Construyo software con IA.» abre la lectura. TimeTuck y OpenRep dan contexto a «Ver productos en vivo», que lleva a `#productos`.

## Firma y jerarquía

- En `src/components/HeroSection.tsx`, el icono `Terminal` de Lucide junto al nombre remite a la forma de trabajar que describe Daniel. En móvil, las líneas de la lista de pruebas retoman ese motivo y conectan cada etiqueta con el mismo enfoque. Ambos recursos son decorativos para el lector de pantalla.
- En `src/components/LensPanel.tsx`, `LensCopy` mantiene un solo `h1`. `headlineTop` usa tamaño fluido y líneas equilibradas. `headlineAccent` empieza en otra línea, a menor escala. El degradado recorre el ancho del bloque y, en Empleo, las letras llegan al violeta antes del extremo rosa. El párrafo y los tres enlaces pueden crecer en altura. La acción principal lleva relleno `bg-sky-300`, la secundaria tiene borde y el enlace externo conserva su icono.
- `LensSwitcher` indica la selección con subrayado y `aria-selected`. `LensBadge` agrupa texto de estado y punto esmeralda. `LensProofs` separa etiqueta, valor y detalle por tipografía. El texto y los destinos de los tres enfoques vienen de `HERO_LENS` en `src/data/portfolio.ts`.

Las fuentes compartidas se declaran en `src/app/layout.tsx`. Space Grotesk da forma al nombre, titular y valores, Plus Jakarta Sans al cuerpo y acciones, y JetBrains Mono a los rótulos y el estado. `src/app/globals.css` define `.reel-label`, `--color-fg`, `--color-fg-soft`, los ajustes de `data-theme="light"` y `--focus-ring`. Los ajustes de esta vista son utilidades Tailwind locales a los dos componentes. El gráfico sigue siendo el lienzo interactivo de `InlineTourPlayer` y `tour/TourCanvasStage` en `src/components/`.

## Distribución y estados

La cuadrícula de `HeroSection` deja `gap-7` entre bloques. En una columna, las pruebas siguen a las acciones y preceden al reproductor. Por debajo de 30 rem la altura mínima del grupo inicial amortigua los cambios de longitud. El margen tras la primera prueba deja sitio al botón flotante en la vista móvil de referencia. Desde `sm` las tres pruebas comparten fila. Desde `lg` el reproductor ocupa la derecha con un mínimo de 35 rem para sus cuatro accesos. Las pruebas abarcan ambas columnas.

Las flechas izquierda y derecha cambian entre Empleo, Freelance y Productos y actualizan la escena. El foco de teclado se distingue del subrayado por el contorno separado de `:focus-visible`. La acción principal cambia de fondo al pasar el puntero. `MotionConfig` respeta la preferencia de movimiento reducido.

Los accesos al tour desde Servicios y el botón flotante enfocan el control de reproducción. En `src/components/InlineTourPlayer.tsx`, `scroll-mt-24` reserva espacio bajo la cabecera al traer el panel a la vista. Si ya cabe, se conserva la posición. El desplazamiento respeta el movimiento reducido definido en `globals.css`.

## Revisión visual de cada cambio

1. Antes de editar, abrir `/` en el servidor local de la aplicación con fuentes disponibles localmente y conexiones externas bloqueadas. Sin GitHub, `fetchPortfolioCatalog` en `src/lib/github.ts` usa `src/data/products.snapshot.json`. Mantener esa misma instantánea en ambas versiones.
2. Guardar capturas PNG a 390 × 844 y 1440 × 900 píxeles CSS. Usar el mismo navegador, escala 100 %, tema oscuro, movimiento reducido, inicio de página, Empleo y escena «4 Puertas» en pausa. Esperar a las fuentes, imágenes y primer dibujo del lienzo. Repetir después y comparar las parejas en miniatura y a tamaño real. Ampliar la captura vertical para revisar el reproductor móvil.
3. Probar también 320 px y ambos lados de 640 y 1024 px. Revisar los tres enfoques, el botón flotante y los controles del lienzo. Comparar el ancho desplazable con el visible y comprobar los límites de los hijos de `#inicio`, ya que el cuerpo aplica `overflow-x: clip`.
4. Recorrer con Tab hasta «Ver productos en vivo», volver a Empleo con Mayús+Tab y avanzar otra vez. Pulsar Enter y comprobar que el título de `#productos` queda visible bajo la navegación. Revisar foco, texto y degradado contra el fondo en ambos temas.
5. Activar «Escuchar aquí» en la primera puerta de Servicios y «Ver sección Empleo en el tour» desde «¿Por dónde empiezo?». En ambos casos comprobar que se ven el lienzo, silencio y pausa, y que Espacio pausa la voz. Repetir con el audio fallido para revisar el aviso y el reintento, y confirmar que cambiar de enfoque no desplaza la página.
