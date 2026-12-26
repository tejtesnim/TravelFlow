import { Box, CircularProgress, Typography } from "@mui/material";

export default function LoadingSpinner() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        backgroundColor: "#F8FAFC",
      }}
    >
      <CircularProgress
        size={48}
        thickness={4}
        sx={{ color: "#0891B2" }}
      />

      <Typography
        color="text.secondary"
        fontWeight={600}
      >
        Chargement de TravelFlow...
      </Typography>
    </Box>
  );
}