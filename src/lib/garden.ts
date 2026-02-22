import { SavedPlant } from "@/types/plant";

const STORAGE_KEY = "plantcare_garden";

export function getGarden(): SavedPlant[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedPlant[]) : [];
  } catch {
    return [];
  }
}

export function savePlant(plant: SavedPlant): void {
  const garden = getGarden();
  // Avoid duplicates by id
  const exists = garden.findIndex((p) => p.id === plant.id);
  if (exists >= 0) {
    garden[exists] = plant;
  } else {
    garden.unshift(plant); // newest first
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(garden));
}

export function removePlant(id: string): void {
  const garden = getGarden().filter((p) => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(garden));
}

export function isPlantSaved(id: string): boolean {
  return getGarden().some((p) => p.id === id);
}
