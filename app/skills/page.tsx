'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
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
  anims: {
    hit: number[];
  };
}

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillEffects, setSkillEffects] = useState<SkillEffectData[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const itemsPerPage = 9;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [skillsRes, effectsRes] = await Promise.all([
          fetch('/api/skills'),
          fetch('/api/skill-effect')
        ]);

        if (!skillsRes.ok || !effectsRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const [skillsData, effectsData] = await Promise.all([
          skillsRes.json(),
          effectsRes.json()
        ]);
        setSkills(skillsData);
        setSkillEffects(effectsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
            <div key={i}>
              <Card className="overflow-hidden">
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4 animate-pulse"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="h-4 bg-muted rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-muted rounded w-5/6 animate-pulse"></div>
                    <div className="grid grid-cols-2 gap-2">
                      {[...Array(6)].map((_, j) => (
                        <div key={j} className="h-4 bg-muted rounded w-full animate-pulse"></div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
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

  // Filter skills based on search query
  const filteredSkills = skills.filter(skill =>
    skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    skill.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    skill.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort and paginate skills
  const sortedSkills = [...filteredSkills].sort((a, b) => {
    const aValue = a[sortBy as keyof Skill];
    const bValue = b[sortBy as keyof Skill];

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
        <Sword className="w-8 h-8 text-primary" />
        Skills
      </h1>

      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search skills..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1); // Reset to first page on search
            }}
            className="w-full pl-10 pr-4 py-2 border rounded-md bg-background text-foreground border-input focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="w-full sm:w-48">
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
          <div>
            <Button
              variant="outline"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="flex items-center gap-2"
            >
              {sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {sortOrder === 'asc' ? 'Asc' : 'Desc'}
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
                <CardTitle className="flex justify-between items-start">
                  <span className="text-foreground flex items-center gap-2 mt-1">
                    <Sword className="w-4 h-4 text-primary" />
                    {skill.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded flex items-center gap-1 whitespace-nowrap">
                      <TrendingUp className="w-3 h-3" />
                      Lvl {skill.level}
                    </span>
                    {/* Skill Icon Top Right */}
                    <div className="border border-border rounded-md overflow-hidden bg-muted w-10 h-10 flex-shrink-0">
                      <img 
                        src={`/skill/${skill.id}.png`} 
                        alt={skill.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-muted-foreground text-sm line-clamp-2 min-h-[40px]">{skill.description}</p>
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
                      <span className="font-semibold text-foreground">CP Cost:</span>{" "}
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
                    <div className="flex items-center gap-1">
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
        <div>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="min-w-[100px]"
          >
            Previous
          </Button>
        </div>
        <div className="flex flex-wrap justify-center gap-2 max-w-[500px]">
          {totalPages <= 7 ? (
            // If 7 or fewer pages, show all
            [...Array(totalPages)].map((_, i) => (
              <div key={i + 1}>
                <Button
                  variant={currentPage === i + 1 ? "default" : "outline"}
                  onClick={() => setCurrentPage(i + 1)}
                  className="w-10 h-10 p-0"
                >
                  {i + 1}
                </Button>
              </div>
            ))
          ) : (
            // If more than 7 pages, show smart pagination
            <>
              {/* Always show first page */}
              <div>
                <Button
                  variant={currentPage === 1 ? "default" : "outline"}
                  onClick={() => setCurrentPage(1)}
                  className="w-10 h-10 p-0"
                >
                  1
                </Button>
              </div>

              {/* Show dots if current page is more than 3 */}
              {currentPage > 3 && <span className="flex items-center">...</span>}

              {/* Show current page and surrounding pages */}
              {[...Array(3)].map((_, i) => {
                const pageNum = Math.max(2, currentPage - 1) + i;
                if (pageNum < totalPages) {
                  return (
                    <div key={pageNum}>
                      <Button
                        variant={currentPage === pageNum ? "default" : "outline"}
                        onClick={() => setCurrentPage(pageNum)}
                        className="w-10 h-10 p-0"
                      >
                        {pageNum}
                      </Button>
                    </div>
                  );
                }
                return null;
              }).filter(Boolean)}

              {/* Show dots if current page is less than totalPages - 2 */}
              {currentPage < totalPages - 2 && <span className="flex items-center">...</span>}

              {/* Always show last page */}
              <div>
                <Button
                  variant={currentPage === totalPages ? "default" : "outline"}
                  onClick={() => setCurrentPage(totalPages)}
                  className="w-10 h-10 p-0"
                >
                  {totalPages}
                </Button>
              </div>
            </>
          )}
        </div>
        <div>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="min-w-[100px]"
          >
            Next
          </Button>
        </div>
      </div>
      <div className="mt-4 text-center text-muted-foreground">
        Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredSkills.length)} of {filteredSkills.length} skills
      </div>

      <Dialog open={isModalOpen} onOpenChange={(open) => { setIsModalOpen(open); if (!open) setSelectedSkill(null); }}>
        <DialogContent className="max-w-2xl">
          {selectedSkill && (
            <>
              <DialogHeader>
                <DialogTitle className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <span className="text-xl">{selectedSkill.name}</span>
                    <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded w-fit">
                      Level {selectedSkill.level}
                    </span>
                  </div>
                  {/* Skill Icon in Modal Header */}
                  <div className="border border-border rounded-lg overflow-hidden bg-muted w-16 h-16">
                     <img 
                        src={`/skill/${selectedSkill.id}.png`} 
                        alt={selectedSkill.name}
                        className="w-full h-full object-cover"
                      />
                  </div>
                </DialogTitle>
              </DialogHeader>

              <div className="mt-4">
                <p className="text-muted-foreground mb-4">{selectedSkill.description}</p>
                
                <h3 className="font-semibold mb-2">Base Stats</h3>
                <div className="grid grid-cols-2 gap-2 mb-4 bg-muted/20 p-3 rounded-lg">
                  <div><span className="font-medium">Damage:</span> {selectedSkill.damage}</div>
                  <div><span className="font-medium">Hit Chance:</span> {selectedSkill.hit_chance}%</div>
                  <div><span className="font-medium">CP Cost:</span> {selectedSkill.cp_cost}</div>
                  <div><span className="font-medium">Cooldown:</span> {selectedSkill.cooldown}</div>
                </div>

                <h3 className="font-semibold mb-2">Skill Effects</h3>
                <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2">
                  {skillEffects.find(e => e.skill_id === selectedSkill.id)?.skill_effect.map((effect, index) => (
                    <div key={index} className="bg-muted/30 p-4 rounded-lg border border-border text-sm">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="col-span-2 font-semibold text-primary">{effect.effect_name}</div>
                        <div><span className="font-medium text-muted-foreground">Type:</span> {effect.type}</div>
                        <div><span className="font-medium text-muted-foreground">Target:</span> {effect.target}</div>
                        <div><span className="font-medium text-muted-foreground">Duration:</span> {effect.duration} turns</div>
                        <div><span className="font-medium text-muted-foreground">Chance:</span> {effect.chance}%</div>
                        {effect.amount > 0 && (
                          <div className="col-span-2"><span className="font-medium text-muted-foreground">Effect Amount:</span> {effect.amount}</div>
                        )}
                      </div>
                    </div>
                  ))}

                  {!skillEffects.find(e => e.skill_id === selectedSkill.id) && (
                    <p className="text-gray-500 italic">No additional effects</p>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}