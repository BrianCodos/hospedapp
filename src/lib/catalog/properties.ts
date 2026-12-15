import type { RichTextNode } from "./rich-text";
import type { PropertyStatus } from "./status";
import type { GuestDetails } from "./guest-details";
export type Stay = GuestDetails & {
  currency: "EUR";
  companyId?: string;
  stars?: number;
  published?: boolean;
  slug: string;
  name: string;
  destination: string;
  region: string;
  area: string;
  category: "Apartamento" | "Cabaña" | "Casa";
  guests: number;
  bedrooms: number;
  description: string;
  descriptionRich?: RichTextNode;
  status?: PropertyStatus;
  deletedAt?: string;
  highlight: string;
  image: string;
  amenities: string[];
  bathrooms: number;
  beds: number;
  host: string;
  nightlyRate: number;
  cleaningFee: number;
  gallery: { src: string; label: string }[];
  sleeping: { name: string; description: string }[];
  neighborhood: string;
  rules: string[];
};
type StaySeed = Omit<
  Stay,
  | "currency"
  | "bathrooms"
  | "beds"
  | "host"
  | "nightlyRate"
  | "cleaningFee"
  | "gallery"
  | "sleeping"
  | "neighborhood"
  | "rules"
>;
// Catálogo editorial ficticio. No representa inventario ni disponibilidad real.
const originalStays: StaySeed[] = [
  {
    slug: "loft-del-parque",
    name: "Loft del Parque",
    destination: "Medellín",
    region: "Antioquia",
    area: "Laureles",
    category: "Apartamento",
    guests: 2,
    bedrooms: 1,
    description:
      "Un espacio abierto, luz que entra sin prisa y un rincón para trabajar. Una propuesta de estancia urbana con cocina propia y espacio para sentirte en casa.",
    highlight: "La ciudad, a tu ritmo",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85",
    amenities: [
      "Cocina equipada",
      "Wifi",
      "Espacio de trabajo",
      "Aire acondicionado",
    ],
  },
  {
    slug: "casa-del-bosque",
    name: "Casa del Bosque",
    destination: "Salento",
    region: "Quindío",
    area: "Entorno rural",
    category: "Cabaña",
    guests: 4,
    bedrooms: 2,
    description:
      "Una pausa entre montañas. Esta cabaña propone mañanas tranquilas, materiales naturales y un espacio pensado para desconectarte.",
    highlight: "Un poco más cerca de la calma",
    image:
      "https://images.unsplash.com/photo-1622150314724-c834224debf4?auto=format&fit=crop&w=1000&q=85",
    amenities: ["Cocina equipada", "Terraza", "Entorno natural", "Parqueadero"],
  },
  {
    slug: "patio-del-mar",
    name: "Patio del Mar",
    destination: "Cartagena",
    region: "Bolívar",
    area: "Zona urbana",
    category: "Apartamento",
    guests: 4,
    bedrooms: 2,
    description:
      "Espacios para compartir y una sala para alargar la conversación. Una propuesta luminosa para descubrir la ciudad y volver a un lugar que se siente tuyo.",
    highlight: "Espacio para quedarte un poco más",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1100&q=85",
    amenities: [
      "Cocina equipada",
      "Wifi",
      "Sala independiente",
      "Aire acondicionado",
    ],
  },
];
const photo = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;
const interiors = [
  photo("photo-1600210492486-724fe5c67fb0"),
  photo("photo-1600607687920-4e2a09cf159d"),
  photo("photo-1616486338812-3dadae4b4ace"),
  photo("photo-1615874959474-d609969a20ed"),
  photo("photo-1600566753190-17f0baa2a6c3"),
];
const newStays: StaySeed[] = [
  {
    slug: "suite-altura",
    name: "Suite Altura",
    destination: "Bogotá",
    region: "Cundinamarca",
    area: "Chapinero",
    category: "Apartamento",
    guests: 2,
    bedrooms: 1,
    highlight: "Una base tranquila en la ciudad",
    description:
      "Un apartamento de líneas sencillas, luz natural y un escritorio junto a la ventana. Un espacio para combinar unos días de trabajo con recorridos por la ciudad.",
    image: interiors[2],
    amenities: [
      "Wifi",
      "Cocina equipada",
      "Espacio de trabajo",
      "Ascensor",
      "Agua caliente",
      "Lavadora",
      "Cafetera",
      "Ropa de cama",
    ],
  },
  {
    slug: "casa-brisa",
    name: "Casa Brisa",
    destination: "Santa Marta",
    region: "Magdalena",
    area: "Zona urbana",
    category: "Casa",
    guests: 6,
    bedrooms: 3,
    highlight: "Días largos, planes compartidos",
    description:
      "Una casa con tres habitaciones, comedor amplio y espacios para compartir. Pensada para un viaje en familia o entre amigos, con una cocina que invita a quedarse.",
    image: interiors[1],
    amenities: [
      "Wifi",
      "Cocina equipada",
      "Aire acondicionado",
      "Terraza",
      "Lavadora",
      "Comedor",
      "Ropa de cama",
      "Cafetera",
    ],
  },
  {
    slug: "refugio-cocora",
    name: "Refugio Cócora",
    destination: "Salento",
    region: "Quindío",
    area: "Entorno rural",
    category: "Cabaña",
    guests: 4,
    bedrooms: 2,
    highlight: "Una pausa con vista al verde",
    description:
      "Una cabaña con dos habitaciones y una terraza para desayunar despacio. El concepto combina madera, mantas suaves y espacios interiores para descansar después de caminar.",
    image: photo("photo-1622150314724-c834224debf4"),
    amenities: [
      "Terraza",
      "Cocina equipada",
      "Parqueadero",
      "Agua caliente",
      "Cafetera",
      "Jardín",
      "Ropa de cama",
      "Comedor",
    ],
  },
  {
    slug: "loft-san-antonio",
    name: "Loft San Antonio",
    destination: "Cali",
    region: "Valle del Cauca",
    area: "Zona urbana",
    category: "Apartamento",
    guests: 2,
    bedrooms: 1,
    highlight: "Luz y espacio para dos",
    description:
      "Un loft con sala abierta, cocina compacta y una habitación independiente. Su distribución propone una estancia práctica para una escapada urbana.",
    image: interiors[0],
    amenities: [
      "Wifi",
      "Cocina equipada",
      "Aire acondicionado",
      "Espacio de trabajo",
      "Agua caliente",
      "Cafetera",
      "Ropa de cama",
      "Comedor",
    ],
  },
  {
    slug: "casa-patio-barichara",
    name: "Casa Patio",
    destination: "Barichara",
    region: "Santander",
    area: "Zona urbana",
    category: "Casa",
    guests: 6,
    bedrooms: 3,
    highlight: "El descanso tiene su propio patio",
    description:
      "Una propuesta de casa con tres dormitorios y espacios comunes generosos. El patio organiza la vida de la estancia y el comedor se convierte en el punto de encuentro.",
    image: interiors[4],
    amenities: [
      "Patio",
      "Cocina equipada",
      "Wifi",
      "Comedor",
      "Agua caliente",
      "Lavadora",
      "Cafetera",
      "Ropa de cama",
    ],
  },
  {
    slug: "mirador-guatape",
    name: "Mirador del Agua",
    destination: "Guatapé",
    region: "Antioquia",
    area: "Entorno rural",
    category: "Cabaña",
    guests: 4,
    bedrooms: 2,
    highlight: "Una escapada para bajar el ritmo",
    description:
      "Una cabaña para cuatro huéspedes, con una terraza amplia y una sala cómoda. Un concepto de estancia para descansar, leer y compartir sin prisa.",
    image: photo("photo-1449158743715-0a90ebb6d2d8"),
    amenities: [
      "Terraza",
      "Cocina equipada",
      "Parqueadero",
      "Wifi",
      "Agua caliente",
      "Comedor",
      "Cafetera",
      "Ropa de cama",
    ],
  },
  {
    slug: "estudio-alameda",
    name: "Estudio Alameda",
    destination: "Pereira",
    region: "Risaralda",
    area: "Zona urbana",
    category: "Apartamento",
    guests: 2,
    bedrooms: 1,
    highlight: "Todo lo esencial, bien resuelto",
    description:
      "Un estudio para viajes cortos o estancias de trabajo. Incluye un área de descanso separada visualmente, cocina y un escritorio para organizar el día.",
    image: interiors[2],
    amenities: [
      "Wifi",
      "Cocina equipada",
      "Espacio de trabajo",
      "Ascensor",
      "Agua caliente",
      "Lavadora",
      "Cafetera",
      "Ropa de cama",
    ],
  },
  {
    slug: "casa-del-cafe",
    name: "Casa del Café",
    destination: "Armenia",
    region: "Quindío",
    area: "Entorno rural",
    category: "Casa",
    guests: 4,
    bedrooms: 2,
    highlight: "Mañanas que empiezan despacio",
    description:
      "Una casa con dos dormitorios, cocina abierta y espacios de lectura. Su concepto une materiales naturales y una distribución cómoda para cuatro personas.",
    image: interiors[4],
    amenities: [
      "Jardín",
      "Cocina equipada",
      "Parqueadero",
      "Wifi",
      "Agua caliente",
      "Cafetera",
      "Comedor",
      "Ropa de cama",
    ],
  },
  {
    slug: "terraza-de-la-villa",
    name: "Terraza de la Villa",
    destination: "Villa de Leyva",
    region: "Boyacá",
    area: "Zona urbana",
    category: "Casa",
    guests: 6,
    bedrooms: 3,
    highlight: "Espacio para reunirse",
    description:
      "Una casa de tres dormitorios con sala amplia y terraza. Diseñada para familias que buscan un lugar donde conversar y descansar juntas.",
    image: interiors[1],
    amenities: [
      "Terraza",
      "Cocina equipada",
      "Wifi",
      "Parqueadero",
      "Agua caliente",
      "Comedor",
      "Cafetera",
      "Ropa de cama",
    ],
  },
  {
    slug: "suite-bahia",
    name: "Suite Bahía",
    destination: "Cartagena",
    region: "Bolívar",
    area: "Zona urbana",
    category: "Apartamento",
    guests: 2,
    bedrooms: 1,
    highlight: "Tu rincón al final del día",
    description:
      "Un apartamento con dormitorio independiente y sala luminosa. Una propuesta compacta para dos personas, con cocina propia y un espacio cómodo para descansar.",
    image: interiors[3],
    amenities: [
      "Wifi",
      "Cocina equipada",
      "Aire acondicionado",
      "Ascensor",
      "Agua caliente",
      "Lavadora",
      "Cafetera",
      "Ropa de cama",
    ],
  },
];
// Fifteen fictional Spanish properties, shared by the public catalogue and dashboard.
const spanishCities = [
  {
    destination: "Madrid",
    region: "Comunidad de Madrid",
    slug: "madrid",
    areas: ["Chamberí", "Malasaña", "Retiro"],
    names: ["Loft Chamberí", "Apartamento Malasaña", "Casa del Retiro"],
  },
  {
    destination: "Barcelona",
    region: "Cataluña",
    slug: "barcelona",
    areas: ["Gràcia", "Eixample", "Poblenou"],
    names: ["Estudio Gràcia", "Apartamento Eixample", "Casa Poblenou"],
  },
  {
    destination: "Sevilla",
    region: "Andalucía",
    slug: "sevilla",
    areas: ["Triana", "Alameda", "Santa Cruz"],
    names: ["Loft Triana", "Apartamento Alameda", "Casa Santa Cruz"],
  },
  {
    destination: "Valencia",
    region: "Comunidad Valenciana",
    slug: "valencia",
    areas: ["Ruzafa", "El Carmen", "El Cabanyal"],
    names: ["Estudio Ruzafa", "Apartamento El Carmen", "Casa Cabanyal"],
  },
  {
    destination: "Málaga",
    region: "Andalucía",
    slug: "malaga",
    areas: ["Soho", "La Malagueta", "Pedregalejo"],
    names: ["Loft Soho", "Apartamento Malagueta", "Casa Pedregalejo"],
  },
];
const spanishStays: StaySeed[] = spanishCities.flatMap((city, cityIndex) =>
  city.names.map((name, index) => ({
    slug: `${city.slug}-${["estudio", "apartamento", "casa"][index]}`,
    name,
    destination: city.destination,
    region: city.region,
    area: city.areas[index],
    category: index === 2 ? ("Casa" as const) : ("Apartamento" as const),
    guests: (index + 1) * 2,
    bedrooms: index + 1,
    highlight: [
      "Un rincón para dos",
      "Espacio para compartir",
      "Tu casa durante el viaje",
    ][index],
    description: `${name} propone una estancia en ${city.areas[index]}, ${city.destination}, para hasta ${(index + 1) * 2} personas. ${["Un espacio compacto con zona de descanso, cocina y un rincón para leer o trabajar.", "Dos dormitorios independientes y una sala de estar para compartir el día a tu ritmo.", "Tres dormitorios, cocina equipada y un comedor amplio para viajes en familia o con amigos."][index]} Los tonos cálidos y una distribución práctica crean un ambiente cómodo para una escapada urbana.`,
    image: interiors[(cityIndex + index) % interiors.length],
    amenities: [
      "Wifi",
      "Cocina equipada",
      "Aire acondicionado",
      "Lavadora",
      "Ropa de cama",
      "Agua caliente",
      "Cafetera",
      "Comedor",
    ],
  })),
);
export const stays: Stay[] = [
  ...originalStays,
  ...newStays,
  ...spanishStays,
].map((stay, index) => {
  const extraPhotos = interiors
    .filter((src) => src.split("?")[0] !== stay.image.split("?")[0])
    .slice(0, 4);
  return {
    ...stay,
    address:
      stay.slug === "casa-del-bosque"
        ? "Vereda Bosque de Papel, km 2, vía Salento · Dirección de ejemplo"
        : undefined,
    checkInTime: "15:00",
    checkOutTime: "11:00",
    arrivalInstructions:
      "Presenta tu documento de identidad en recepción para recibir las llaves. Avisa con antelación si cambia tu hora de llegada.",
    receptionPhone:
      stay.slug === "casa-del-bosque" ? "+1 202 555 0199" : undefined,
    amenities: Array.from(
      new Set([
        ...stay.amenities,
        "Ropa de cama",
        "Agua caliente",
        "Cafetera",
        "Comedor",
      ]),
    ),
    bathrooms: stay.bedrooms >= 3 ? 2 : 1,
    beds: stay.bedrooms,
    host: "Hospedapp",
    currency: "EUR",
    nightlyRate: 60 + index * 5,
    cleaningFee: 15,
    gallery: [
      { src: stay.image, label: "Vista principal" },
      ...extraPhotos.map((src, i) => ({
        src,
        label: [
          "Zona de estar",
          "Interior",
          "Dormitorio",
          "Detalle del espacio",
        ][i],
      })),
    ],
    sleeping: Array.from({ length: stay.bedrooms }, (_, i) => ({
      name: `Habitación ${i + 1}`,
      description: "1 cama doble · 2 plazas",
    })),
    neighborhood: `Ubicado en ${stay.destination}, ${stay.region}. La zona de referencia es ${stay.area.toLocaleLowerCase("es")}.`,
    rules: [
      "Entrada desde las 3:00 p. m.",
      "Salida hasta las 11:00 a. m.",
      `Máximo ${stay.guests} huéspedes`,
      "No se permiten fiestas",
      "No fumar en interiores",
    ],
  };
});
export const destinations = Array.from(
  new Set(stays.map((stay) => stay.destination)),
);
export const categories = Array.from(
  new Set(stays.map((stay) => stay.category)),
);
export const maxGuests = Math.max(...stays.map((stay) => stay.guests));
export function filterStays({
  destination = "",
  guests = 1,
  category = "",
}: {
  destination?: string;
  guests?: number;
  category?: string;
}) {
  return stays.filter(
    (stay) =>
      (!destination || stay.destination === destination) &&
      stay.guests >= guests &&
      (!category || stay.category === category),
  );
}
