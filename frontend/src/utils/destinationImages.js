import loginBg from "../assets/images/login-bg.jpg";

import sidiBouSaid from "../assets/images/destinations/sidi-bou-said.jpg";
import djerba from "../assets/images/destinations/djerba.jpg";
import paris from "../assets/images/destinations/paris.jpg";
import istanbul from "../assets/images/destinations/istanbul.jpg";
import rome from "../assets/images/destinations/rome.jpg";
import dubai from "../assets/images/destinations/dubai.jpg";

const destinationImages = {
  "sidi bou said": sidiBouSaid,
  "djerba": djerba,
  "paris": paris,
  "istanbul": istanbul,
  "rome": rome,
  "dubai": dubai,
};

export const fallbackImage = loginBg;

export function getDestinationImage(destination) {
  const name = (destination?.name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .trim();

  return (
    destination?.imageUrl?.trim() ||
    destinationImages[name] ||
    fallbackImage
  );
}