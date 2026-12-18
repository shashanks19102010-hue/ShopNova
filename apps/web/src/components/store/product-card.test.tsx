import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProductCard } from "./product-card";

const mocks = vi.hoisted(() => ({
  add: vi.fn(),
  has: vi.fn(() => false),
  toggleWishlist: vi.fn()
}));

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean; sizes?: string }) => <img {...props} />
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/store/cart-store", () => ({
  useCartStore: (selector: (state: { add: typeof mocks.add }) => unknown) => selector({ add: mocks.add })
}));
vi.mock("@/store/wishlist-store", () => ({
  useWishlistStore: (selector: (state: { has: typeof mocks.has }) => unknown) => selector({ has: mocks.has })
}));
vi.mock("@/lib/wishlist", () => ({ toggleWishlist: mocks.toggleWishlist }));

const product = {
  id: "p-test",
  title: "Studio headphones",
  slug: "studio-headphones",
  sku: "SN-TEST",
  description: "Sound for every day.",
  price: 1999,
  compareAtPrice: 2999,
  discountPct: 33,
  ratingAverage: 4.7,
  reviewCount: 123,
  stock: 12,
  category: "Electronics",
  brand: "NovaTech",
  image: "https://images.unsplash.com/photo-1505740420928?w=600"
};

describe("ProductCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.has.mockReturnValue(false);
  });

  it("renders the product name, current price and rating", () => {
    render(<ProductCard product={product} />);
    expect(screen.getByText("Studio headphones")).toBeInTheDocument();
    expect(screen.getByText("₹1,999")).toBeInTheDocument();
    expect(screen.getByText(/4\.7/)).toBeInTheDocument();
  });

  it("adds an available product to the bag", async () => {
    const user = userEvent.setup();
    render(<ProductCard product={product} />);
    await user.click(screen.getByRole("button", { name: "Add Studio headphones to cart" }));
    expect(mocks.add).toHaveBeenCalledWith(product);
  });

  it("toggles the wishlist state through the wishlist action", async () => {
    const user = userEvent.setup();
    render(<ProductCard product={product} />);
    await user.click(screen.getByRole("button", { name: "Add to wishlist" }));
    expect(mocks.toggleWishlist).toHaveBeenCalledWith(product);
  });
});
