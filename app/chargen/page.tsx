"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Wand2, Shield } from "lucide-react";

interface LibraryItem {
  id: string;
  price_tokens: number;
  buyable: boolean;
  price_gold: number;
  level: number;
  damage: number;
  sell_price: number;
  type: string;
  premium: boolean;
  price_pvp: number;
  buyable_clan: boolean;
  description: string;
  name: string;
  attack_type: string;
  price_prestige: number;
  sellable: boolean;
}

type ItemType = "wpn" | "set" | "back" | "hair";

const FACE_ID = "face_01_0";
const CDN_BASE = "https://ns-assets.ninjasage.id/static/releases/cdn/assets/";

export default function CharacterGeneratorPage() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRuffleReady, setIsRuffleReady] = useState(false);

  const [weaponSearch, setWeaponSearch] = useState("");
  const [setSearch, setSetSearch] = useState("");
  const [backSearch, setBackSearch] = useState("");
  const [hairSearch, setHairSearch] = useState("");

  const [selectedWeaponId, setSelectedWeaponId] = useState<string | null>("wpn_01");
  const [selectedSetId, setSelectedSetId] = useState<string | null>("set_01_0");
  const [selectedBackId, setSelectedBackId] = useState<string | null>("back_01");
  const [selectedHairId, setSelectedHairId] = useState<string | null>("hair_01_0");

  const [previewError, setPreviewError] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const ruffleContainerRef = useRef<HTMLDivElement | null>(null);
  const rufflePlayerRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const existing = (window as any).RufflePlayer;
    if (existing && typeof existing.newest === "function") {
      setIsRuffleReady(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://unpkg.com/@ruffle-rs/ruffle@latest/ruffle.js";
    script.async = true;
    script.onload = () => {
      const global = (window as any).RufflePlayer;
      if (global && typeof global.newest === "function") {
        setIsRuffleReady(true);
      }
    };
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    const fetchLibrary = async () => {
      try {
        const response = await fetch("/api/library");
        if (!response.ok) {
          throw new Error("Failed to fetch library data");
        }
        const data = await response.json();
        setItems(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchLibrary();
  }, []);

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

  const getItemsByType = (type: ItemType) =>
    items.filter((item) => item.type === type);

  const weaponItems = useMemo(() => getItemsByType("wpn"), [items]);
  const setTypeItems = useMemo(() => getItemsByType("set"), [items]);
  const backItems = useMemo(() => getItemsByType("back"), [items]);
  const hairItems = useMemo(() => getItemsByType("hair"), [items]);

  const filterItems = (source: LibraryItem[], query: string) => {
    if (!query.trim()) {
      return source.slice(0, 10);
    }
    const lower = query.toLowerCase();
    return source
      .filter((item) => item.name.toLowerCase().includes(lower))
      .slice(0, 10);
  };

  const filteredWeaponItems = useMemo(
    () => filterItems(weaponItems, weaponSearch),
    [weaponItems, weaponSearch]
  );
  const filteredSetItems = useMemo(
    () => filterItems(setTypeItems, setSearch),
    [setTypeItems, setSearch]
  );
  const filteredBackItems = useMemo(
    () => filterItems(backItems, backSearch),
    [backItems, backSearch]
  );
  const filteredHairItems = useMemo(
    () => filterItems(hairItems, hairSearch),
    [hairItems, hairSearch]
  );

  const selectedWeapon = selectedWeaponId
    ? items.find((i) => i.id === selectedWeaponId) ?? null
    : null;
  const selectedSet = selectedSetId
    ? items.find((i) => i.id === selectedSetId) ?? null
    : null;
  const selectedBack = selectedBackId
    ? items.find((i) => i.id === selectedBackId) ?? null
    : null;
  const selectedHair = selectedHairId
    ? items.find((i) => i.id === selectedHairId) ?? null
    : null;

  const loadRufflePreview = () => {
    if (!ruffleContainerRef.current) {
      setTimeout(() => {
        loadRufflePreview();
      }, 50);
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

    if (typeof window === "undefined" || !isRuffleReady) {
      setIsPreviewLoading(false);
      return;
    }

    const RufflePlayerGlobal = (window as any).RufflePlayer;

    const inventory = {
      weaponId: selectedWeaponId,
      backId: selectedBackId,
      setId: selectedSetId,
      hairId: selectedHairId,
      faceId: FACE_ID,
      hairColor: "0|0",
      skinColor: "null|null",
    };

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
        cdn: CDN_BASE,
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

      player.style.width = "420px";
      player.style.height = "315px";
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
    } catch (e) {
      setPreviewError("Failed to load character preview");
    } finally {
      setIsPreviewLoading(false);
    }
  };

  useEffect(() => {
    if (!isRuffleReady) return;
    loadRufflePreview();
  }, [isRuffleReady, selectedWeaponId, selectedSetId, selectedBackId, selectedHairId]);

  const renderPicker = (
    label: string,
    typeLabel: string,
    search: string,
    setSearchValue: (value: string) => void,
    items: LibraryItem[],
    filteredItems: LibraryItem[],
    selected: LibraryItem | null,
    onSelect: (id: string) => void
  ) => {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            {label}
          </span>
          <span className="text-xs text-muted-foreground">{typeLabel}</span>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder={
              items.length === 0
                ? "Loading..."
                : `Search ${label.toLowerCase()}...`
            }
            className="pl-9"
            disabled={items.length === 0}
          />
          {search.trim() && filteredItems.length > 0 && (
            <div className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="flex w-full items-center justify-between px-3 py-2 text-sm hover:bg-muted"
                  onClick={() => {
                    onSelect(item.id);
                    setSearchValue("");
                  }}
                >
                  <span className="text-left break-words">{item.name}</span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    Lv {item.level}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="text-sm">
          <span className="text-muted-foreground">Selected: </span>
          <span className="font-medium">
            {selected ? selected.name : "None"}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Wand2 className="w-7 h-7 text-primary" />
            Character Generator
          </h1>
          <p className="text-muted-foreground text-sm">
            Pick a weapon, set, and back item to preview your character.
          </p>
        </div>
      </div>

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

      <div className="grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Equipment
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading items...</p>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {renderPicker(
                  "Weapon",
                  "Type: Weapon",
                  weaponSearch,
                  setWeaponSearch,
                  weaponItems,
                  filteredWeaponItems,
                  selectedWeapon,
                  (id) => setSelectedWeaponId(id)
                )}
                {renderPicker(
                  "Set",
                  "Type: Set",
                  setSearch,
                  setSetSearch,
                  setTypeItems,
                  filteredSetItems,
                  selectedSet,
                  (id) => setSelectedSetId(id)
                )}
                {renderPicker(
                  "Hair",
                  "Type: Hair",
                  hairSearch,
                  setHairSearch,
                  hairItems,
                  filteredHairItems,
                  selectedHair,
                  (id) => setSelectedHairId(id)
                )}
                {renderPicker(
                  "Back Item",
                  "Type: Back",
                  backSearch,
                  setBackSearch,
                  backItems,
                  filteredBackItems,
                  selectedBack,
                  (id) => setSelectedBackId(id)
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Preview</span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => loadRufflePreview()}
              >
                Reload
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-4">
              <div className="w-full flex justify-center">
                <div
                  className="relative w-[600px] h-[380px] border border-border rounded-lg bg-black/40"
                  style={{
                    backgroundImage:
                      "url('https://cdn.jsdelivr.net/gh/klouat/sage@main/bg.png')",
                    backgroundSize: "cover",
                    backgroundPosition: "center bottom",
                    backgroundRepeat: "no-repeat",
                  }}
                >
                  <div
                    ref={ruffleContainerRef}
                    suppressHydrationWarning
                    className="absolute inset-0 flex items-center justify-center"
                  />
                </div>
              </div>
              {isPreviewLoading && (
                <div className="text-sm text-muted-foreground">
                  Loading preview...
                </div>
              )}
              {previewError && (
                <div className="text-sm text-destructive">{previewError}</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}