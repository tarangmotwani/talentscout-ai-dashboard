import { useState } from "react";
import { useCandidates, useSeedCandidates } from "@/hooks/use-candidates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MetricCard } from "@/components/MetricCard";
import { ScoreChart } from "@/components/ScoreChart";
import {
  Loader2,
  Users,
  Trophy,
  TrendingUp,
  Search,
  Filter,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { data: candidates, isLoading } = useCandidates();
  const seedMutation = useSeedCandidates();
  const [searchTerm, setSearchTerm] = useState("");
  const [minExperience, setMinExperience] = useState<number | "">("");

  // Sort candidates by total score (rank)
  const sortedCandidates = candidates?.slice().sort((a, b) => 
    (a.ranking?.rank ?? 999) - (b.ranking?.rank ?? 999)
  );

  const filteredCandidates = sortedCandidates?.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.skills.some((s: string) => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesExp = minExperience === "" || c.experienceYears >= minExperience;
    return matchesSearch && matchesExp;
  });

  const chartData = sortedCandidates?.slice(0, 10).map(c => ({
    name: c.name,
    crisisScore: c.evaluation?.crisisScore || 0,
    sustainabilityScore: c.evaluation?.sustainabilityScore || 0,
  })) || [];

  const averageScore = candidates?.length 
    ? Math.round(candidates.reduce((acc, c) => acc + (c.ranking?.totalScore || 0), 0) / candidates.length)
    : 0;

  const topPerformer = sortedCandidates?.[0];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Empty state / Onboarding
  if (!candidates || candidates.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-background">
        <div className="max-w-md text-center space-y-6">
          <div className="mx-auto w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
            <Sparkles className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">Welcome to TalentScout</h1>
          <p className="text-muted-foreground">
            No candidates found. Generate a synthetic dataset to visualize the AI-powered evaluation metrics.
          </p>
          <Button 
            size="lg" 
            onClick={() => seedMutation.mutate()} 
            disabled={seedMutation.isPending}
            className="w-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
          >
            {seedMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate Demo Data"
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-12">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center text-white font-bold font-display">
              TS
            </div>
            <h1 className="text-xl font-display font-bold text-foreground tracking-tight">
              TalentScout
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
            >
              {seedMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh Data"}
            </Button>
            <Avatar className="h-8 w-8 ring-2 ring-background">
              <AvatarFallback className="bg-primary/10 text-primary font-medium">AD</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard 
            title="Total Candidates" 
            value={candidates.length} 
            icon={Users}
            description="Active profiles" 
          />
          <MetricCard 
            title="Top Score" 
            value={topPerformer?.ranking?.totalScore || 0} 
            icon={Trophy}
            description={`Lead: ${topPerformer?.name.split(' ')[0]}`}
            trend="up"
          />
          <MetricCard 
            title="Avg. Performance" 
            value={`${averageScore}%`} 
            icon={TrendingUp}
            description="Across all metrics"
          />
        </div>

        {/* Chart & Top List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ScoreChart data={chartData} />
          
          <div className="bg-card rounded-xl shadow-md border border-border/50 p-6 flex flex-col h-[420px]">
            <h3 className="font-display font-semibold text-lg mb-4">Top Performers</h3>
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {sortedCandidates?.slice(0, 5).map((candidate, i) => (
                <Link key={candidate.id} href={`/candidate/${candidate.id}`}>
                  <div className="group flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors border border-transparent hover:border-border/50">
                    <div className="flex items-center gap-3">
                      <div className="font-mono text-sm font-bold text-muted-foreground w-6">#{i + 1}</div>
                      <Avatar className="h-9 w-9 border border-border">
                        <AvatarImage src={candidate.avatarUrl || undefined} />
                        <AvatarFallback>{candidate.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium leading-none group-hover:text-primary transition-colors">{candidate.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{candidate.location}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold">{candidate.ranking?.totalScore}</div>
                      <div className="text-[10px] text-muted-foreground uppercase">Score</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <Link href="/candidates" className="w-full mt-4">
               <Button variant="ghost" className="w-full text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground">
                 View Leaderboard <ArrowRight className="ml-2 h-3 w-3" />
               </Button>
            </Link>
          </div>
        </div>

        {/* Candidate List Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-xl font-display font-semibold">All Candidates</h2>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by name or skill..." 
                  className="pl-9 w-full sm:w-[250px] bg-white"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="number"
                  placeholder="Min Exp (Years)" 
                  className="pl-9 w-full sm:w-[180px] bg-white"
                  value={minExperience}
                  onChange={(e) => setMinExperience(e.target.value ? Number(e.target.value) : "")}
                />
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border/50 shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[80px]">Rank</TableHead>
                  <TableHead>Candidate</TableHead>
                  <TableHead className="hidden md:table-cell">Experience</TableHead>
                  <TableHead className="hidden lg:table-cell">Key Skills</TableHead>
                  <TableHead className="text-right">Total Score</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {filteredCandidates?.map((candidate) => (
                    <motion.tr 
                      key={candidate.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="group border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                    >
                      <TableCell className="font-medium text-muted-foreground">
                        #{candidate.ranking?.rank}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={candidate.avatarUrl || undefined} />
                            <AvatarFallback>{candidate.name[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-medium text-sm">{candidate.name}</span>
                            <span className="text-xs text-muted-foreground md:hidden">{candidate.experienceYears}y exp</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm">
                        {candidate.experienceYears} years
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex gap-1 flex-wrap">
                          {(candidate.skills as string[]).slice(0, 3).map((skill, i) => (
                            <Badge key={i} variant="secondary" className="text-xs font-normal">
                              {skill}
                            </Badge>
                          ))}
                          {(candidate.skills as string[]).length > 3 && (
                            <Badge variant="outline" className="text-xs font-normal">
                              +{(candidate.skills as string[]).length - 3}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-bold font-mono">
                        {candidate.ranking?.totalScore}
                      </TableCell>
                      <TableCell>
                        <Link href={`/candidate/${candidate.id}`}>
                           <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                             <ArrowRight className="h-4 w-4" />
                           </Button>
                        </Link>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
            {filteredCandidates?.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                No candidates found matching your criteria.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
