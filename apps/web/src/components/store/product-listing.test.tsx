import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProductListing } from "./product-listing";
import type { Product } from "@/lib/catalog";

vi.mock("@/components/store/product-grid", () => ({
  ProductGrid: ({ items }: { items: Product[] }) => <ul>{items.map((item) => <li key={item.id}>{item.title}</li>)}</ul>
}));

const sample: Product[] = [
  { id: "p1", title: "Studio Wireless Headphones", slug: "studio-wireless-headphones", sku: "SN-1", description: "Wireless audio", price: 3499, compareAtPrice: 4999, discountPct: 30, ratingAverage: 4.8, reviewCount: 200, stock: 12, category: "Electronics", brand: "NovaTech", image: "/headphones.jpg" },
  { id: "p2", title: "Ceramic Table Lamp", slug: "ceramic-table-lamp", sku: "SN-2", description: "Warm light", price: 1599, compareAtPrice: 2199, discountPct: 27, ratingAverage: 4.5, reviewCount: 75, stock: 8, category: "Home & Living", brand: "CasaLiving", image: "/lamp.jpg" },
  { id: "p3", title: "Everyday Smart Watch", slug: "everyday-smart-watch", sku: "SN-3", description: "Smart watch", price: 4299, compareAtPrice: 5999, discountPct: 28, ratingAverage: 4.7, reviewCount: 180, stock: 0, category: "Electronics", brand: "NovaTech", image: "/watch.jpg" }
];

describe("ProductListing", () => {
  it("renders the supplied catalogue instead of always using a hard-coded list", () => {
    render(<ProductListing products={sample} />);
    expect(screen.getByText("Studio Wireless Headphones")).toBeInTheDocument();
    expect(screen.getByText("Everyday Smart Watch")).toBeInTheDocument();
  });

  it("filters by search text", async () => {
    const user = userEvent.setup();
    render(<ProductListing products={sample} />);
    await user.type(screen.getByRole("textbox", { name: "Search this collection" }), "watch");
    expect(screen.getByText("Everyday Smart Watch")).toBeInTheDocument();
    expect(screen.queryByText("Ceramic Table Lamp")).not.toBeInTheDocument();
  });

  it("filters by category", async () => {
    const user = userEvent.setup();
    render(<ProductListing products={sample} />);
    await user.click(screen.getByRole("button", { name: "Electronics" }));
    expect(screen.getByText("Studio Wireless Headphones")).toBeInTheDocument();
    expect(screen.queryByText("Ceramic Table Lamp")).not.toBeInTheDocument();
  });

  it("can show only products that are in stock", async () => {
    const user = userEvent.setup();
    render(<ProductListing products={sample} />);
    await user.click(screen.getByLabelText("Show in-stock products only"));
    expect(screen.queryByText("Everyday Smart Watch")).not.toBeInTheDocument();
    expect(screen.getByText("Studio Wireless Headphones")).toBeInTheDocument();
  });
});
