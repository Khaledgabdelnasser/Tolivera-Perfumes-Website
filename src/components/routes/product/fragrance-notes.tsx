// The API has no scent-pyramid field yet, so these are representative notes used
// to present the fragrance the way the design does. Swap for real data later.
const NOTE_GROUPS = [
  { label: "Top Notes", notes: ["Saffron", "Bergamot", "Nutmeg"] },
  { label: "Middle Notes", notes: ["Rose", "Geranium", "Jasmine"] },
  { label: "Base Notes", notes: ["Oud", "Patchouli", "Amber"] },
];

export function FragranceNotes() {
  return (
    <div className="grid gap-8 sm:grid-cols-3">
      {NOTE_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="label-caps mb-4 text-muted-foreground">{group.label}</p>
          <div className="flex flex-wrap gap-5">
            {group.notes.map((note) => (
              <div key={note} className="flex flex-col items-center gap-2 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-accent font-serif text-base text-primary">
                  {note[0]}
                </span>
                <span className="text-xs text-muted-foreground">{note}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
