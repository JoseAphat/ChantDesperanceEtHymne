// utils/searchResultsStore.ts
//
// Petit store en mémoire partagé entre l'écran d'accueil et l'écran
// SearchResults. Remplace AsyncStorage pour les résultats de recherche :
// pas de sérialisation JSON, pas de limite de taille (CursorWindow Android),
// pas de nettoyage à faire sur le disque.

import type { searchSongs } from "@/utils/searchSongs";

export type SearchResultsData = ReturnType<typeof searchSongs>;

let current: SearchResultsData = [] as unknown as SearchResultsData;

export const setSearchResults = (results: SearchResultsData): void => {
  current = results;
};

export const getSearchResults = (): SearchResultsData => current;

export const clearSearchResults = (): void => {
  current = [] as unknown as SearchResultsData;
};