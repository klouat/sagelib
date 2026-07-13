"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield, Sword, User, Zap, MapPin, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CharacterPoints {
  atrrib_earth: number;
  atrrib_fire: number;
  atrrib_free: number;
  atrrib_lightning: number;
  atrrib_water: number;
  atrrib_wind: number;
}

interface CharacterData {
  character_class: string;
  character_element_1: number;
  character_element_2: number;
  character_element_3: number;
  character_gender: number;
  character_gold: number;
  character_id: number;
  character_level: number;
  character_name: string;
  character_prestige: number;
  character_pvp_points: number;
  character_rank: number;
  character_senjutsu: string;
  character_ss: number;
  character_talent_1: string;
  character_talent_2: string;
  character_talent_3: string;
  character_tp: number;
  character_xp: number;
  character_points?: CharacterPoints;
}

interface CharacterSets {
  accessory: string | null;
  anims: {
    dead: string;
    dodge: string;
    standby: string;
  };
  back_item: string | null;
  clothing: string | null;
  face: string | null;
  hair_color: string | null;
  hairstyle: string | null;
  pet: string | null;
  senjutsu_skills: string;
  skills: string;
  skin_color: string | null;
  weapon: string | null;
}

interface ClanData {
  banner: string;
  hot_spring: number;
  id: number;
  name: string;
  ramen: number;
  temple: number;
  training_hall: number;
}

interface PetData {
  char_id: number;
  pet: number;
  pet_id: number;
  pet_level: number;
  pet_mp: number;
  pet_name: string;
  pet_skills: string;
  pet_swf: string;
  pet_xp: number;
}

interface RawCharacterResponse {
  parsed?: {
    messages?: {
      body?: {
        character_data?: CharacterData;
        character_sets?: CharacterSets;
        clan?: ClanData;
        pet_data?: PetData;
        character_points?: CharacterPoints;
      };
    }[];
  };
}

interface Skill {
  id: string;
  name: string;
  description: string;
  cooldown: number;
  level: number;
  damage: number;
  cp_cost: number;
}

interface LibraryItem {
  id: string;
  name: string;
  type: string;
}

interface Pet {
  id: string;
  name: string;
}

interface ParsedCharacter {
  data: CharacterData;
  sets: CharacterSets;
  clan: ClanData | null;
  skillIds: string[];
  petData: PetData | null;
  points?: CharacterPoints;
}

const getSkillIconUrl = (id: string) =>
  `https://cdn.jsdelivr.net/gh/klouat/sage@main/skill_icon/${id}.png`;

const ELEMENT_MAP: Record<number, string> = {
  1: "Wind",
  2: "Fire",
  3: "Lightning",
  4: "Earth",
  5: "Water",
};

