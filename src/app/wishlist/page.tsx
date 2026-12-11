import { permanentRedirect } from "next/navigation";

/** The wishlist became the cart – old links and bookmarks land there. */
export default function WishlistPage() {
  permanentRedirect("/cart");
}
