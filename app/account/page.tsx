import {redirect} from "next/navigation";
import {protectedAccount} from "../../lib/auth";
export const dynamic="force-dynamic";
export default async function Account() {
  const {profile}=await protectedAccount();
  redirect("/dashboard/"+profile.role);
}