function normalizeBannerUrl(banner: string | undefined | null) {
  if (!banner) return "";
  return banner.replace(/`/g, "").trim().replace(/^"+|"+$/g, "");
}

export default function CharacterPage() {
  const [inputId, setInputId] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const [character, setCharacter] = useState<ParsedCharacter | null>(null);
  const [skillsMap, setSkillsMap] = useState<Record<string, Skill>>({});
  const [libraryMap, setLibraryMap] = useState<Record<string, LibraryItem>>({});
  const [petMap, setPetMap] = useState<Record<string, Pet>>({});
  const [charLoading, setCharLoading] = useState(false);
  const [staticLoading, setStaticLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSkillNames, setShowSkillNames] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const ruffleContainerRef = useRef<HTMLDivElement | null>(null);
  const rufflePlayerRef = useRef<any>(null);

  const isLoading = charLoading || staticLoading;

  useEffect(() => {
    if (typeof window !== "undefined" && !(window as any).RufflePlayer) {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/@ruffle-rs/ruffle@latest/ruffle.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const fetchStatic = async () => {
      setStaticLoading(true);
      try {
        const [skillsRes, libraryRes, petRes] = await Promise.all([
          fetch("/api/skills"),
          fetch("/api/library"),
          fetch("/api/pet"),
        ]);

        const [skillsJson, libraryJson, petJson] = await Promise.all([
          skillsRes.ok ? skillsRes.json() : Promise.resolve([]),
          libraryRes.ok ? libraryRes.json() : Promise.resolve([]),
          petRes.ok ? petRes.json() : Promise.resolve([]),
        ]);

        if (Array.isArray(skillsJson)) {
          const map: Record<string, Skill> = {};
          skillsJson.forEach((s: Skill) => {
            map[s.id] = s;
          });
          setSkillsMap(map);
        }

        if (Array.isArray(libraryJson)) {
          const map: Record<string, LibraryItem> = {};
          libraryJson.forEach((item: LibraryItem) => {
            map[item.id] = item;
          });
          setLibraryMap(map);
        }

        if (Array.isArray(petJson)) {
          const map: Record<string, Pet> = {};
          petJson.forEach((p: Pet) => {
            map[p.id] = p;
          });
          setPetMap(map);
        }
      } catch (err) {
        console.error("Failed to load static data:", err);
      } finally {
        setStaticLoading(false);
      }
    };

    fetchStatic();
  }, []);

  useEffect(() => {
    if (!activeId) return;

    const fetchCharacter = async () => {
      setCharLoading(true);
      setError(null);
      setCharacter(null);

      try {
        const charRes = await fetch(`/api/char/${activeId}`);

        if (!charRes.ok) {
          throw new Error("Failed to fetch character data");
        }

        const charJson = await charRes.json();
        const rawChar = charJson as RawCharacterResponse;
        const body = rawChar.parsed?.messages?.[0]?.body;

        if (!body || !body.character_data || !body.character_sets) {
          throw new Error("Character data is not available");
        }

        const skillIds = (body.character_sets.skills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        setCharacter({
          data: body.character_data,
          sets: body.character_sets,
          clan: body.clan ?? null,
          skillIds,
          petData: body.pet_data ?? null,
          points:
            body.character_points ?? body.character_data.character_points,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setCharLoading(false);
      }
    };

    fetchCharacter();
  }, [activeId]);

  const elementNames = useMemo(() => {
    if (!character) return [];
    const { character_element_1, character_element_2, character_element_3 } =
      character.data;
    const raw = [
      character_element_1,
      character_element_2,
      character_element_3,
    ].filter((v) => v !== null && v !== undefined && v !== 0);
    return raw
      .map((v) => ELEMENT_MAP[v as number] ?? String(v))
      .filter(Boolean);
  }, [character]);

  const weapon = character?.sets.weapon
    ? libraryMap[character.sets.weapon]
    : undefined;
  const backItem = character?.sets.back_item
    ? libraryMap[character.sets.back_item]
    : undefined;
  const clothing = character?.sets.clothing
    ? libraryMap[character.sets.clothing]
    : undefined;
  const hairstyle = character?.sets.hairstyle
    ? libraryMap[character.sets.hairstyle]
    : undefined;
  const pet =
    character?.sets.pet && character.sets.pet !== "null"
      ? petMap[character.sets.pet]
      : null;

  const bannerUrl = normalizeBannerUrl(character?.clan?.banner);

  const petData = character?.petData || null;
  const hasPetData = !!(petData && Object.keys(petData).length > 0);
  const petNameFromData = hasPetData ? petData!.pet_name : undefined;

  const classSkill = character
    ? skillsMap[character.data.character_class]
    : undefined;
  const classLabel = classSkill
    ? classSkill.name
    : character?.data.character_class;

  const talents = character
    ? [
        character.data.character_talent_1,
        character.data.character_talent_2,
        character.data.character_talent_3,
      ].filter((value) => value && value !== "null")
    : [];

  const senjutsu = character?.data.character_senjutsu;

  const attributePoints: CharacterPoints | undefined =
    character?.points ?? character?.data.character_points;

  const ruffleInventory = useMemo(() => {
    if (!character) return null;
    const sets = character.sets;
    return {
      weaponId: sets.weapon || null,
      backId: sets.back_item || null,
      setId: sets.clothing || null,
      hairId: sets.hairstyle || null,
      faceId: sets.face || null,
      hairColor: sets.hair_color || null,
      skinColor: sets.skin_color || null,
    };
  }, [character]);

  const loadRufflePreview = () => {
    if (!isPreviewOpen) {
      return;
    }

    if (!ruffleContainerRef.current) {
      setTimeout(() => {
        loadRufflePreview();
      }, 50);
      return;
    }

    if (!character) {
      setPreviewError("Character data not loaded");
      setIsPreviewLoading(false);
      setIsPreviewing(false);
      return;
    }

    setPreviewError(null);
    setIsPreviewLoading(true);

    const container = ruffleContainerRef.current;

    if (rufflePlayerRef.current) {
      try {
        rufflePlayerRef.current.remove();
      } catch (e) {}
      rufflePlayerRef.current = null;
    }

    container.innerHTML = "";

    if (typeof window === "undefined") {
      setPreviewError("Preview is only available in a browser");
      setIsPreviewLoading(false);
      setIsPreviewing(false);
      return;
    }

    const RufflePlayerGlobal = (window as any).RufflePlayer;

    if (!RufflePlayerGlobal || typeof RufflePlayerGlobal.newest !== "function") {
      setPreviewError("Preview engine is not ready. Try again in a moment.");
      setIsPreviewLoading(false);
      setIsPreviewing(false);
      return;
    }

    const inventory = ruffleInventory;
    if (!inventory) {
      setPreviewError("Character set data is missing");
      setIsPreviewLoading(false);
      setIsPreviewing(false);
      return;
    }

    try {
      const params = {
        weaponId: inventory.weaponId,
        backId: inventory.backId,
        setId: inventory.setId,
        hairId: inventory.hairId,
        faceId: inventory.faceId,
        hairColor: inventory.hairColor,
        skinColor: inventory.skinColor,
        petId: null,
        stopAnimation: true,
        cdn: "https://ns-assets.ninjasage.id/static/releases/cdn/assets/",
      };

      const ruffle = RufflePlayerGlobal.newest();
      const player = ruffle.createPlayer();

      player.config = {
        showSwfDownload: false,
        splashscreen: false,
        autoplay: "on",
        unmuteOverlay: "hidden",
        allowScriptAccess: true,
        wmode: "transparent",
        contextMenu: false,
        quality: "high",
        volume: 0,
      };

      player.style.width = "480px";
      player.style.height = "360px";
      container.appendChild(player);

      player.addEventListener("contextmenu", function (e: MouseEvent) {
        e.preventDefault();
        return false;
      });

      player.load({
        url: "/swf/StaticFullBody.swf",
        parameters: params,
      });

      rufflePlayerRef.current = player;
      setIsPreviewing(true);
    } catch (e) {
      console.error("Ruffle error:", e);
      setPreviewError("Failed to load character visual");
      setIsPreviewing(false);
    } finally {
      setIsPreviewLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (rufflePlayerRef.current) {
        try {
          rufflePlayerRef.current.remove();
        } catch (e) {}
        rufflePlayerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isPreviewOpen) {
      loadRufflePreview();
    } else if (rufflePlayerRef.current) {
      try {
        rufflePlayerRef.current.remove();
      } catch (e) {}
      rufflePlayerRef.current = null;
      if (ruffleContainerRef.current) {
        ruffleContainerRef.current.innerHTML = "";
      }
      setIsPreviewing(false);
      setPreviewError(null);
      setIsPreviewLoading(false);
    }
  }, [isPreviewOpen]);

  const handleSearch = () => {
    const trimmed = inputId.trim();
    if (!trimmed) return;
    setActiveId(trimmed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSearch();
    }
  };

  return (
    <>
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <User className="w-7 h-7 text-primary" />
              Character Lookup
            </h1>
            <p className="text-muted-foreground text-sm">
              Enter a character ID to load character, equipment, clan, and
              skills.
            </p>
          </div>

          <form
            className="flex w-full max-w-sm gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="number"
                min={1}
                placeholder="Character ID, e.g. 12"
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-9"
              />
            </div>
            <Button type="submit" disabled={!inputId.trim() || isLoading}>
              {isLoading ? "Loading..." : "Search"}
            </Button>
          </form>
        </div>

        {isLoading && (
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        )}

        {!isLoading && !character && !error && (
          <Card>
            <CardHeader>
              <CardTitle>How to use</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">
                Type a character ID in the box above and click Search to view
                character, clan banner, equipment, and skill icons.
              </p>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card>
            <CardHeader>
              <CardTitle className="text-destructive">Error</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-destructive text-sm">{error}</p>
            </CardContent>
          </Card>
        )}

        {character && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">
                    {character.data.character_name}
                  </h2>
                  <p className="text-muted-foreground">
                    ID {character.data.character_id} • Level{" "}
                    {character.data.character_level}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 items-center justify-end">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                  <Shield className="w-4 h-4" />
                  Class {classLabel}
                </span>
                {elementNames.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm">
                    <Zap className="w-4 h-4" />
                    Elements {elementNames.join(", ")}
                  </span>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!character}
                  onClick={() => setIsPreviewOpen(true)}
                >
                  Preview Character
                </Button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Equipment</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="text-sm text-muted-foreground">Weapon</div>
                    <div className="font-medium">
                      {weapon?.name ?? character.sets.weapon ?? "None"}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">
                      Back Item
                    </div>
                    <div className="font-medium">
                      {backItem?.name ?? character.sets.back_item ?? "None"}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">
                      Clothing
                    </div>
                    <div className="font-medium">
                      {clothing?.name ?? character.sets.clothing ?? "None"}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">
                      Hairstyle
                    </div>
                    <div className="font-medium">
                      {hairstyle?.name ?? character.sets.hairstyle ?? "None"}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Pet</div>
                    <div className="font-medium">
                      {hasPetData
                        ? petNameFromData || "None"
                        : pet?.name ??
                          (character.sets.pet && character.sets.pet !== "null"
                            ? character.sets.pet
                            : "None")}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Talents</div>
                    <div className="font-medium">
                      {talents.length > 0 ? talents.join(", ") : "None"}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">
                      Senjutsu
                    </div>
                    <div className="font-medium">
                      {senjutsu && senjutsu !== "null" ? senjutsu : "None"}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="text-sm text-muted-foreground">
                      Attribute Points
                    </div>
                    <div className="font-medium">
                      {attributePoints
                        ? `Wind ${attributePoints.atrrib_wind}, Lightning ${attributePoints.atrrib_lightning}, Fire ${attributePoints.atrrib_fire}, Earth ${attributePoints.atrrib_earth}, Water ${attributePoints.atrrib_water}, Free ${attributePoints.atrrib_free}`
                        : "None"}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Clan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {character.clan ? (
                    <>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">
                            {character.clan.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ID {character.clan.id}
                          </div>
                        </div>
                      </div>
                      {bannerUrl && (
                        <div className="mt-2 flex justify-center">
                          <img
                            src={bannerUrl}
                            alt={`${character.clan.name} banner`}
                            className="max-h-24 w-auto rounded-md border border-border"
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-muted-foreground">
                      No clan information
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <Sword className="w-5 h-5 text-primary" />
                    Equipped Skills
                  </CardTitle>
                  <div className="flex gap-1 text-xs">
                    <Button
                      type="button"
                      variant={showSkillNames ? "outline" : "default"}
                      size="sm"
                      className="h-7 px-2"
                      onClick={() => setShowSkillNames(false)}
                    >
                      Icon
                    </Button>
                    <Button
                      type="button"
                      variant={showSkillNames ? "default" : "outline"}
                      size="sm"
                      className="h-7 px-2"
                      onClick={() => setShowSkillNames(true)}
                    >
                      Name
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {character.skillIds.length === 0 ? (
                  <div className="text-muted-foreground text-sm">
                    No equipped skills found.
                  </div>
                ) : showSkillNames ? (
                  <div className="flex flex-wrap gap-2">
                    {character.skillIds.map((id) => {
                      const skill = skillsMap[id];
                      return (
                        <span
                          key={id}
                          className="rounded border border-border bg-muted/40 px-2 py-1 text-xs"
                        >
                          {skill?.name ?? id}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    {character.skillIds.map((id) => {
                      const skill = skillsMap[id];
                      const tooltipText = skill
                        ? `${skill.name}\n\nLevel ${skill.level}\nDamage: ${skill.damage}\nCP Cost: ${skill.cp_cost}\nCooldown: ${skill.cooldown}\n\n${skill.description}`
                        : id;

                      return (
                        <div
                          key={id}
                          className="group relative w-14 h-14 border border-border rounded-md overflow-hidden flex items-center justify-center bg-muted/40"
                        >
                          <img
                            src={getSkillIconUrl(id)}
                            alt={skill?.name ?? id}
                            title={tooltipText}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.style.display = "none";
                            }}
                          />
                          {skill && (
                            <div className="absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 group-hover:block">
                              <div className="min-w-[200px] max-w-xs rounded-lg border border-border bg-background/95 px-4 py-3 shadow-xl text-xs">
                                <div className="font-semibold text-foreground">
                                  {skill.name}
                                </div>
                                <div className="text-[11px] text-muted-foreground mb-1">
                                  (Skill)
                                </div>
                                <div className="text-[11px] mb-1">
                                  <span className="font-semibold">
                                    Level {skill.level}
                                  </span>
                                </div>
                                <div className="text-[11px] space-y-0.5 mb-1">
                                  <div>
                                    <span className="font-semibold text-red-500">
                                      Damage:{" "}
                                    </span>
                                    <span className="text-red-500">
                                      {skill.damage}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="font-semibold text-blue-500">
                                      CP Cost:{" "}
                                    </span>
                                    <span className="text-blue-500">
                                      {skill.cp_cost}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="font-semibold text-yellow-500">
                                      Cooldown:{" "}
                                    </span>
                                    <span className="text-yellow-500">
                                      {skill.cooldown}
                                    </span>
                                  </div>
                                </div>
                                {skill.description && (
                                  <div className="mt-2 text-[11px] text-foreground leading-snug">
                                    {skill.description}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-lg overflow-hidden">
          <DialogHeader className="pb-2">
            <DialogTitle>Character Preview</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 pt-1">
            {isPreviewLoading && (
              <div className="text-sm text-muted-foreground">
                Loading preview...
              </div>
            )}
            {previewError && (
              <div className="text-sm text-destructive">{previewError}</div>
            )}
            {!isPreviewLoading && !previewError && !isPreviewing && (
              <div className="text-sm text-muted-foreground">
                Preparing preview...
              </div>
            )}
            <div
              ref={ruffleContainerRef}
              className="flex items-start justify-center overflow-hidden border border-border rounded-md min-h-[320px] bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://cdn.jsdelivr.net/gh/klouat/sage@main/bg.png')",
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

