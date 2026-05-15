import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DISTRICTS = [
  "Agra","Aligarh","Prayagraj","Ambedkar Nagar","Amethi","Amroha","Auraiya","Ayodhya","Azamgarh","Baghpat",
  "Bahraich","Ballia","Balrampur","Banda","Barabanki","Bareilly","Basti","Bhadohi","Bijnor","Budaun",
  "Bulandshahr","Chandauli","Chitrakoot","Deoria","Etah","Etawah","Farrukhabad","Fatehpur","Firozabad","Gautam Buddh Nagar",
  "Ghaziabad","Ghazipur","Gonda","Gorakhpur","Hamirpur","Hapur","Hardoi","Hathras","Jalaun","Jaunpur",
  "Jhansi","Kannauj","Kanpur Dehat","Kanpur Nagar","Kasganj","Kaushambi","Kheri","Kushinagar","Lalitpur","Lucknow",
  "Maharajganj","Mahoba","Mainpuri","Mathura","Mau","Meerut","Mirzapur","Moradabad","Muzaffarnagar","Pilibhit",
  "Pratapgarh","Raebareli","Rampur","Saharanpur","Sambhal","Sant Kabir Nagar","Shahjahanpur","Shamli","Shravasti","Siddharthnagar",
  "Sitapur","Sonbhadra","Sultanpur","Unnao","Varanasi"
];

const BLOCKS_BY_DISTRICT: Record<string, string[]> = {};
DISTRICTS.forEach((d) => {
  BLOCKS_BY_DISTRICT[d] = [`${d} Sadar`, `${d} North`, `${d} South`, `${d} East`];
});

const HINDI_VILLAGES = [
  "रामनगर","कृष्णापुर","गोपालपुर","सुजानपुर","देवरिया","पारसपुर","अमरापुर","लालगंज","सूरजपुर","चंद्रनगर",
  "हनुमानगढ़","बजरंगपुर","नवाडीह","रानीगंज","कमलापुर","भगवानपुर","रामपुर","सीतापुर","अयोध्यापुर","कुसुमपुर"
];

const HINDI_FIRST = ["राम","श्याम","गोपाल","मोहन","सुरेश","रमेश","दिनेश","महेश","कृष्ण","हरि","गणेश","विष्णु","सीताराम","लक्ष्मण","भरत","अर्जुन","भीम","नारायण","गिरीश","प्रकाश","विनोद","अनिल","सुनील","अजय","विजय","संजय"];
const HINDI_LAST  = ["यादव","सिंह","वर्मा","शर्मा","गुप्ता","पाण्डेय","मिश्रा","तिवारी","कुशवाहा","पटेल","मौर्य","निषाद","साहू","लोधी","राजपूत","ठाकुर"];

const PUMP_SKUS = [
  { code: "SP_2HP_DC_SURF", labelHi: "सोलर पंप - 2 HP DC सर्फेस",      labelEn: "Solar Pump - 2 HP DC Surface",      tokenAmount: 3000,  balanceAmount: 45000 },
  { code: "SP_2HP_AC_SURF", labelHi: "सोलर पंप - 2 HP AC सर्फेस",      labelEn: "Solar Pump - 2 HP AC Surface",      tokenAmount: 3000,  balanceAmount: 45000 },
  { code: "SP_2HP_DC_SUB",  labelHi: "सोलर पंप - 2 HP DC सबमर्सिबुल",  labelEn: "Solar Pump - 2 HP DC Submersible",  tokenAmount: 4000,  balanceAmount: 55000 },
  { code: "SP_2HP_AC_SUB",  labelHi: "सोलर पंप - 2 HP AC सबमर्सिबुल",  labelEn: "Solar Pump - 2 HP AC Submersible",  tokenAmount: 4000,  balanceAmount: 55000 },
  { code: "SP_3HP_DC_SUB",  labelHi: "सोलर पंप - 3 HP DC सबमर्सिबुल",  labelEn: "Solar Pump - 3 HP DC Submersible",  tokenAmount: 5000,  balanceAmount: 75000 },
  { code: "SP_3HP_AC_SUB",  labelHi: "सोलर पंप - 3 HP AC सबमर्सिबुल",  labelEn: "Solar Pump - 3 HP AC Submersible",  tokenAmount: 5000,  balanceAmount: 75000 },
  { code: "SP_5HP_AC_SUB",  labelHi: "सोलर पंप - 5 HP AC सबमर्सिबुल",  labelEn: "Solar Pump - 5 HP AC Submersible",  tokenAmount: 7500,  balanceAmount: 125000 },
  { code: "SP_7P5HP_AC_SUB",labelHi: "सोलर पंप - 7.5 HP AC सबमर्सिबुल",labelEn: "Solar Pump - 7.5 HP AC Submersible",tokenAmount: 10000, balanceAmount: 175000 },
  { code: "SP_10HP_AC_SUB", labelHi: "सोलर पंप - 10 HP AC सबमर्सिबुल", labelEn: "Solar Pump - 10 HP AC Submersible", tokenAmount: 12500, balanceAmount: 225000 }
];

