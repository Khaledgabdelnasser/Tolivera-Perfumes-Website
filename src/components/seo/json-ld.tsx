/**
 * Renders one or more JSON-LD structured-data blobs into a <script> tag.
 * `<` is escaped so the serialized JSON can never break out of the script
 * element (the standard XSS guard for inline JSON-LD).
 */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[];
}) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
