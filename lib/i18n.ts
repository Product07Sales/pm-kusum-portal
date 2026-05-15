// Minimal i18n helper. Locale stored in cookie; default Hindi for farmers.
export type Locale = "hi" | "en";

export const dict = {
  apply: { hi: "आवेदन करें", en: "Apply" },
  applyForPump: { hi: "सोलर पंप के लिए आवेदन करें", en: "Apply for Solar Pump" },
  checkApplication: { hi: "अपना आवेदन देखें", en: "Check My Application" },
  notices: { hi: "महत्वपूर्ण सूचनाएं", en: "Important Notices" },
  proceed: { hi: "आगे बढ़ें", en: "Proceed" },
  next: { hi: "अगला", en: "Next" },
  back: { hi: "वापस", en: "Back" },
  mobile: { hi: "मोबाइल नंबर", en: "Mobile Number" },
  enterMobile: { hi: "अपना मोबाइल नंबर डालें", en: "Enter your mobile number" },
  sendOtp: { hi: "OTP भेजें", en: "Send OTP" },
  otp: { hi: "OTP डालें", en: "Enter OTP" },
  verify: { hi: "सत्यापित करें", en: "Verify" },
  farmerId: { hi: "किसान पंजीकरण संख्या", en: "Farmer ID" },
  pumpDeclaration: { hi: "घोषणा एवं पंप का चयन", en: "Declaration & Pump Selection" },
  iAgree: { hi: "मैं सहमत हूँ", en: "I agree to the declaration" },
  bookNow: { hi: "बुकिंग करें", en: "Book Now" },
  payNow: { hi: "अभी भुगतान करें", en: "Pay Now" },
  payBalance: { hi: "शेष राशि का भुगतान करें", en: "Pay Balance Now" },
  tokenAmount: { hi: "टोकन राशि", en: "Token Amount" },
  balanceAmount: { hi: "शेष किसान अंश", en: "Balance (Farmer Share)" },
  paymentFailed: { hi: "भुगतान नहीं हो सका। कृपया दोबारा कोशिश करें।", en: "Payment could not be completed. Please try again." },
  paymentSuccess: { hi: "भुगतान सफल हुआ", en: "Payment Successful" },
  retry: { hi: "दोबारा कोशिश करें", en: "Retry" },
  trackStatus: { hi: "स्थिति देखें", en: "Track Status" },
  myBookings: { hi: "मेरी बुकिंग्स", en: "My Bookings" },
  notSelectedRefund: { hi: "चयनित नहीं — राशि वापस की जाएगी", en: "Not Selected — Refunded" },
  selected: { hi: "चयनित", en: "Selected" },
  installed: { hi: "स्थापित", en: "Installed" },
  district: { hi: "जनपद", en: "District" },
  block: { hi: "विकास खंड", en: "Block" },
  village: { hi: "ग्राम", en: "Village" },
  fatherName: { hi: "पिता का नाम", en: "Father's Name" }
} as const;

export type DictKey = keyof typeof dict;
export function t(key: DictKey, locale: Locale = "hi") {
  return dict[key][locale];
}