const FY = "2024-25";

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(a: number, b: number) { return Math.floor(Math.random() * (b - a + 1)) + a; }

function pickPumpWeighted() {
  // 3HP DC and 5HP AC most common; 10HP rare
  const r = Math.random();
  if (r < 0.30) return PUMP_SKUS.find(p => p.code === "SP_3HP_DC_SUB")!;
  if (r < 0.55) return PUMP_SKUS.find(p => p.code === "SP_5HP_AC_SUB")!;
  if (r < 0.97) return rand(PUMP_SKUS.filter(p => p.code !== "SP_10HP_AC_SUB"));
  return PUMP_SKUS.find(p => p.code === "SP_10HP_AC_SUB")!;
}

async function main() {
  console.log("Clearing existing data...");
  await prisma.transaction.deleteMany();
  await prisma.refundBatch.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.farmer.deleteMany();
  await prisma.pumpSku.deleteMany();
  await prisma.districtTarget.deleteMany();
  await prisma.otp.deleteMany();

  console.log("Seeding pump SKUs...");
  for (const p of PUMP_SKUS) {
    await prisma.pumpSku.create({ data: { ...p, active: true } });
  }

  console.log("Seeding district targets...");
  // Total target ~53,250 distributed
  const totalTarget = 53250;
  const per = Math.floor(totalTarget / DISTRICTS.length);
  for (const d of DISTRICTS) {
    // Eastern UP gets slightly higher
    const easternBoost = ["Varanasi","Gorakhpur","Azamgarh","Ballia","Mau","Deoria","Ghazipur","Jaunpur","Mirzapur","Sonbhadra"].includes(d) ? 1.3 : 1.0;
    await prisma.districtTarget.create({
      data: { district: d, fy: FY, target: Math.round(per * easternBoost) }
    });
  }

  // Scaled-down realistic seed to keep prototype seed quick (use 2,200 farmers; KPIs scaled accordingly)
  const TOTAL = 2200;
  console.log(`Seeding ~${TOTAL} farmers / bookings / transactions...`);

  let farmerCounter = 1;
  let mobileCounter = 9000000000;
  let txnCounter = 1;

  const farmersData: any[] = [];
  const bookingsData: any[] = [];
  const txnsData: any[] = [];

  for (let i = 0; i < TOTAL; i++) {
    const fid = (1000000000 + farmerCounter++).toString();
    const district = rand(DISTRICTS);
    const block = rand(BLOCKS_BY_DISTRICT[district]);
    const name = `${rand(HINDI_FIRST)} ${rand(HINDI_LAST)}`;
    const fatherName = `${rand(HINDI_FIRST)} ${rand(HINDI_LAST)}`;
    const mobile = (mobileCounter++).toString();
    const village = rand(HINDI_VILLAGES);

    farmersData.push({ id: fid, name, fatherName, mobile, district, block, village });

    const sku = pickPumpWeighted();
    const bookingId = `bk_${i.toString(36)}_${Math.random().toString(36).slice(2,8)}`;

    // ~1.2% AGDRE3 fail
    const agdre3Fail = Math.random() < 0.012;
    // After paying token, ~62% selected, 38% not selected
    const selected = !agdre3Fail && Math.random() < 0.62;
    // Of selected, ~62% pay AGDRE4
    const agdre4Paid = selected && Math.random() < 0.62;
    // Of AGDRE4 paid, ~70% DD verified
    const ddVerified = agdre4Paid && Math.random() < 0.70;
    const companyVerified = ddVerified && Math.random() < 0.60;
    const installed = companyVerified && Math.random() < 0.45;

    let status = "INITIATED";
    let selectionStatus: string = "PENDING";
    let ddStatus = "NOT_APPLICABLE";
    let companyStatus = "NOT_APPLICABLE";
    let installedAt: Date | null = null;

    const createdAt = new Date(2024, 3 + randInt(0, 11), randInt(1, 28));

    if (agdre3Fail) {
      status = "TOKEN_FAILED";
    } else {
      status = "TOKEN_PAID";
      if (selected) selectionStatus = "SELECTED";
      else { selectionStatus = "NOT_SELECTED"; status = "REFUNDED"; }
      if (agdre4Paid) {
        status = "BALANCE_PAID";
        ddStatus = ddVerified ? "VERIFIED" : "PENDING";
        if (ddVerified) companyStatus = companyVerified ? "VERIFIED" : "PENDING";
        if (installed) { status = "INSTALLED"; installedAt = new Date(createdAt.getTime() + randInt(40, 120) * 86400000); }
      }
    }

    bookingsData.push({
      id: bookingId, farmerId: fid, pumpSkuCode: sku.code, fy: FY,
      status, selectionStatus, ddStatus, companyStatus, installedAt, createdAt
    });

    // AGDRE3 txn
    const agdre3TxnId = `SP${(txnCounter++).toString().padStart(10, "0")}`;
    txnsData.push({
      txnId: agdre3TxnId,
      clientTxnId: `${bookingId}|AGDRE3`,
      bookingId,
      paymentCode: "AGDRE3",
      amount: sku.tokenAmount,
      paymentMode: rand(["CARD","NETBANKING","UPI"]),
      status: agdre3Fail ? "FAILED" : (selectionStatus === "NOT_SELECTED" ? "REFUNDED" : "SUCCESS"),
      bankRef: `IB${randInt(10000000, 99999999)}`,
      initiatedAt: createdAt,
      completedAt: createdAt,
      fy: FY,
      refundAmount: selectionStatus === "NOT_SELECTED" ? sku.tokenAmount : null,
      refundCompletedAt: selectionStatus === "NOT_SELECTED" ? new Date(createdAt.getTime() + 7 * 86400000) : null
    });

    if (agdre4Paid) {
      const agdre4TxnId = `SP${(txnCounter++).toString().padStart(10, "0")}`;
      const mode = rand(["CARD","NETBANKING","NEFT","RTGS","CASH_CHALLAN","UPI"]);
      txnsData.push({
        txnId: agdre4TxnId,
        clientTxnId: `${bookingId}|AGDRE4`,
        bookingId,
        paymentCode: "AGDRE4",
        amount: sku.balanceAmount,
        paymentMode: mode,
        status: "SUCCESS",
        bankRef: `IB${randInt(10000000, 99999999)}`,
        challanId: mode === "CASH_CHALLAN" ? `CH${randInt(100000, 999999)}` : null,
        initiatedAt: new Date(createdAt.getTime() + randInt(7, 30) * 86400000),
        completedAt: new Date(createdAt.getTime() + randInt(7, 30) * 86400000),
        fy: FY
      });
    }
  }

  // bulk insert
  console.log("Inserting farmers...");
  for (let i = 0; i < farmersData.length; i += 200) {
    await prisma.farmer.createMany({ data: farmersData.slice(i, i + 200) });
  }
  console.log("Inserting bookings...");
  for (let i = 0; i < bookingsData.length; i += 200) {
    await prisma.booking.createMany({ data: bookingsData.slice(i, i + 200) });
  }
  console.log("Inserting transactions...");
  for (let i = 0; i < txnsData.length; i += 200) {
    await prisma.transaction.createMany({ data: txnsData.slice(i, i + 200) });
  }

  // Refund batches
  console.log("Seeding refund batches...");
  const notSelectedTxns = await prisma.transaction.findMany({
    where: { status: "REFUNDED" },
    take: 500
  });
  if (notSelectedTxns.length > 0) {
    const completedBatch = await prisma.refundBatch.create({
      data: {
        initiatedBy: "officer.demo@up.gov.in",
        totalCount: notSelectedTxns.length,
        totalAmount: notSelectedTxns.reduce((s, t) => s + Number(t.amount), 0),
        reasonCode: "NOT_SELECTED",
        status: "COMPLETED"
      }
    });
    await prisma.transaction.updateMany({
      where: { id: { in: notSelectedTxns.map(t => t.id) } },
      data: { refundBatchId: completedBatch.id }
    });
  }
  await prisma.refundBatch.create({
    data: {
      initiatedBy: "officer.demo@up.gov.in",
      totalCount: 120,
      totalAmount: 120 * 5000,
      reasonCode: "NOT_SELECTED",
      status: "PROCESSING"
    }
  });

  // ---------------------------------------------------------------------
  // Named demo farmers with memorable IDs + pre-seeded booking states so
  // every stage of the journey is visible without running the flow first.
  // ---------------------------------------------------------------------
  console.log("Adding 5 named demo farmers with seeded states...");

  const demoFarmers = [
    {
      id: "1111000011",
      name: "रमेश यादव",
      fatherName: "श्याम यादव",
      mobile: "9999900000",
      district: "Varanasi",
      block: "Varanasi Sadar",
      village: "रामनगर",
      stage: "NEW"           // fresh — for the apply demo
    },
    {
      id: "1111000022",
      name: "सीता देवी",
      fatherName: "मोहन सिंह",
      mobile: "9999900001",
      district: "Lucknow",
      block: "Lucknow Sadar",
      village: "गोपालपुर",
      stage: "TOKEN_PAID"    // paid token, waiting officer selection
    },
    {
      id: "1111000033",
      name: "कृष्ण कुमार",
      fatherName: "गणेश कुमार",
      mobile: "9999900002",
      district: "Gorakhpur",
      block: "Gorakhpur East",
      village: "कृष्णापुर",
      stage: "SELECTED"      // selected, ready to pay balance
    },
    {
      id: "1111000044",
      name: "अनिता शर्मा",
      fatherName: "विनोद शर्मा",
      mobile: "9999900003",
      district: "Agra",
      block: "Agra North",
      village: "हनुमानगढ़",
      stage: "BALANCE_PAID"  // both payments done, awaiting installation
    },
    {
      id: "1111000055",
      name: "हरि प्रसाद मौर्य",
      fatherName: "बजरंग मौर्य",
      mobile: "9999900004",
      district: "Prayagraj",
      block: "Prayagraj Sadar",
      village: "देवरिया",
      stage: "INSTALLED"     // full lifecycle complete
    }
  ];

  let demoTxnCounter = 9000000;
  for (const df of demoFarmers) {
    const { stage, ...farmerData } = df;
    await prisma.farmer.create({ data: farmerData });

    if (stage === "NEW") continue;

    const sku = PUMP_SKUS.find(p => p.code === "SP_3HP_DC_SUB")!;
    const createdAt = new Date(2024, 6, 10);

    let status = "TOKEN_PAID";
    let selectionStatus: string = "PENDING";
    let ddStatus = "NOT_APPLICABLE";
    let companyStatus = "NOT_APPLICABLE";
    let installedAt: Date | null = null;

    if (stage === "SELECTED")     { selectionStatus = "SELECTED"; }
    if (stage === "BALANCE_PAID") { selectionStatus = "SELECTED"; status = "BALANCE_PAID"; ddStatus = "PENDING"; }
    if (stage === "INSTALLED")    { selectionStatus = "SELECTED"; status = "INSTALLED";    ddStatus = "VERIFIED"; companyStatus = "VERIFIED"; installedAt = new Date(2024, 9, 5); }

    const bookingId = `bk_demo_${df.id}`;
    await prisma.booking.create({
      data: {
        id: bookingId, farmerId: df.id, pumpSkuCode: sku.code, fy: FY,
        status, selectionStatus, ddStatus, companyStatus, installedAt, createdAt
      }
    });

    // AGDRE3 token transaction (always present for stage != NEW)
    await prisma.transaction.create({
      data: {
        txnId: `SP${(demoTxnCounter++).toString().padStart(10, "0")}`,
        clientTxnId: `${bookingId}|AGDRE3`,
        bookingId,
        paymentCode: "AGDRE3",
        amount: sku.tokenAmount,
        paymentMode: "UPI",
        status: "SUCCESS",
        bankRef: `IB${(70000000 + demoTxnCounter).toString().slice(-8)}`,
        initiatedAt: createdAt,
        completedAt: createdAt,
        fy: FY
      }
    });

    // AGDRE4 balance transaction (for BALANCE_PAID + INSTALLED)
    if (stage === "BALANCE_PAID" || stage === "INSTALLED") {
      await prisma.transaction.create({
        data: {
          txnId: `SP${(demoTxnCounter++).toString().padStart(10, "0")}`,
          clientTxnId: `${bookingId}|AGDRE4`,
          bookingId,
          paymentCode: "AGDRE4",
          amount: sku.balanceAmount,
          paymentMode: "CARD",
          status: "SUCCESS",
          bankRef: `IB${(70000000 + demoTxnCounter).toString().slice(-8)}`,
          initiatedAt: new Date(2024, 7, 15),
          completedAt: new Date(2024, 7, 15),
          fy: FY
        }
      });
    }
  }

  console.log("Done.");
  console.log("");
  console.log("===== DEMO FARMER LOGINS (OTP: any 6-digit, e.g. 123456) =====");
  console.log("  Mobile      | Farmer ID    | Name            | Stage");
  console.log("  9999900000  | 1111000011   | रमेश यादव        | NEW (no bookings)");
  console.log("  9999900001  | 1111000022   | सीता देवी          | TOKEN_PAID  (awaiting officer selection)");
  console.log("  9999900002  | 1111000033   | कृष्ण कुमार         | SELECTED    (Pay Balance Now)");
  console.log("  9999900003  | 1111000044   | अनिता शर्मा        | BALANCE_PAID (awaiting installation)");
  console.log("  9999900004  | 1111000055   | हरि प्रसाद मौर्य    | INSTALLED   (full lifecycle done)");
  console.log("");
  console.log("Demo officer: any email + any 6-digit OTP (try 123456)");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => { console.error(e); prisma.$disconnect(); process.exit(1); });
