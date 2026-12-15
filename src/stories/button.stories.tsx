import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
const meta = {
  title: "Fundamentos/Button",
  component: Button,
  tags: ["autodocs"],
  args: { children: "Consultar mi reserva" },
  argTypes: {
    variant: { control: "select", options: ["default", "secondary", "ghost"] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Principal: Story = {};
export const Secundario: Story = { args: { variant: "secondary" } };
export const Deshabilitado: Story = { args: { disabled: true } };
