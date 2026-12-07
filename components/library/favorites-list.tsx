"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, Heart, Search, Undo2, X } from "lucide-react";

import { usePlayer } from "@/components/player-context";
import { CoverArt, SongList } from "@/components/music-ui";
import { tracks, type Track } from "@/lib/music";
import type { FavoritesStatus } from "@/components/library/favorites-heading";

const UNDO_MS = 6000;
// Recent plays offered as a starting point when nothing is liked yet.
const RECENT_PLAYS = tracks.slice(0, 8);

const matches = (track: Track, query: string) => {
  const needle = query.trim().toLowerCase();
  return !needle || [track.title, track.artist, track.album].some(value => value.toLowerCase().includes(needle));
};

export function FavoritesList({ title = "Your favorites", status = "ready", onRetry }: {
  title?: string; status?: FavoritesStatus; onRetry?: () => void;
}) {
  const { favorites: favoriteIds } = usePlayer();
  const [filter, setFilter] = useState("");
  const favorites = tracks.filter(track => favoriteIds.includes(track.id));
  const shown = favorites.filter(track => matches(track, filter));
  const hasList = status === "ready" && favorites.length > 0;

  return <section aria-label={title}>
    <div className="favorites-section-title">
      <h2>{title}</h2>
      {hasList && <div className="favorites-filter-row">
        {filter && <span className="favorites-filter-count">{shown.length} of {favorites.length}</span>}
        <label className="favorites-filter">
          <Search size={14} aria-hidden="true"/>
          <input value={filter} onChange={event => setFilter(event.target.value)} placeholder="Filter by song, artist or album" aria-label="Filter liked songs"/>
          {filter && <button type="button" aria-label="Clear filter" onClick={() => setFilter("")}><X size={14}/></button>}
        </label>
      </div>}
    </div>
    {status === "loading" ? <LoadingRows/>
      : status === "error" ? <LoadError onRetry={onRetry}/>
      : favorites.length === 0 ? <EmptyFavorites/>
      : shown.length === 0 ? <NoMatches filter={filter} onClear={() => setFilter("")}/>
      : <SongList items={shown} placeholderWhenEmpty={false}/>}
    <UndoRemoveToast/>
  </section>;
}

function LoadingRows() {
  return <div className="track-table" aria-busy="true" aria-label="Loading liked songs">
    <div className="table-head"><span>#</span><span>Title</span><span>Album</span><span>Duration</span><span/></div>
    {[150, 110, 170, 130, 120].map((width, index) => <div className="track-row favorites-skeleton-row" key={index}>
      <span className="skeleton" style={{ width: 16, height: 10 }}/>
      <span className="favorites-skeleton-name">
        <span className="skeleton" style={{ width: 40, height: 40 }}/>
        <span><span className="skeleton" style={{ width, height: 10 }}/><span className="skeleton" style={{ width: width * 0.6, height: 8 }}/></span>
      </span>
      <span className="skeleton track-album" style={{ width: 90, height: 10 }}/>
      <span className="skeleton" style={{ width: 30, height: 10 }}/>
      <span/>
    </div>)}
  </div>;
}

function LoadError({ onRetry }: { onRetry?: () => void }) {
  return <div className="favorites-panel favorites-message" role="alert">
    <span className="favorites-message-icon"><AlertCircle size={18}/></span>
    <div className="favorites-message-body">
      <h2>Couldn&apos;t load your liked songs</h2>
      <p>Check your connection and try again.</p>
      {onRetry && <div className="favorites-actions"><button type="button" className="primary-button" onClick={onRetry}>Try again</button></div>}
    </div>
  </div>;
}

function EmptyFavorites() {
  const { favorites, toggleFavorite } = usePlayer();
  const suggestions = RECENT_PLAYS.filter(track => !favorites.includes(track.id)).slice(0, 4);
  return <div className="favorites-panel favorites-empty">
    <div>
      <h2>Nothing liked yet</h2>
      <p>Liked songs play together in one tap from here. Start with something you played recently.</p>
    </div>
    <div>
      <p className="favorites-label">From your recent plays</p>
      {suggestions.map(track => <div className="favorites-suggestion" key={track.id}>
        <CoverArt src={track.cover} alt={`${track.album} cover`}/>
        <span className="favorites-suggestion-text"><b>{track.title}</b><small>{track.artist}</small></span>
        <button type="button" className="favorites-heart" aria-label={`Like ${track.title}`} onClick={() => toggleFavorite(track.id)}><Heart size={15}/></button>
      </div>)}
    </div>
  </div>;
}

function NoMatches({ filter, onClear }: { filter: string; onClear: () => void }) {
  return <div className="favorites-panel favorites-message">
    <span style={{ width: "64px", height: "64px", flex: "none" }} className="favorites-message-icon"><Search size={17}/></span>
    <div className="favorites-message-body">
      <h2 style={{ fontSize: "18px", fontWeight: "600" }}>No liked songs match &quot;{filter.trim()}&quot;</h2>
      <p>The filter looks at song, artist and album names in your likes only.</p>
      <div className="favorites-actions">
        <Link href="/search" className="outline-button">Search all of Replay</Link>
        <button type="button" className="primary-button" onClick={onClear}>Clear filter</button>
      </div>
    </div>
  </div>;
}

/** Shows Undo for a few seconds after a single song is unliked. */
function UndoRemoveToast() {
  const { favorites, toggleFavorite } = usePlayer();
  const [removed, setRemoved] = useState<string | null>(null);
  const previous = useRef(favorites);

  useEffect(() => {
    const gone = previous.current.filter(id => !favorites.includes(id));
    if (gone.length === 1) setRemoved(gone[0]);
    else if (removed && favorites.includes(removed)) setRemoved(null);
    previous.current = favorites;
  }, [favorites, removed]);

  useEffect(() => {
    if (!removed) return;
    const timer = window.setTimeout(() => setRemoved(null), UNDO_MS);
    return () => window.clearTimeout(timer);
  }, [removed]);

  const track = tracks.find(item => item.id === removed);
  if (!track) return null;
  return <div className="favorites-toast" role="status">
    <span>Removed <b>{track.title}</b> from Liked songs</span>
    <button type="button" className="outline-button" onClick={() => { toggleFavorite(track.id); setRemoved(null); }}><Undo2 size={13}/> Undo</button>
    <button type="button" className="favorites-toast-close" aria-label="Dismiss" onClick={() => setRemoved(null)}><X size={14}/></button>
  </div>;
}
