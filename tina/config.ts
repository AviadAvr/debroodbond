import { defineConfig } from "tinacms";

const branch =
  process.env.GITHUB_BRANCH ||
  process.env.CF_PAGES_BRANCH ||
  process.env.HEAD ||
  "main";

// Helper: a text field that exists in both languages.
const bi = (name: string, label: string, opts: Record<string, unknown> = {}) => ({
  type: "object" as const,
  name,
  label,
  fields: [
    { type: "string" as const, name: "nl", label: "Nederlands", ...opts },
    { type: "string" as const, name: "en", label: "English", ...opts },
  ],
});
const biLong = (name: string, label: string) =>
  bi(name, label, { ui: { component: "textarea" } });

const single = { allowedActions: { create: false, delete: false } };

export default defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID || "",
  token: process.env.TINA_TOKEN || "",

  build: { outputFolder: "admin", publicFolder: "public" },
  media: { tina: { mediaRoot: "uploads", publicFolder: "public" } },

  schema: {
    collections: [
      {
        name: "settings",
        label: "Site settings",
        path: "content/settings",
        format: "json",
        ui: single,
        fields: [
          { type: "string", name: "siteName", label: "Site name" },
          { type: "string", name: "email", label: "Public email address" },
          { type: "string", name: "phone", label: "Phone (optional)" },
          { type: "string", name: "address", label: "Bakery address", description: "Also used to place the Google Maps pin" },
          { type: "number", name: "lat", label: "Map latitude (only used if no address)" },
          { type: "number", name: "lng", label: "Map longitude (only used if no address)" },
          { type: "string", name: "instagram", label: "Instagram URL" },
          {
            type: "string",
            name: "stripePortalUrl",
            label: "Stripe customer portal login link",
            description:
              "Stripe dashboard → Settings → Billing → Customer portal → 'Login link' (https://billing.stripe.com/p/login/...)",
          },
        ],
      },
      {
        name: "pages",
        label: "Page texts",
        path: "content/pages",
        format: "json",
        ui: single,
        fields: [
          {
            type: "object",
            name: "home",
            label: "Home",
            fields: [
              bi("heroTitle", "Hero title"),
              biLong("heroText", "Hero text"),
              bi("introTitle", "Intro title"),
              biLong("intro", "Intro text"),
              {
                type: "object",
                name: "steps",
                label: "How it works (steps)",
                list: true,
                ui: { itemProps: (i: any) => ({ label: i?.title?.en || "Step" }) },
                fields: [bi("title", "Title"), biLong("text", "Text")],
              },
            ],
          },
          {
            type: "object",
            name: "about",
            label: "About us",
            fields: [
              biLong("intro", "Intro"),
              biLong("vision", "Vision"),
              biLong("mission", "Mission"),
            ],
          },
          {
            type: "object",
            name: "events",
            label: "Events",
            fields: [biLong("intro", "Intro"), biLong("whereToBuyIntro", "Where to buy – intro")],
          },
          {
            type: "object",
            name: "subscribe",
            label: "Subscribe",
            fields: [
              biLong("intro", "Intro"),
              biLong("pickup", "Pick-up / delivery info"),
              biLong("manage", "Manage your subscription – text"),
              {
                type: "object",
                name: "faq",
                label: "FAQ",
                list: true,
                ui: { itemProps: (i: any) => ({ label: i?.q?.en || "Question" }) },
                fields: [bi("q", "Question"), biLong("a", "Answer")],
              },
            ],
          },
          {
            type: "object",
            name: "contact",
            label: "Contact",
            fields: [biLong("intro", "Intro")],
          },
          {
            type: "object",
            name: "privacy",
            label: "Privacy statement",
            fields: [biLong("body", "Body (blank line = new paragraph)")],
          },
        ],
      },
      {
        name: "plans",
        label: "Subscription plans",
        path: "content/plans",
        format: "json",
        fields: [
          { type: "number", name: "order", label: "Sort order" },
          { type: "number", name: "loaves", label: "Loaves per month" },
          { type: "string", name: "price", label: "Price shown (e.g. € 30 / month)" },
          bi("title", "Title"),
          biLong("description", "Description"),
          { type: "boolean", name: "featured", label: "Highlight this plan" },
        ],
      },
      {
        name: "members",
        label: "Members",
        path: "content/members",
        format: "json",
        fields: [
          { type: "number", name: "order", label: "Sort order" },
          { type: "string", name: "name", label: "Name", isTitle: true, required: true },
          bi("role", "Role"),
          biLong("bio", "Short bio"),
          { type: "image", name: "photo", label: "Photo" },
        ],
      },
      {
        name: "events",
        label: "Events",
        path: "content/events",
        format: "json",
        fields: [
          bi("title", "Title"),
          {
            type: "string",
            name: "type",
            label: "Type",
            options: ["market", "workshop", "bakeday", "other"],
          },
          { type: "datetime", name: "start", label: "Start", ui: { timeFormat: "HH:mm" } },
          { type: "datetime", name: "end", label: "End", ui: { timeFormat: "HH:mm" } },
          { type: "string", name: "location", label: "Location name" },
          { type: "string", name: "address", label: "Address" },
          biLong("description", "Description"),
          { type: "string", name: "link", label: "More info link (optional)" },
        ],
      },
      {
        name: "outlets",
        label: "Where to buy",
        path: "content/outlets",
        format: "json",
        fields: [
          { type: "number", name: "order", label: "Sort order" },
          { type: "string", name: "name", label: "Name", isTitle: true, required: true },
          { type: "string", name: "address", label: "Address" },
          bi("when", "When (e.g. every Saturday 9–13h)"),
          { type: "string", name: "url", label: "Website (optional)" },
        ],
      },
    ],
  },
});
