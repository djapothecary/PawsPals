import '@mui/material/styles';

declare module '@mui/material/styles' {
    interface Theme {
        customColors: {
            primary: { [key: number]: string };
            secondary: { [key: number]: string };
            mint: { [key: number]: string };
            brown: { [key: number]: string };
            silver: string;
        };
    }

    interface Themeoptions {
        customColors?: {
            primary: { [key: number]: string };
            secondary: { [key: number]: string };
            mint: { [key: number]: string };
            brown: { [key: number]: string };
            silver: string;
        };
    }
}