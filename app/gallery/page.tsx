import Welcome from "@/components/welcome";

export const metadata = { title: "Gallery · Inkfolk" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { name } = await searchParams;
  return <Welcome initialName={typeof name === "string" ? name : ""} />;
}
