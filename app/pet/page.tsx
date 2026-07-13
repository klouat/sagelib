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
import {
  Cat, // Using Cat icon for Pets
  Heart,
  Zap,
  Wind,
  Crosshair,
  Search,
  ChevronUp,
  ChevronDown,
  TrendingUp,
  Sword,
  Clock,
  Shield,
  Activity,
} from "lucide-react";

// --- Interfaces based on your JSON structure ---

interface PetEffect {
  effect: string;
  type: string;
  target: string;
  is_passive: boolean;
  amount?: number;
  duration?: number;
  calc_type?: string;
  chance?: number;
  reduce_type?: string;
}

interface PetAttack {
  level: number;
  name: string;
  description: string;
  cooldown: number;
  animation: string;
  posType: string;
  dmg: number;
  effects: PetEffect[];
  anims: {
    hit: number[];
  };
}

interface Pet {
  id: string;
  level: number;
  name: string;
  hp: number;
  cp: number;
  dodge: number;
  critical: number;
  purify: number;
  accuracy: number;
  agility: number;
  description: string;
  size_x: number;
  size_y: number;
  emblem: boolean;
  attacks: PetAttack[];
}

export default function PetsPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const itemsPerPage = 9;

  useEffect(() => {
    const fetchPets = async () => {
      try {
        const response = await fetch('/api/pet'); // Assuming you have this endpoint
        if (!response.ok) {
          throw new Error('Failed to fetch pets');
        }
        const data = await response.json();
        setPets(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchPets();
  }, []);

  // --- Image URL Helpers ---
  const getPetIconUrl = (id: string) => 
    `https://cdn.jsdelivr.net/gh/klouat/sage@main/pets/${id}/icon.png`;

  const getPetPreviewUrl = (id: string) => 
    `https://cdn.jsdelivr.net/gh/klouat/sage@main/pets/${id}/PetStaticFullBody.png`;

  const getAttackIconUrl = (petId: string, animation: string) => 
    `https://cdn.jsdelivr.net/gh/klouat/sage@main/pets/${petId}/${animation}.png`;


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
          <div className="flex gap-2">
            <div className="h-10 w-48 bg-muted rounded animate-pulse"></div>
            <div className="h-10 w-20 bg-muted rounded animate-pulse"></div>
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
  const filteredPets = pets.filter(pet => 
    pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pet.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort
  const sortedPets = [...filteredPets].sort((a, b) => {
    const aValue = a[sortBy as keyof Pet];
    const bValue = b[sortBy as keyof Pet];

    if (aValue === undefined && bValue === undefined) return 0;
    if (aValue === undefined) return 1;
    if (bValue === undefined) return -1;

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sortedPets.length / itemsPerPage));
  const currentPets = sortedPets.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-foreground flex items-center gap-2">
        <Cat className="w-8 h-8 text-primary" />
        Pets
      </h1>

      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center">
        {/* Search Bar */}
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search pets..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 border rounded-md bg-background text-foreground border-input focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Controls Group */}
        <div className="flex flex-wrap gap-2">
          <div className="w-full sm:w-40">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="level">Level</SelectItem>
                <SelectItem value="agility">Agility</SelectItem>
                <SelectItem value="hp">HP</SelectItem>
                <SelectItem value="cp">CP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Button
              variant="outline"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="flex items-center gap-2"
            >
              {sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {currentPets.map((pet) => (
          <div
            key={pet.id}
            className="transition-transform hover:scale-[1.03] duration-200"
          >
            <Card
              className="cursor-pointer border-border hover:border-primary/50 transition-colors h-full"
              onClick={() => {
                setSelectedPet(pet);
                setIsModalOpen(true);
              }}
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex justify-between items-center gap-2">
                  
                  {/* Left Side: Icon + Name */}
                  <div className="flex items-center gap-2 min-w-0">
                    <Cat className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="line-clamp-1">{pet.name}</span>
                  </div>
                  
                  {/* Right Side: Level + Image Box */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded flex items-center gap-1 whitespace-nowrap">
                      <TrendingUp className="w-3 h-3" />
                      Lvl {pet.level}
                    </span>

                    <div className="border border-border rounded-md overflow-hidden w-12 h-12 flex-shrink-0 flex items-center justify-center">
                      <img 
                        src={getPetIconUrl(pet.id)} 
                        alt={pet.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'; 
                        }}
                      />
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-muted-foreground text-sm line-clamp-2 min-h-[40px]">{pet.description}</p>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm pt-2">
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold text-foreground">HP:</span>{" "}
                      <span className="text-muted-foreground">{pet.hp}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Zap className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold text-foreground">CP:</span>{" "}
                      <span className="text-muted-foreground">{pet.cp}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wind className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold text-foreground">Agility:</span>{" "}
                      <span className="text-muted-foreground">{pet.agility}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Crosshair className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold text-foreground">Crit:</span>{" "}
                      <span className="text-muted-foreground">{pet.critical}%</span>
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
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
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
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="min-w-[100px]"
        >
          Next
        </Button>
      </div>
      
      <div className="mt-4 text-center text-muted-foreground">
        Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredPets.length)} of {filteredPets.length} pets
      </div>

      {/* MODAL */}
      <Dialog open={isModalOpen} onOpenChange={(open) => { setIsModalOpen(open); if (!open) setSelectedPet(null); }}>
        <DialogContent className="max-w-3xl p-0">
          {selectedPet && (
            <>
              <DialogHeader className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
                <DialogTitle className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Cat className="w-5 h-5 text-primary" />
                    <span>{selectedPet.name}</span>
                  </div>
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
                
                {/* === MODAL PET PREVIEW (Full Body) === */}
                <div className="flex justify-center w-full bg-muted/20 border border-border rounded-lg p-4">
                    <img 
                        src={getPetPreviewUrl(selectedPet.id)} 
                        alt={selectedPet.name}
                        className="max-h-[250px] w-auto object-contain drop-shadow-md"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                        }}
                    />
                </div>

                <div className="flex items-center justify-between">
                     <span className="text-sm bg-primary/10 text-primary px-3 py-1 rounded font-semibold">
                        Level {selectedPet.level}
                    </span>
                     {selectedPet.description && (
                        <p className="text-muted-foreground text-sm text-right max-w-[70%]">{selectedPet.description}</p>
                     )}
                </div>

                {/* Pet Stats */}
                <section>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Activity className="w-4 h-4" /> Pet Stats
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">HP</span>
                            <span className="font-bold">{selectedPet.hp}</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">CP</span>
                            <span className="font-bold">{selectedPet.cp}</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Agility</span>
                            <span className="font-bold">{selectedPet.agility}</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Dodge</span>
                            <span className="font-bold">{selectedPet.dodge}%</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Critical</span>
                            <span className="font-bold">{selectedPet.critical}%</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Accuracy</span>
                            <span className="font-bold">{selectedPet.accuracy}%</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Purify</span>
                            <span className="font-bold">{selectedPet.purify}%</span>
                        </div>
                    </div>
                </section>

                {/* Pet Attacks */}
                <section>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Sword className="w-4 h-4" /> Pet Attacks
                  </h3>
                  
                  {selectedPet.attacks && selectedPet.attacks.length > 0 ? (
                    <div className="space-y-3">
                        {selectedPet.attacks.map((attack, index) => (
                            <div key={index} className="rounded border border-border p-3 text-sm bg-muted/10">
                                <div className="flex justify-between items-start mb-2 pb-2 border-b border-border/50">
                                    <div className="flex items-center gap-2">
                                        {/* Attack Icon Preview */}
                                        <div className="border border-border rounded-md overflow-hidden bg-background w-10 h-10 flex-shrink-0 flex items-center justify-center">
                                            <img 
                                                src={getAttackIconUrl(selectedPet.id, attack.animation)} 
                                                alt={attack.name}
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).style.display = 'none'; 
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <div className="font-bold text-foreground">{attack.name}</div>
                                            <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                                                Lvl {attack.level}
                                            </span>
                                        </div>
                                    </div>
                                    <span className="flex items-center gap-1 text-muted-foreground text-xs">
                                        <Clock className="w-3 h-3" /> {attack.cooldown}s
                                    </span>
                                </div>
                                
                                <p className="text-muted-foreground text-sm mb-2 italic">
                                    {attack.description}
                                </p>

                                <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-2">
                                    <div><span className="font-semibold text-muted-foreground">Damage:</span> {attack.dmg}x</div>
                                    <div><span className="font-semibold text-muted-foreground">Type:</span> {attack.posType}</div>
                                </div>

                                {/* Attack Effects */}
                                {attack.effects && attack.effects.length > 0 && (
                                    <div className="mt-2 bg-background/50 p-2 rounded border border-border/50">
                                        <span className="text-xs font-semibold text-muted-foreground block mb-1">Effects:</span>
                                        <div className="space-y-2">
                                            {attack.effects.map((effect, effIdx) => (
                                                <div key={effIdx} className="text-xs grid grid-cols-2 gap-1">
                                                    <div className="col-span-2 font-medium text-primary">{effect.effect}</div>
                                                    <div>Target: {effect.target}</div>
                                                    <div>Type: {effect.type}</div>
                                                    {effect.amount !== undefined && (
                                                        <div>Amount: {effect.amount}{effect.calc_type === 'percent' ? '%' : ''}</div>
                                                    )}
                                                    {effect.duration !== undefined && (
                                                        <div>Duration: {effect.duration}</div>
                                                    )}
                                                    {effect.chance !== undefined && (
                                                        <div>Chance: {effect.chance}%</div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground italic">No attacks found.</div>
                  )}
                </section>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}