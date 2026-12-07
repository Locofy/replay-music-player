"use client";
import Link from "next/link";
import { Heart, Play } from "lucide-react";

import { usePlayer } from "@/components/player-context";
import { HeartPlaceholder } from "@/components/music-ui";
import { tracks, type Track } from "@/lib/music";

export type FavoritesStatus = "ready" | "loading" | "error";

const toSeconds = (duration: string) => {
  const [minutes = "0", seconds = "0"] = duration.split(":");
  return Number(minutes) * 60 + Number(seconds);
};

export function totalLength(items: Track[]) {
  const minutes = Math.round(items.reduce((sum, track) => sum + toSeconds(track.duration), 0) / 60);
  return minutes >= 60 ? `${Math.floor(minutes / 60)} hr ${minutes % 60} min` : `${minutes} min`;
}

export function FavoritesHeading({ status = "ready" }: { status?: FavoritesStatus }) {
  const { favorites: favoriteIds, play } = usePlayer();
  const favorites = tracks.filter(track => favoriteIds.includes(track.id));
  const empty = status === "ready" && favorites.length === 0;

  return <div className="feature-heading">
    {status === "loading"
      ? <span className="skeleton favorites-art-loading" aria-hidden="true"/>
      : empty
        ? <div className="favorites-art-empty" aria-hidden="true"><Heart size={48} strokeWidth={1.5}/></div>
        : <HeartPlaceholder/>}
    <div style={{ display: "flex", flexDirection: "column" }}>
      <p className="eyebrow">YOUR COLLECTION</p>
      <h1>Liked songs</h1>
      <p className="subheading favorites-count">
        {status === "loading"
          ? <span className="skeleton" style={{ width: 150, height: 12 }} aria-label="Loading liked songs"/>
          : status === "error"
            ? "Your liked songs are safe. We just could not show them."
            : empty
              ? "Tap the heart on any song to keep it here."
              : `${favorites.length} ${favorites.length === 1 ? "song" : "songs"} · ${totalLength(favorites)}`}
      </p>
      {empty
        ? <Link href="/songs" className="primary-button">Browse songs</Link>
        : <button type="button" className="primary-button favorites-play" aria-label="Play favorites" title="Play favorites" disabled={status !== "ready"} onClick={() => favorites[0] && play(favorites[0])}>
          <Play size={20} fill="currentColor" aria-hidden="true"/>
        </button>}
    </div>
  </div>;
}
