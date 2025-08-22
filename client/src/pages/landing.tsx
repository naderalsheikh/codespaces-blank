import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { File, Users, Workflow, Shield, Clock, BarChart3 } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-light-grey to-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <File className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-dark-slate">ContractFlow</h1>
            </div>
            <Button 
              onClick={handleLogin}
              className="bg-primary hover:bg-primary/90"
              data-testid="button-login"
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="mb-8">
            <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Shield className="w-4 h-4" />
              <span>Enterprise-Grade Contract Management</span>
            </div>
            <h1 className="text-5xl font-bold text-dark-slate mb-6">
              Streamline Your Contract Lifecycle
            </h1>
            <p className="text-xl text-neutral mb-8 max-w-2xl mx-auto">
              Complete contract management from creation to renewal. Collaborate in real-time, 
              automate workflows, and maintain compliance with our enterprise CLM platform.
            </p>
            <div className="flex items-center justify-center space-x-4">
              <Button 
                size="lg"
                onClick={handleLogin}
                className="bg-primary hover:bg-primary/90 px-8 py-3"
                data-testid="button-get-started"
              >
                Get Started
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-primary text-primary hover:bg-primary/5 px-8 py-3"
                data-testid="button-learn-more"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-dark-slate mb-4">
              Everything You Need for Contract Management
            </h2>
            <p className="text-lg text-neutral max-w-2xl mx-auto">
              Powerful features designed to streamline your contract processes and improve efficiency
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <File className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-dark-slate">Smart Contract Creation</CardTitle>
                <CardDescription>
                  Create contracts from templates with dynamic fields and intelligent clause suggestions
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <CardTitle className="text-dark-slate">Real-time Collaboration</CardTitle>
                <CardDescription>
                  Multi-user editing, threaded comments, and track changes for seamless teamwork
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                  <Workflow className="w-6 h-6 text-accent" />
                </div>
                <CardTitle className="text-dark-slate">Automated Workflows</CardTitle>
                <CardDescription>
                  Custom approval chains, e-signature integration, and automated notifications
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-dark-slate">Compliance & Security</CardTitle>
                <CardDescription>
                  Enterprise-grade security with audit trails and compliance reporting
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-secondary" />
                </div>
                <CardTitle className="text-dark-slate">Lifecycle Management</CardTitle>
                <CardDescription>
                  Track contracts from creation to renewal with automated alerts and reminders
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-gray-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-neutral/10 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-neutral" />
                </div>
                <CardTitle className="text-dark-slate">Analytics & Insights</CardTitle>
                <CardDescription>
                  Comprehensive reports on cycle times, compliance, and contract performance
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto text-center px-6">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Contract Management?
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of organizations already using ContractFlow to streamline their contract processes.
          </p>
          <Button 
            size="lg"
            onClick={handleLogin}
            variant="secondary"
            className="px-8 py-3"
            data-testid="button-start-trial"
          >
            Start Your Free Trial
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-slate text-white py-12">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <File className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-semibold">ContractFlow</span>
            </div>
            <p className="text-gray-400">
              © 2024 ContractFlow. Enterprise contract lifecycle management.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
