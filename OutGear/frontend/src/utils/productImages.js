import tentPhoto from "../assets/tenda.png";
import bagPhoto from "../assets/tas.png";
import shoesPhoto from "../assets/sepatu.png";
import jacketPhoto from "../assets/jaket-photo.jpg";
import stovePhoto from "../assets/kompor-photo.jpg";
import headlampPhoto from "../assets/lampu-photo.jpg";

const CATEGORY_IMAGES = {
  tenda: tentPhoto,
  tas: bagPhoto,
  carrier: bagPhoto,
  sepatu: shoesPhoto,
  jaket: jacketPhoto,
  peralatan: stovePhoto,
  kompor: stovePhoto,
  lampu: headlampPhoto,
};

export function getCategoryImage(category) {
  return CATEGORY_IMAGES[category?.toLowerCase()] || tentPhoto;
}

export function getProductImage(product) {
  if (product && typeof product === "object") {
    return product.image || getCategoryImage(product.category);
  }
  return getCategoryImage(product);
}

export function formatRupiah(value) {
  return value?.toLocaleString("id-ID") ?? "0";
}
