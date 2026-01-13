import { useState } from "react";
import { MainLayout } from "@/components/MainLayout";
import { useScans, useCreateScan } from "@/hooks/use-scans";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  Plus, 
  ArrowRight, 
  Loader2, 
  Globe, 
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Search
} from "lucide-react";
import { format } from "date-fns";
import { EmptyState } from "@/components/EmptyState";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [url, setUrl] = useState("");
  const { data: scans, isLoading } = useScans();
  const createScan = useCreateScan();

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    await createScan.mutateAsync({ url });
    setUrl("");
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case "completed": 
        return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20">Completed</Badge>;
      case "processing":
      case "pending":
        return <Badge className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-yellow-500/20">Processing</Badge>;
      case "failed":
        return <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/20 border-red-500/20">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your scans and analyze new content.</p>
        </div>

        {/* New Scan Card */}
        <Card className="border-none shadow-xl bg-gradient-to-br from-primary/5 via-background to-accent/5 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Plus className="h-6 w-6 text-primary" />
              New Analysis
            </CardTitle>
            <CardDescription className="text-base">
              Enter a URL to crawl content and run SEO, AI detection, and plagiarism checks.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleScan} className="flex gap-3 max-w-2xl">
              <Input
                placeholder="https://example.com/article"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="h-12 text-lg bg-background shadow-inner"
              />
              <Button 
                type="submit" 
                size="lg" 
                disabled={createScan.isPending || !url}
                className="h-12 px-8 font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30"
              >
                {createScan.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    Scan URL
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent Scans */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold">Recent Scans</h2>
            <Link href="/scans">
              <Button variant="ghost" className="text-muted-foreground hover:text-primary">
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !scans || scans.length === 0 ? (
            <EmptyState 
              icon={Search}
              title="No scans yet"
              description="Start your first website analysis above."
            />
          ) : (
            <div className="grid gap-4">
              {scans.slice(0, 5).map((scan, i) => (
                <motion.div
                  key={scan.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/scans/${scan.id}`}>
                    <div className="bg-card hover:bg-accent/5 border border-border/50 rounded-xl p-4 flex items-center gap-4 transition-all duration-200 cursor-pointer group hover:shadow-md hover:border-primary/20">
                      <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                        <Globe className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate pr-4 text-foreground group-hover:text-primary transition-colors">
                          {scan.url}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(scan.createdAt!), "MMM d, yyyy")}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(scan.createdAt!), "h:mm a")}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {getStatusBadge(scan.status)}
                        <ArrowRight className="h-5 w-5 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
