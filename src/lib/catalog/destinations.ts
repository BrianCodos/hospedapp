export const featuredDestinations = [
  {
    name: "Madrid",
    hint: "La ciudad que nunca deja de sorprender",
    image: "photo-1792002118439-4db704a302af",
  },
  {
    name: "Barcelona",
    hint: "Diseño, barrios y Mediterráneo",
    image: "photo-1539037116277-4db20889f2d4",
  },
  {
    name: "Sevilla",
    hint: "Luz y encanto en cada paseo",
    image: "photo-1634010405255-2ce3fdd0946d",
  },
  {
    name: "Valencia",
    hint: "Un nuevo ritmo junto al mar",
    image: "photo-1725208179317-c5e56702816a",
  },
  {
    name: "Málaga",
    hint: "Días para disfrutar del sur",
    image: "photo-1512753360435-329c4535a9a7",
  },
];
export function destinationOptions(cities: string[]) {
  return [
    ...new Set([...featuredDestinations.map((city) => city.name), ...cities]),
  ];
}
