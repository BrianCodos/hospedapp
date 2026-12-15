import {
  Accessibility,
  Baby,
  BedDouble,
  Check,
  Coffee,
  CookingPot,
  Fence,
  Flame,
  Laptop,
  ParkingCircle,
  PawPrint,
  ShowerHead,
  Snowflake,
  Trees,
  Tv,
  Utensils,
  WashingMachine,
  Waves,
  Wind,
  Wifi,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  wifi: Wifi,
  "cocina equipada": CookingPot,
  "aire acondicionado": Snowflake,
  calefaccion: Flame,
  lavadora: WashingMachine,
  secadora: Wind,
  "ropa de cama": BedDouble,
  "agua caliente": ShowerHead,
  toallas: ShowerHead,
  cafetera: Coffee,
  comedor: Utensils,
  "espacio de trabajo": Laptop,
  "zona de trabajo": Laptop,
  parqueadero: ParkingCircle,
  piscina: Waves,
  jacuzzi: Waves,
  terraza: Fence,
  balcon: Fence,
  jardin: Trees,
  "entorno natural": Trees,
  televisor: Tv,
  asador: Flame,
  "admite mascotas": PawPrint,
  cuna: Baby,
  "acceso sin escalones": Accessibility,
};

export function AmenityIcon({ name }: { name: string }) {
  const key = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/-/g, "")
    .trim()
    .toLowerCase();
  const Icon = icons[key] || Check;
  return <Icon size={18} aria-hidden="true" />;
}
