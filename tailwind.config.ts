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
        serif: ["'Instrument Serif'", "Georgia", "'Times New Roman'", "serif"],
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
        /* ---- Atherin dark system ---------------------------------- */
        /* Surfaces: canvas → section → card → elevated → border */
        night: {
          DEFAULT: "#09090D",
          950: "#060609",
          900: "#09090D",
          800: "#111116",
          700: "#17171F",
          600: "#20202A",
          500: "#30303B",
          400: "#45454F",
        },
        /* Text */
        mist: {
          DEFAULT: "#F5F5F7",
          50: "#FFFFFF",
          100: "#F5F5F7",
          200: "#D6D6DE",
          300: "#A3A3B0",
          400: "#8B8B98", /* small muted text — 5.7:1 on night-900 */
          500: "#737380", /* decorative / large text only */
        },
        /* Signature accent */
        flare: {
          200: "#FFC7B0",
          300: "#FFAA87",
          400: "#FF8E5F",
          500: "#FF743D",
          600: "#EB5F27",
          700: "#C44A18",
        },
        /* Gradient stops — use sparingly */
        aura: {
          orange: "#FF743D",
          pink: "#FF4F9A",
          violet: "#8F6BFF",
          blue: "#3D8BFF",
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
        /* Oversized uppercase hero */
        "display-mega": ["clamp(3rem, 10.6vw, 10.5rem)", { lineHeight: "0.86", letterSpacing: "-0.055em" }],
        "display-hero": ["clamp(2.6rem, 5.2vw, 4.85rem)", { lineHeight: "1", letterSpacing: "-0.04em" }],
        "display-2xl": ["clamp(2.75rem, 7.2vw, 6.75rem)", { lineHeight: "0.95", letterSpacing: "-0.045em" }],
        "display-xl": ["clamp(2.25rem, 5vw, 4.5rem)", { lineHeight: "1", letterSpacing: "-0.042em" }],
        "display-lg": ["clamp(1.95rem, 3.6vw, 3.25rem)", { lineHeight: "1.04", letterSpacing: "-0.036em" }],
      },
      boxShadow: {
        soft: "0 1px 0 rgba(255,255,255,0.04) inset, 0 20px 40px -24px rgba(0,0,0,0.8)",
        lift: "0 1px 0 rgba(255,255,255,0.06) inset, 0 30px 60px -28px rgba(0,0,0,0.9)",
        panel: "0 1px 0 rgba(255,255,255,0.08) inset, 0 30px 80px -30px rgba(0,0,0,0.9)",
        flare: "0 14px 40px -14px rgba(255,116,61,0.75)",
        violet: "0 14px 40px -14px rgba(143,107,255,0.7)",
        aura: "0 18px 50px -18px rgba(255,79,154,0.55), 0 10px 30px -16px rgba(255,116,61,0.6)",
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
        "marquee-reverse": { from: { transform: "translateX(-50%)" }, to: { transform: "translateX(0)" } },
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
        "marquee-slow": "marquee 60s linear infinite",
        "marquee-reverse": "marquee-reverse 55s linear infinite",
        "fade-up": "fade-up 0.8s cubic-bezier(0.22,1,0.36,1) both",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
