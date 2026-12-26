import { useEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  MenuItem,
  Button,
  Card,
  Chip,
  Alert,
  CircularProgress,
} from "@mui/material";

import {
  Search,
  Globe,
  MapPin,
  X,
  RefreshCw,
  Compass,
} from "lucide-react";

import destinationService from "../../services/destinationService.js";

import DestinationCard from "../../components/destinations/DestinationCard.jsx";

import loginBg from "../../assets/images/login-bg.jpg";

const normalize = (value = "") =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export default function Destinations() {

  const navigate = useNavigate();

  const [destinations, setDestinations] = useState([]);

  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Charger les destinations depuis le backend

  const loadDestinations = async () => {

    setLoading(true);
    setError("");

    try {

      const data = await destinationService.getAll();

      setDestinations(data);

    } catch (err) {

      console.error(err);

      setError(
        "Impossible de charger les destinations."
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    loadDestinations();

  }, []);

  // Récupérer les pays disponibles

  const countries = useMemo(() => {

    return [
      ...new Set(
        destinations
          .map((destination) => destination.country)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b, "fr"));

  }, [destinations]);

  // Recherche et filtrage

  const filteredDestinations = useMemo(() => {

    const query = normalize(search);

    return destinations.filter((destination) => {

      const matchesSearch =
        normalize(destination.name).includes(query) ||
        normalize(destination.country).includes(query);

      const matchesCountry =
        country === "" ||
        destination.country === country;

      return matchesSearch && matchesCountry;

    });

  }, [destinations, search, country]);

  const resetFilters = () => {

    setSearch("");
    setCountry("");
  };

  return (

    <Box>

      {/* Bannière */}

      <Box
        sx={{
          minHeight: 230,
          borderRadius: "24px",

          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(8,28,48,0.95),
              rgba(8,28,48,0.35)
            ),
            url(${loginBg})
          `,

          backgroundSize: "cover",
          backgroundPosition: "center",

          display: "flex",
          alignItems: "center",

          p: { xs: 3, md: 5 },
          mb: 4,
          color: "#FFFFFF",
        }}
      >

        <Box sx={{ maxWidth: 650 }}>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              mb: 2,
              color: "#67E8F9",
            }}
          >

            <Compass size={20} />

            <Typography
              fontSize={12}
              fontWeight={700}
              letterSpacing={2}
            >
              EXPLOREZ LE MONDE
            </Typography>

          </Box>

          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              fontSize: {
                xs: "2rem",
                md: "2.8rem",
              },
              mb: 2,
            }}
          >
            Trouvez votre prochaine destination
          </Typography>

          <Typography
            sx={{
              color: "rgba(255,255,255,0.85)",
              lineHeight: 1.8,
            }}
          >
            Découvrez des lieux exceptionnels
            et choisissez votre prochaine aventure.
          </Typography>

        </Box>

      </Box>

      {/* Recherche et filtres */}

      <Card sx={{ p: 3, mb: 4 }}>

        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "1fr",
              md: "2fr 1fr auto",
            },

            gap: 2,
            alignItems: "center",
          }}
        >

          <TextField
            placeholder="Rechercher une destination..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            fullWidth

            slotProps={{
              htmlInput: {
                "aria-label": "Rechercher une destination",
              },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={20} color="#64748B" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <TextField
            select
            label="Pays"
            value={country}
            onChange={(event) =>
              setCountry(event.target.value)
            }
            fullWidth

            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Globe size={19} color="#64748B" />
                  </InputAdornment>
                ),
              },
            }}
          >

            <MenuItem value="">
              Tous les pays
            </MenuItem>

            {countries.map((item) => (

              <MenuItem
                key={item}
                value={item}
              >
                {item}
              </MenuItem>

            ))}

          </TextField>

          <Button
            variant="outlined"
            startIcon={<X size={18} />}
            onClick={resetFilters}
            disabled={!search && !country}
            sx={{ minHeight: 54 }}
          >
            Réinitialiser
          </Button>

        </Box>

        {/* Filtres actifs */}

        {(search || country) && (

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
              mt: 2,
            }}
          >

            {search && (

              <Chip
                label={`Recherche : ${search}`}
                onDelete={() => setSearch("")}
                color="secondary"
                variant="outlined"
              />

            )}

            {country && (

              <Chip
                label={country}
                onDelete={() => setCountry("")}
                color="secondary"
                variant="outlined"
              />

            )}

          </Box>

        )}

      </Card>

      {/* Titre et nombre de résultats */}

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >

        <Box>

          <Typography
            variant="h5"
            fontWeight={800}
            color="#0F2942"
          >
            Toutes les destinations
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            Explorez notre sélection de destinations.
          </Typography>

        </Box>

        {!loading && !error && (

          <Chip
            icon={<MapPin size={16} />}
            label={`${filteredDestinations.length} destination(s)`}
            sx={{
              backgroundColor: "#CFFAFE",
              color: "#0E7490",
              fontWeight: 700,
            }}
          />

        )}

      </Box>

      {/* Chargement */}

      {loading ? (

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            py: 8,
          }}
        >
          <CircularProgress color="secondary" />
        </Box>

      ) : error ? (

        <Alert
          severity="error"

          action={
            <Button
              color="inherit"
              startIcon={<RefreshCw size={16} />}
              onClick={loadDestinations}
            >
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>

      ) : filteredDestinations.length === 0 ? (

        /* Aucun résultat */

        <Card
          sx={{
            p: 6,
            textAlign: "center",
          }}
        >

          <Box
            sx={{
              width: 90,
              height: 90,
              borderRadius: "50%",
              backgroundColor: "#CFFAFE",
              color: "#0891B2",
              display: "grid",
              placeItems: "center",
              mx: "auto",
              mb: 3,
            }}
          >
            <Search size={40} />
          </Box>

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Aucune destination trouvée
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 1, mb: 3 }}
          >
            Essayez de modifier vos critères de recherche.
          </Typography>

          <Button
            variant="contained"
            onClick={resetFilters}
          >
            Voir toutes les destinations
          </Button>

        </Card>

      ) : (

        /* Cartes des destinations */

        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
            },

            gap: 3,
          }}
        >

          {filteredDestinations.map((destination) => (

            <DestinationCard
              key={destination.id}
              destination={destination}

              onClick={(item) =>
                navigate(
                  `/user/destinations/${item.id}`
                )
              }
            />

          ))}

        </Box>

      )}

    </Box>
  );
}