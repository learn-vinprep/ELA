import {identity} from "../../../lib/auth";
import {logout} from "../../auth/actions";
export const dynamic="force-dynamic";
export default async function Pending() {
  await identity();
  return <section className="wrap section narrow"><h1 className="page-title">Account approval required</h1><p>Your identity is verified, but access has not been approved or is currently unavailable. Contact VinPrep.</p><form action={logout}><button className="btn primary" type="submit">Sign out</button></form></section>;
}
