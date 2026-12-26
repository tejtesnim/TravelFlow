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
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { toast } from "react-toastify";

import { useAuth } from "../../context/AuthContext.jsx";

import loginBg from "../../assets/images/login-bg.jpg";

export default function Register() {

  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {

    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {

    event.preventDefault();
    setError("");

    if (form.fullName.trim().length < 3) {
      setError(
        "Le nom complet doit contenir au moins 3 caractères."
      );
      return;
    }

    if (form.password.length < 8) {
      setError(
        "Le mot de passe doit contenir au moins 8 caractères."
      );
      return;
    }

    if (
      new TextEncoder().encode(form.password).length > 72
    ) {
      setError("Le mot de passe est trop long.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError(
        "Les mots de passe ne correspondent pas."
      );
      return;
    }

    try {

      setLoading(true);

      const user = await register(
        form.fullName.trim(),
        form.email.trim(),
        form.password
      );

      toast.success(
        `Bienvenue ${user.fullName} ! Votre compte a été créé.`
      );

      navigate("/user/dashboard", {
        replace: true,
      });

    } catch (err) {

      if (err.response?.status === 409) {

        setError(
          "Cette adresse e-mail est déjà utilisée."
        );

      } else if (err.response?.status === 400) {

        setError(
          "Veuillez vérifier les informations saisies."
        );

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

          backgroundImage: `
            linear-gradient(
              180deg,
              rgba(8,28,48,0.40),
              rgba(8,28,48,0.80)
            ),
            url(${loginBg})
          `,

          backgroundSize: "cover",
          backgroundPosition: "center",

          color: "#FFFFFF",
          p: 6,
        }}
      >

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

        <Box sx={{ maxWidth: 550 }}>

          <Typography
            sx={{
              color: "#67E8F9",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 4,
              mb: 3,
            }}
          >
            EXPLORE. PLAN. TRAVEL.
          </Typography>

          <Typography
            variant="h2"
            sx={{
              fontSize: {
                md: "3rem",
                lg: "3.8rem",
              },
              fontWeight: 800,
              lineHeight: 1.2,
              mb: 3,
            }}
          >
            Votre prochaine aventure commence ici.
          </Typography>

          <Typography
            sx={{
              color: "rgba(255,255,255,0.85)",
              lineHeight: 1.9,
            }}
          >
            Rejoignez TravelFlow, explorez de nouvelles
            destinations et créez des itinéraires
            adaptés à vos envies.
          </Typography>

        </Box>

        <Typography
          variant="caption"
          sx={{ color: "rgba(255,255,255,0.7)" }}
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
          py: 5,
        }}
      >

        <Box
          sx={{
            width: "100%",
            maxWidth: 460,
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
              mb: 4,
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
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 2,
              mb: 2,
            }}
          >
            REJOIGNEZ-NOUS
          </Typography>

          <Typography
            variant="h3"
            sx={{
              color: "#0F2942",
              fontWeight: 800,
              mb: 1,
            }}
          >
            Créer un compte
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mb: 3 }}
          >
            Commencez votre aventure avec TravelFlow.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
          >

            {/* Nom complet */}

            <TextField
              label="Nom complet"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              autoComplete="name"
              required
              disabled={loading}
              fullWidth

              slotProps={{
                htmlInput: {
                  maxLength: 150,
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <User size={19} color="#64748B" />
                    </InputAdornment>
                  ),
                },
              }}

              sx={{ mb: 2.5 }}
            />

            {/* Email */}

            <TextField
              label="Adresse e-mail"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
              disabled={loading}
              fullWidth

              slotProps={{
                htmlInput: {
                  maxLength: 150,
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Mail size={19} color="#64748B" />
                    </InputAdornment>
                  ),
                },
              }}

              sx={{ mb: 2.5 }}
            />

            {/* Mot de passe */}

            <TextField
              label="Mot de passe"
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
              disabled={loading}
              fullWidth

              helperText="Au moins 8 caractères."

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
                        aria-label="Afficher ou masquer le mot de passe"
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

              sx={{ mb: 2.5 }}
            />

            {/* Confirmation du mot de passe */}

            <TextField
              label="Confirmer le mot de passe"
              name="confirmPassword"

              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }

              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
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
                        aria-label="Afficher ou masquer la confirmation"
                        onClick={() =>
                          setShowConfirmPassword(
                            !showConfirmPassword
                          )
                        }
                        edge="end"
                      >

                        {showConfirmPassword
                          ? <EyeOff size={19} />
                          : <Eye size={19} />
                        }

                      </IconButton>

                    </InputAdornment>
                  ),
                },
              }}

              sx={{ mb: 3 }}
            />

            {/* Bouton inscription */}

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
                fontSize: "1rem",
                fontWeight: 700,
                borderRadius: "12px",
              }}
            >

              {loading ? (
                <CircularProgress
                  size={24}
                  color="inherit"
                />
              ) : (
                "Créer mon compte"
              )}

            </Button>

          </Box>

          <Typography
            textAlign="center"
            color="text.secondary"
            sx={{ mt: 3 }}
          >

            Déjà inscrit ?{" "}

            <Box
              component={Link}
              to="/login"
              sx={{
                color: "#0891B2",
                fontWeight: 700,

                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              Se connecter
            </Box>

          </Typography>

        </Box>

      </Box>

    </Box>
  );
}