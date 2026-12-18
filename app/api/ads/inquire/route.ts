import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";
import { connectToDatabase, getLastMongoError, isMongoConfigured } from "@/lib/mongodb";
import AdInquiry from "@/models/AdInquiry";
import AdBanner from "@/models/AdBanner";

export const runtime = "nodejs";

const READ_DATA_DIR = path.join(process.cwd(), "data");
const READ_ACTIVE_ADS_FILE = path.join(READ_DATA_DIR, "active_ads.json");
const READ_INQUIRIES_FILE = path.join(READ_DATA_DIR, "ad_inquiries.json");

// Writable fallback directory: /tmp works on Vercel Serverless where process.cwd() is read-only
const TMP_DATA_DIR = path.join(os.tmpdir(), "resumeai_ads");
const TMP_INQUIRIES_FILE = path.join(TMP_DATA_DIR, "ad_inquiries.json");
const TMP_ACTIVE_ADS_FILE = path.join(TMP_DATA_DIR, "active_ads.json");

type InquiryItem = {
  id: string;
  createdAt: string;
  company: string;
  email: string;
  phone: string;
  productType: string;
  packageType: string;
  adTitle: string;
  adDescription: string;
  targetUrl: string;
  bannerAssetUrl: string;
  status: string;
};

type AdSlotConfig = {
  sponsor: string;
  title: string;
  tagline: string;
  cta: string;
  link: string;
  accent: string;
};

type ActiveAdsPayload = {
  banner?: AdSlotConfig;
  sidebar?: AdSlotConfig;
};

// In-memory store for warm serverless invocations when MongoDB isn't configured
declare global {
  // eslint-disable-next-line no-var
  var __resumeAiInquiriesMem: InquiryItem[] | undefined;
  // eslint-disable-next-line no-var
  var __resumeAiActiveAdsMem: ActiveAdsPayload | undefined;
}

function readJsonSafe<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      if (content) return JSON.parse(content) as T;
    }
  } catch {
    // ignore read error
  }
  return fallback;
}

