import { defineArrayMember, defineField, defineType } from "sanity";
import { BulkImageArrayInput } from "../components/BulkImageArrayInput";

export const exhibition = defineType({
  name: "exhibition", title: "Exhibition", type: "document",
  initialValue: { contentMigrated: true, showArtworks: false },
  fields: [
    defineField({ name: "title", type: "localizedString", validation: (rule) => rule.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title.en" }, validation: (rule) => rule.required() }),
    defineField({ name: "type", type: "string", options: { list: ["solo", "group", "fair", "museum", "project"] } }),
    defineField({ name: "startDate", type: "date", validation: (rule) => rule.required() }), defineField({ name: "endDate", type: "date" }),
    defineField({ name: "venue", type: "string" }), defineField({ name: "city", type: "string" }), defineField({ name: "country", type: "string" }),
    defineField({ name: "shortDescription", type: "localizedText" }), defineField({ name: "description", type: "localizedPortableText" }),
    defineField({ name: "cover", title: "Cover image", type: "imageWithMetadata", description: "Used in exhibition listings and as the detail page image if the gallery is empty." }),
    defineField({
      name: "gallery", title: "Exhibition photos", type: "array",
      description: "Upload installation views and other exhibition photos. Drag to reorder. The first photo is shown at the top of the exhibition page.",
      components: { input: BulkImageArrayInput },
      of: [defineArrayMember({ type: "imageWithMetadata" })],
    }),
    defineField({ name: "installationViews", type: "array", hidden: true, readOnly: true, of: [defineArrayMember({ type: "imageWithMetadata" })] }),
    defineField({
      name: "artworks", title: "Artworks in this exhibition", type: "array",
      description: "Search the artwork catalogue and choose existing works. Drag to reorder.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "artwork" }], options: { disableNew: true } })],
      validation: (rule) => rule.unique(),
    }),
    defineField({ name: "showArtworks", title: "Show artworks below the photo gallery", type: "boolean" }),
    defineField({ name: "contentMigrated", type: "boolean", hidden: true, readOnly: true }),
    defineField({ name: "series", title: "Collections", type: "array", of: [defineArrayMember({ type: "reference", to: [{ type: "series" }] })] }),
    defineField({ name: "externalLink", type: "url" }), defineField({ name: "cataloguePDF", type: "file" }),
    defineField({ name: "pressLinks", type: "array", of: [defineArrayMember({ type: "object", fields: [{ name: "label", type: "string" }, { name: "url", type: "url" }] })] }),
    defineField({ name: "seo", type: "seoFields" }),
  ],
  preview: { select: { title: "title.en", date: "startDate", city: "city", media: "cover" }, prepare: ({ title, date, city, media }) => ({ title, subtitle: [date?.slice(0, 4), city].filter(Boolean).join(" · "), media }) },
});
