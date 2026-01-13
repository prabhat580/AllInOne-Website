import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { 
  ArrowRight, 
  Search, 
  FileText, 
  Sparkles, 
  ShieldCheck, 
  BarChart3,
  Globe,
  Bot
} from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
              <Bot size={24} />
            </div>
            <span className="text-xl font-display font-bold">WebIntel.ai</span>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/api/login" className="font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
              Log in
            </Link>
            <Link href={user ? "/dashboard" : "/api/login"}>
              <Button size="lg" className="rounded-full px-8 shadow-lg shadow-primary/25 hover:shadow-xl transition-all hover:-translate-y-0.5">
                {user ? "Dashboard" : "Get Started"}
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-24 lg:pt-48 lg:pb-32 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl -z-10 pointer-events-none">
          <div className="absolute top-20 left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-50" />
        </div>

        <div className="container mx-auto px-6 text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50 border border-border text-sm font-medium text-muted-foreground mb-8">
              <Sparkles size={16} className="text-accent" />
              <span>AI-Powered Website Intelligence</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-display font-bold leading-tight mb-8">
              Analyze, Detect, & <br/>
              <span className="gradient-text">Rewrite Content</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
              The all-in-one platform for digital publishers. Crawl websites, detect AI content, check plagiarism, and optimize for SEO in seconds.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/api/login">
                <Button size="xl" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/20 hover:shadow-2xl transition-all hover:-translate-y-1">
                  Start Analyzing Free
                  <ArrowRight className="ml-2" />
                </Button>
              </Link>
              <Button variant="outline" size="xl" className="h-14 px-8 text-lg rounded-full border-2">
                View Demo Report
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-muted/30 border-t border-border/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-bold mb-4">Everything needed for content intelligence</h2>
            <p className="text-muted-foreground">Powerful tools integrated into one seamless workflow</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={Globe}
              title="Smart Crawler"
              description="Extract clean content from any URL. Intelligently parses headings, metadata, and body text."
            />
            <FeatureCard 
              icon={ShieldCheck}
              title="AI Detection"
              description="Detect if content was written by ChatGPT, Claude, or other LLMs with high accuracy."
            />
            <FeatureCard 
              icon={Search}
              title="SEO Analysis"
              description="Get actionable insights on keywords, readability, and structure to boost rankings."
            />
            <FeatureCard 
              icon={FileText}
              title="Plagiarism Check"
              description="Scan billions of web pages to ensure your content is 100% original and unique."
            />
            <FeatureCard 
              icon={Bot}
              title="AI Rewriter"
              description="Automatically rewrite content to improve tone, fix grammar, or bypass AI detection."
            />
            <FeatureCard 
              icon={BarChart3}
              title="AdSense Audit"
              description="Check if your content meets AdSense policy requirements and monetization standards."
            />
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <p>© 2024 WebIntel.ai. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="bg-card p-8 rounded-2xl border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group">
      <div className="h-12 w-12 bg-primary/5 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary/10 transition-colors">
        <Icon className="text-primary h-6 w-6" />
      </div>
      <h3 className="text-xl font-bold mb-3 font-display">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}
