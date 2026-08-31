/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08090A",       // primary near-black
        graphite: "#111214",  // secondary panel black
        line: "#242628",      // hairline / border grey
        paper: "#F3F2EE",     // off-white
        mist: "#8A9199",      // muted metallic grey-blue
        steel: "#B7BEC7",     // brighter metallic accent
        signal: "#8FA79B",    // desaturated signal-teal, used sparingly
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'IBM Plex Sans'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.045em",
      },
      backgroundImage: {
        "grid-fine":
          "linear-gradient(to right, rgba(183,190,199,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(183,190,199,0.06) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};
