import { randomUUID } from "node:crypto";
import { getCliClient } from "sanity/cli";

type Photo = {
  _key?: string;
  asset?: { _ref?: string };
  crop?: object;
  hotspot?: object;
};

type ArtworkReference = { _key?: string; _type: "reference"; _ref: string; _weak?: boolean };
type Exhibition = {
  _id: string;
  _rev: string;
  gallery?: Photo[];
  installationViews?: Photo[];
  artworks?: ArtworkReference[];
};
type Artwork = { _id: string; exhibitions?: ArtworkReference[] };

const client = getCliClient({ apiVersion: "2026-09-01" }).withConfig({
  perspective: "raw",
  useCdn: false,
});
const canonicalId = (id: string) => id.replace(/^drafts\./, "");
const [exhibitions, artworks] = await Promise.all([
  client.fetch<Exhibition[]>(`*[_type == "exhibition" && contentMigrated != true && !(_id in path("versions.**"))] {
    _id, _rev, gallery, installationViews, artworks
  }`),
  client.fetch<Artwork[]>(`*[_type == "artwork" && !(_id in path("versions.**"))]
    | order(artworkOrder asc, year desc) {_id, exhibitions}`),
]);

function uniqueKeys<T extends { _key?: string }>(items: T[]) {
  const keys = new Set<string>();
  return items.map((item) => {
    const key = item._key && !keys.has(item._key) ? item._key : randomUUID();
    keys.add(key);
    return { ...item, _key: key };
  });
}

const updates = exhibitions.map((exhibition) => {
  const gallery = [...(exhibition.gallery ?? [])];
  for (const photo of exhibition.installationViews ?? []) {
    const samePhoto = (item: Photo) => photo.asset?._ref && item.asset?._ref === photo.asset._ref &&
      JSON.stringify(item.crop) === JSON.stringify(photo.crop) && JSON.stringify(item.hotspot) === JSON.stringify(photo.hotspot);
    if (!gallery.some(samePhoto)) gallery.push(photo);
  }

  const isDraft = exhibition._id.startsWith("drafts.");
  const exhibitionId = canonicalId(exhibition._id);
  const refs = new Map((exhibition.artworks ?? []).map((reference) => [reference._ref, reference]));
  const draftArtworkIds = new Set(artworks.filter((artwork) => artwork._id.startsWith("drafts.")).map((artwork) => canonicalId(artwork._id)));
  for (const artwork of artworks) {
    const artworkIsDraft = artwork._id.startsWith("drafts.");
    const artworkId = canonicalId(artwork._id);
    if ((!isDraft && artworkIsDraft) || (isDraft && !artworkIsDraft && draftArtworkIds.has(artworkId))) continue;
    if (!refs.has(artworkId) && artwork.exhibitions?.some((reference) => canonicalId(reference._ref) === exhibitionId)) {
      refs.set(artworkId, { _type: "reference", _ref: artworkId, ...(artworkIsDraft ? { _weak: true } : {}) });
    }
  }

  return {
    document: exhibition,
    fields: { gallery: uniqueKeys(gallery), artworks: uniqueKeys([...refs.values()]), contentMigrated: true },
  };
});

console.log(`Exhibitions requiring migration: ${updates.length}`);
for (const { document, fields } of updates) {
  console.log(`- ${document._id}: ${fields.gallery.length} photos, ${fields.artworks.length} artworks`);
}

if (process.env.EXHIBITION_EDITOR_MIGRATION_APPLY === "1" && updates.length) {
  let transaction = client.transaction();
  for (const { document, fields } of updates) {
    transaction = transaction.patch(document._id, (patch) => patch.ifRevisionId(document._rev).set(fields));
  }
  await transaction.commit();
  console.log(`Migrated ${updates.length} exhibition documents.`);
} else {
  console.log("Dry run only. Set EXHIBITION_EDITOR_MIGRATION_APPLY=1 to apply.");
}
