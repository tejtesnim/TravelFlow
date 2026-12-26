import { getToday } from "./dateUtils.js";

export function getItineraryStatus(itinerary) {
  const today = getToday();

  if (itinerary.startDate > today) {
    return {
      value: "UPCOMING",
      label: "À venir",
      color: "#0369A1",
      background: "#E0F2FE",
    };
  }

  if (itinerary.endDate < today) {
    return {
      value: "COMPLETED",
      label: "Terminé",
      color: "#15803D",
      background: "#DCFCE7",
    };
  }

  return {
    value: "ONGOING",
    label: "En cours",
    color: "#B45309",
    background: "#FEF3C7",
  };
}
