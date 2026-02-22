export interface SimilarImage {
  id: string;
  url: string;
  urlSmall: string;
  similarity: number;
}

export interface PlantSuggestion {
  id: string;
  name: string;           // Scientific name
  probability: number;    // 0–1
  commonNames: string[];
  description: string;
  family: string;
  genus: string;
  wikiUrl: string;
  similarImages: SimilarImage[];
}

export interface IdentificationResult {
  isPlant: boolean;
  isPlantProbability: number;
  suggestions: PlantSuggestion[];
  capturedImageData: string; // base64 data URL of user's photo
}

export interface SavedPlant {
  id: string;
  scientificName: string;
  commonName: string;
  imageData: string;      // base64 data URL
  confidence: number;
  description: string;
  family: string;
  wikiUrl: string;
  savedAt: string;        // ISO date string
}
