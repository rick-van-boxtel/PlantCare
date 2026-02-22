import { IdentificationResult, PlantSuggestion, SimilarImage } from "@/types/plant";

const PLANTID_API_URL = "https://plant.id/api/v3/identification";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSuggestion(s: any): PlantSuggestion {
  const details = s.details ?? {};
  const taxonomy = details.taxonomy ?? {};

  const similarImages: SimilarImage[] = (s.similar_images ?? []).map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (img: any) => ({
      id: img.id ?? "",
      url: img.url ?? "",
      urlSmall: img.url_small ?? img.url ?? "",
      similarity: img.similarity ?? 0,
    })
  );

  return {
    id: s.id ?? crypto.randomUUID(),
    name: s.name ?? "Unknown",
    probability: s.probability ?? 0,
    commonNames: details.common_names ?? [],
    description:
      details.description?.value ??
      details.wiki_description?.value ??
      "",
    family: taxonomy.family ?? "",
    genus: taxonomy.genus ?? s.name?.split(" ")[0] ?? "",
    wikiUrl: details.url ?? "",
    similarImages,
  };
}

export async function identifyPlant(
  base64Image: string
): Promise<IdentificationResult> {
  const apiKey = process.env.PLANTID_API_KEY;
  if (!apiKey) throw new Error("PLANTID_API_KEY is not configured.");

  const response = await fetch(PLANTID_API_URL, {
    method: "POST",
    headers: {
      "Api-Key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      images: [base64Image],
      similar_images: true,
      details: "common_names,description,taxonomy,url,wiki_description,wiki_image",
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Plant.id API error ${response.status}: ${text}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any = await response.json();
  const result = data.result ?? {};
  const isPlant = result.is_plant ?? {};
  const classification = result.classification ?? {};

  return {
    isPlant: isPlant.binary ?? true,
    isPlantProbability: isPlant.probability ?? 1,
    suggestions: (classification.suggestions ?? []).map(parseSuggestion),
    capturedImageData: base64Image,
  };
}
