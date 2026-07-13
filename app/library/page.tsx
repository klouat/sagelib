'use client';

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
// Added Lucide icons to match Skills page
import {
  Sword,
  Shield,
  TrendingUp,
  Coins,
  Star,
  Package,
  Search,
} from "lucide-react";

interface LibraryItem {
  id: string;
  price_tokens: number;
  buyable: boolean;
  price_gold: number;
  level: number;
  damage: number;
  sell_price: number;
  type: string;                 // "back" | "wpn" | "accessory" | "set" | etc.
  premium: boolean;
  price_pvp: number;
  buyable_clan: boolean;
  description: string;
  name: string;
  attack_type: string;
  price_prestige: number;
  sellable: boolean;
}

interface Effect {
  passive: boolean;
  type: string;        // Buff/Debuff/etc
  target: string;      // self/enemy/etc
  effect: string;      // internal key
  effect_name: string; // human name
  duration: number;    // often 0 for passive
  calc_type: string;   // "percent" | "number"
  amount: number;
  chance: number;
}
interface EffectEntry {
  id: string;
  effects: Effect[];
}

type EffectType = 'back' | 'wpn' | 'accessory';

const getTypeDisplayName = (type: string): string => {
  switch (type) {
    case 'set': return 'Set';
    case 'wpn': return 'Weapon';
    case 'hair': return 'Hair';
    case 'back': return 'Back Item';
    case 'item': return 'Material';
    case 'accessory': return 'Accessory';
    case 'essential': return 'Essential';
    default: return type || 'Unknown';
  }
};

// Map item type -> API endpoint
const EFFECT_ENDPOINT: Record<EffectType, string> = {
  back: '/api/back_item-effect',
  wpn: '/api/weapon-effect',
  accessory: '/api/accessory-effect',
};

