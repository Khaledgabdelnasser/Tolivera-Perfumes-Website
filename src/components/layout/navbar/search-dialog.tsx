"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { iconButtonClass } from "@/components/shared/icon-button";
import { shopPath } from "@/constants";

/** Search icon → dialog → navigates to the shop filtered by the query. */
export function SearchDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const query = term.trim();
    setOpen(false);
    router.push(shopPath(query ? { search: query } : undefined));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={iconButtonClass} aria-label="Search">
        <Search className="size-5" />
      </DialogTrigger>
      <DialogContent className="top-[20%] translate-y-0 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Search fragrances</DialogTitle>
          <DialogDescription>
            Find your next signature scent by name or note.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex gap-2">
          <Input
            autoFocus
            placeholder="e.g. Royal Oud, amber, musk…"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
          />
          <Button type="submit" className="label-caps shrink-0">
            Search
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
