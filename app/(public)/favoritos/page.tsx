import type { Metadata } from "next";

import FavoritesView from "@/components/public/favorites/FavoritesView";

/* ========================================= */
/* METADATOS                                 */
/* ========================================= */

export const metadata: Metadata = {
  title: "Mis favoritos",

  description: "Consultá las propiedades que guardaste como favoritas.",

  robots: {
    index: false,

    follow: true,
  },
};

/* ========================================= */
/* PÁGINA                                    */
/* ========================================= */

export default function FavoritesPage() {
  return <FavoritesView />;
}
