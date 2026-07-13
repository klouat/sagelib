"use client";

import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-14 items-center justify-between gap-4">
          {/* Left: brand + tabs */}
          <div className="flex min-w-0 flex-1 items-center gap-6">
            <Link
              href="/"
              className="shrink-0 font-semibold tracking-tight text-foreground"
            >
              Skills DB
            </Link>

            <nav className="hidden items-center gap-4 text-sm sm:flex">
              <Link
                href="/skills"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                Skills
              </Link>
                <Link
                href="/library"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                Library
              </Link>
              <Link
                href="/enemies"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                Enemies
              </Link>
                <Link
                href="/pet"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                Pets
              </Link>
            <Link
            href="/chargen"
            className="text-muted-foreground transition-colors hover:text-foreground"
                >
                Chargen
              </Link>
            </nav>
          </div>

          {/* Right: theme toggle only */}
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile tabs under the bar */}
        <nav className="flex items-center gap-4 py-2 text-sm sm:hidden">
          <Link
            href="/skills"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Skills
          </Link>
          <Link
            href="/library"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Library
          </Link>
          <Link
            href="/enemies"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Enemies
          </Link>
            <Link
            href="/pet"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Pets
          </Link>
            <Link
            href="/chargen"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Chargen
          </Link>
        </nav>
      </div>
    </header>
  );
}
