import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings", title: "Site settings", type: "document",
  fields: [
    defineField({ name: "siteTitle", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "headerLogoMode", title: "Header logo", type: "string", initialValue: "text", options: { layout: "radio", list: [{ title: "Text", value: "text" }, { title: "Image", value: "image" }] } }),
    defineField({ name: "headerLogoText", title: "Header logo text", type: "text", rows: 2, description: "Use one line per wordmark row. Default: ALEXANDER / MIKHALEFF.", hidden: ({ document }) => document?.headerLogoMode === "image" }),
    defineField({ name: "headerLogoImage", title: "Header logo image", type: "image", description: "Optional replacement for the supplied Mikhaleff logo.", hidden: ({ document }) => document?.headerLogoMode !== "image" }),
    defineField({ name: "siteDescription", type: "localizedText" }),
    defineField({ name: "email", type: "string", validation: (rule) => rule.email() }),
    defineField({ name: "phone", title: "Public phone number", type: "string", description: "Use international format, including the country code. Shown in artwork inquiries.", validation: (rule) => rule.regex(/^\+[\d ().-]{7,24}$/) }),
    defineField({ name: "instagram", type: "url" }),
    defineField({ name: "telegram", title: "Telegram URL", type: "url" }),
    defineField({ name: "whatsapp", title: "WhatsApp URL", type: "url" }),
    defineField({ name: "maxUrl", title: "MAX contact link", type: "url", validation: (rule) => rule.uri({ scheme: ["https"] }) }),
    defineField({ name: "wechatUrl", title: "WeChat contact link", type: "url", validation: (rule) => rule.uri({ scheme: ["https"] }) }),
    defineField({ name: "youtube", title: "YouTube URL", type: "url" }),
    defineField({ name: "facebook", title: "Facebook URL", type: "url" }),
    defineField({ name: "location", title: "Footer location / country", type: "localizedString", description: "Single global location shown in the footer for every language." }),
    defineField({ name: "defaultShareImage", type: "imageWithMetadata" }),
    defineField({
      name: "navigationLabels", title: "Header navigation", type: "array",
      description: "Reorder items to change the menu order. Hide a page with the switch or remove its item. Publish to update the desktop and mobile menus.",
      of: [{
        type: "object", name: "navigationLabel",
        fields: [
          defineField({ name: "key", title: "Page", type: "string", options: { list: ["works", "collections", "exhibitions", "about", "journal", "contact"] }, validation: (rule) => rule.required() }),
          defineField({ name: "label", type: "localizedString" }),
          defineField({ name: "hidden", title: "Hide from menu", type: "boolean", initialValue: false }),
        ],
        preview: { select: { title: "label.en", subtitle: "key" } },
      }],
    }),
    defineField({ name: "globalSeo", title: "Default SEO", type: "seoFields" }),
  ], preview: { prepare: () => ({ title: "Site settings" }) },
});
