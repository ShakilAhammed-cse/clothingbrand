import type { Metadata } from "next";
import { TrackView } from "@/components/TrackView";

export const metadata: Metadata = { title: "Track order", robots: { index: false } };

export default async function Track({ searchParams }: PageProps<"/track">) {
  await searchParams;
  return <TrackView />;
}
