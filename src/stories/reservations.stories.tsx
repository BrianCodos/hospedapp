import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ReservationStatusBadge } from "@/components/reservations/status-badge";
import { statuses } from "@/lib/reservations/types";
const meta = {
  title: "Reservas/Estado",
  component: ReservationStatusBadge,
  tags: ["autodocs"],
  args: { status: "confirmed" },
  argTypes: { status: { control: "select", options: statuses } },
} satisfies Meta<typeof ReservationStatusBadge>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Confirmada: Story = {};
export const Pendiente: Story = { args: { status: "pending" } };
export const Cancelada: Story = { args: { status: "cancelled" } };
