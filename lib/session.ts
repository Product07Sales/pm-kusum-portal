import { cookies } from "next/headers";

const FARMER_COOKIE = "kusum_farmer";
const OFFICER_COOKIE = "kusum_officer";
const MY_BOOKINGS_COOKIE = "kusum_my_bookings"; // CSV of booking IDs created during this session
const MAX_AGE = 60 * 60 * 8; // 8h

export function setFarmerSession(mobile: string) {
  cookies().set(FARMER_COOKIE, mobile, { httpOnly: true, sameSite: "lax", maxAge: MAX_AGE, path: "/" });
}

export function getFarmerMobile() {
  return cookies().get(FARMER_COOKIE)?.value || null;
}

export function clearFarmerSession() {
  cookies().delete(FARMER_COOKIE);
}

export function setOfficerSession(email: string) {
  cookies().set(OFFICER_COOKIE, email, { httpOnly: true, sameSite: "lax", maxAge: MAX_AGE, path: "/" });
}

export function getOfficerEmail() {
  return cookies().get(OFFICER_COOKIE)?.value || null;
}

export function clearOfficerSession() {
  cookies().delete(OFFICER_COOKIE);
}

// Track booking IDs created in the current OTP session so /farmer/status
// can show them even when the OTP mobile doesn't match a seeded farmer.
export function rememberBooking(bookingId: string) {
  const c = cookies();
  const existing = (c.get(MY_BOOKINGS_COOKIE)?.value || "").split(",").filter(Boolean);
  if (!existing.includes(bookingId)) existing.unshift(bookingId);
  c.set(MY_BOOKINGS_COOKIE, existing.slice(0, 25).join(","), {
    path: "/", maxAge: 60 * 60 * 24 * 30
  });
}

export function getSessionBookingIds(): string[] {
  return (cookies().get(MY_BOOKINGS_COOKIE)?.value || "").split(",").filter(Boolean);
}
