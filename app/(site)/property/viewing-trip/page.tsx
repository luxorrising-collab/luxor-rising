import { redirect } from "next/navigation";

// The viewing trip is booked through the same checkout as a
// concierge day: the homes on the viewing list (this browser's localStorage)
// show there first, with what each depth adds to the viewings. This old
// address simply hands over to it. (ViewingTrip.tsx is the earlier stand-alone
// page, kept for reference and no longer rendered.)
export default function Page() {
  redirect("/concierge-day/reserve");
}
