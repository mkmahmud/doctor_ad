import { redirect } from "next/navigation";

/** The app has no marketing surface — the root is the dashboard. */
export default function RootPage() {
  redirect("/dashboard");
}
