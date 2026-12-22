import { NextResponse } from "next/server";

export async function resolveCloudflareAccountIdFromToken(token: string): Promise<{
  accountId?: string;
  accountName?: string;
  error?: string;
}> {
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // 1. Primary: /client/v4/accounts
  try {
    const res = await fetch(
      "https://api.cloudflare.com/client/v4/accounts?per_page=1",
      { method: "GET", headers }
    );
    const data = await res.json().catch(() => null);
    const acc = data?.result?.[0];
    if (res.ok && acc?.id) {
      return { accountId: String(acc.id).trim(), accountName: acc.name || "Cloudflare Account" };
    }
  } catch {
    // try fallback endpoint
  }

  // 2. Fallback: /client/v4/memberships (returns account.id for some scoped tokens)
  try {
    const res = await fetch(
      "https://api.cloudflare.com/client/v4/memberships?per_page=1",
      { method: "GET", headers }
    );
    const data = await res.json().catch(() => null);
    const acc = data?.result?.[0]?.account;
    if (res.ok && acc?.id) {
      return { accountId: String(acc.id).trim(), accountName: acc.name || "Cloudflare Account" };
    }
  } catch {
    // ignore
  }

  // 3. Check if token itself is valid via /user/tokens/verify so we give a super clear hint
  try {
    const verifyRes = await fetch(
      "https://api.cloudflare.com/client/v4/user/tokens/verify",
      { method: "GET", headers }
    );
    const verifyData = await verifyRes.json().catch(() => null);
    if (verifyRes.ok && verifyData?.success) {
      return {
        error:
          'টোকেনটি অ্যাক্টিভ, কিন্তু এতে "Account Settings: Read" পারমিশন নেই বলে Account ID অটো পাওয়া যায়নি। উপরের ১-ক্লিক কমলা বাটনে ক্লিক করে নতুন টোকেন তৈরি করুন (সব পারমিশন অটো সিলেক্ট থাকবে)।',
      };
    }
  } catch {
    // ignore
  }

  return {
    error:
      "Cloudflare API Token সঠিক নয় বা মেয়াদ শেষ। উপরের কমলা বাটনে ক্লিক করে নতুন ১-ক্লিক Workers AI Token বানিয়ে পেস্ট করুন।",
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const apiToken = typeof body?.apiToken === "string" ? body.apiToken.trim() : "";

    if (!apiToken) {
      return NextResponse.json(
        { success: false, message: "Cloudflare API Token দিন।" },
        { status: 400 }
      );
    }

    const resolved = await resolveCloudflareAccountIdFromToken(apiToken);
    if (!resolved.accountId) {
      return NextResponse.json(
        { success: false, message: resolved.error || "Token verification failed." },
        { status: 400 }
      );
    }

    // Also verify the token actually has Workers AI permission
    const aiCheck = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
        resolved.accountId
      )}/ai/models/search?per_page=1`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
      }
    );
    const aiCheckJson = await aiCheck.json().catch(() => null);
    if (!aiCheck.ok || !aiCheckJson?.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            'এই টোকেনে "Workers AI" পারমিশন নেই! উপরের কমলা "Cloudflare ১-ক্লিক অটো Token বানাও" বাটনে ক্লিক করে নতুন টোকেন বানাও (সব পারমিশন অটো সিলেক্ট থাকবে)।',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      accountName: resolved.accountName,
      message: `কানেক্টেড! (${resolved.accountName}) — Workers AI ও Account ID দুইটাই ভেরিফাইড।`,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "সার্ভার ভেরিফিকেশনে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
