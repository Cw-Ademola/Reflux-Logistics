import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { PartnerProfile } from "../partners/partner.model.js";
import { User } from "../users/user.model.js";

export const restaurants = Router();
restaurants.use(requireAuth);

restaurants.get("/", async (_req, res) => {
  const owners = await User.find({ role: "restaurant_owner", status: "active" }).select("_id");
  const profiles = await PartnerProfile.find({ userId: { $in: owners.map((owner) => owner._id) } }).limit(50);

  // Bank details are left out. They belong at checkout only.
  res.json({
    restaurants: profiles.map(({ id, details }) => {
      const { restaurantName, address, landmark, areas, days, opens, closes } = details as Record<string, string>;
      return { id, restaurantName, address, landmark, areas, days, opens, closes };
    }),
  });
});