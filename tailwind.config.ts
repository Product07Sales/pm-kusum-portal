import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        // Primary brand palette (SabPaisa)
        brand: {
          DEFAULT: "#002E8B",     // Navy — primary
          50:      "#E6EBF5",
          100:     "#C2CEE8",
          200:     "#8FA2D2",
          300:     "#5C76BC",
          500:     "#1F4DA0",
          600:     "#002E8B",
          700:     "#00256E",
          800:     "#001B52",
          blue:    "#006CED",     // Interactive / links
          sky:     "#0B8BFF"      // UI highlights
        },
        accent: {
          DEFAULT: "#FF8800",     // Orange — accent / secondary CTA
          50:      "#FFF3E5",
          100:     "#FFDFB8",
          500:     "#FF8800",
          600:     "#E07700",
          soft:    "#FFAC61"
        },
        // Indian Bank yellow (for gold rule + highlights)
        ib: {
          yellow:  "#FFCC00",
          blue:    "#003B73"      // From the wordmark band
        },
        // UP Agriculture
        upagri: {
          DEFAULT: "#0F7A2E",
          50:      "#E7F6EC",
          600:     "#0F7A2E",
          700:     "#0B5B22"
        },
        // Aliases used across older code (mapped to brand)
        bank: {
          DEFAULT: "#002E8B",
          50:      "#E6EBF5",
          100:     "#C2CEE8",
          600:     "#1F4DA0",
          700:     "#002E8B",
          800:     "#001B52",
          gold:    "#FFCC00"      // Indian Bank yellow used as the rule below header
        },
        ink: {
          DEFAULT: "#101828",
          muted:   "#475467",
          subtle:  "#667085"
        }
      },
      fontFamily: {
        sans: ["Inter", "Noto Sans Devanagari", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"]
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,0.06), 0 1px 3px rgba(16,24,40,0.10)",
        kpi:  "0 1px 2px rgba(0,46,139,0.08), 0 4px 12px rgba(0,46,139,0.10)"
      },
      borderRadius: {
        DEFAULT: "8px"
      }
    }
  },
  plugins: []
};

export default config;
