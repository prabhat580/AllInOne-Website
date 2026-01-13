import { useParams, useLocation } from "wouter";
import { MainLayout } from "@/components/MainLayout";
import { useScan, useAnalyzeScan, useRewriteContent } from "@/hooks/use-scans";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  Globe,
  FileText,
  ShieldAlert,
  Bot,
  Search,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Copy,
  XCircle,
  CheckCircle2,
  Info
} from "lucide-react";
import { format } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  action 
}: { 
  icon: any; 
  title: string; 
  description: string; 
  action?: { label: string; onClick: () => void } 
}) {
  return (
    <Card className="border-2 border-dashed border-border bg-muted/5">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground max-w-xs mt-1 mb-6">
          {description}
        </p>
        {action && (
          <Button onClick={action.onClick} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            {action.label}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function ScanDetails() {
  const { id } = useParams();
  const scanId = Number(id);
  const { data: scan, isLoading } = useScan(scanId);
  const analyze = useAnalyzeScan();
  const rewrite = useRewriteContent();
  const { toast } = useToast();
  
  const [rewriteInstructions, setRewriteInstructions] = useState("");
  
  if (isLoading) {
    return (
      <MainLayout>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  if (!scan) return <MainLayout>Scan not found</MainLayout>;

  // Helpers to get specific reports
  const getReport = (type: string) => scan.reports.find(r => r.type === type);
  const seoReport = getReport("seo");
  const aiReport = getReport("ai_detection");
  
  const runAnalysis = (types: string[]) => {
    analyze.mutate({ id: scanId, types });
  };

  const handleRewrite = () => {
    // Safely access crawled data with type checking
    const content = (scan.crawledData as any)?.content;
    if (!content) {
      toast({ title: "Error", description: "No content to rewrite", variant: "destructive" });
      return;
    }
    rewrite.mutate({ id: scanId, content, instructions: rewriteInstructions });
  };

  const getStatusColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 50) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
          <div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
              <span>Scans</span>
              <ChevronRight className="h-4 w-4" />
              <span>#{scan.id}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold flex items-center gap-3">
              <Globe className="h-8 w-8 text-primary" />
              <a href={scan.url.startsWith('http') ? scan.url : `https://${scan.url}`} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-2">
                {(() => {
                  try {
                    return new URL(scan.url.startsWith('http') ? scan.url : `https://${scan.url}`).hostname;
                  } catch (e) {
                    return scan.url;
                  }
                })()}
                <ExternalLink className="h-5 w-5 text-muted-foreground" />
              </a>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-base px-3 py-1">
              {format(new Date(scan.createdAt!), "MMM d, yyyy")}
            </Badge>
            <Badge className={
              scan.status === "completed" ? "bg-green-500 hover:bg-green-600" : 
              scan.status === "failed" ? "bg-destructive hover:bg-destructive" : "bg-yellow-500 hover:bg-yellow-600"
            }>
              {scan.status.toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="w-full justify-start h-auto p-1 bg-muted/40 rounded-xl mb-6 overflow-x-auto">
            <TabsTrigger value="overview" className="gap-2 py-2.5 px-4 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
              <FileText className="h-4 w-4" /> Overview
            </TabsTrigger>
            <TabsTrigger value="seo" className="gap-2 py-2.5 px-4 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
              <Search className="h-4 w-4" /> SEO Analysis
            </TabsTrigger>
            <TabsTrigger value="ai" className="gap-2 py-2.5 px-4 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
              <Bot className="h-4 w-4" /> AI Detection
            </TabsTrigger>
            <TabsTrigger value="plagiarism" className="gap-2 py-2.5 px-4 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
              <ShieldAlert className="h-4 w-4" /> Plagiarism
            </TabsTrigger>
            <TabsTrigger value="rewrite" className="gap-2 py-2.5 px-4 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
              <RefreshCw className="h-4 w-4" /> Rewrite
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{scan.status}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Word Count</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {(scan.crawledData as any)?.wordCount || "N/A"}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Title Length</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {(scan.crawledData as any)?.title?.length || 0} chars
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-border/50 shadow-sm">
              <CardHeader>
                <CardTitle>Page Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/30 p-4 rounded-lg max-h-96 overflow-y-auto font-mono text-sm">
                  <h3 className="font-bold text-lg mb-2">{(scan.crawledData as any)?.title}</h3>
                  <div className="whitespace-pre-wrap text-muted-foreground">
                    {(scan.crawledData as any)?.content?.substring(0, 1000)}...
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="seo" className="space-y-6">
            {!seoReport ? (
              <EmptyState 
                icon={Search} 
                title="No SEO Report" 
                description="Run an analysis to see how this page performs."
                action={{ label: "Run SEO Analysis", onClick: () => runAnalysis(["seo"]) }}
              />
            ) : (
              <div className="grid lg:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle>SEO Score</CardTitle>
                  </CardHeader>
                  <CardContent className="flex justify-center">
                    <div className="h-64 w-64 relative flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[{ value: (seoReport.result as any).score }, { value: 100 - (seoReport.result as any).score }]}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            startAngle={90}
                            endAngle={-270}
                            dataKey="value"
                          >
                            <Cell fill={(seoReport.result as any).score > 70 ? "#22c55e" : "#eab308"} />
                            <Cell fill="#e2e8f0" />
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <span className={`text-4xl font-bold ${getStatusColor((seoReport.result as any).score)}`}>
                          {(seoReport.result as any).score}
                        </span>
                        <span className="text-sm text-muted-foreground">/ 100</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Issues Found</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {(seoReport.result as any).issues?.map((issue: any, i: number) => (
                        <li key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                          <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium text-sm">{issue.message}</p>
                            <p className="text-xs text-muted-foreground mt-1">Impact: {issue.impact}</p>
                          </div>
                        </li>
                      ))}
                      {(seoReport.result as any).issues?.length === 0 && (
                        <div className="flex items-center gap-2 text-green-600">
                          <CheckCircle2 className="h-5 w-5" />
                          <span>No issues found! Great job.</span>
                        </div>
                      )}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="ai" className="space-y-6">
            {!aiReport ? (
              <EmptyState 
                icon={Bot} 
                title="No AI Detection Report" 
                description="Check if this content was written by an AI."
                action={{ label: "Run AI Detection", onClick: () => runAnalysis(["ai_detection"]) }}
              />
            ) : (
              <div className="grid lg:grid-cols-2 gap-8">
                 <Card>
                  <CardHeader>
                    <CardTitle>AI Probability</CardTitle>
                  </CardHeader>
                  <CardContent>
                     <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                          { name: 'Human', value: (aiReport.result as any).humanScore },
                          { name: 'AI', value: (aiReport.result as any).aiScore }
                        ]}>
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" fill="#8884d8">
                            <Cell fill="#22c55e" />
                            <Cell fill="#ef4444" />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="text-center mt-4">
                      <p className="text-lg font-medium">
                        This content is likely <span className="font-bold text-primary">{(aiReport.result as any).verdict}</span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="rewrite" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6 h-[600px]">
              {/* Original */}
              <div className="flex flex-col gap-2 h-full">
                <Label>Original Content</Label>
                <div className="flex-1 bg-muted/30 p-4 rounded-xl border border-border overflow-y-auto text-sm text-muted-foreground whitespace-pre-wrap">
                  {(scan.crawledData as any)?.content || "No content found."}
                </div>
              </div>

              {/* Rewritten */}
              <div className="flex flex-col gap-2 h-full">
                <div className="flex items-center justify-between">
                  <Label>Rewritten Version</Label>
                  {scan.rewrites.length > 0 && (
                    <Button variant="ghost" size="sm" onClick={() => {
                      navigator.clipboard.writeText(scan.rewrites[0].rewrittenContent || "");
                      toast({ title: "Copied!" });
                    }}>
                      <Copy className="h-4 w-4 mr-1" /> Copy
                    </Button>
                  )}
                </div>
                
                {scan.rewrites.length > 0 ? (
                  <div className="flex-1 bg-background p-4 rounded-xl border border-primary/20 shadow-sm overflow-y-auto text-sm whitespace-pre-wrap">
                    {scan.rewrites[0].rewrittenContent}
                  </div>
                ) : (
                  <div className="flex-1 bg-muted/10 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center p-8 text-center gap-4">
                    <Sparkles className="h-10 w-10 text-primary/50" />
                    <div className="space-y-1">
                      <h4 className="font-semibold">Ready to Rewrite</h4>
                      <p className="text-sm text-muted-foreground">Add instructions below to guide the AI.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-card p-4 rounded-xl border border-border shadow-sm flex gap-4 items-end">
              <div className="flex-1 space-y-2">
                <Label>Instructions (Optional)</Label>
                <Input 
                  placeholder="e.g. Make it more professional, fix grammar, expand on key points..."
                  value={rewriteInstructions}
                  onChange={(e) => setRewriteInstructions(e.target.value)}
                />
              </div>
              <Button onClick={handleRewrite} disabled={rewrite.isPending} className="shadow-lg shadow-primary/20">
                {rewrite.isPending ? <Loader2 className="animate-spin mr-2" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                Rewrite Content
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
