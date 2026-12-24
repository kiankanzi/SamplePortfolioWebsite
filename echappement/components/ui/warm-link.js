"use client";

import { useState } from "react";
import Link from "next/link";

/*
  A link to a watch, maison, collection or article. By default Next prefetches only the frame
  those pages share, so a click would show an empty frame before the content. This one asks for
  the whole page as soon as someone points at it, focuses it or touches it. By the click it is
  usually there, and the page change (and the travelling watch picture) runs in one piece.
  With `prefetch={false}` nothing at all is fetched before that.
*/
export function WarmLink({ prefetch, onPointerEnter, onFocus, onTouchStart, ...props }) {
  const [warm, setWarm] = useState(false);
  const and = (own) => (e) => {
    setWarm(true);
    own?.(e);
  };
  return <Link {...props} prefetch={warm ? true : prefetch} onPointerEnter={and(onPointerEnter)} onFocus={and(onFocus)} onTouchStart={and(onTouchStart)} />;
}
