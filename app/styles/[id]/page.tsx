import { notFound } from "next/navigation";
import { styleIds } from "@/lib/generate";
import Details from "@/components/details";
export default async function Style({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ seed?: string }>;
}) {
  const { id } = await params;
  if (!styleIds.includes(id)) notFound();
  const { seed } = await searchParams;
  return (
    <Details
      id={id}
      initial={
        typeof seed === "string" && seed.trim() ? seed.slice(0, 128) : "Nora"
      }
    />
  );
}
