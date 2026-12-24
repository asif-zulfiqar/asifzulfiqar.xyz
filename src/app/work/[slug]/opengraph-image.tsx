import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { caseLabels, caseSlugs, findCaseStudy } from "@/content/caseStudies";
import { parseCustomPropertyBlocks } from "@/lib/cssTokens";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt =
  "The project name in large letters, with the line Case study by Asif Zulfiqar";

const MARGIN = 64;
const MAX_NAME_SIZE = 380;
const FONT = "Inter Tight";

// The image renderer cannot read woff2 (ADR-030).
const [font, css] = await Promise.all([
  readFile(
    join(
      process.cwd(),
      "src/assets/fonts/inter-tight-600-share-images-only.ttf",
    ),
  ),
  readFile(join(process.cwd(), "src/styles/tokens.css"), "utf8"),
]);
const tokens = parseCustomPropertyBlocks(css).get(":root") ?? {};

/** A missing token must stop the build, not give a blank image. */
function token(name: string): string {
  const value = tokens[name];
  if (value === undefined) throw new Error(`Missing token ${name}`);
  return value;
}

export function generateStaticParams() {
  return caseSlugs.map((slug) => ({ slug }));
}

export default async function ShareImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const study = findCaseStudy((await params).slug);
  if (study === undefined) notFound();
  const nameSize = Math.min(
    (size.width - 2 * MARGIN) / study.nameWidth,
    MAX_NAME_SIZE,
  );
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: MARGIN,
        background: token(`--${study.ground}`),
        color: token("--white"),
        fontFamily: FONT,
      }}
    >
      <div style={{ fontSize: 36 }}>{caseLabels.share}</div>
      <div
        style={{
          fontSize: nameSize,
          lineHeight: 0.9,
          letterSpacing: token("--type-tracking"),
        }}
      >
        {study.name}
      </div>
    </div>,
    { ...size, fonts: [{ name: FONT, data: font, weight: 600 }] },
  );
}
