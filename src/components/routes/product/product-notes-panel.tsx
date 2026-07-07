"use client";

import { Link2, Mail } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Rating } from "@/components/shared/rating";
import { SOCIAL_ICONS } from "@/components/icons/social-icons";
import { formatDate, initials } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import type { Product, Review } from "@/lib/types";

// The API has no scent-pyramid field yet, so these are representative notes,
// presented the way the design does. Swap for real data once it exists.
const NOTE_GROUPS = [
  {
    id: "top",
    label: "Top Notes",
    notes: [
      { name: "Saffron", color: "#c9a227" },
      { name: "Bergamot", color: "#aebe4f" },
      { name: "Nutmeg", color: "#a5673f" },
    ],
  },
  {
    id: "middle",
    label: "Middle Notes",
    notes: [
      { name: "Rose", color: "#c65f73" },
      { name: "Geranium", color: "#cc4b57" },
      { name: "Jasmine", color: "#e6dcc4" },
    ],
  },
  {
    id: "base",
    label: "Base Notes",
    notes: [
      { name: "Oud", color: "#5a3d2b" },
      { name: "Patchouli", color: "#4e6b3a" },
      { name: "Amber", color: "#c07f2c" },
    ],
  },
];

const triggerClass = "label-caps py-4 text-foreground hover:no-underline";

function NoteBead({ name, color }: { name: string; color: string }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span
        className="size-11 rounded-full shadow-inner ring-1 ring-black/5"
        style={{
          background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,0.6), ${color})`,
        }}
        aria-hidden
      />
      <span className="text-[0.7rem] text-muted-foreground">{name}</span>
    </div>
  );
}

export function ProductNotesPanel({
  product,
  reviews,
  reviewCount,
  className,
}: {
  product: Product;
  reviews: Review[];
  reviewCount: number;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        "h-fit rounded-2xl border border-border bg-card px-5 py-1",
        className,
      )}
    >
      <Accordion type="multiple" defaultValue={["top", "middle", "base"]}>
        {NOTE_GROUPS.map((group) => (
          <AccordionItem key={group.id} value={group.id}>
            <AccordionTrigger className={triggerClass}>
              {group.label}
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-3 gap-2 pb-1">
                {group.notes.map((note) => (
                  <NoteBead key={note.name} {...note} />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}

        <AccordionItem value="description">
          <AccordionTrigger className={triggerClass}>Description</AccordionTrigger>
          <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
            {product.description ||
              `${product.name} is a sophisticated fragrance crafted to leave a lasting impression — a refined balance of rich, precious notes for those who command attention.`}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="ingredients">
          <AccordionTrigger className={triggerClass}>Ingredients</AccordionTrigger>
          <AccordionContent className="space-y-2 text-sm leading-relaxed text-muted-foreground">
            <p>
              Alcohol Denat., Parfum (Fragrance), Aqua (Water), Limonene, Linalool,
              Coumarin, Citral, Geraniol.
            </p>
            <p className="text-xs">
              Representative composition. Always refer to the packaging for the
              definitive ingredient list.
            </p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="shipping">
          <AccordionTrigger className={triggerClass}>
            Shipping &amp; Returns
          </AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <li>Free delivery on all qualifying orders.</li>
              <li>Dispatched within 24 hours, delivered in 2–4 business days.</li>
              <li>Hassle-free returns within 14 days of delivery.</li>
            </ul>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="reviews">
          <AccordionTrigger className={triggerClass}>
            Reviews ({reviewCount})
          </AccordionTrigger>
          <AccordionContent>
            {reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No reviews yet — be the first to share your thoughts.
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.slice(0, 4).map((review) => (
                  <div
                    key={review.id}
                    className="border-b border-border pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-medium text-primary">
                        {initials(review.user?.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {review.user?.name ?? "Customer"}
                        </p>
                        <Rating value={review.rating} size={11} countStyle="none" />
                      </div>
                      <span className="ml-auto shrink-0 text-[0.7rem] text-muted-foreground">
                        {formatDate(review.created_at)}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {review.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="flex items-center justify-between border-t border-border py-4">
        <span className="text-xs text-muted-foreground">Share this product</span>
        <div className="flex items-center gap-1.5">
          {[SOCIAL_ICONS.facebook, SOCIAL_ICONS.instagram].map((Icon, i) => (
            <a
              // eslint-disable-next-line react/no-array-index-key -- fixed decorative row
              key={i}
              href="#"
              aria-label="Share"
              className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
            >
              <Icon className="size-4" />
            </a>
          ))}
          <a
            href="#"
            aria-label="Share by email"
            className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
          >
            <Mail className="size-4" />
          </a>
          <a
            href="#"
            aria-label="Copy link"
            className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
          >
            <Link2 className="size-4" />
          </a>
        </div>
      </div>
    </aside>
  );
}
