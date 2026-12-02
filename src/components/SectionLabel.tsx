/**
 * The small capitals above a section's title. `as="h2"` makes it the
 * section's heading where there's no title under it, as on the quote form.
 */
export default function SectionLabel({
  children,
  as: Tag = "p",
}: {
  children: React.ReactNode;
  as?: "p" | "h2";
}) {
  return (
    <Tag className="font-body text-[11px] font-medium tracking-[0.18em] uppercase text-gray-3 mb-3">
      {children}
    </Tag>
  );
}
