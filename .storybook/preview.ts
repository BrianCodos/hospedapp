import type { Preview } from "@storybook/nextjs-vite";
import "@fontsource-variable/manrope";
import "@fontsource-variable/dm-sans";
import "../src/app/globals.css";
const preview: Preview = {
  parameters: { layout: "centered", a11y: { test: "error" } },
};
export default preview;
