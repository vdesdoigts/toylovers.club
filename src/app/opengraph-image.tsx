import { siteName } from "@/lib/seo";
import { ImageResponse } from "next/og";

export const alt = "Toy Lovers: Toy Photographers Stories";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 48,
          background: "#000",
          color: "#fff",
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 22.76 19.62"
          width={232}
          height={200}
        >
          <path
            d="M14.75 15.63 16.94 0H.53L0 3.82h5.6l-2.22 15.8H7.7l2.22-15.8h2.16l-2.2 15.8H22.2l.56-3.99h-8.01z"
            fill="#fff"
          />
        </svg>
        <div style={{ fontSize: 72 }}>{siteName}</div>
      </div>
    ),
    size
  );
}
