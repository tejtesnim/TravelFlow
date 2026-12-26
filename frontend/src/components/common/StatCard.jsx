import {
  Card,
  Box,
  Typography,
} from "@mui/material";

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = "#0891B2",
  background = "#CFFAFE",
  subtitle,
}) {

  return (

    <Card sx={{ p: 3, height: "100%" }}>

      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: "14px",
          backgroundColor: background,
          color: color,
          display: "grid",
          placeItems: "center",
          mb: 2,
        }}
      >
        <Icon size={24} />
      </Box>

      <Typography
        variant="h4"
        fontWeight={800}
        color="#0F2942"
        sx={{ mb: 0.5 }}
      >
        {value}
      </Typography>

      <Typography
        fontWeight={600}
        fontSize={14}
        color="text.secondary"
      >
        {title}
      </Typography>

      {subtitle && (

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mt: 1 }}
        >
          {subtitle}
        </Typography>

      )}

    </Card>
  );
}