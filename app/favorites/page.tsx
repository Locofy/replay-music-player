"use client";
import { FavoritesHeading } from "@/components/library/favorites-heading";
import { FavoritesList } from "@/components/library/favorites-list";

// Likes live in PlayerProvider today, so the page is always "ready".
// When likes sync from an account, pass "loading" / "error" and an onRetry here.
export default function Favorites() {
  return <>
    <FavoritesHeading status="ready"/>
    <FavoritesList title="Your favorites" status="ready"/>
  </>;
}
