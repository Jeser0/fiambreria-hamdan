import type { CatalogCategoryId } from "./catalog";

// Presentation assets only: never used as product photographs or commercial data.
// Cropped from the supplied artwork; x4 was corrected with approval to show four sandwiches.
export const categoryMedia: readonly {
  id: CatalogCategoryId;
  src: string;
  width: number;
  height: number;
  alt: string;
}[] = [
  {
    id: "fiambres",
    src: "/images/categories/fiambres.webp",
    width: 334,
    height: 675,
    alt: "Fiambres: selección de jamón, mortadela y salame sobre una tabla de madera.",
  },
  {
    id: "quesos",
    src: "/images/categories/quesos-lacteos.webp",
    width: 321,
    height: 675,
    alt: "Quesos y lácteos: tabla con diferentes quesos y un frasco de lácteo cremoso.",
  },
  {
    id: "sandwich-x4",
    src: "/images/categories/sandwiches-x4.webp",
    width: 309,
    height: 675,
    alt: "Sándwiches x4: cuatro sándwiches de miga de distintos rellenos sobre una tabla.",
  },
  {
    id: "sandwich-x8",
    src: "/images/categories/sandwiches-x8.webp",
    width: 303,
    height: 675,
    alt: "Sándwiches x8: ocho sándwiches de miga dispuestos en dos filas sobre una tabla.",
  },
  {
    id: "pizzas",
    src: "/images/categories/pizzas.webp",
    width: 326,
    height: 675,
    alt: "Pizzas: pizza con queso, tomate y albahaca sobre una tabla de madera.",
  },
];
