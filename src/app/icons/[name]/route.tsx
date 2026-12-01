import { ImageResponse } from "next/og";
import { markSvg } from "@/components/Logo";

// PNG app icons for the web app manifest (home-screen installs need PNGs at 192 and 512).
// "maskable" variants keep the mark inside the central safe zone so Android can crop it to any shape.

const INK = "#111111";

const MARK_SRC = `data:image/svg+xml;base64,${Buffer.from(markSvg("#ffffff")).toString("base64")}`;

const ICONS: Record<string, { size: number; maskable: boolean }> = {
  "192.png": { size: 192, maskable: false },
  "512.png": { size: 512, maskable: false },
  "maskable-192.png": { size: 192, maskable: true },
  "maskable-512.png": { size: 512, maskable: true },
};

export function generateStaticParams() {
  return Object.keys(ICONS).map((name) => ({ name }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const icon = ICONS[(await params).name];
  if (!icon) return new Response("Not found", { status: 404 });
  const { size, maskable } = icon;
  // Plain icons: rounded square like the favicon. Maskable: full-bleed ink, mark within the 80% safe zone.
  const mark = Math.round(size * (maskable ? 0.6 : 1));
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: INK,
          borderRadius: maskable ? 0 : Math.round(size * (7 / 32)),
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={MARK_SRC} width={mark} height={mark} />
      </div>
    ),
    { width: size, height: size },
  );
}
