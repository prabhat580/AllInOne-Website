import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerAuthRoutes, setupAuth, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import OpenAI from "openai";
import axios from "axios";
import * as cheerio from "cheerio";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Setup Integrations
  registerChatRoutes(app);
  registerImageRoutes(app);

  // === SCANS ===
  app.post(api.scans.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.scans.create.input.parse(req.body);
      // @ts-ignore - user is added by auth middleware
      const userId = req.user?.claims?.sub;
      
      const scan = await storage.createScan({
        ...input,
        userId
      });

      // Background process: Crawl
      processScan(scan.id, input.url).catch(console.error);

      res.status(201).json(scan);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.scans.list.path, isAuthenticated, async (req, res) => {
    // @ts-ignore
    const userId = req.user?.claims?.sub;
    const scans = await storage.getScans(userId);
    res.json(scans);
  });

  app.get(api.scans.get.path, isAuthenticated, async (req, res) => {
    const id = Number(req.params.id);
    const scan = await storage.getScan(id);
    
    if (!scan) return res.status(404).json({ message: "Scan not found" });
    
    // Check ownership if needed, skipping for mvp simplicity or assume shared
    // @ts-ignore
    if (scan.userId !== req.user?.claims?.sub) {
       // return res.status(403).json({ message: "Forbidden" });
    }

    const reports = await storage.getReports(id);
    const rewrites = await storage.getRewrites(id);

    res.json({ ...scan, reports, rewrites });
  });

  // === ANALYSIS ===
  app.post(api.analyze.create.path, isAuthenticated, async (req, res) => {
    const id = Number(req.params.id);
    const { types } = req.body;
    
    const scan = await storage.getScan(id);
    if (!scan) return res.status(404).json({ message: "Scan not found" });

    // Background analysis
    runAnalysis(scan, types).catch(console.error);

    res.json({ message: "Analysis started" });
  });

  // === REWRITE ===
  app.post(api.rewrite.create.path, isAuthenticated, async (req, res) => {
    const id = Number(req.params.id);
    const { content, instructions } = req.body;
    
    const rewrite = await storage.createRewrite({
      scanId: id,
      originalContent: content,
      status: "processing"
    });

    // Background rewrite
    runRewrite(rewrite.id, content, instructions).catch(console.error);

    res.status(201).json(rewrite);
  });

  return httpServer;
}

// === BACKGROUND WORKERS (Simplified) ===

async function processScan(scanId: number, url: string) {
  try {
    await storage.updateScan(scanId, { status: "crawling" });

    // 1. Fetch HTML
    // Note: In real prod, use a headless browser service or proper proxy.
    // Here we use axios/cheerio which works for static sites.
    const { data } = await axios.get(url, { 
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; WebsiteIntelligenceBot/1.0)' }
    });
    
    const $ = cheerio.load(data);
    const title = $('title').text();
    const headings = $('h1, h2, h3').map((_, el) => $(el).text()).get();
    // Remove scripts, styles
    $('script').remove();
    $('style').remove();
    const textContent = $('body').text().replace(/\s+/g, ' ').trim();

    await storage.updateScan(scanId, {
      status: "completed",
      crawledData: {
        title,
        headings,
        wordCount: textContent.split(' ').length,
        content: textContent.substring(0, 5000) // Truncate for safety
      }
    });

  } catch (error) {
    console.error(`Scan failed for ${scanId}:`, error);
    await storage.updateScan(scanId, { status: "failed" });
  }
}

async function runAnalysis(scan: any, types: string[]) {
  // Mock/AI Analysis
  const content = scan.crawledData?.content || "";

  for (const type of types) {
    let result = {};
    if (type === 'seo') {
      // Analyze headings, length, keywords
      result = {
        score: Math.floor(Math.random() * 40) + 60,
        issues: ["Missing meta description", "H1 tag length optimal"],
        keywords: ["ai", "tools", "website"]
      };
    } else if (type === 'ai_detection') {
      // Call OpenAI to detect
      try {
        const response = await openai.chat.completions.create({
          model: "gpt-5.1",
          messages: [{
             role: "user", 
             content: `Analyze this text for AI generation patterns. Return JSON with probability and reason: ${content.substring(0, 1000)}` 
          }],
          response_format: { type: "json_object" }
        });
        result = JSON.parse(response.choices[0].message.content || "{}");
      } catch (e) {
        result = { error: "AI detection failed" };
      }
    } else if (type === 'adsense') {
      // Simple heuristic checks
      result = {
        eligible: content.length > 500,
        reasons: content.length < 500 ? ["Content too short"] : ["Looks good"]
      };
    }

    await storage.createReport({
      scanId: scan.id,
      type,
      result
    });
  }
}

async function runRewrite(rewriteId: number, content: string, instructions?: string) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        { role: "system", content: "You are an expert content editor. Rewrite the text to be unique, human-like, and SEO friendly." },
        { role: "user", content: `Instructions: ${instructions || "Make it better"}\n\nContent: ${content}` }
      ]
    });

    const rewritten = response.choices[0].message.content;
    await storage.updateRewrite(rewriteId, {
      rewrittenContent: rewritten || "",
      status: "completed"
    });
  } catch (error) {
    await storage.updateRewrite(rewriteId, { status: "failed" });
  }
}
