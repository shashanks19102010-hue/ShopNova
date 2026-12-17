import dotenv from "dotenv";
import path from "node:path";
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config();
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }, { protocol: "https", hostname: "plus.unsplash.com" }, { protocol: "https", hostname: "res.cloudinary.com" }] },
  poweredByHeader: false, reactStrictMode: true
};
export default nextConfig;
