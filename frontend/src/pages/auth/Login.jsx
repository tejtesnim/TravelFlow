import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  CircularProgress,
  Alert,
} from "@mui/material";

import {
  Plane,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  MapPin,
} from "lucide-react";

import { toast } from "react-toastify";

import { useAuth } from "../../context/AuthContext.jsx";

import loginBg from "../../assets/images/login-bg.jpg";

export default function Login() {

  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {

    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    try {

      setLoading(true);

      const user = await login(
        email.trim(),
        password
      );

      toast.success(
        `Bienvenue ${user.fullName} !`
      );

      if (user.role === "ADMIN") {
        navigate("/admin/dashboard", {
          replace: true,
        });
      } else {
        navigate("/user/dashboard", {
          replace: true,
        });
      }

    } catch (err) {

      if (err.response?.status === 401) {

        setError("Email ou mot de passe incorrect.");

      } else if (!err.response) {

        setError(
          "Impossible de contacter le serveur."
        );

      } else {

        setError(
          "Une erreur est survenue. Veuillez réessayer."
        );
      }

    } finally {

      setLoading(false);
    }
  };

  return (

    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        backgroundColor: "#FFFFFF",
      }}
    >

      {/* Partie gauche : image */}

      <Box
        sx={{
          width: "50%",
          minHeight: "100vh",

          display: {
            xs: "none",
            md: "flex",
          },

          flexDirection: "column",
          justifyContent: "space-between",

          position: "relative",

          backgroundImage: `
            linear-gradient(
              180deg,
              rgba(8, 28, 48, 0.40),
              rgba(8, 28, 48, 0.75)
            ),
            url(${loginBg})
          `,

          backgroundSize: "cover",
          backgroundPosition: "center",

          color: "#FFFFFF",

          p: 6,
        }}
      >

        {/* Logo */}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >

          <Box
            sx={{
              width: 50,
              height: 50,
              borderRadius: "16px",
              backgroundColor: "rgba(255,255,255,0.15)",
              backdropFilter: "blur(12px)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Plane size={28} />
          </Box>

          <Typography
            variant="h5"
            fontWeight={800}
          >
            TravelFlow
          </Typography>

        </Box>

        {/* Texte publicitaire */}

        <Box sx={{ maxWidth: 550, mb: 5 }}>

          <Typography
            sx={{
              textTransform: "uppercase",
              letterSpacing: 4,
              fontSize: 12,
              fontWeight: 700,
              color: "#67E8F9",
              mb: 3,
            }}
          >
            Explore. Plan. Travel.
          </Typography>

          <Typography
            variant="h2"
            sx={{
              fontSize: {
                md: "3rem",
                lg: "4rem",
              },
              fontWeight: 800,
              lineHeight: 1.15,
              mb: 3,
            }}
          >
            Le monde vous attend.
          </Typography>

          <Typography
            sx={{
              fontSize: "1.05rem",
              color: "rgba(255,255,255,0.85)",
              lineHeight: 1.9,
            }}
          >
            Découvrez des destinations exceptionnelles,
            organisez vos itinéraires et préparez
            votre prochaine aventure avec TravelFlow.
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              mt: 4,
            }}
          >
            <MapPin size={18} />

            <Typography variant="body2">
              Votre aventure commence ici.
            </Typography>
          </Box>

        </Box>

        <Typography
          variant="caption"
          sx={{
            color: "rgba(255,255,255,0.7)",
          }}
        >
          © 2026 TravelFlow. Tous droits réservés.
        </Typography>

      </Box>

      {/* Partie droite : formulaire */}

      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 3, sm: 6 },
          py: 6,
        }}
      >

        <Box
          sx={{
            width: "100%",
            maxWidth: 440,
          }}
        >

          {/* Logo mobile */}

          <Box
            sx={{
              display: {
                xs: "flex",
                md: "none",
              },
              alignItems: "center",
              gap: 1,
              mb: 5,
              color: "#0F2942",
            }}
          >

            <Plane size={30} />

            <Typography
              variant="h5"
              fontWeight={800}
            >
              TravelFlow
            </Typography>

          </Box>

          <Typography
            sx={{
              color: "#0891B2",
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: 2,
              mb: 2,
            }}
          >
            BIENVENUE SUR TRAVELFLOW
          </Typography>

          <Typography
            variant="h3"
            sx={{
              color: "#0F2942",
              fontWeight: 800,
              mb: 2,
            }}
          >
            Bon retour !
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mb: 4 }}
          >
            Connectez-vous pour préparer votre
            prochaine aventure.
          </Typography>

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 3 }}
            >
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
          >

            {/* Email */}

            <Typography
              fontWeight={600}
              fontSize={14}
              sx={{ mb: 1 }}
            >
              Adresse e-mail
            </Typography>

            <TextField
              type="email"
              placeholder="vous@exemple.com"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              autoComplete="email"
              required
              disabled={loading}
              fullWidth

              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Mail
                        size={19}
                        color="#64748B"
                      />
                    </InputAdornment>
                  ),
                },
              }}

              sx={{ mb: 3 }}
            />

            {/* Mot de passe */}

            <Typography
              fontWeight={600}
              fontSize={14}
              sx={{ mb: 1 }}
            >
              Mot de passe
            </Typography>

            <TextField
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Votre mot de passe"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              autoComplete="current-password"
              required
              disabled={loading}
              fullWidth

              slotProps={{
                input: {

                  startAdornment: (
                    <InputAdornment position="start">
                      <LockKeyhole
                        size={19}
                        color="#64748B"
                      />
                    </InputAdornment>
                  ),

                  endAdornment: (
                    <InputAdornment position="end">

                      <IconButton
                        aria-label={
                          showPassword
                            ? "Masquer le mot de passe"
                            : "Afficher le mot de passe"
                        }
                        onClick={() =>
                          setShowPassword(!showPassword)
                        }
                        edge="end"
                      >

                        {showPassword
                          ? <EyeOff size={19} />
                          : <Eye size={19} />
                        }

                      </IconButton>

                    </InputAdornment>
                  ),
                },
              }}

              sx={{ mb: 4 }}
            />

            {/* Bouton connexion */}

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}

              endIcon={
                !loading && <ArrowRight size={20} />
              }

              sx={{
                height: 56,
                borderRadius: "12px",
                backgroundColor: "#0F2942",
                fontSize: "1rem",
                fontWeight: 700,

                "&:hover": {
                  backgroundColor: "#294B66",
                },
              }}
            >

              {loading ? (
                <CircularProgress
                  size={24}
                  color="inherit"
                />
              ) : (
                "Se connecter"
              )}

            </Button>

          </Box>

          {/* Inscription */}

          <Typography
            textAlign="center"
            color="text.secondary"
            sx={{ mt: 4 }}
          >

            Pas encore de compte ?{" "}

            <Box
              component={Link}
              to="/register"
              sx={{
                color: "#0891B2",
                fontWeight: 700,

                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              S'inscrire
            </Box>

          </Typography>

          <Typography
            textAlign="center"
            variant="caption"
            color="text.secondary"
            sx={{
              display: "block",
              mt: 6,
            }}
          >
            TravelFlow — Votre compagnon de voyage.
          </Typography>

        </Box>

      </Box>

    </Box>
  );
}