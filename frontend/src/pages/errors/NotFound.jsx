import { Box, Typography, Button } from "@mui/material";

import { MapPinOff, ArrowLeft } from "lucide-react";

import { useNavigate } from "react-router-dom";

export default function NotFound() {

  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        p: 3,
        backgroundColor: "#F8FAFC",
      }}
    >

      <Box
        sx={{
          width: 100,
          height: 100,
          borderRadius: "50%",
          backgroundColor: "#CFFAFE",
          color: "#0891B2",
          display: "grid",
          placeItems: "center",
          mb: 3,
        }}
      >
        <MapPinOff size={48} />
      </Box>

      <Typography
        sx={{
          fontSize: "6rem",
          fontWeight: 800,
          color: "#0F2942",
        }}
      >
        404
      </Typography>

      <Typography variant="h4" sx={{ mb: 2 }}>
        Destination introuvable
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ maxWidth: 450, mb: 4 }}
      >
        Il semble que vous ayez quitté votre
        itinéraire. La page demandée n'existe pas.
      </Typography>

      <Button
        variant="contained"
        startIcon={<ArrowLeft size={20} />}
        onClick={() => navigate("/", { replace: true })}
      >
        Revenir à l'accueil
      </Button>

    </Box>
  );
}