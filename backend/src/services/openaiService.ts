import OpenAI from "openai";
import axios from "axios";

/*
  Unified service:
  - Uses GROQ for outline & text rewriting
  - Uses Pollinations.ai for image generation
*/

export default class OpenAIService {
  client: any;

  constructor() {
    // Using your provided GROQ key + endpoint
    const key = process.env.GROQ_API_KEY || "";
    if (key) {
      this.client = new OpenAI({
        apiKey: key,
        baseURL: "https://api.groq.com/openai/v1",
      });
    } else {
      this.client = null;
    }
  }

  /** -----------------------------------------------------------
   * 1. GENERATE OUTLINE (GROQ)
   * -----------------------------------------------------------*/
  async generateOutline(prompt: string) {
    console.log("Generating outline for:", prompt);

    if (!this.client) {
      // local stub fallback
      const slides = [];
      for (let i = 1; i <= 6; i++) {
        slides.push({
          title: `Slide ${i}: ${prompt}`,
          bullets: ["Point one", "Point two", "Point three"],
          notes: "Speaker notes",
        });
      }
      return {
        title: prompt.slice(0, 50),
        slides,
        usage: { total_tokens: 60 },
      };
    }

    const completion = await this.client.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content:
            "You are a slide presentation generator. Return ONLY valid JSON.",
        },
        {
          role: "user",
          content: `Create a structured outline for: "${prompt}". Output JSON: {"title":"...", "slides":[{"title":"...","bullets":["..."],"notes":"..."}]}`,
        },
      ],
      max_tokens: 900,
    });

    const text = completion.choices?.[0]?.message?.content || "{}";

    try {
      return {
        ...JSON.parse(text),
        usage: completion.usage || {},
      };
    } catch (err) {
      return {
        title: prompt,
        slides: [
          { title: "Fallback Slide", bullets: ["Error parsing JSON"], notes: "" },
        ],
        usage: completion.usage || {},
      };
    }
  }

  /** -----------------------------------------------------------
   * 2. REWRITE SLIDE (GROQ)
   * -----------------------------------------------------------*/
  async rewriteSlide(
    slide: { title: string; bullets: string[]; notes?: string },
    mode: "rewrite" | "expand" | "shorten"
  ) {
    if (!this.client) {
      // Fallback behavior
      if (mode === "expand") {
        return {
          ...slide,
          bullets: [...slide.bullets, "Additional expanded point."],
        };
      }
      if (mode === "shorten") {
        return {
          ...slide,
          bullets: slide.bullets.slice(0, 1),
        };
      }
      return slide; // rewrite fallback
    }

    const system = `You are a slide assistant. Return ONLY valid JSON: {"title":"...","bullets":["..."],"notes":"..."}`;
    const user = `
Mode: ${mode}
Slide: ${JSON.stringify(slide)}
Please ${mode} the content while keeping bullets short and professional.
`;

    const completion = await this.client.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      max_tokens: 400,
    });

    const text = completion.choices?.[0]?.message?.content || "{}";

    try {
      return JSON.parse(text);
    } catch {
      return slide;
    }
  }

  /** -----------------------------------------------------------
   * 3. GENERATE IMAGE FOR SLIDE (Pollinations)
   * -----------------------------------------------------------*/
  async generateImageForPrompt(prompt: string) {
    const encoded = encodeURIComponent(prompt);

    // Pollinations direct image link
    const url = `https://image.pollinations.ai/prompt/${encoded}`;

    return { url };
  }
}
