'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

export default function EnemiesPage() {
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [selectedEnemy, setSelectedEnemy] = useState<Enemy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const itemsPerPage = 9;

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

  // Filter enemies based on search query
  const filteredEnemies = enemies.filter(enemy => 
    enemy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    enemy.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort enemies
  const sortedEnemies = [...filteredEnemies].sort((a, b) => {
    const aValue = a[sortBy as keyof Enemy];
    const bValue = b[sortBy as keyof Enemy];
    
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

  const totalPages = Math.ceil(sortedEnemies.length / itemsPerPage);
  const currentEnemies = sortedEnemies.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-foreground">Enemies</h1>
      
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center">
        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search enemies..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1); // Reset to first page on search
            }}
            className="w-full px-4 py-2 border rounded-md bg-background text-foreground border-input focus:outline-none focus:ring-2 focus:ring-ring"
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
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {currentEnemies.map((enemy) => (
          <Card 
            key={enemy.id} 
            className="hover:shadow-lg transition-shadow cursor-pointer border-border"
            onClick={() => {
              setSelectedEnemy(enemy);
              setIsModalOpen(true);
            }}
          >
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span className="text-foreground">{enemy.name}</span>
                <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded">
                  Level {enemy.level}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-muted-foreground">{enemy.description !== "None." ? enemy.description : "No description available."}</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="font-semibold text-foreground">HP:</span>{" "}
                    <span className="text-muted-foreground">{enemy.hp}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">CP:</span>{" "}
                    <span className="text-muted-foreground">{enemy.cp}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">Dodge:</span>{" "}
                    <span className="text-muted-foreground">{enemy.dodge}%</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">Critical:</span>{" "}
                    <span className="text-muted-foreground">{enemy.critical}%</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">Accuracy:</span>{" "}
                    <span className="text-muted-foreground">{enemy.accuracy}%</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">Agility:</span>{" "}
                    <span className="text-muted-foreground">{enemy.agility}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          {selectedEnemy && (
            <>
              <DialogHeader>
                <DialogTitle className="flex justify-between items-center">
                  <span className="text-foreground">{selectedEnemy.name}</span>
                  <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded">
                    Level {selectedEnemy.level}
                  </span>
                </DialogTitle>
              </DialogHeader>
              <div className="mt-4">
                <h3 className="font-semibold mb-2 text-foreground">Stats</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                  <div><span className="font-medium text-foreground">HP:</span> <span className="text-muted-foreground">{selectedEnemy.hp}</span></div>
                  <div><span className="font-medium text-foreground">CP:</span> <span className="text-muted-foreground">{selectedEnemy.cp}</span></div>
                  <div><span className="font-medium text-foreground">Dodge:</span> <span className="text-muted-foreground">{selectedEnemy.dodge}%</span></div>
                  <div><span className="font-medium text-foreground">Critical:</span> <span className="text-muted-foreground">{selectedEnemy.critical}%</span></div>
                  <div><span className="font-medium text-foreground">Purify:</span> <span className="text-muted-foreground">{selectedEnemy.purify}%</span></div>
                  <div><span className="font-medium text-foreground">Accuracy:</span> <span className="text-muted-foreground">{selectedEnemy.accuracy}%</span></div>
                  <div><span className="font-medium text-foreground">Agility:</span> <span className="text-muted-foreground">{selectedEnemy.agility}</span></div>
                  <div><span className="font-medium text-foreground">Reactive:</span> <span className="text-muted-foreground">{selectedEnemy.reactive}%</span></div>
                  <div><span className="font-medium text-foreground">Combustion:</span> <span className="text-muted-foreground">{selectedEnemy.combustion}%</span></div>
                </div>

                <h3 className="font-semibold mb-2 text-foreground">Attacks</h3>
                <div className="space-y-4">
                  {selectedEnemy.attacks.map((attack, index) => (
                    <div key={index} className="bg-muted/30 p-4 rounded-lg border border-border">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-foreground">Attack {index + 1}</h4>
                        <div className="text-sm text-muted-foreground">Cooldown: {attack.cooldown}s</div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                        <div><span className="font-medium text-foreground">Position:</span> <span className="text-muted-foreground">{attack.posType}</span></div>
                        <div><span className="font-medium text-foreground">Damage:</span> <span className="text-muted-foreground">{attack.dmg}x</span></div>
                        <div><span className="font-medium text-foreground">Multi-hit:</span> <span className="text-muted-foreground">{attack.multi_hit ? "Yes" : "No"}</span></div>
                        {attack.is_self_skill && (
                          <div><span className="font-medium text-foreground">Self Skill:</span> <span className="text-muted-foreground">Yes</span></div>
                        )}
                      </div>
                      
                      {attack.effects.length > 0 && (
                        <div className="mt-2">
                          <h5 className="font-medium text-sm mb-1 text-foreground">Effects:</h5>
                          <div className="space-y-2">
                            {attack.effects.map((effect, effectIndex) => (
                              <div key={effectIndex} className="bg-background/50 p-2 rounded text-sm">
                                <div className="grid grid-cols-2 gap-2">
                                  <div><span className="font-medium text-foreground">Type:</span> <span className="text-muted-foreground">{effect.type}</span></div>
                                  <div><span className="font-medium text-foreground">Target:</span> <span className="text-muted-foreground">{effect.target}</span></div>
                                  <div><span className="font-medium text-foreground">Effect:</span> <span className="text-muted-foreground">{effect.effect}</span></div>
                                  <div><span className="font-medium text-foreground">Duration:</span> <span className="text-muted-foreground">{effect.duration}s</span></div>
                                  {effect.amount !== undefined && (
                                    <div><span className="font-medium text-foreground">Amount:</span> <span className="text-muted-foreground">{effect.amount}{effect.calc_type === 'percent' ? '%' : ''}</span></div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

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
            // If 7 or fewer pages, show all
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
            // If more than 7 pages, show smart pagination
            <>
              {/* Always show first page */}
              <Button
                variant={currentPage === 1 ? "default" : "outline"}
                onClick={() => setCurrentPage(1)}
                className="w-10 h-10 p-0"
              >
                1
              </Button>

              {/* Show dots if current page is more than 3 */}
              {currentPage > 3 && <span className="flex items-center">...</span>}

              {/* Show current page and surrounding pages */}
              {[...Array(3)].map((_, i) => {
                const pageNum = Math.max(2, currentPage - 1) + i;
                if (pageNum < totalPages) {
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      onClick={() => setCurrentPage(pageNum)}
                      className="w-10 h-10 p-0"
                    >
                      {pageNum}
                    </Button>
                  );
                }
                return null;
              }).filter(Boolean)}

              {/* Show dots if current page is less than totalPages - 2 */}
              {currentPage < totalPages - 2 && <span className="flex items-center">...</span>}

              {/* Always show last page */}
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
        Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredEnemies.length)} of {filteredEnemies.length} enemies
      </div>
    </div>
  );
}
