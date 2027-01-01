import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const token = (name: string) =>
  `color-mix(in srgb, var(--${name}) calc(<alpha-value> * 100%), transparent)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      screens: {
        // Room for the intro text beside the 3D model, whatever the device
        side: { raw: "(min-aspect-ratio: 6/5)" },
        short: { raw: "(max-height: 480px)" },
        // Small upright phones
        compact: { raw: "(max-height: 700px) and (max-aspect-ratio: 6/5)" },
      },
      colors: {
        background: token("background"),
        foreground: token("foreground"),
        primary: { DEFAULT: token("primary"), foreground: token("primary-foreground") },
        secondary: { DEFAULT: token("secondary"), foreground: token("foreground") },
        muted: { foreground: token("muted-foreground") },
        border: token("border"),
        ring: token("primary"),
      },
      fontFamily: {
        display: ["var(--font-display)", "Archivo Stand-in", "sans-serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      transitionTimingFunction: { "out-expo": "cubic-bezier(0.22, 1, 0.36, 1)" },
      borderRadius: { md: "3px", sm: "2px" },
    },
  },
  // Sets Tailwind's internal variables only where used, not on every element: cheaper colour changes
  experimental: { optimizeUniversalDefaults: true },
  plugins: [animate],
};

export default config;