function writeJsonSafe(primaryPath: string, tmpPath: string, data: unknown) {
  const serialized = JSON.stringify(data, null, 2);
  // Try project data/ first (works locally in dev)
  try {
    if (!fs.existsSync(READ_DATA_DIR)) {
      fs.mkdirSync(READ_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(primaryPath, serialized, "utf-8");
    return;
  } catch {
    // Read-only filesystem (e.g. Vercel /var/task): fall back safely to os.tmpdir()
  }

  try {
    if (!fs.existsSync(TMP_DATA_DIR)) {
      fs.mkdirSync(TMP_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(tmpPath, serialized, "utf-8");
  } catch {
    // ignore if tmp is also unavailable; in-memory state still handles warm requests
  }
}

export async function GET() {
  try {
    let inquiries: InquiryItem[] = [];
    let activeAds: ActiveAdsPayload | null = null;
    const db = isMongoConfigured() ? await connectToDatabase() : null;
    const mongoConnected = Boolean(db);

    // 1. Try MongoDB first if actually connected
    if (mongoConnected) {
      try {
        const mongoInquiries = await AdInquiry.find().sort({ createdAt: -1 }).lean();
        if (mongoInquiries && mongoInquiries.length > 0) {
          inquiries = mongoInquiries.map((doc) => ({
            id: String(doc._id),
            createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
            company: doc.companyName || "Unknown Company",
            email: doc.email || "",
            phone: doc.phone || "",
            productType: doc.slot || "General Promotion",
            packageType: doc.slot || "Standard Banner",
            adTitle: doc.message || "",
            adDescription: doc.message || "",
            targetUrl: doc.website || "",
            bannerAssetUrl: "",
            status: doc.status || "pending",
          }));
        }

        const banners = await AdBanner.find({ isActive: true }).lean();
        if (banners && banners.length > 0) {
          const bannerDoc = banners.find((b) => b.slot === "horizontal");
          const sidebarDoc = banners.find((b) => b.slot === "sidebar");
          activeAds = {
            banner: bannerDoc
              ? {
                  sponsor: bannerDoc.companyName,
                  title: bannerDoc.headline,
                  tagline: bannerDoc.tagline,
                  cta: bannerDoc.ctaText,
                  link: bannerDoc.targetUrl,
                  accent: "#38bdf8",
                }
              : undefined,
            sidebar: sidebarDoc
              ? {
                  sponsor: sidebarDoc.companyName,
                  title: sidebarDoc.headline,
                  tagline: sidebarDoc.tagline,
                  cta: sidebarDoc.ctaText,
                  link: sidebarDoc.targetUrl,
                  accent: "#f59e0b",
                }
              : undefined,
          };
        }
      } catch (dbErr) {
        console.warn("MongoDB fetch ads error, falling back:", dbErr);
      }
    }

    // 2. Fallbacks: memory -> /tmp -> bundled data/
    if (inquiries.length === 0) {
      if (global.__resumeAiInquiriesMem && global.__resumeAiInquiriesMem.length > 0) {
        inquiries = global.__resumeAiInquiriesMem;
      } else {
        const tmpInq = readJsonSafe<InquiryItem[]>(TMP_INQUIRIES_FILE, []);
        inquiries = tmpInq.length > 0 ? tmpInq : readJsonSafe<InquiryItem[]>(READ_INQUIRIES_FILE, []);
      }
    }

    if (!activeAds || (!activeAds.banner && !activeAds.sidebar)) {
      if (global.__resumeAiActiveAdsMem) {
        activeAds = global.__resumeAiActiveAdsMem;
      } else {
        const tmpAds = readJsonSafe<ActiveAdsPayload | null>(TMP_ACTIVE_ADS_FILE, null);
        activeAds = tmpAds || readJsonSafe<ActiveAdsPayload | null>(READ_ACTIVE_ADS_FILE, null);
      }
    }

    return NextResponse.json({
      success: true,
      inquiries,
      activeAds,
      isDatabaseConnected: mongoConnected,
      dbError: mongoConnected ? null : getLastMongoError(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error fetching inquiries";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body?.email || !String(body.email).includes("@")) {
      return NextResponse.json(
        { success: false, error: "Valid business email is required." },
        { status: 400 }
      );
    }

    const newInquiry: InquiryItem = {
      id: "inq_" + Date.now().toString(36),
      createdAt: new Date().toISOString(),
      company: body.company || "Unknown Company",
      email: body.email || "",
      phone: body.phone || "",
      productType: body.productType || "General Promotion",
      packageType: body.packageType || "Standard Banner",
      adTitle: body.adTitle || "",
      adDescription: body.adDescription || "",
      targetUrl: body.targetUrl || "",
      bannerAssetUrl: body.bannerAssetUrl || "",
      status: "pending",
    };

    const db = isMongoConfigured() ? await connectToDatabase() : null;
    const mongoConnected = Boolean(db);
    let savedToDb = false;

    if (mongoConnected) {
      try {
        await AdInquiry.create({
          companyName: newInquiry.company,
          contactName: body.contactName || newInquiry.company,
          email: newInquiry.email,
          phone: newInquiry.phone,
          website: newInquiry.targetUrl,
          slot: newInquiry.packageType || newInquiry.productType,
          budget: body.budget || "₹1,999",
          duration: body.duration || "1 month",
          message: newInquiry.adDescription || newInquiry.adTitle || newInquiry.productType,
          status: "pending",
        });
        savedToDb = true;
      } catch (dbErr) {
        console.warn("Could not save ad inquiry to MongoDB:", dbErr);
      }
    }

    // Update memory & safe file cache (never throws EROFS on Vercel)
    const currentMem = global.__resumeAiInquiriesMem || readJsonSafe<InquiryItem[]>(TMP_INQUIRIES_FILE, []);
    const updatedList = [newInquiry, ...currentMem];
    global.__resumeAiInquiriesMem = updatedList;
    writeJsonSafe(READ_INQUIRIES_FILE, TMP_INQUIRIES_FILE, updatedList);

    return NextResponse.json({
      success: true,
      message: "Ad inquiry submitted successfully! Our partnerships team will contact you shortly.",
      inquiryId: newInquiry.id,
      savedToDb,
      isDatabaseConnected: mongoConnected,
      dbError: mongoConnected ? null : getLastMongoError(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error submitting inquiry";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

// PUT endpoint to update active live ads
export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as ActiveAdsPayload;
    const db = isMongoConfigured() ? await connectToDatabase() : null;
    const mongoConnected = Boolean(db);

    if (mongoConnected) {
      try {
        if (body.banner) {
          await AdBanner.findOneAndUpdate(
            { slot: "horizontal" },
            {
              slot: "horizontal",
              companyName: body.banner.sponsor,
              headline: body.banner.title,
              tagline: body.banner.tagline,
              ctaText: body.banner.cta,
              targetUrl: body.banner.link,
              isActive: true,
            },
            { upsert: true, new: true }
          );
        }
        if (body.sidebar) {
          await AdBanner.findOneAndUpdate(
            { slot: "sidebar" },
            {
              slot: "sidebar",
              companyName: body.sidebar.sponsor,
              headline: body.sidebar.title,
              tagline: body.sidebar.tagline,
              ctaText: body.sidebar.cta,
              targetUrl: body.sidebar.link,
              isActive: true,
            },
            { upsert: true, new: true }
          );
        }
      } catch (dbErr) {
        console.warn("Could not save active ads to MongoDB:", dbErr);
      }
    }

    global.__resumeAiActiveAdsMem = body;
    writeJsonSafe(READ_ACTIVE_ADS_FILE, TMP_ACTIVE_ADS_FILE, body);

    return NextResponse.json({
      success: true,
      message: "Active ads updated successfully!",
      isDatabaseConnected: mongoConnected,
      dbError: mongoConnected ? null : getLastMongoError(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error updating ads";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
