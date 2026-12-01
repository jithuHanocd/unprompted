import { LoadingMark } from "@/components/LoadingMark";

// Shown only while a page hasn't sent anything yet, e.g. a link tapped before
// it was prefetched. Pages with their own skeletons replace it straight away.
export default function Loading() {
  return <LoadingMark />;
}