export default function LibraryPage() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<LibraryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Generic effects cache keyed by `${type}:${id}`
  const [effectsCache, setEffectsCache] = useState<Record<string, Effect[]>>({});
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [effectsError, setEffectsError] = useState<string | null>(null);

  const itemsPerPage = 9;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/library');
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        setItems(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /** Create cache key */
  const k = (type: EffectType, id: string) => `${type}:${id}`;

  /** Load effects for a given (type,id); supports array or map responses. */
  const loadEffects = async (type: EffectType, id: string) => {
    const key = k(type, id);
    if (effectsCache[key]) return;

    setLoadingKey(key);
    setEffectsError(null);

    try {
      const endpoint = EFFECT_ENDPOINT[type];
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`Failed to fetch ${type} effects`);

      const payload: EffectEntry[] | Record<string, Effect[]> = await res.json();

      let match: EffectEntry | null = null;
      if (Array.isArray(payload)) {
        match = payload.find((e) => e.id === id) ?? null;
      } else {
        if (payload[id]) {
          match = { id, effects: payload[id] };
        }
      }

      setEffectsCache((prev) => ({
        ...prev,
        [key]: match?.effects ?? [],
      }));
    } catch (err) {
      setEffectsError(err instanceof Error ? err.message : 'Failed to load effects');
    } finally {
      setLoadingKey(null);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="h-8 w-32 bg-muted rounded animate-pulse"></div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 max-w-md">
            <div className="h-10 w-full bg-muted rounded animate-pulse"></div>
          </div>
          <div className="w-full sm:w-48">
            <div className="h-10 w-full bg-muted rounded animate-pulse"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-muted rounded w-full"></div>
                  <div className="h-4 bg-muted rounded w-5/6"></div>
                  <div className="grid grid-cols-2 gap-2">
                    {[...Array(4)].map((_, j) => (
                      <div key={j} className="h-4 bg-muted rounded w-full"></div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg">
          <p className="font-medium">Error: {error}</p>
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="mt-2 border-destructive/20 hover:bg-destructive/20 text-destructive"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  // Filter
  const filteredItems = items.filter((item) => {
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q) ||
      getTypeDisplayName(item.type).toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  const sortedItems = filteredItems; 
  const totalPages = Math.ceil(sortedItems.length / itemsPerPage);
  const currentItems = sortedItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Render a generic Effects section for the selected item & type
  const EffectsSection = ({ type }: { type: EffectType }) => {
    if (!selectedItem || selectedItem.type !== type) return null;

    const key = k(type, selectedItem.id);
    const list = effectsCache[key] ?? null;
    const isLoading = loadingKey === key;

    const heading =
      type === 'back' ? 'Back Item Effects'
      : type === 'wpn' ? 'Weapon Effects'
      : 'Accessory Effects';

    return (
      <section>
        <h3 className="font-semibold mb-2">{heading}</h3>

        {isLoading && (
          <div className="text-sm text-muted-foreground">Loading effects…</div>
        )}

        {!isLoading && effectsError && !list && (
          <div className="text-sm text-destructive">{effectsError}</div>
        )}

        {!isLoading && (
          <>
            {list && list.length > 0 ? (
              <ul className="space-y-2">
                {list.map((ef, idx) => (
                  <li key={idx} className="rounded border border-border p-3 text-sm">
                    <div className="font-medium">{ef.effect_name}</div>
                    <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1">
                      <div><span className="font-semibold">Type:</span> {ef.type}</div>
                      <div><span className="font-semibold">Target:</span> {ef.target}</div>
                      <div><span className="font-semibold">Passive:</span> {ef.passive ? 'Yes' : 'No'}</div>
                      <div><span className="font-semibold">Chance:</span> {ef.chance}%</div>
                      <div><span className="font-semibold">Calc:</span> {ef.calc_type}</div>
                      <div>
                        <span className="font-semibold">Amount:</span> {ef.amount}{ef.calc_type === 'percent' ? '%' : ''}
                      </div>
                      <div className="col-span-2"><span className="font-semibold">Key:</span> {ef.effect}</div>
                      <div className="col-span-2"><span className="font-semibold">Duration:</span> {ef.duration}</div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-sm text-muted-foreground">No effects found for this item.</div>
            )}
          </>
        )}
      </section>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-foreground flex items-center gap-2">
         {/* Using Package or Sword as a generic header icon */}
         <Package className="w-8 h-8 text-primary" />
         Library
      </h1>

      {/* Toolbar */}
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center">
        <div className="flex-1 max-w-md relative">
           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 border rounded-md bg-background text-foreground border-input focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="w-full sm:w-48">
            <Select
              value={typeFilter}
              onValueChange={(value) => {
                setTypeFilter(value);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="set">Set</SelectItem>
                <SelectItem value="wpn">Weapon</SelectItem>
                <SelectItem value="hair">Hair</SelectItem>
                <SelectItem value="back">Back Item</SelectItem>
                <SelectItem value="item">Material</SelectItem>
                <SelectItem value="accessory">Accessory</SelectItem>
                <SelectItem value="essential">Essential</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {currentItems.map((item) => (
          <div
            key={item.id}
            className="transition-transform hover:scale-[1.03] duration-200"
          >
            <Card
              className="cursor-pointer border-border hover:border-primary/50 transition-colors h-full"
              onClick={async () => {
                setSelectedItem(item);
                setIsModalOpen(true);
                // If the clicked item has effects, load them
                if (item.type === 'back' || item.type === 'wpn' || item.type === 'accessory') {
                  await loadEffects(item.type as EffectType, item.id);
                }
              }}
            >
              <CardHeader className="pb-2">
                {/* Changed items-start to items-center for better alignment with the big icon */}
                <CardTitle className="flex justify-between items-center gap-2">
                  
                  {/* Left Side: Icon + Name */}
                  <div className="flex items-center gap-2 min-w-0">
                    {item.type === 'wpn' ? (
                        <Sword className="w-5 h-5 text-primary flex-shrink-0" />
                    ) : (
                        <Package className="w-5 h-5 text-primary flex-shrink-0" />
                    )}
                    <span className="line-clamp-1">{item.name}</span>
                  </div>
                  
                  {/* Right Side: Level + Image Box */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded flex items-center gap-1 whitespace-nowrap">
                      <TrendingUp className="w-3 h-3" />
                      Lvl {item.level}
                    </span>

                    {/* === ICON PREVIEW (Only for Weapons) === */}
                    {item.type === 'wpn' && (
                        <div className="border border-border rounded-md overflow-hidden bg-muted w-14 h-14 flex-shrink-0 flex items-center justify-center p-1">
                        <img 
                            src={`https://cdn.jsdelivr.net/gh/klouat/sage@main/weapons/${item.id}_icon.webp`} 
                            alt={item.name}
                            className="w-full h-full object-contain"
                            loading="lazy"
                            onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none'; 
                            }}
                        />
                        </div>
                    )}
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-muted-foreground text-sm line-clamp-2 min-h-[40px]">
                    {item.description}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {/* Type */}
                    <div className="flex items-center gap-1">
                        <Shield className="w-3 h-3 text-muted-foreground" />
                        <span className="font-semibold text-foreground">Type:</span>
                        <span className="text-muted-foreground">{getTypeDisplayName(item.type)}</span>
                    </div>

                    {/* Damage (Conditional) */}
                    {item.damage > 0 && (
                        <div className="flex items-center gap-1">
                            <Sword className="w-3 h-3 text-muted-foreground" />
                            <span className="font-semibold text-foreground">Dmg:</span>
                            <span className="text-muted-foreground">{item.damage}</span>
                        </div>
                    )}

                    {/* Sell Price */}
                    <div className="flex items-center gap-1">
                        <Coins className="w-3 h-3 text-muted-foreground" />
                        <span className="font-semibold text-foreground">Sell:</span>
                        <span className="text-muted-foreground">{item.sell_price}</span>
                    </div>

                    {/* Prestige Price (Conditional) */}
                      {item.price_prestige > 0 && (
                        <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-muted-foreground" />
                            <span className="font-semibold text-foreground">Prest:</span>
                            <span className="text-muted-foreground">{item.price_prestige}</span>
                        </div>
                    )}
                  </div>

                  {/* Footer Row */}
                  <div className="mt-4 flex justify-between items-center">
                    <div className="flex items-center gap-1 text-sm">
                      <Coins className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold">Price:</span>
                      {item.price_gold > 0 
                        ? `${item.price_gold} G` 
                        : item.price_tokens > 0 
                            ? `${item.price_tokens} T` 
                            : item.price_pvp > 0
                                ? `${item.price_pvp} P`
                                : "Free"}
                    </div>
                    <div className={`px-2 py-1 rounded flex items-center gap-1 text-xs ${item.premium ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                      {item.premium ? <Star className="w-3 h-3" /> : null}
                      {item.premium ? 'Premium' : 'Standard'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button
          variant="outline"
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className="min-w-[100px]"
        >
          Previous
        </Button>

        <div className="flex flex-wrap justify-center gap-2 max-w-[500px]">
          {totalPages <= 7 ? (
            [...Array(totalPages)].map((_, i) => (
              <Button
                key={i + 1}
                variant={currentPage === i + 1 ? "default" : "outline"}
                onClick={() => setCurrentPage(i + 1)}
                className="w-10 h-10 p-0"
              >
                {i + 1}
              </Button>
            ))
          ) : (
            <>
              <Button
                variant={currentPage === 1 ? "default" : "outline"}
                onClick={() => setCurrentPage(1)}
                className="w-10 h-10 p-0"
              >
                1
              </Button>

              {currentPage > 3 && <span className="flex items-center">...</span>}

              {[...Array(3)]
                .map((_, i) => Math.max(2, currentPage - 1) + i)
                .filter((pageNum) => pageNum < totalPages)
                .map((pageNum) => (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    onClick={() => setCurrentPage(pageNum)}
                    className="w-10 h-10 p-0"
                  >
                    {pageNum}
                  </Button>
                ))}

              {currentPage < totalPages - 2 && (
                <span className="flex items-center">...</span>
              )}

              <Button
                variant={currentPage === totalPages ? "default" : "outline"}
                onClick={() => setCurrentPage(totalPages)}
                className="w-10 h-10 p-0"
              >
                {totalPages}
              </Button>
            </>
          )}
        </div>

        <Button
          variant="outline"
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          disabled={currentPage === totalPages}
          className="min-w-[100px]"
        >
          Next
        </Button>
      </div>

      <div className="mt-4 text-center text-muted-foreground">
        Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
        {Math.min(currentPage * itemsPerPage, filteredItems.length)} of{" "}
        {filteredItems.length} items
      </div>

      {/* Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-3xl p-0">
          {selectedItem && (
            <>
              <DialogHeader className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
                <DialogTitle className="flex justify-between items-center">
                  <span>{selectedItem.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsModalOpen(false)}
                    className="h-8 w-8 p-0"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                    <span className="sr-only">Close</span>
                  </Button>
                </DialogTitle>
              </DialogHeader>

              <div className="max-h-[80vh] overflow-y-auto px-6 py-5 space-y-6">
                
                {/* === MODAL WEAPON PREVIEW === */}
                {selectedItem.type === 'wpn' && (
                  <div className="flex justify-center w-full bg-muted/20 border border-border rounded-lg p-4">
                    <img 
                      src={`https://cdn.jsdelivr.net/gh/klouat/sage@main/weapons/${selectedItem.id}_weapon.webp`}
                      alt={selectedItem.name}
                      className="max-h-[250px] w-auto object-contain drop-shadow-md"
                    />
                  </div>
                )}

                {/* Item Details */}
                <section>
                  <h3 className="font-semibold mb-2">Item Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div><span className="font-medium">Type:</span> {getTypeDisplayName(selectedItem.type)}</div>
                    <div><span className="font-medium">Damage:</span> {selectedItem.damage}</div>
                    <div><span className="font-medium">Level:</span> {selectedItem.level}</div>
                    <div><span className="font-medium">Price Prestige:</span> {selectedItem.price_prestige}</div>
                    <div><span className="font-medium">Sell Price:</span> {selectedItem.sell_price}</div>
                  </div>
                </section>

                {/* Description */}
                <section>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground">{selectedItem.description}</p>
                </section>

                {/* Purchase Information */}
                <section>
                  <h3 className="font-semibold mb-2">Purchase Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div><span className="font-medium">Buyable:</span> {selectedItem.buyable ? "Yes" : "No"}</div>
                    <div><span className="font-medium">Sellable:</span> {selectedItem.sellable ? "Yes" : "No"}</div>
                    <div><span className="font-medium">Premium:</span> {selectedItem.premium ? "Yes" : "No"}</div>
                    <div><span className="font-medium">Clan Buyable:</span> {selectedItem.buyable_clan ? "Yes" : "No"}</div>
                    <div><span className="font-medium">Price (Gold):</span> {selectedItem.price_gold}</div>
                    <div><span className="font-medium">Price (Tokens):</span> {selectedItem.price_tokens}</div>
                    <div><span className="font-medium">Price (PVP):</span> {selectedItem.price_pvp}</div>
                  </div>
                </section>

                {/* Effects sections */}
                <EffectsSection type="back" />
                <EffectsSection type="wpn" />
                <EffectsSection type="accessory" />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}