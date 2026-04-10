export const pawsTokens = (mode: 'light' | 'dark' | 'mint') => ({
  // Minty Fresh Scale
    primary: {
        100: "#e2ffef",
        300: "#98ffca",
        500: "#6effac", // Base Mint
        700: "#4ccd86",
        900: "#1b6b41",
    },
    // Teal-Mint Scale
    secondary: {
        100: "#e0f8f0",
        300: "#a3eccf",
        500: "#65dcb4", // Base Secondary
        700: "#48a385",
        900: "#1e5241",
    },
    // Tertiary Mint
    mint: {
        500: "#bffce6",
    },
    // Earthy Brown Scale (The Grounding)
    brown: {
        100: "#e3dad8",
        300: "#b99891",
        500: "#734941", // Primary Brown
        700: "#4d2b25", // Secondary Brown
        900: "#2d1612",
    },
    silver: mode === 'mint' ? "#4A4A4A" : "#c0c0c0",
    grey: mode === 'dark' ? {
        100: "#f0f0f0",
        900: "#0a0a0a",
    } : {
        100: "#1a1a1a",
        900: "#ffffff",
    }
});
