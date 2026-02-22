"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Leaf,
  Plus,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfidenceBar } from "@/components/ConfidenceBar";
import { savePlant, isPlantSaved } from "@/lib/garden";
import { IdentificationResult, PlantSuggestion, SavedPlant } from "@/types/plant";

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<IdentificationResult | null>(null);
  const [saved, setSaved] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("plantcare_result");
    if (!raw) {
      router.replace("/");
      return;
    }
    try {
      const parsed = JSON.parse(raw) as IdentificationResult;
      setResult(parsed);
      if (parsed.suggestions[0]) {
        setSaved(isPlantSaved(parsed.suggestions[0].id));
      }
    } catch {
      router.replace("/");
    }
  }, [router]);

  const topMatch = result?.suggestions[0];
  const alternatives = result?.suggestions.slice(1, 4) ?? [];

  const handleSave = useCallback(() => {
    if (!topMatch || !result) return;
    const plant: SavedPlant = {
      id: topMatch.id,
      scientificName: topMatch.name,
      commonName: topMatch.commonNames[0] ?? topMatch.name,
      imageData: result.capturedImageData,
      confidence: topMatch.probability,
      description: topMatch.description,
      family: topMatch.family,
      wikiUrl: topMatch.wikiUrl,
      savedAt: new Date().toISOString(),
    };
    savePlant(plant);
    setSaved(true);
  }, [topMatch, result]);

  if (!result || !topMatch) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  const confidencePct = Math.round(topMatch.probability * 100);

  return (
    <div className="flex flex-col gap-4 pb-4">
      {/* Back button */}
      <button
        onClick={() => router.push("/")}
        className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 -ml-1 self-start"
      >
        <ArrowLeft className="h-4 w-4" />
        <span className="text-sm">Scan again</span>
      </button>

      {/* Not a plant warning */}
      {!result.isPlant && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
          ⚠️ This may not be a plant image. Results may be inaccurate.
        </div>
      )}

      {/* Hero: photo + top result */}
      <Card className="overflow-hidden">
        {/* User's photo */}
        <div className="relative aspect-[4/3] bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.capturedImageData}
            alt="Scanned plant"
            className="w-full h-full object-cover"
          />
          {/* Confidence chip */}
          <div className="absolute top-3 right-3">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-bold backdrop-blur-sm shadow
              ${
                confidencePct >= 75
                  ? "bg-emerald-600/90 text-white"
                  : confidencePct >= 45
                  ? "bg-amber-500/90 text-white"
                  : "bg-red-500/90 text-white"
              }`}
            >
              {confidencePct}% match
            </span>
          </div>
        </div>

        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">
                {topMatch.commonNames[0] ?? topMatch.name}
              </h1>
              <p className="text-sm text-gray-500 italic mt-0.5">{topMatch.name}</p>
              {topMatch.family && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  <Badge variant="green">
                    <Leaf className="h-3 w-3 mr-1" />
                    {topMatch.family}
                  </Badge>
                  {topMatch.commonNames[1] && (
                    <Badge variant="gray">{topMatch.commonNames[1]}</Badge>
                  )}
                </div>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0 flex flex-col gap-4">
          {/* Confidence bar */}
          <ConfidenceBar probability={topMatch.probability} />

          {/* Description */}
          {topMatch.description && (
            <p className="text-sm text-gray-600 leading-relaxed line-clamp-4">
              {topMatch.description}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            {saved ? (
              <Button variant="secondary" size="md" className="flex-1" disabled>
                <Check className="h-4 w-4 text-emerald-600" />
                Saved to Garden
              </Button>
            ) : (
              <Button variant="primary" size="md" className="flex-1" onClick={handleSave}>
                <Plus className="h-4 w-4" />
                Save to Garden
              </Button>
            )}
            {topMatch.wikiUrl && (
              <Button
                variant="secondary"
                size="md"
                onClick={() => window.open(topMatch.wikiUrl, "_blank")}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Similar images from Plant.id */}
      {topMatch.similarImages.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">
            Similar reference images
          </h2>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {topMatch.similarImages.slice(0, 5).map((img) => (
              <div
                key={img.id}
                className="shrink-0 w-24 h-24 rounded-xl overflow-hidden bg-gray-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.urlSmall || img.url}
                  alt="Similar plant"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alternative matches */}
      {alternatives.length > 0 && (
        <div>
          <button
            onClick={() => setShowAlternatives((v) => !v)}
            className="flex items-center justify-between w-full px-1 mb-2"
          >
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Other possibilities ({alternatives.length})
            </h2>
            {showAlternatives ? (
              <ChevronUp className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            )}
          </button>

          {showAlternatives && (
            <div className="flex flex-col gap-2">
              {alternatives.map((alt: PlantSuggestion) => (
                <AlternativeCard key={alt.id} suggestion={alt} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Taxonomy */}
      {(topMatch.family || topMatch.genus) && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-gray-400" />
              <h2 className="text-sm font-semibold text-gray-700">Classification</h2>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {[
                { label: "Scientific name", value: topMatch.name },
                { label: "Family", value: topMatch.family },
                { label: "Genus", value: topMatch.genus },
                {
                  label: "Other names",
                  value: topMatch.commonNames.slice(0, 3).join(", ") || "—",
                },
              ].map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs text-gray-400 mb-0.5">{label}</dt>
                  <dd className="font-medium text-gray-800 leading-snug">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function AlternativeCard({ suggestion }: { suggestion: PlantSuggestion }) {
  return (
    <div className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 shadow-sm p-3">
      {/* Thumbnail */}
      {suggestion.similarImages[0] && (
        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={suggestion.similarImages[0].urlSmall || suggestion.similarImages[0].url}
            alt={suggestion.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">
          {suggestion.commonNames[0] ?? suggestion.name}
        </p>
        <p className="text-xs text-gray-400 italic truncate">{suggestion.name}</p>
        <div className="mt-1.5">
          <ConfidenceBar probability={suggestion.probability} showLabel={false} size="sm" />
        </div>
      </div>
      <span className="text-xs font-semibold text-gray-500 tabular-nums shrink-0">
        {Math.round(suggestion.probability * 100)}%
      </span>
    </div>
  );
}
