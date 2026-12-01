import { ImageResponse } from "next/og";
import { markSvg } from "@/components/Logo";
import { APPLE_SPLASH_SCREENS } from "@/lib/apple-splash";

// iOS launch screens for the home-screen app: white, with the thumbprint in the
// middle. iOS only shows one whose size exactly matches the device, so there is
// one per screen size (src/lib/apple-splash.ts). Built once at deploy time.

const MARK_SRC = `data:image/svg+xml;base64,${Buffer.from(markSvg("#111111", 1.8)).toString("base64")}`;

export function generateStaticParams() {
  return APPLE_SPLASH_SCREENS.map((s) => ({ size: `${s.width * s.ratio}x${s.height * s.ratio}.png` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const match = /^(\d+)x(\d+)\.png$/.exec((await params).size);
  const screen = match && APPLE_SPLASH_SCREENS.find((s) => s.width * s.ratio === +match[1] && s.height * s.ratio === +match[2]);
  if (!screen) return new Response("Not found", { status: 404 });
  const width = screen.width * screen.ratio;
  const height = screen.height * screen.ratio;
  // The same size as the page-loading mark (44 CSS px), so launch hands over to it without a jump.
  const mark = 44 * screen.ratio;
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#ffffff" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={MARK_SRC} width={mark} height={mark} />
      </div>
    ),
    { width, height },
  );
}
