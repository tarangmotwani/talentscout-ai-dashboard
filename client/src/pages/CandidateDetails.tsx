import { useRoute } from "wouter";
import { useCandidate } from "@/hooks/use-candidates";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CandidateRadar } from "@/components/CandidateRadar";
import { ArrowLeft, MapPin, Briefcase, Mail, Star, Quote } from "lucide-react";
import { Link } from "wouter";

export default function CandidateDetails() {
  const [match, params] = useRoute("/candidate/:id");
  const id = params ? parseInt(params.id) : 0;
  const { data: candidate, isLoading, error } = useCandidate(id);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div></div>;
  }

  if (error || !candidate) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-bold">Candidate not found</h2>
        <Link href="/">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const scores = {
    crisis: candidate.evaluation?.crisisScore || 0,
    sustainability: candidate.evaluation?.sustainabilityScore || 0,
    motivation: candidate.evaluation?.motivationScore || 0,
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-12">
      {/* Navbar placeholder for consistency */}
      <div className="h-16 border-b bg-background/80 backdrop-blur-md mb-8">
        <div className="max-w-5xl mx-auto h-full px-4 flex items-center">
          <Link href="/">
            <Button variant="ghost" className="gap-2 pl-0 hover:bg-transparent hover:text-primary">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 space-y-6">
        {/* Profile Header */}
        <div className="bg-card rounded-2xl p-8 shadow-sm border border-border/50 flex flex-col md:flex-row items-start md:items-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <Star className="w-64 h-64" />
          </div>
          
          <Avatar className="h-32 w-32 border-4 border-white shadow-xl">
            <AvatarImage src={candidate.avatarUrl || undefined} />
            <AvatarFallback className="text-4xl bg-gradient-to-br from-primary to-accent text-white">
              {candidate.name[0]}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-2 z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-display font-bold text-foreground">{candidate.name}</h1>
                <div className="flex flex-wrap items-center gap-4 text-muted-foreground mt-2 text-sm">
                  <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {candidate.location}</span>
                  <span className="flex items-center gap-1"><Briefcase className="h-4 w-4" /> {candidate.experienceYears} Years Exp.</span>
                  <span className="flex items-center gap-1"><Mail className="h-4 w-4" /> {candidate.email}</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <div className="text-4xl font-bold font-display text-primary">{candidate.ranking?.totalScore}</div>
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Score</div>
                <Badge className="mt-2 bg-accent text-accent-foreground hover:bg-accent/90">Rank #{candidate.ranking?.rank}</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column: Bio & Skills */}
          <div className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-display">About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed text-sm">
                  {candidate.bio}
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-display">Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {(candidate.skills as string[]).map((skill, i) => (
                    <Badge key={i} variant="secondary" className="font-normal px-3 py-1">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Middle Column: Detailed Scores */}
          <div className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-display">Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-muted-foreground">Crisis Management</span>
                    <span className="font-bold">{scores.crisis}/100</span>
                  </div>
                  <Progress value={scores.crisis} className="h-2" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-muted-foreground">Sustainability</span>
                    <span className="font-bold">{scores.sustainability}/100</span>
                  </div>
                  <Progress value={scores.sustainability} className="h-2 bg-secondary" indicatorClassName="bg-accent" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-muted-foreground">Motivation</span>
                    <span className="font-bold">{scores.motivation}/100</span>
                  </div>
                  <Progress value={scores.motivation} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <CandidateRadar scores={scores} />
          </div>

          {/* Right Column: AI Insights */}
          <div className="space-y-6">
            <Card className="border-none shadow-md bg-gradient-to-b from-primary/5 to-transparent h-full">
              <CardHeader className="flex flex-row items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg font-display text-primary">AI Assessment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Quote className="absolute -top-2 -left-2 h-8 w-8 text-primary/10 rotate-180" />
                  <p className="text-sm leading-relaxed italic text-foreground/80 pl-4 border-l-2 border-primary/20">
                    {candidate.evaluation?.aiFeedback}
                  </p>
                </div>
                
                <div className="mt-8 space-y-3">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Key Strengths</h4>
                  <ul className="space-y-2">
                    {scores.crisis > 80 && (
                      <li className="flex items-center gap-2 text-sm text-foreground">
                        <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        Exceptional crisis handling
                      </li>
                    )}
                    {scores.sustainability > 80 && (
                      <li className="flex items-center gap-2 text-sm text-foreground">
                        <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        Strong sustainability focus
                      </li>
                    )}
                    {scores.motivation > 80 && (
                      <li className="flex items-center gap-2 text-sm text-foreground">
                        <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        Highly motivated leader
                      </li>
                    )}
                    {/* Fallback if no high scores */}
                    {Math.max(scores.crisis, scores.sustainability, scores.motivation) <= 80 && (
                      <li className="flex items-center gap-2 text-sm text-foreground">
                        <div className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Balanced profile with growth potential
                      </li>
                    )}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
