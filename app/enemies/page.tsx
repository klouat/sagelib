'use client';

import { useEffect, useState, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Ghost,
  Search,
  Heart,
  Zap,
  Wind,
  Crosshair,
  Activity,
  TrendingUp,
  Sword,
  Clock,
  Calculator,
  ShieldAlert,
  Flame,
  Droplets
} from "lucide-react";

// --- Interfaces ---

interface EnemyEffect {
  passive: boolean;
  type: string;
  target: string;
  effect: string;
  calc_type?: string;
  duration: number;
  amount?: number;
  multi_hit?: boolean;
}

interface EnemyAttack {
  cooldown: number;
  animation: string;
  posType: string;
  dmg: number;
  multi_hit: boolean;
  is_self_skill?: boolean;
  effects: EnemyEffect[];
  anims: {
    hit: number[];
    finish: number;
  };
}

interface Enemy {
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
  reactive: number;
  combustion: number;
  description: string;
  calculation: number;
  calculation_agility: number;
  size_x: number;
  size_y: number;
  attacks: EnemyAttack[];
  anims: {
    standby: number;
    dodge: number;
    attacked: number;
    dead: number;
  };
}

// --- Configuration for Specific Enemy Calculations ---

const SPECIFIC_SCALING: Record<string, { base: number; a: number; b: number; agiBase: number }> = {
  ene_81:  { base: 20000, a: 40, b: 3,   agiBase: 50 },
  ene_82:  { base: 21000, a: 50, b: 3,   agiBase: 60 },
  ene_83:  { base: 22000, a: 60, b: 3.5, agiBase: 70 },
  ene_84:  { base: 23000, a: 60, b: 3,   agiBase: 70 },
  ene_85:  { base: 24000, a: 50, b: 3,   agiBase: 60 },
  ene_86:  { base: 25000, a: 60, b: 4,   agiBase: 70 },
  ene_106: { base: 26000, a: 70, b: 4,   agiBase: 80 },
  ene_120: { base: 27000, a: 75, b: 4.5, agiBase: 85 },
  ene_155: { base: 28000, a: 80, b: 5,   agiBase: 90 },
};

