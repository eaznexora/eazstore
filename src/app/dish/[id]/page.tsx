import { DISHES_MAP } from "@/data/dishesData";
import DishDetailsClient from "./DishDetailsClient";

export function generateStaticParams() {
  return Object.keys(DISHES_MAP).map((id) => ({ id }));
}

export default function DishDetailsPage() {
  return <DishDetailsClient />;
}
