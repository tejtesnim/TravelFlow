import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Box,
  Button,
} from "@mui/material";

import { MapPin, ArrowRight } from "lucide-react";

import loginBg from "../../assets/images/login-bg.jpg";

const destinationImages = {
  "sidi bou said": "/images/destinations/sidi-bou-said.jpg",
  "djerba": "/images/destinations/djerba.jpg",
  "paris": "/images/destinations/paris.jpg",
  "istanbul": "/images/destinations/istanbul.jpg",
  "rome": "/images/destinations/rome.jpg",
  "dubai": "/images/destinations/dubai.jpg",
};

export default function DestinationCard({
  destination,
  onClick,
}) {

  const normalizedName = destination.name
    ?.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  const image =
    destination.imageUrl ||
    destinationImages[normalizedName] ||
    loginBg;

  return (

    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        transition: "all 0.3s ease",

        "&:hover": {
          transform: "translateY(-5px)",
          boxShadow: "0 12px 30px rgba(15,41,66,0.12)",
        },
      }}
    >

      <CardMedia
        component="img"
        height="190"
        image={image}
        alt={destination.name}
        onError={(event) => {
          if (event.currentTarget.src !==
              new URL(loginBg, window.location.href).href) {
            event.currentTarget.src = loginBg;
          }
        }}
        sx={{ objectFit: "cover" }}
      />

      <CardContent
        sx={{
          p: 2.5,
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >

        <Typography
          variant="h6"
          fontWeight={800}
          color="#0F2942"
        >
          {destination.name}
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.7,
            mt: 0.8,
            mb: 1.5,
            color: "#0891B2",
          }}
        >

          <MapPin size={16} />

          <Typography variant="body2">
            {destination.country}
          </Typography>

        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            lineHeight: 1.8,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            mb: 2,
          }}
        >
          {destination.description ||
            "Découvrez cette destination exceptionnelle."}
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        <Button
          variant="outlined"
          fullWidth
          endIcon={<ArrowRight size={17} />}
          onClick={() => onClick?.(destination)}
        >
          Découvrir
        </Button>

      </CardContent>

    </Card>
  );
}