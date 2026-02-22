"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Trash2, ExternalLink, Sprout, Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ConfidenceBar } from "@/components/ConfidenceBar";
import { getGarden, removePlant } from "@/lib/garden";
import { SavedPlant } from "@/types/plant";

export default function GardenPage() {
  const [plants, setPlants] = useState<SavedPlant[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    setPlants(getGarden());
    setLoaded(true);
  }, []);

  const handleRemove = useCallback((id: string) => {
    setDeleting(id);
    setTimeout(() => {
      removePlant(id);
      setPlants(getGarden());
      setDeleting(null);
    }, 300);
  }, []);

  if (!loaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">My Garden</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {plants.length === 0
              ? "No plants saved yet"
              : `${plants.length} plant${plants.length === 1 ? "" : "s"} identified`}
          </p>
        </div>
        {plants.length > 0 && (
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-emerald-600 font-medium hover:text-emerald-700"
          >
            <Camera className="h-4 w-4" />
            Scan more
          </Link>
        )}
      </div>

      {/* Empty state */}
      {plants.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center">
            <Sprout className="h-9 w-9 text-emerald-400" strokeWidth={1.5} />
          </div>
          <div className="text-center">
            <p className="font-medium text-gray-700">Your garden is empty</p>
            <p className="text-sm text-gray-400 mt-1">
              Scan a plant and save it here to start your collection
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors"
          >
            <Camera className="h-4 w-4" />
            Scan your first plant
          </Link>
        </div>
      )}

      {/* Plant grid */}
      {plants.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {plants.map((plant) => (
            <PlantCard
              key={plant.id}
              plant={plant}
              isDeleting={deleting === plant.id}
              onRemove={() => handleRemove(plant.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PlantCard({
  plant,
  isDeleting,
  onRemove,
}: {
  plant: SavedPlant;
  isDeleting: boolean;
  onRemove: () => void;
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const savedDate = new Date(plant.savedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <div
      className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col transition-all duration-300 ${
        isDeleting ? "opacity-0 scale-95" : "opacity-100 scale-100"
      }`}
    >
      {/* Photo */}
      <div className="relative aspect-square bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={plant.imageData}
          alt={plant.commonName}
          className="w-full h-full object-cover"
        />
        {/* Confidence chip */}
        <div className="absolute top-2 left-2">
          <span
            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              plant.confidence >= 0.75
                ? "bg-emerald-600/90 text-white"
                : plant.confidence >= 0.45
                ? "bg-amber-500/90 text-white"
                : "bg-red-500/90 text-white"
            }`}
          >
            {Math.round(plant.confidence * 100)}%
          </span>
        </div>
        {/* Delete button */}
        <button
          onClick={() => setShowConfirm(true)}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/50 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Info */}
      <div className="p-2.5 flex flex-col gap-1.5 flex-1">
        <div>
          <p className="text-xs font-semibold text-gray-900 leading-tight line-clamp-1">
            {plant.commonName}
          </p>
          <p className="text-[10px] text-gray-400 italic line-clamp-1 mt-0.5">
            {plant.scientificName}
          </p>
        </div>

        <ConfidenceBar probability={plant.confidence} showLabel={false} size="sm" />

        <div className="flex items-center justify-between mt-auto pt-1">
          <span className="text-[10px] text-gray-400">{savedDate}</span>
          <div className="flex items-center gap-1">
            {plant.family && (
              <Badge variant="green" className="text-[9px] px-1.5 py-0">
                {plant.family}
              </Badge>
            )}
            {plant.wikiUrl && (
              <a
                href={plant.wikiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-gray-600"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Delete confirmation overlay */}
      {showConfirm && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-2 p-3 rounded-2xl">
          <p className="text-white text-xs font-medium text-center">Remove from garden?</p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowConfirm(false)}
              className="px-3 py-1.5 rounded-lg bg-white/20 text-white text-xs font-medium hover:bg-white/30"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setShowConfirm(false);
                onRemove();
              }}
              className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs font-medium hover:bg-red-600"
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
