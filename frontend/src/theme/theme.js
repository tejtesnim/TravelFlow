import { createTheme } from "@mui/material/styles";

const theme = createTheme({

  palette: {
    mode: "light",

    primary: {
      main: "#0F2942",
      light: "#294B66",
      dark: "#081C30",
      contrastText: "#FFFFFF",
    },

    secondary: {
      main: "#0891B2",
      light: "#22D3EE",
      dark: "#0E7490",
      contrastText: "#FFFFFF",
    },

    background: {
      default: "#F8FAFC",
      paper: "#FFFFFF",
    },

    text: {
      primary: "#0F172A",
      secondary: "#64748B",
    },

    success: {
      main: "#16A34A",
    },

    error: {
      main: "#DC2626",
    },

    warning: {
      main: "#F59E0B",
    },

    divider: "#E2E8F0",
  },

  typography: {

    fontFamily: '"Plus Jakarta Sans", sans-serif',

    h1: {
      fontWeight: 800,
      letterSpacing: "-1.5px",
    },

    h2: {
      fontWeight: 800,
      letterSpacing: "-1px",
    },

    h3: {
      fontWeight: 700,
      letterSpacing: "-0.8px",
    },

    h4: {
      fontWeight: 700,
    },

    h5: {
      fontWeight: 700,
    },

    h6: {
      fontWeight: 600,
    },

    body1: {
      fontSize: "0.95rem",
      lineHeight: 1.7,
    },

    body2: {
      fontSize: "0.85rem",
      lineHeight: 1.6,
    },

    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },

  shape: {
    borderRadius: 12,
  },

  components: {

    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },

      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: "11px 22px",
          fontWeight: 600,
          transition: "all 0.2s ease",
        },

        containedPrimary: {
          "&:hover": {
            backgroundColor: "#294B66",
            transform: "translateY(-1px)",
          },
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          border: "1px solid #E2E8F0",
          boxShadow: "0 4px 20px rgba(15, 41, 66, 0.05)",
          backgroundImage: "none",
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },

    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        fullWidth: true,
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: "#FFFFFF",

          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#0891B2",
          },

          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#0891B2",
          },
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: "#F1F5F9",
          color: "#0F2942",
          fontWeight: 700,
        },
      },
    },

    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: "none",
        },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
        },
      },
    },
  },
});

export default theme;