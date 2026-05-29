/** @type {import('tailwindcss').Config} */
export default {
      darkMode: "class",
      content:[
        "./index.html",
        "./src/**/*.{js,jsx,ts,tsx}",
      ],
      theme: {
        extend: {
          "colors": {
            "on-tertiary-fixed": "#3e001e",
            "error": "#ba1a1a",
            "outline": "#707a69",
            "surface-variant": "#d3e4fe",
            "on-background": "#0b1c30",
            "surface-container-high": "#dce9ff",
            "primary": "#176e00",
            "surface": "#f8f9ff",
            "primary-container": "#60bb46",
            "on-tertiary": "#ffffff",
            "background": "#f8f9ff",
            "on-primary-fixed": "#032100",
            "surface-container-lowest": "#ffffff",
            "on-secondary-fixed": "#0f0069",
            "primary-fixed-dim": "#7fdc63",
            "error-container": "#ffdad6",
            "surface-dim": "#cbdbf5",
            "on-tertiary-container": "#770a3f",
            "inverse-primary": "#7fdc63",
            "outline-variant": "#bfcab6",
            "on-primary-fixed-variant": "#0f5300",
            "on-primary-container": "#0c4700",
            "tertiary": "#a53362",
            "secondary-container": "#645efb",
            "surface-tint": "#176e00",
            "surface-container-highest": "#d3e4fe",
            "on-surface-variant": "#404a3a",
            "on-secondary-container": "#fffbff",
            "tertiary-fixed": "#ffd9e2",
            "surface-bright": "#f8f9ff",
            "on-primary": "#ffffff",
            "primary-fixed": "#9af97b",
            "on-tertiary-fixed-variant": "#85194a",
            "secondary": "#4b41e1",
            "surface-container-low": "#eff4ff",
            "inverse-on-surface": "#eaf1ff",
            "on-error": "#ffffff",
            "inverse-surface": "#213145",
            "on-surface": "#0b1c30",
            "secondary-fixed-dim": "#c3c0ff",
            "on-secondary": "#ffffff",
            "tertiary-container": "#ff7bab",
            "on-secondary-fixed-variant": "#3323cc",
            "secondary-fixed": "#e2dfff",
            "on-error-container": "#93000a",
            "surface-container": "#e5eeff",
            "tertiary-fixed-dim": "#ffb0c8"
          },
          "borderRadius": {
            "DEFAULT": "0.25rem",
            "lg": "0.5rem",
            "xl": "0.75rem",
            "full": "9999px"
          },
          "spacing": {
            "base": "8px",
            "glass-padding": "32px",
            "container-padding": "24px",
            "gutter": "16px"
          },
          "fontFamily": {
            "body-base": ["Inter"],
            "headline-md-mobile": ["Inter"],
            "headline-md": ["Inter"],
            "code-sm": ["JetBrains Mono"],
            "display-lg": ["Inter"],
            "label-caps": ["Inter"]
          },
          "fontSize": {
            "body-base": ["16px", {"lineHeight": "24px", "fontWeight": "400"}],
            "headline-md-mobile": ["20px", {"lineHeight": "28px", "fontWeight": "600"}],
            "headline-md": ["24px", {"lineHeight": "32px", "fontWeight": "600"}],
            "code-sm": ["14px", {"lineHeight": "20px", "fontWeight": "400"}],
            "display-lg": ["48px", {"lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "700"}],
            "label-caps": ["12px", {"lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "700"}]
          }
        },
      },
  plugins: [],
}

