import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/user-auth";
import { CreateRestaurantClient } from "@/components/hub/CreateRestaurantClient";

export const dynamic = "force-dynamic";

export default async function HubPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "superadmin") redirect(`/r/${user.restaurantId}`);
  return <CreateRestaurantClient />;
}
