import { redirect } from "next/navigation";
import { CsvImport } from "@/components/CsvImport";
import { FloorShell } from "@/components/FloorShell";
import { getSession } from "@/lib/auth";

export default async function ImportPage() {
  const session = await getSession();
  if (!session || session.role !== "manager") redirect("/manager");

  return (
    <FloorShell venueName={session.venueName} role="manager">
      <CsvImport />
    </FloorShell>
  );
}
