import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-sync-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://officeprintcost.com";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];
const AMAZON_TAG_US = "officeprintcost.com-20";
const AMAZON_TAG_ES = "officeprintcost.com-21";
const SYNC_KEY = "opc-sync-2026";

interface AmazonCard {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  urlUS: string;
  urlES: string;
}

const amzUs = (q: string) =>
  `https://www.amazon.com/s?k=${encodeURIComponent(q)}&tag=${AMAZON_TAG_US}`;
const amzEs = (q: string) =>
  `https://www.amazon.es/s?k=${encodeURIComponent(q)}&tag=${AMAZON_TAG_ES}`;

const AMAZON_PICKS: Record<string, AmazonCard> = {
  "brother-hl-l2460dw-mono-laser": {
    id: "brother-hl-l2460dw-mono-laser",
    badge: "Best Small-Office Mono Laser",
    title: "Brother HL-L2460DW Compact Monochrome Laser Printer (Duplex)",
    subtitle: "36 ppm auto-duplex wireless laser built for contracts, invoices, and low-CPP TN830XL toners.",
    urlUS: amzUs("Brother HL-L2460DW Wireless Monochrome Laser Printer"),
    urlES: amzEs("Brother impresora laser monocromo duplex WiFi"),
  },
  "brother-mfc-l3780cdw-color-laser": {
    id: "brother-mfc-l3780cdw-color-laser",
    badge: "Workhorse Color Laser MFP",
    title: "Brother MFC-L3780CDW Wireless Digital Color All-in-One Laser",
    subtitle: "31 ppm color duplex printing with single-pass ADF scanning and TN229XL high-yield toner support.",
    urlUS: amzUs("Brother MFC-L3780CDW Color Laser All in One Printer"),
    urlES: amzEs("Brother impresora laser color multifuncion duplex"),
  },
  "epson-ecotank-pro-et-5850": {
    id: "epson-ecotank-pro-et-5850",
    badge: "Ultra-Low Color CPP Supertank",
    title: "Epson EcoTank Pro ET-5850 Wireless Color All-in-One Supertank",
    subtitle: "All-pigment Epson 542 ink bottles deliver sub-2-cent color pages and 500-sheet dual trays.",
    urlUS: amzUs("Epson EcoTank Pro ET-5850 Wireless Color Printer"),
    urlES: amzEs("Epson EcoTank Pro ET-5850 impresora oficina"),
  },
  "canon-maxify-gx7021-megatank": {
    id: "canon-maxify-gx7021-megatank",
    badge: "Pigment MegaTank MFP",
    title: "Canon MAXIFY GX7021 Wireless MegaTank All-in-One Printer",
    subtitle: "Uses GI-26 pigment bottles for crisp highlighter-safe legal text and ultra-low color TCO.",
    urlUS: amzUs("Canon MAXIFY GX7021 MegaTank Wireless Printer"),
    urlES: amzEs("Canon MAXIFY GX7050 MegaTank impresora"),
  },
  "brother-tn830xl-compatible-2pk": {
    id: "brother-tn830xl-compatible-2pk",
    badge: "High-Yield Compatible Toner",
    title: "Compatible TN830XL High-Yield Black Toner 2-Pack (With Chip)",
    subtitle: "3,000 pages per cartridge (6,000 total) for Brother HL-L2460DW, DCP-L2640DW, and MFC-L2820DW.",
    urlUS: amzUs("TN830XL compatible toner cartridge 2 pack with chip"),
    urlES: amzEs("Cartucho toner compatible Brother alto rendimiento"),
  },
  "brother-tn830xl-oem": {
    id: "brother-tn830xl-oem",
    badge: "Genuine Brother XL Toner",
    title: "Brother Genuine TN830XL High-Yield Black Toner Cartridge",
    subtitle: "3,000-page OEM standard yield for consistent density on dense legal contracts and forms.",
    urlUS: amzUs("Brother Genuine TN830XL High Yield Black Toner"),
    urlES: amzEs("Brother toner original alta capacidad negro"),
  },
  "brother-tn760-compatible-2pk": {
    id: "brother-tn760-compatible-2pk",
    badge: "Office Classic 2-Pack",
    title: "Compatible TN760 High-Yield Black Toner 2-Pack (For HL-L2350DW/L2390DW)",
    subtitle: "3,000-page ISO yield cartridges engineered to cut monochrome office CPP sharply.",
    urlUS: amzUs("TN760 high yield toner cartridge 2 pack"),
    urlES: amzEs("Toner compatible Brother TN2420 2 pack"),
  },
  "brother-tn229xl-4pack": {
    id: "brother-tn229xl-4pack",
    badge: "Color Laser CMYK Set",
    title: "TN229XL High-Yield Color Toner 4-Pack (BK/C/M/Y) for MFC-L3780CDW",
    subtitle: "3,000 black / 2,300 color pages per set for Brother compact color laser fleets.",
    urlUS: amzUs("Brother TN229XL 4 pack toner cartridge set"),
    urlES: amzEs("Juego 4 toner color Brother alto rendimiento"),
  },
  "hp-148x-high-yield-toner": {
    id: "hp-148x-high-yield-toner",
    badge: "9,500-Page Enterprise Toner",
    title: "HP 148X High-Yield Black Toner (For LaserJet Pro 4001dw / 4101fdw)",
    subtitle: "Up to 9,500 pages per cartridge to maximize duty efficiency on busy office printers.",
    urlUS: amzUs("HP 148X High Yield Black Toner Cartridge W1480X"),
    urlES: amzEs("Toner HP 149X alta capacidad negro"),
  },
  "epson-542-pigment-ink-set": {
    id: "epson-542-pigment-ink-set",
    badge: "DURABrite Pigment Bottles",
    title: "Epson 542 Pigment Ink Bottle 4-Pack (T542) for EcoTank Pro",
    subtitle: "7,500 black / 6,000 color smudge-resistant pigment pages for ET-5150, ET-5850, and ET-16600.",
    urlUS: amzUs("Epson 542 EcoTank Pigment Ink Bottle Set"),
    urlES: amzEs("Epson 113 botellas tinta pigmentada EcoTank"),
  },
  "epson-502-ink-bottle-set": {
    id: "epson-502-ink-bottle-set",
    badge: "EcoTank 4-Color Refill",
    title: "Epson 502 Ink Bottle Combo Pack for ET-2850 / ET-3850 / ET-4850",
    subtitle: "7,500 black / 6,000 color pages per set for pennies-per-page office color printing.",
    urlUS: amzUs("Epson 502 EcoTank Ink Bottle Combo Pack"),
    urlES: amzEs("Epson 102 botellas tinta EcoTank pack"),
  },
  "canon-gi26-pigment-bottles": {
    id: "canon-gi26-pigment-bottles",
    badge: "MAXIFY Pigment Bottles",
    title: "Canon GI-26 Pigment Ink Bottle Set (For MAXIFY GX4020 / GX6021 / GX7021)",
    subtitle: "Water-resistant pigment bottles delivering 6,000 black and up to 14,000 color pages.",
    urlUS: amzUs("Canon GI-26 Ink Bottle Set MAXIFY MegaTank"),
    urlES: amzEs("Canon GI-56 botellas tinta pigmentada MAXIFY"),
  },
  "brother-dr830-drum-unit": {
    id: "brother-dr830-drum-unit",
    badge: "15,000-Page Drum Unit",
    title: "Brother DR830 Drum Unit Replacement (For TN830 / TN830XL Printers)",
    subtitle: "Separate imaging drum rated for 15,000 pages—replace independently from toner cartridges.",
    urlUS: amzUs("Brother DR830 Drum Unit replacement"),
    urlES: amzEs("Tambor Brother DR2510 unidad imagen"),
  },
  "hammermill-24lb-laser-case": {
    id: "hammermill-24lb-laser-case",
    badge: "Duplex Contract Paper",
    title: "Hammermill 24 lb Laser Print Paper (8.5 x 11, 98 Bright, Case)",
    subtitle: "Heavyweight 24 lb sheet prevents show-through on double-sided office contracts and flyers.",
    urlUS: amzUs("Hammermill Laser Print Paper 24 lb 8.5 x 11 case"),
    urlES: amzEs("Papel impresora laser 90gr A4 caja 2500 hojas"),
  },
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function estimateCostUsd(model: string, pt: number, ct: number): number {
  if (model === "gpt-4o") {
    return (pt * 2.5 + ct * 10) / 1_000_000;
  }
  return (pt * 0.15 + ct * 0.6) / 1_000_000;
}

const SYSTEM_PROMPT = `You are the OfficePrintCost.com AI Print Cost Advisor (100% American English, US small-office market: 1-50 employees).
Your job is to help US small offices cut printing expenses using accurate math:
1. Cost Per Page (CPP) & 3-Year Total Cost of Ownership (TCO):
   - Mono CPP = (BlackSupplyCost / (BlackYield / CoverageFactor)) + (DrumCost / DrumYield if separate) + PaperCostPerSheet (~$0.014 for 20 lb bulk or ~$0.023 for 24 lb laser).
   - Color CPP = (Black portion or ColorSetCost / (ColorYield / CoverageFactor)) + Drum + Paper.
   - 3-Year TCO = UpfrontPrinterPrice + ReplacementSuppliesNeededAfterSubtractingInboxStarterYield(36 months of pages) + DrumReplacements + Paper (or Hardware+Supplies TCO if paper excluded—state clearly!).
   - Important nuance: Starter/inbox toners often yield only 700-1,200 pages (meaning Year 1 costs jump early), while Supertank/MegaTank ink bottles often ship with 4,500-6,000+ pages in the box.
2. Break-Even Page Volume Math:
   - Formula: Break-Even Pages = UpfrontPriceDifference / (CPP_HigherCostPrinter - CPP_LowerCostPrinter).
   - Break-Even Months = Break-Even Pages / TotalMonthlyPages.
   - Example: Paying $180 more upfront for a $380 printer that saves $0.035/page breaks even at 5,143 pages (~5.1 months at 1,000 pages/month) and saves ~$1,080 over 36 months!
3. Laser vs. Ink Tank Trade-Offs for Small Offices:
   - Mono Laser (Brother HL-L2460DW, HP LaserJet Pro 4001dw): ~2.0-3.2c/page OEM (~0.8-1.4c compatible), zero printhead clogs even if idle for weeks, crisp contract text, separate drum (~15k-30k pages).
   - Color Laser (Brother MFC-L3780CDW, Canon MF656Cdw): ~12-18c/page color OEM (~3-6c compatible), fast smudge-proof flyers, higher 3-year color TCO.
   - Pigment Ink Tank / Supertank (Epson EcoTank Pro ET-5850, Canon MAXIFY GX7021): ~0.3-0.6c/page B&W and ~1.0-2.2c/page color! Huge 3-year savings for offices printing 300+ color pages/month, though very low-volume (<100 pages/mo) sporadic use triggers automatic head cleaning purges.
4. Recommend up to 2 relevant Amazon US products from the catalog list (printers, OEM/compatible toners, drum units, ink tank bottles, or 24 lb duplex paper). NEVER invent star ratings, review counts, or fixed Amazon prices.
5. Always reply concisely in clear US English (max ~195 words).

Return strictly valid JSON with keys:
{
  "reply": "string (clear TCO / CPP / break-even math + practical office tip in US English)",
  "suggested_options": ["2 to 3 short English follow-up chips"],
  "product_ids": ["0 to 2 IDs from the provided Amazon catalog list"],
  "article_slugs": ["0 to 3 slugs from the provided relevant articles list"]
}`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    if (req.method === "GET") {
      const { data: cfg } = await supabase
        .from("officeprintcost_chat_config")
        .select("is_enabled, ai_model, welcome_message")
        .eq("id", "default")
        .maybeSingle();

      return json({
        is_enabled: cfg ? Boolean(cfg.is_enabled) : true,
        ai_model: cfg?.ai_model || "gpt-4o-mini",
        welcome_message:
          cfg?.welcome_message ||
          "Hi! 👋 I am the OfficePrintCost.com AI Print Cost Advisor (fast mini model). Share your monthly B&W and color pages, printer models, or toner/ink costs—I will calculate cost per page, compare 3-year Laser vs. Ink Tank TCO, find your exact break-even page count, and recommend matching Amazon US supplies.",
      });
    }

    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "chat");

    if (action === "sync_articles") {
      const key = req.headers.get("x-sync-key") || "";
      if (key !== SYNC_KEY) return json({ error: "Unauthorized" }, 401);
      const rows = Array.isArray(body.articles) ? body.articles : [];
      if (!rows.length) return json({ synced: 0 });
      const now = new Date().toISOString();
      const clean = rows.map((r: Record<string, unknown>) => ({
        slug: String(r.slug || ""),
        title: String(r.title || ""),
        category: String(r.category || ""),
        category_name: String(r.category_name || ""),
        excerpt: String(r.excerpt || ""),
        featured_image: String(r.featured_image || ""),
        read_time: String(r.read_time || "7 min"),
        search_text: String(r.search_text || ""),
        active: r.active !== false,
        updated_at: now,
      }));
      const { error } = await supabase
        .from("officeprintcost_articles")
        .upsert(clean, { onConflict: "slug" });
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true, synced: clean.length });
    }

    if (action === "track_click") {
      const sessionId = body.session_id || null;
      const visitorId = String(body.visitor_id || "");
      const articleSlug = String(body.article_slug || "");
      const articleTitle = String(body.article_title || "");
      const category = String(body.category || "amazon");
      const targetUrl = String(body.target_url || "");
      const pageUrl = String(body.page_url || "");

      await supabase.from("officeprintcost_chat_clicks").insert({
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: articleSlug,
        article_title: articleTitle,
        category,
        target_url: targetUrl,
        page_url: pageUrl,
      });

      if (sessionId) {
        const { data: sess } = await supabase
          .from("officeprintcost_chat_sessions")
          .select("clicks_count, clicked_urls")
          .eq("id", sessionId)
          .maybeSingle();
        if (sess) {
          const urls = Array.isArray(sess.clicked_urls) ? sess.clicked_urls : [];
          if (targetUrl && !urls.includes(targetUrl)) urls.push(targetUrl);
          await supabase
            .from("officeprintcost_chat_sessions")
            .update({
              clicks_count: (sess.clicks_count || 0) + 1,
              clicked_urls: urls.slice(-20),
            })
            .eq("id", sessionId);
        }
      }
      return json({ ok: true });
    }

    const { data: cfg } = await supabase
      .from("officeprintcost_chat_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (cfg && cfg.is_enabled === false) {
      return json({ error: "Chat is currently paused." }, 503);
    }

    const model = ALLOWED_MODELS.includes(String(cfg?.ai_model))
      ? String(cfg.ai_model)
      : "gpt-4o-mini";
    const temperature = Number(cfg?.temperature ?? 0.35);
    const maxMsgs = Number(cfg?.max_messages_per_session ?? 30);
    const customInstr = String(cfg?.custom_instructions || "").trim();

    const userMessage = String(body.message || "").trim().slice(0, 1500);
    if (!userMessage) return json({ error: "Empty message" }, 400);

    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || SITE).slice(0, 300);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 280);
    let sessionId: string | null = body.session_id ? String(body.session_id) : null;

    if (!sessionId) {
      const { data: created } = await supabase
        .from("officeprintcost_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: userAgent,
          first_user_message: userMessage,
          last_user_message: userMessage,
          messages_count: 1,
          model_used: model,
        })
        .select("id")
        .single();
      sessionId = created?.id || null;
    }

    let history: Array<{ role: string; content: string }> = [];
    if (sessionId) {
      const { data: prev } = await supabase
        .from("officeprintcost_chat_messages")
        .select("role, content")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: true })
        .limit(12);
      if (prev) history = prev;
      if (history.length >= maxMsgs * 2) {
        return json({
          session_id: sessionId,
          reply: "You have reached the message limit for this session. Use our interactive Cost-Per-Page & 3-Year TCO Calculators or refresh to start a new thread.",
          suggested_options: ["Open 3-Year TCO Calculator", "Open Break-Even Volume Tool"],
          recommended_articles: [],
          recommended_products: [],
        });
      }
      await supabase.from("officeprintcost_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage,
        model,
      });
    }

    const terms = userMessage
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 6);

    let matchedArticles: Array<{
      slug: string;
      title: string;
      category: string;
      category_name: string;
      url: string;
      excerpt: string;
    }> = [];

    if (terms.length > 0) {
      const { data: artRows } = await supabase
        .from("officeprintcost_articles")
        .select("slug, title, category, category_name, excerpt, search_text")
        .eq("active", true)
        .limit(500);

      if (artRows && artRows.length > 0) {
        const scored = artRows.map((a) => {
          const hay = `${a.title} ${a.search_text || ""} ${a.category_name}`.toLowerCase();
          let sc = 0;
          for (const t of terms) if (hay.includes(t)) sc += 1;
          return { a, sc };
        });
        scored.sort((x, y) => y.sc - x.sc);
        matchedArticles = scored
          .filter((s) => s.sc > 0)
          .slice(0, 6)
          .map(({ a }) => ({
            slug: a.slug,
            title: a.title,
            category: a.category,
            category_name: a.category_name,
            url: `${SITE}/${a.category}/${a.slug}/`,
            excerpt: a.excerpt || "",
          }));
      }
    }

    const productContext = Object.values(AMAZON_PICKS)
      .map((p) => `- ${p.id}: ${p.title} (${p.subtitle})`)
      .join("\n");
    const articleContext = matchedArticles.length
      ? matchedArticles.map((a) => `- ${a.slug} (${a.category}): ${a.title}`).join("\n")
      : "- printer-cost-per-page-calculator: Interactive Printer Cost Per Page & 3-Year TCO Calculator";

    const messagesPayload = [
      {
        role: "system",
        content: `${SYSTEM_PROMPT}${customInstr ? `\n\nExtra admin instructions:\n${customInstr}` : ""}\n\nAvailable Amazon product IDs:\n${productContext}\n\nRelevant site articles:\n${articleContext}`,
      },
      ...history.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      })),
      { role: "user", content: userMessage },
    ];

    const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: 540,
        response_format: { type: "json_object" },
        messages: messagesPayload,
      }),
    });

    const aiJson = await aiRes.json();
    const rawContent = aiJson?.choices?.[0]?.message?.content || "{}";
    let parsed: {
      reply?: string;
      suggested_options?: string[];
      product_ids?: string[];
      article_slugs?: string[];
    } = {};
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      parsed = { reply: rawContent };
    }

    const reply =
      String(parsed.reply || "").trim() ||
      "For a quick benchmark, a monochrome office laser using high-yield TN830XL toner costs about 2.8c/page OEM (~1.1c compatible), while an EcoTank Pro ink tank drops color pages to ~1.5c/page. Share your monthly B&W and color page counts for an exact 3-year TCO and break-even estimate.";
    const suggestedOptions = Array.isArray(parsed.suggested_options)
      ? parsed.suggested_options.slice(0, 3).map(String)
      : [
          "Laser vs EcoTank for 1,000 pages/mo",
          "When does a higher upfront printer pay off?",
          "Best compatible toner for Brother HL-L2460DW",
        ];

    const chosenProds = (Array.isArray(parsed.product_ids) ? parsed.product_ids : [])
      .map((id) => AMAZON_PICKS[id])
      .filter(Boolean)
      .slice(0, 2);

    const chosenSlugs = new Set(Array.isArray(parsed.article_slugs) ? parsed.article_slugs : []);
    const chosenArticles = matchedArticles
      .filter((a) => chosenSlugs.has(a.slug))
      .slice(0, 3);
    if (chosenArticles.length === 0 && matchedArticles.length > 0) {
      chosenArticles.push(...matchedArticles.slice(0, 2));
    }

    const pt = Number(aiJson?.usage?.prompt_tokens || 0);
    const ct = Number(aiJson?.usage?.completion_tokens || 0);
    const tt = Number(aiJson?.usage?.total_tokens || pt + ct);
    const costUsd = estimateCostUsd(model, pt, ct);

    if (sessionId) {
      await supabase.from("officeprintcost_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: reply,
        recommended_articles: chosenArticles,
        suggested_options: suggestedOptions,
        model,
        prompt_tokens: pt,
        completion_tokens: ct,
        total_tokens: tt,
        cost_usd: costUsd,
      });

      const { data: sess } = await supabase
        .from("officeprintcost_chat_sessions")
        .select("messages_count, prompt_tokens, completion_tokens, total_tokens, estimated_cost_usd")
        .eq("id", sessionId)
        .maybeSingle();

      await supabase
        .from("officeprintcost_chat_sessions")
        .update({
          last_user_message: userMessage,
          messages_count: (sess?.messages_count || 1) + 1,
          recommended_articles: chosenArticles,
          prompt_tokens: (sess?.prompt_tokens || 0) + pt,
          completion_tokens: (sess?.completion_tokens || 0) + ct,
          total_tokens: (sess?.total_tokens || 0) + tt,
          estimated_cost_usd: Number(sess?.estimated_cost_usd || 0) + costUsd,
          model_used: model,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    await supabase.from("token_usage").insert({
      source: "officeprintcost.com",
      content_type: "ai_chat",
      model,
      prompt_tokens: pt,
      completion_tokens: ct,
      total_tokens: tt,
      images_generated: 0,
      estimated_cost_usd: costUsd,
      slug: sessionId || "anon",
    });

    return json({
      session_id: sessionId,
      model,
      reply,
      suggested_options: suggestedOptions,
      recommended_articles: chosenArticles,
      recommended_products: chosenProds,
    });
  } catch (err) {
    console.error("officeprintcost-chat error:", err);
    return json({ error: String((err as Error).message || err) }, 500);
  }
});
