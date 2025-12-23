"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const Hero2 = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated gradient background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      {/* Content container */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4">
        {/* Badge */}
        <div className="mb-8 flex max-w-fit items-center justify-center space-x-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm">
          <span className="text-sm font-medium text-white">
            Explore game skills and abilities!
          </span>
          <ArrowRight className="h-4 w-4 text-white" />
        </div>

        {/* Hero section */}
        <div className="text-center">
          <h1 className="mx-auto max-w-4xl text-5xl font-bold leading-tight text-white md:text-6xl lg:text-7xl">
            Game Skills Database
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-300">
            Explore and discover various game skills, their effects, and characteristics.
            Browse through our comprehensive collection of game abilities.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0">
            <Button asChild size="lg" className="h-12 rounded-full bg-white px-8 text-base font-medium text-black hover:bg-white/90">
              <Link href="/skills">
                Browse Skills
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-12 rounded-full border-gray-600 px-8 text-base font-medium text-white hover:bg-white/10">
              <Link href="/library">
                Search Database
              </Link>
            </Button>
          </div>

          {/* Feature cards */}
          <div className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <div className="mb-4 text-3xl">⚔️</div>
              <h3 className="mb-2 text-xl font-semibold text-white">Skills</h3>
              <p className="text-gray-300">Browse through a comprehensive collection of game skills and abilities</p>
            </div>
            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <div className="mb-4 text-3xl">👾</div>
              <h3 className="mb-2 text-xl font-semibold text-white">Enemies</h3>
              <p className="text-gray-300">Learn about enemy stats, attacks, and special abilities</p>
            </div>
            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <div className="mb-4 text-3xl">📚</div>
              <h3 className="mb-2 text-xl font-semibold text-white">Library</h3>
              <p className="text-gray-300">Explore items, weapons, and equipment with detailed effects</p>
            </div>
          </div>
        </div>
      </div>

      {/* Custom styles for blob animation */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export { Hero2 };