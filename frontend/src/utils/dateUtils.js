// Récupérer la date locale au format YYYY-MM-DD

export function getToday() {

  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

// Formater une date en français

export function formatDate(date) {

  if (!date) return "Non définie";

  return new Date(`${date}T00:00:00`)
    .toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
}

// Calculer la durée du séjour

export function calculateDuration(startDate, endDate) {

  if (!startDate || !endDate) {
    return 0;
  }

  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end < start
  ) {
    return 0;
  }

  return Math.floor(
    (end - start) / (1000 * 60 * 60 * 24)
  ) + 1;
}