export default function EnemiesPage() {
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [selectedEnemy, setSelectedEnemy] = useState<Enemy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Main list states
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Calculator states
  const [isCalcModalOpen, setIsCalcModalOpen] = useState(false);
  const [charLevel, setCharLevel] = useState<number>(90); // Renamed for clarity
  const [calcSearchQuery, setCalcSearchQuery] = useState('');
  const [selectedCalcEnemyId, setSelectedCalcEnemyId] = useState<string>('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const itemsPerPage = 9;
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchEnemies = async () => {
      try {
        const response = await fetch('/api/enemies');
        if (!response.ok) {
          throw new Error('Failed to fetch enemies');
        }
        const data = await response.json();
        setEnemies(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchEnemies();
  }, []);

  // Click outside listener to close suggestion box
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getImageUrl = (id: string) => `https://cdn.jsdelivr.net/gh/klouat/sage@main/enemies/${id}.webp`;

  // --- Calculator Logic ---
  
  const calculateStats = (enemy: Enemy | undefined, charLvlInput: number) => {
    // Default zero stats if no enemy selected
    const defaults = { 
        hp: 0, cp: 0, agility: 0, 
        dodge: 0, critical: 0, purify: 0, 
        accuracy: 0, reactive: 0, combustion: 0 
    };

    if (!enemy) return defaults;

    const baseStats = {
        dodge: enemy.dodge,
        critical: enemy.critical,
        purify: enemy.purify,
        accuracy: enemy.accuracy,
        reactive: enemy.reactive,
        combustion: enemy.combustion
    };

    // --- PRIORITY 1: Generic "Calculation" Field ---
    // These scale with the CHARACTER LEVEL (Input)
    if (enemy.calculation && enemy.calculation > 0) {
      return {
        ...baseStats,
        hp: charLvlInput * enemy.calculation,
        cp: charLvlInput * enemy.calculation,
        agility: 10 + charLvlInput + (enemy.calculation_agility || 0)
      };
    }

    // --- PRIORITY 2: Specific Scaling (Hardcoded IDs) ---
    // These typically scale with Character Level in most games, 
    // unless specified otherwise. We use charLvlInput here as per initial context.
    const spec = SPECIFIC_SCALING[enemy.id];
    if (spec) {
      const hpCp = spec.base + (charLvlInput - 1) * (spec.a + (spec.b * charLvlInput));
      const agility = spec.agiBase + ((spec.b * charLvlInput) / 20);

      return {
        ...baseStats,
        hp: Math.floor(hpCp),
        cp: Math.floor(hpCp),
        agility: Math.floor(agility)
      };
    }

    // --- PRIORITY 3: Mission Scaling (HP=0, Agi=8) ---
    // This scales using the ENEMY'S OWN LEVEL (enemy.level), NOT Character Level.
    // Formula: 30 + (MonsterLevel * 30)
    if (enemy.hp === 0 && enemy.agility === 8) {
        const missionLvl = enemy.level; // Using internal JSON level data
        const missionVal = 30 + (missionLvl * 30);
        return {
            ...baseStats,
            hp: missionVal,
            cp: missionVal,
            agility: 11 + missionLvl
        };
    }

    // --- PRIORITY 4: Default / Raw Stats ---
    return {
      ...baseStats,
      hp: enemy.hp,
      cp: enemy.cp,
      agility: enemy.agility
    };
  };

  const calculatedStats = useMemo(() => {
    const enemy = enemies.find(e => e.id === selectedCalcEnemyId);
    return calculateStats(enemy, charLevel);
  }, [selectedCalcEnemyId, charLevel, enemies]);

  // Limit suggestions to max 3
  const calcFilteredEnemies = useMemo(() => {
    if (!calcSearchQuery) return enemies.slice(0, 3);
    return enemies.filter(e => 
      e.name.toLowerCase().includes(calcSearchQuery.toLowerCase())
    ).slice(0, 3);
  }, [enemies, calcSearchQuery]);

  const HighlightText = ({ text, highlight }: { text: string; highlight: string }) => {
    if (!highlight.trim()) {
      return <span>{text}</span>;
    }
    const regex = new RegExp(`(${highlight})`, 'gi');
    const parts = text.split(regex);
    return (
      <span>
        {parts.map((part, i) => 
          regex.test(part) ? <span key={i} className="text-primary font-bold">{part}</span> : <span key={i}>{part}</span>
        )}
      </span>
    );
  };

  // --- Main Render Logic ---

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8"><div className="h-8 w-32 bg-muted rounded animate-pulse"></div></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader><div className="h-6 bg-muted rounded w-3/4"></div></CardHeader>
              <CardContent><div className="h-32 bg-muted rounded w-full"></div></CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) return <div className="p-8 text-destructive">Error: {error}</div>;

  const filteredEnemies = enemies.filter(enemy => 
    enemy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    enemy.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedEnemies = [...filteredEnemies].sort((a, b) => {
    const aValue = a[sortBy as keyof Enemy];
    const bValue = b[sortBy as keyof Enemy];
    if (typeof aValue === 'string' && typeof bValue === 'string') return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
    if (typeof aValue === 'number' && typeof bValue === 'number') return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    return 0;
  });

  const totalPages = Math.ceil(sortedEnemies.length / itemsPerPage);
  const currentEnemies = sortedEnemies.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-foreground flex items-center gap-2">
          <Ghost className="w-8 h-8 text-primary" />
          Enemies
      </h1>
      
      {/* Toolbar */}
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center">
        <div className="flex-1 max-w-md relative">
           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search enemies..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 border rounded-md bg-background text-foreground border-input focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex flex-wrap gap-2">
           <Button 
            variant="secondary" 
            className="gap-2"
            onClick={() => {
                setCharLevel(90); 
                setCalcSearchQuery('');
                setSelectedCalcEnemyId('');
                setIsCalcModalOpen(true);
            }}
           >
             <Calculator className="w-4 h-4" />
             Monster Stats
           </Button>

          <div className="w-full sm:w-48">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="level">Level</SelectItem>
                <SelectItem value="hp">HP</SelectItem>
                <SelectItem value="cp">CP</SelectItem>
                <SelectItem value="dodge">Dodge</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="w-12"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {currentEnemies.map((enemy) => (
          <div key={enemy.id} className="transition-transform hover:scale-[1.03] duration-200">
            <Card 
              className="cursor-pointer border-border hover:border-primary/50 transition-colors h-full"
              onClick={() => {
                setSelectedEnemy(enemy);
                setIsModalOpen(true);
              }}
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex justify-between items-center">
                  <span className="text-foreground flex items-center gap-2">
                    <Ghost className="w-4 h-4 text-primary" />
                    <span className="line-clamp-1">{enemy.name}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded flex items-center gap-1 whitespace-nowrap">
                      <TrendingUp className="w-3 h-3" />
                      Lvl {enemy.level}
                    </span>
                    <div className="border border-border rounded-md overflow-hidden bg-muted w-14 h-14 flex-shrink-0 relative flex items-center justify-center p-1">
                      <img 
                          src={getImageUrl(enemy.id)} 
                          alt={enemy.name}
                          className="w-full h-full object-contain"
                          loading="lazy"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-muted-foreground text-sm line-clamp-2 min-h-[40px]">
                    {enemy.description !== "None." ? enemy.description : "No description available."}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm pt-2">
                    <div className="flex items-center gap-1">
                        <Heart className="w-3 h-3 text-muted-foreground" />
                        <span className="font-semibold text-foreground">HP:</span>
                        <span className="text-muted-foreground">{enemy.hp}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-muted-foreground" />
                        <span className="font-semibold text-foreground">CP:</span>
                        <span className="text-muted-foreground">{enemy.cp}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Wind className="w-3 h-3 text-muted-foreground" />
                        <span className="font-semibold text-foreground">Dodge:</span>
                        <span className="text-muted-foreground">{enemy.dodge}%</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Crosshair className="w-3 h-3 text-muted-foreground" />
                        <span className="font-semibold text-foreground">Crit:</span>
                        <span className="text-muted-foreground">{enemy.critical}%</span>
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
        <span className="flex items-center px-4 border rounded-md text-sm">Page {currentPage} of {totalPages}</span>
        <Button
          variant="outline"
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="min-w-[100px]"
        >
          Next
        </Button>
      </div>


      {/* --- CALCULATOR MODAL --- */}
      <Dialog open={isCalcModalOpen} onOpenChange={setIsCalcModalOpen}>
        <DialogContent className="max-w-lg p-6 overflow-visible">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-primary" />
                    Monster Stats Calculator
                </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6 pt-2">
                
                {/* --- CUSTOM SEARCH BAR --- */}
                <div className="relative" ref={dropdownRef}>
                    {/* Input Container */}
                    <div 
                        className={`flex items-center bg-background border border-input transition-all duration-200 
                        ${showSuggestions ? 'rounded-t-[20px] rounded-b-none border-b-transparent ring-2 ring-ring ring-offset-0' : 'rounded-[20px] hover:border-primary/50'}`}
                    >
                        {/* Left Search Icon */}
                        <div className="pl-4 pr-2">
                           <Search className="w-5 h-5 text-muted-foreground" />
                        </div>

                        {/* Input Field */}
                        <input 
                            className="flex-1 bg-transparent border-none outline-none py-3 text-base text-foreground placeholder:text-muted-foreground font-normal"
                            placeholder="Type to search..."
                            value={calcSearchQuery}
                            onFocus={() => setShowSuggestions(true)}
                            onChange={(e) => {
                                setCalcSearchQuery(e.target.value);
                                setShowSuggestions(true);
                                setSelectedCalcEnemyId('');
                            }}
                        />
                    </div>

                    {/* Dropdown Suggestions */}
                    {showSuggestions && (
                        <div className="absolute top-full left-0 right-0 bg-popover rounded-b-[20px] shadow-lg border-x border-b border-input overflow-hidden z-50 pb-2 -mt-[1px]">
                            
                            {/* Divider Line */}
                            <div className="mx-4 border-t border-border mb-1"></div>

                            {calcFilteredEnemies.length > 0 ? (
                                calcFilteredEnemies.map((e) => (
                                    <div 
                                        key={e.id}
                                        onClick={() => {
                                            setSelectedCalcEnemyId(e.id);
                                            setCalcSearchQuery(e.name);
                                            setShowSuggestions(false);
                                        }}
                                        className="flex items-center px-4 py-2 hover:bg-muted/50 cursor-pointer gap-3 transition-colors group"
                                    >
                                        {/* Icon/Image Box */}
                                        <div className="w-8 h-8 rounded bg-muted border border-border shrink-0 flex items-center justify-center overflow-hidden p-0.5">
                                             <img 
                                                src={getImageUrl(e.id)} 
                                                alt="" 
                                                className="w-full h-full object-contain"
                                                onError={(err) => (err.target as HTMLImageElement).style.opacity = '0'}
                                             />
                                        </div>

                                        {/* Text Info */}
                                        <div className="flex items-center justify-between flex-1">
                                            <span className="text-foreground text-[15px] group-hover:text-primary transition-colors">
                                                <HighlightText text={e.name} highlight={calcSearchQuery} />
                                            </span>
                                            <span className="text-xs text-muted-foreground font-medium">
                                                Lvl {e.level}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="px-4 py-3 text-sm text-muted-foreground italic text-center">
                                    No monsters found
                                </div>
                            )}
                        </div>
                    )}
                </div>
                {/* ------------------------------------- */}


                {/* Level Input */}
                <div className="flex items-center gap-4 bg-muted/20 p-3 rounded-xl border border-border/50">
                    <Label className="text-sm font-medium whitespace-nowrap min-w-[50px]">Character Level:</Label>
                    <Input 
                        type="number" 
                        min={1} 
                        value={charLevel}
                        onChange={(e) => setCharLevel(parseInt(e.target.value) || 1)}
                        className="bg-background max-w-[100px]"
                    />
                    <div className="flex-1 text-right text-xs text-muted-foreground">
                        Affects "Calculation" type enemies
                    </div>
                </div>

                {/* 4. Results */}
                {selectedCalcEnemyId && (
                    <div className="mt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="flex items-center gap-3 mb-4">
                             {/* Preview Image in Results */}
                             <div className="w-12 h-12 bg-muted rounded-lg border border-border flex items-center justify-center p-1">
                                <img src={getImageUrl(selectedCalcEnemyId)} className="w-full h-full object-contain" />
                             </div>
                             <div>
                                <h3 className="font-bold text-lg leading-tight">
                                    {enemies.find(e => e.id === selectedCalcEnemyId)?.name}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                    {enemies.find(e => e.id === selectedCalcEnemyId)?.hp === 0 && enemies.find(e => e.id === selectedCalcEnemyId)?.agility === 8 
                                        ? `Stats based on Monster Level ${enemies.find(e => e.id === selectedCalcEnemyId)?.level}`
                                        : `Stats at Character Level ${charLevel}`
                                    }
                                </p>
                             </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            {/* Primary Stats */}
                            <div className="bg-primary/5 border border-primary/20 p-3 rounded-lg text-center">
                                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground uppercase font-bold mb-1">
                                    <Heart className="w-3 h-3" /> HP
                                </div>
                                <div className="text-lg font-bold text-primary">{calculatedStats.hp.toLocaleString()}</div>
                            </div>
                            <div className="bg-primary/5 border border-primary/20 p-3 rounded-lg text-center">
                                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground uppercase font-bold mb-1">
                                    <Zap className="w-3 h-3" /> CP
                                </div>
                                <div className="text-lg font-bold text-primary">{calculatedStats.cp.toLocaleString()}</div>
                            </div>
                            <div className="bg-primary/5 border border-primary/20 p-3 rounded-lg text-center">
                                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground uppercase font-bold mb-1">
                                    <Activity className="w-3 h-3" /> Agility
                                </div>
                                <div className="text-lg font-bold text-primary">{calculatedStats.agility}</div>
                            </div>

                            {/* Secondary Stats */}
                            <div className="bg-muted/30 border border-border p-3 rounded-lg text-center">
                                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground uppercase font-bold mb-1">
                                    <Wind className="w-3 h-3" /> Dodge
                                </div>
                                <div className="text-lg font-semibold">{calculatedStats.dodge}%</div>
                            </div>
                            <div className="bg-muted/30 border border-border p-3 rounded-lg text-center">
                                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground uppercase font-bold mb-1">
                                    <Crosshair className="w-3 h-3" /> Critical
                                </div>
                                <div className="text-lg font-semibold">{calculatedStats.critical}%</div>
                            </div>
                            <div className="bg-muted/30 border border-border p-3 rounded-lg text-center">
                                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground uppercase font-bold mb-1">
                                    <ShieldAlert className="w-3 h-3" /> Accuracy
                                </div>
                                <div className="text-lg font-semibold">{calculatedStats.accuracy}%</div>
                            </div>

                             {/* Tertiary Stats */}
                             <div className="bg-muted/30 border border-border p-3 rounded-lg text-center">
                                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground uppercase font-bold mb-1">
                                    <Droplets className="w-3 h-3" /> Purify
                                </div>
                                <div className="text-lg font-semibold">{calculatedStats.purify}%</div>
                            </div>
                            <div className="bg-muted/30 border border-border p-3 rounded-lg text-center">
                                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground uppercase font-bold mb-1">
                                    <Activity className="w-3 h-3" /> Reactive
                                </div>
                                <div className="text-lg font-semibold">{calculatedStats.reactive}%</div>
                            </div>
                            <div className="bg-muted/30 border border-border p-3 rounded-lg text-center">
                                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground uppercase font-bold mb-1">
                                    <Flame className="w-3 h-3" /> Combustion
                                </div>
                                <div className="text-lg font-semibold">{calculatedStats.combustion}%</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DialogContent>
      </Dialog>


      {/* --- Existing Info Modal (Keep as is) --- */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-3xl p-0">
          {selectedEnemy && (
            <>
              <DialogHeader className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur px-6 py-4">
                <DialogTitle className="flex justify-between items-center">
                  <span>{selectedEnemy.name}</span>
                  <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)} className="h-8 w-8 p-0">
                    <span className="sr-only">Close</span>
                    ✕
                  </Button>
                </DialogTitle>
              </DialogHeader>
              
              <div className="max-h-[80vh] overflow-y-auto px-6 py-5 space-y-6">
                
                {/* Image Section */}
                <div className="flex justify-center w-full bg-muted/20 border border-border rounded-lg p-4">
                    <img 
                        src={getImageUrl(selectedEnemy.id)} 
                        alt={selectedEnemy.name}
                        className="max-h-[250px] w-auto object-contain drop-shadow-md"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                </div>

                <div className="flex items-center justify-between">
                      <span className="text-sm bg-primary/10 text-primary px-3 py-1 rounded font-semibold">
                        Level {selectedEnemy.level}
                    </span>
                      {selectedEnemy.description !== "None." && (
                        <p className="text-muted-foreground text-sm text-right max-w-[70%]">{selectedEnemy.description}</p>
                      )}
                </div>

                <section>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Activity className="w-4 h-4" /> Stats
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">HP</span>
                            <span className="font-bold">{selectedEnemy.hp}</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">CP</span>
                            <span className="font-bold">{selectedEnemy.cp}</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Agility</span>
                            <span className="font-bold">{selectedEnemy.agility}</span>
                        </div>
                         <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Dodge</span>
                            <span className="font-bold">{selectedEnemy.dodge}%</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Accuracy</span>
                            <span className="font-bold">{selectedEnemy.accuracy}%</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Critical</span>
                            <span className="font-bold">{selectedEnemy.critical}%</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Purify</span>
                            <span className="font-bold">{selectedEnemy.purify}%</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Reactive</span>
                            <span className="font-bold">{selectedEnemy.reactive}%</span>
                        </div>
                          <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Combustion</span>
                            <span className="font-bold">{selectedEnemy.combustion}%</span>
                        </div>
                    </div>
                </section>

                <section>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Sword className="w-4 h-4" /> Attacks
                    </h3>
                    {selectedEnemy.attacks.length > 0 ? (
                        <div className="space-y-3">
                        {selectedEnemy.attacks.map((attack, index) => (
                            <div key={index} className="rounded border border-border p-3 text-sm bg-muted/10">
                            <div className="flex justify-between items-start mb-2 pb-2 border-b border-border/50">
                                <span className="font-bold text-foreground">Attack {index + 1}</span>
                                <span className="flex items-center gap-1 text-muted-foreground text-xs">
                                    <Clock className="w-3 h-3" /> {attack.cooldown}s
                                </span>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 mb-2">
                                <div><span className="font-semibold text-muted-foreground">Position:</span> {attack.posType}</div>
                                <div><span className="font-semibold text-muted-foreground">Damage:</span> {attack.dmg}%</div>
                                <div><span className="font-semibold text-muted-foreground">Multi-hit:</span> {attack.multi_hit ? "Yes" : "No"}</div>
                                {attack.is_self_skill && (
                                <div><span className="font-semibold text-muted-foreground">Target:</span> Self</div>
                                )}
                            </div>

                            {attack.effects.length > 0 && (
                                <div className="mt-2 bg-background/50 p-2 rounded border border-border/50">
                                <span className="text-xs font-semibold text-muted-foreground block mb-1">Effects:</span>
                                <div className="space-y-2">
                                    {attack.effects.map((effect, effIdx) => (
                                    <div key={effIdx} className="text-xs grid grid-cols-2 gap-1">
                                        <div className="col-span-2 font-medium text-primary">{effect.effect}</div>
                                        <div>Target: {effect.target}</div>
                                        <div>Duration: {effect.duration}</div>
                                        {effect.amount !== undefined && (
                                            <div>Amount: {effect.amount}{effect.calc_type === 'percent' ? '%' : ''}</div>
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