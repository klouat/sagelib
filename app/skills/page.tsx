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
  Sword,
  Zap,
  Clock,
  Target,
  Coins,
  Star,
  Shield,
  TrendingUp,
  Search,
  ChevronUp,
  ChevronDown,
  Filter,
  Eye,     // Added
  EyeOff,  // Added
} from "lucide-react";

interface SkillEffect {
  target: string;
  type: string;
  effect: string;
  effect_name: string;
  duration: number;
  calc_type: string;
  amount: number;
  chance: number;
}

interface SkillEffectData {
  skill_id: string;
  skill_effect: SkillEffect[];
}

interface Skill {
  id: string;
  price_tokens: number;
  buyable: boolean;
  price_gold: number;
  level: number;
  damage: number;
  hit_chance: number;
  cp_cost: number;
  cooldown: number;
  target: string;
  description: string;
  name: string;
  attack_hit_position: string;
  type: string;
  premium: boolean;
  category?: string;
  anims: {
    hit: number[];
  };
}

// Interface for your JSON data
interface CloudinaryAsset {
  skill_id: string;
  public_id: string;
  url: string;
}

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillEffects, setSkillEffects] = useState<SkillEffectData[]>([]);
  // Store images as a map for O(1) lookup: { "skill_id": "url" }
  const [skillImages, setSkillImages] = useState<Record<string, string>>({});
  
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  
  // NEW: State to toggle the preview in the modal
  const [showPreview, setShowPreview] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
   
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const itemsPerPage = 9;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [skillsRes, effectsRes, imagesRes] = await Promise.all([
          fetch('/api/skills'),
          fetch('/api/skill-effect'),
          fetch('/api/skill-images') // Fetch the secure map
        ]);

        if (!skillsRes.ok || !effectsRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const [skillsData, effectsData, imagesData] = await Promise.all([
          skillsRes.json(),
          effectsRes.json(),
          imagesRes.ok ? imagesRes.json() : [] 
        ]);

        setSkills(skillsData);
        setSkillEffects(effectsData);

        // Convert array of assets to a quick lookup object
        if (Array.isArray(imagesData)) {
            const imageMap: Record<string, string> = {};
            imagesData.forEach((item: CloudinaryAsset) => {
                imageMap[item.skill_id] = item.url;
            });
            setSkillImages(imageMap);
        }

      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // RESET PREVIEW STATE when opening a new modal
  useEffect(() => {
    setShowPreview(false);
  }, [selectedSkill, isModalOpen]);

  // Standard fallback URL generator
  const getImageUrl = (id: string) => `https://cdn.jsdelivr.net/gh/klouat/sage@main/skill_icon/${id}.png`;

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
                    {[...Array(6)].map((_, j) => (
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

  // Filter skills
  const filteredSkills = skills.filter(skill => {
    const matchesSearch = 
      skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.type.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'all' || skill.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // Sort skills
  const sortedSkills = [...filteredSkills].sort((a, b) => {
    const aValue = a[sortBy as keyof Skill];
    const bValue = b[sortBy as keyof Skill];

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

  const totalPages = Math.max(1, Math.ceil(sortedSkills.length / itemsPerPage));
  const currentSkills = sortedSkills.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-foreground flex items-center gap-2">
        <Zap className="w-8 h-8 text-primary" />
        Skills
      </h1>

      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center">
        {/* Search Bar */}
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search skills..."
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
           
          {/* Category Dropdown */}
          <div className="w-full sm:w-40">
            <Select 
              value={categoryFilter} 
              onValueChange={(val) => {
                setCategoryFilter(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-muted-foreground" />
                  <SelectValue placeholder="Category" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="event">Event</SelectItem>
                <SelectItem value="shadowwar">Shadow War</SelectItem>
                <SelectItem value="clan">Clan</SelectItem>
                <SelectItem value="crew">Crew</SelectItem>
                <SelectItem value="leaderboard">Leaderboard</SelectItem>
                <SelectItem value="spending">Spending</SelectItem>
                <SelectItem value="package">Package</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sort Dropdown */}
          <div className="w-full sm:w-40">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="level">Level</SelectItem>
                <SelectItem value="damage">Damage</SelectItem>
                <SelectItem value="cp_cost">CP Cost</SelectItem>
                <SelectItem value="cooldown">Cooldown</SelectItem>
                <SelectItem value="price_gold">Price</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sort Order Button */}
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
        {currentSkills.map((skill) => (
          <div
            key={skill.id}
            className="transition-transform hover:scale-[1.03] duration-200"
          >
            <Card
              className="cursor-pointer border-border hover:border-primary/50 transition-colors h-full"
              onClick={() => {
                setSelectedSkill(skill);
                setIsModalOpen(true);
              }}
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex justify-between items-center gap-2">
                   
                  {/* Left Side: Icon + Name */}
                  <div className="flex items-center gap-2 min-w-0">
                    <Sword className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="line-clamp-1">{skill.name}</span>
                  </div>
                   
                  {/* Right Side: Level + Image Box */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded flex items-center gap-1 whitespace-nowrap">
                      <TrendingUp className="w-3 h-3" />
                      Lvl {skill.level}
                    </span>

                    {/* Grid Thumbnails always use static image */}
                    <div className="border border-border rounded-md overflow-hidden w-12 h-12 flex-shrink-0 flex items-center justify-center">
                      <img 
                        src={getImageUrl(skill.id)} 
                        alt={skill.name}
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
                  <p className="text-muted-foreground text-sm line-clamp-2 min-h-[40px]">{skill.description}</p>
                   
                  {/* Category Badge if exists */}
                  {skill.category && (
                    <div className="mb-2">
                      <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full capitalize">
                        {skill.category}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-1">
                      <Shield className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold text-foreground">Type:</span>{" "}
                      <span className="text-muted-foreground">{skill.type}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Target className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold text-foreground">Target:</span>{" "}
                      <span className="text-muted-foreground">{skill.target}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Zap className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold text-foreground">CP:</span>{" "}
                      <span className="text-muted-foreground">{skill.cp_cost}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold text-foreground">CD:</span>{" "}
                      <span className="text-muted-foreground">{skill.cooldown}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Sword className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold text-foreground">Dmg:</span>{" "}
                      <span className="text-muted-foreground">{skill.damage}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Target className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold">Hit:</span> {skill.hit_chance}%
                    </div>
                  </div>

                  <div className="mt-4 flex justify-between items-center">
                    <div className="flex items-center gap-1 text-sm">
                      <Coins className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold">Price:</span>{" "}
                      {skill.price_gold > 0 ? `${skill.price_gold} G` : "Free"}
                    </div>
                    <div className={`px-2 py-1 rounded flex items-center gap-1 text-xs ${skill.premium ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                      {skill.premium ? <Star className="w-3 h-3" /> : null}
                      {skill.premium ? 'Premium' : 'Free'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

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
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="min-w-[100px]"
        >
          Next
        </Button>
      </div>
       
      <div className="mt-4 text-center text-muted-foreground">
        Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredSkills.length)} of {filteredSkills.length} skills
      </div>

      <Dialog open={isModalOpen} onOpenChange={(open) => { setIsModalOpen(open); if (!open) setSelectedSkill(null); }}>
        <DialogContent className="max-w-3xl p-0">
          {selectedSkill && (
            <>
              <DialogHeader className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4">
                <DialogTitle className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span>{selectedSkill.name}</span>
                    {selectedSkill.category && (
                        <span className="text-xs bg-secondary font-normal text-secondary-foreground px-2 py-1 rounded-full capitalize">
                            {selectedSkill.category}
                        </span>
                    )}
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
                 
                {/* === MODAL SKILL PREVIEW === */}
                <div className="flex flex-col items-center w-full bg-muted/20 border border-border rounded-lg p-4 relative group">
                    <img 
                        // Logic: show preview image if 'showPreview' is true AND image exists
                        src={showPreview && skillImages[selectedSkill.id] ? skillImages[selectedSkill.id] : getImageUrl(selectedSkill.id)} 
                        alt={selectedSkill.name}
                        className="h-[150px] w-full object-contain drop-shadow-md transition-all duration-300"
                        onError={(e) => {
                             const target = e.target as HTMLImageElement;
                             // Fallback logic
                             const fallback = getImageUrl(selectedSkill.id);
                             if (target.src !== fallback) {
                                target.src = fallback;
                                setShowPreview(false); // Reset preview on error
                             }
                        }}
                    />

                    {/* Preview Toggle Button - Only if Custom Image Exists */}
                    {skillImages[selectedSkill.id] && (
                        <div className="mt-4">
                            <Button 
                                variant={showPreview ? "secondary" : "default"}
                                size="sm"
                                onClick={() => setShowPreview(!showPreview)}
                                className="gap-2 transition-all"
                            >
                                {showPreview ? (
                                    <>
                                        <EyeOff className="w-4 h-4" /> Stop Preview
                                    </>
                                ) : (
                                    <>
                                        <Eye className="w-4 h-4" /> Preview Animation
                                    </>
                                )}
                            </Button>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between">
                      <span className="text-sm bg-primary/10 text-primary px-3 py-1 rounded font-semibold">
                        Level {selectedSkill.level}
                    </span>
                      {selectedSkill.description && (
                        <p className="text-muted-foreground text-sm text-right max-w-[70%]">{selectedSkill.description}</p>
                      )}
                </div>

                {/* Skill Details */}
                <section>
                    <h3 className="font-semibold mb-2">Skill Stats</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Damage</span>
                            <span className="font-bold">{selectedSkill.damage}</span>
                        </div>
                         <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Hit Chance</span>
                            <span className="font-bold">{selectedSkill.hit_chance}%</span>
                        </div>
                         <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">CP Cost</span>
                            <span className="font-bold">{selectedSkill.cp_cost}</span>
                        </div>
                         <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Cooldown</span>
                            <span className="font-bold">{selectedSkill.cooldown}</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Target</span>
                            <span className="font-bold">{selectedSkill.target}</span>
                        </div>
                        <div className="flex justify-between border border-border p-2 rounded bg-background/50">
                            <span className="font-medium text-muted-foreground">Type</span>
                            <span className="font-bold">{selectedSkill.type}</span>
                        </div>
                    </div>
                </section>

                {/* Skill Effects */}
                <section>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Zap className="w-4 h-4" /> Skill Effects
                  </h3>
                   
                  {skillEffects.find(e => e.skill_id === selectedSkill.id) ? (
                    <div className="space-y-3">
                        {skillEffects.find(e => e.skill_id === selectedSkill.id)?.skill_effect.map((effect, index) => (
                            <div key={index} className="rounded border border-border p-3 text-sm bg-muted/10">
                                <div className="font-medium text-primary mb-2">{effect.effect_name}</div>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                    <div><span className="font-semibold text-muted-foreground">Type:</span> {effect.type}</div>
                                    <div><span className="font-semibold text-muted-foreground">Target:</span> {effect.target}</div>
                                    <div><span className="font-semibold text-muted-foreground">Duration:</span> {effect.duration} turns</div>
                                    <div><span className="font-semibold text-muted-foreground">Chance:</span> {effect.chance}%</div>
                                    {effect.amount > 0 && (
                                        <div className="col-span-2"><span className="font-semibold text-muted-foreground">Amount:</span> {effect.amount}</div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground italic">No additional effects.</div>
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