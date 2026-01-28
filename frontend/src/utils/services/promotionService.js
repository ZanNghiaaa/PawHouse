//Lê Nhựt Hào
import { api } from "./api";

export const applyPromotion = (promoId) => {
  return api.post("/promotions/apply", { promoId });
};

export const getUserClaimedPromotions = () => {
  return api.get("/promotions/claimed");
};
