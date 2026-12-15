import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { StayDates } from "@/components/reservations/stay-dates";
const meta = {
  title: "Reservas/Fechas",
  component: StayDates,
  tags: ["autodocs"],
  args: { checkIn: "2026-12-14", checkOut: "2026-12-17" },
} satisfies Meta<typeof StayDates>;
export default meta;
export const TresNoches: StoryObj<typeof meta> = {};
