import { redirect } from "next/navigation";

/** The wine-first flow is the floor default now. Kept so shared links still work. */
export default function LikeRedirect() {
  redirect("/floor");
}
