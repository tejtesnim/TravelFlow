import { Box, Typography, Button } from "@mui/material";

import { ShieldAlert, House } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext.jsx";

export default function Forbidden() {

  const navigate = useNavigate();

  const { user, isAuthenticated } = useAuth();

  const handleReturn = () => {

    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return;
    }

    navigate(
      user.role === "ADMIN"
        ? "/admin/dashboard"
        : "/user/dashboard",
      { replace: true }
    );
  };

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
          backgroundColor: "#FEE2E2",
          color: "#DC2626",
          display: "grid",
          placeItems: "center",
          mb: 3,
        }}
      >
        <ShieldAlert size={48} />
      </Box>

      <Typography
        sx={{
          fontSize: "6rem",
          fontWeight: 800,
          color: "#0F2942",
        }}
      >
        403
      </Typography>

      <Typography variant="h4" sx={{ mb: 2 }}>
        Accès interdit
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ maxWidth: 450, mb: 4 }}
      >
        Vous ne disposez pas des autorisations
        nécessaires pour accéder à cette page.
      </Typography>

      <Button
        variant="contained"
        startIcon={<House size={20} />}
        onClick={handleReturn}
      >
        Retour à mon espace
      </Button>

    </Box>
  );
}