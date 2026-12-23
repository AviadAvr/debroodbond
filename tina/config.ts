import { defineConfig } from "tinacms";
import { BlogDateField, blogFilename } from "./BlogDateField";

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

// `router` tells the editor which page to show next to the form (visual editing).
// Editors land on the English page; the language dropdown switches to Dutch.
const single = (router: string) => ({
  router: () => router,
  allowedActions: { create: false, delete: false },
});
const listing = (router: string) => ({ router: () => router });
// Collections where each document has its own page, e.g. a blog post.
const detail = (base: string) => ({
  router: ({ document }: any) => `${base}${document._sys.filename}/`,
});

// Each page's text is one file in content/pages/ and one collection here.
const pageCollection = (
  name: string,
  label: string,
  file: string,
  router: string,
  fields: any[]
) => ({
  name,
  label,
  path: "content/pages",
  match: { include: file },
  format: "json" as const,
  ui: single(router),
  fields,
});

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
        ui: single("/en/contact/"),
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

      pageCollection("homePage", "Page: Home", "home", "/en/", [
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
      ]),

      pageCollection("whoWeArePage", "Page: Who we are", "whoWeAre", "/en/who-we-are/", [
        biLong("intro", "Intro (top of the page, optional)"),
        biLong("teamIntro", "Our team – intro"),
        biLong("productsIntro", "Our products – intro"),
        {
          type: "object",
          name: "gallery",
          label: "Our products – photos",
          list: true,
          ui: { itemProps: (i: any) => ({ label: i?.caption?.en || "Photo" }) },
          fields: [{ type: "image", name: "image", label: "Photo" }, bi("caption", "Caption")],
        },
        biLong("missionIntro", "Mission & vision – intro"),
        biLong("mission", "Mission"),
        biLong("vision", "Vision"),
        biLong("ecosystemIntro", "Cooperative ecosystem – intro"),
        {
          type: "object",
          name: "partners",
          label: "Cooperative ecosystem – partners and networks",
          list: true,
          ui: { itemProps: (i: any) => ({ label: i?.name || "Partner" }) },
          fields: [
            { type: "string", name: "name", label: "Name" },
            { type: "string", name: "url", label: "Website (optional)" },
            biLong("description", "Description"),
          ],
        },
      ]),
      pageCollection("getInvolvedPage", "Page: Get involved", "getInvolved", "/en/get-involved/", [
        biLong("intro", "Intro (top of the page)"),
        biLong("volunteerIntro", "Become a volunteer – intro"),
        biLong("volunteerBody", "Become a volunteer – text (blank line = new paragraph)"),
        biLong("vacanciesIntro", "Vacancies – intro (vacancies themselves: see the Vacancies collection)"),
        biLong("subscriptionText", "Get a subscription – short text"),
      ]),
      pageCollection("knowledgeBankPage", "Page: Knowledge bank", "knowledgeBank", "/en/knowledge-bank/", [
        biLong("intro", "Intro (top of the page)"),
        biLong("recipesIntro", "Our recipes – intro"),
        biLong("cooperationIntro", "Cooperative working – intro"),
        biLong("projectsIntro", "Other interesting projects – intro"),
        biLong("blogIntro", "Blog – intro"),
      ]),

      pageCollection("eventsPage", "Page: Events", "events", "/en/events/", [
        biLong("intro", "Intro"),
        biLong("whereToBuyIntro", "Where to buy – intro"),
      ]),
      pageCollection("subscribePage", "Page: Subscribe", "subscribe", "/en/subscribe/", [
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
      ]),
      pageCollection("contactPage", "Page: Contact", "contact", "/en/contact/", [
        biLong("intro", "Intro"),
        biLong("newsletter", "Newsletter popup text"),
      ]),
      pageCollection("privacyPage", "Page: Privacy statement", "privacy", "/en/privacy/", [
        biLong("body", "Body (blank line = new paragraph)"),
      ]),

      {
        name: "plans",
        label: "Subscription plans",
        path: "content/plans",
        format: "json",
        ui: listing("/en/subscribe/"),
        fields: [
          { type: "number", name: "order", label: "Sort order" },
          { type: "number", name: "loaves", label: "Loaves per month" },
          { type: "string", name: "price", label: "Price shown (e.g. € 30)" },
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
        ui: listing("/en/who-we-are/"),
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
        ui: listing("/en/events/"),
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
        ui: listing("/en/events/"),
        fields: [
          { type: "number", name: "order", label: "Sort order" },
          { type: "string", name: "name", label: "Name", isTitle: true, required: true },
          { type: "string", name: "address", label: "Address" },
          bi("when", "When (e.g. every Saturday 9–13h)"),
          { type: "string", name: "url", label: "Website (optional)" },
        ],
      },
      {
        name: "vacancies",
        label: "Vacancies",
        path: "content/vacancies",
        format: "json",
        ui: listing("/en/get-involved/"),
        defaultItem: () => ({ open: true }),
        fields: [
          bi("title", "Job title", { required: true }),
          { type: "boolean", name: "open", label: "Show on the website (untick when filled)" },
          bi("hours", "Hours (e.g. 8 hours a week)"),
          { type: "datetime", name: "deadline", label: "Apply before (optional)" },
          biLong("description", "Description (blank line = new paragraph)"),
        ],
      },
      {
        name: "recipes",
        label: "Recipes",
        path: "content/recipes",
        format: "json",
        ui: detail("/en/knowledge-bank/recipes/"),
        fields: [
          bi("title", "Title", { required: true }),
          { type: "image", name: "image", label: "Photo" },
          biLong("summary", "Short description"),
          biLong("ingredients", "Ingredients (one per line)"),
          biLong("method", "Method (blank line = new step)"),
        ],
      },
      {
        name: "resources",
        label: "Resources (cooperative working)",
        path: "content/resources",
        format: "json",
        ui: listing("/en/knowledge-bank/"),
        fields: [
          bi("title", "Title", { required: true }),
          {
            type: "string",
            name: "type",
            label: "Type",
            options: ["article", "book", "video", "tool", "website", "other"],
          },
          { type: "string", name: "url", label: "Link (optional)" },
          biLong("description", "Description"),
        ],
      },
      {
        name: "projects",
        label: "Other interesting projects",
        path: "content/projects",
        format: "json",
        ui: listing("/en/knowledge-bank/"),
        fields: [
          { type: "string", name: "name", label: "Name", required: true },
          { type: "string", name: "location", label: "Location" },
          { type: "string", name: "url", label: "Website (optional)" },
          { type: "image", name: "image", label: "Photo" },
          biLong("description", "Description"),
        ],
      },
      {
        name: "blog",
        label: "Blog posts",
        path: "content/blog",
        format: "json",
        ui: {
          ...detail("/en/knowledge-bank/blog/"),
          filename: {
            readonly: true,
            slugify: blogFilename,
            description: "Set automatically from the date: YYMMDD, or YYMMDD-2, -3, ... for more posts on the same day.",
          },
        },
        fields: [
          {
            type: "string",
            name: "date",
            label: "Date",
            required: true,
            ui: { component: BlogDateField },
          },
          bi("title", "Title", { required: true }),
          { type: "string", name: "author", label: "Author (optional)" },
          { type: "image", name: "image", label: "Photo (optional)" },
          biLong("summary", "Short summary (shown in the list)"),
          biLong("body", "Text (blank line = new paragraph)"),
        ],
      },
    ],
  },
});
