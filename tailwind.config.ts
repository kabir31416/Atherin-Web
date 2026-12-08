import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", sm: "1.5rem", lg: "2rem" },
      screens: { "2xl": "1320px" },
    },
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["'Inter Tight'", "Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        /* Brand scales */
        ink: {
          DEFAULT: "#0B0B0D",
          900: "#0B0B0D",
          800: "#131317",
          700: "#1C1C22",
          600: "#2A2A31",
          500: "#3F3F48",
        },
        paper: {
          DEFAULT: "#F5F5F2",
          50: "#FBFBF9",
          100: "#F5F5F2",
          200: "#ECECE8",
        },
        silver: {
          100: "#E7E7E9",
          200: "#D4D4D8",
          300: "#B4B4BB",
          400: "#8A8A93",
          500: "#63636C",
        },
        ember: {
          50: "#FFF3EC",
          100: "#FFE2D1",
          200: "#FFC2A1",
          300: "#FF9A66",
          400: "#FF7438",
          500: "#F0561D",
          600: "#DB4612",
          700: "#C2410C",
          800: "#9A3412",
        },
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "4xl": "2rem",
      },
      fontSize: {
        "display-2xl": ["clamp(2.75rem, 6.4vw, 5.75rem)", { lineHeight: "1", letterSpacing: "-0.038em" }],
        "display-xl": ["clamp(2.25rem, 4.6vw, 4rem)", { lineHeight: "1.02", letterSpacing: "-0.04em" }],
        "display-lg": ["clamp(1.875rem, 3.4vw, 3rem)", { lineHeight: "1.06", letterSpacing: "-0.035em" }],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(11,11,13,0.04), 0 8px 24px -12px rgba(11,11,13,0.10)",
        lift: "0 2px 4px rgba(11,11,13,0.04), 0 24px 48px -20px rgba(11,11,13,0.22)",
        panel: "0 1px 0 rgba(255,255,255,0.7) inset, 0 20px 50px -24px rgba(11,11,13,0.35)",
        ember: "0 10px 30px -10px rgba(240,86,29,0.55)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        orbit: { to: { transform: "rotate(360deg)" } },
        "orbit-reverse": { to: { transform: "rotate(-360deg)" } },
        float: {
          "0%, 100%": { transform: "translate3d(0,0,0)" },
          "50%": { transform: "translate3d(0,-10px,0)" },
        },
        pulse_dot: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        marquee: { to: { transform: "translateX(-50%)" } },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.25s ease-out",
        "accordion-up": "accordion-up 0.25s ease-out",
        orbit: "orbit 40s linear infinite",
        "orbit-slow": "orbit 70s linear infinite",
        "orbit-reverse": "orbit-reverse 55s linear infinite",
        float: "float 7s ease-in-out infinite",
        "float-late": "float 8s ease-in-out 1.5s infinite",
        "pulse-dot": "pulse_dot 2.4s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        "fade-up": "fade-up 0.8s cubic-bezier(0.22,1,0.36,1) both",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
