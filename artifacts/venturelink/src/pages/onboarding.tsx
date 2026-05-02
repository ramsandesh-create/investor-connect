import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateUser, CreateUserBodyRole } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Briefcase, UserCircle } from "lucide-react";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [role, setRole] = useState<CreateUserBodyRole | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
    sector: "",
    location: "",
    investmentRange: "",
    portfolioSize: ""
  });

  const createUser = useCreateUser({
    mutation: {
      onSuccess: (data) => {
        toast({ title: "Profile created!" });
        setLocation(`/profile/${data.id}`);
      },
      onError: () => {
        toast({ title: "Failed to create profile", variant: "destructive" });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) return;

    createUser.mutate({
      data: {
        role,
        name: formData.name,
        email: formData.email,
        bio: formData.bio,
        sector: formData.sector,
        location: formData.location,
        investmentRange: role === 'investor' ? formData.investmentRange : undefined,
        portfolioSize: role === 'investor' ? Number(formData.portfolioSize) || undefined : undefined
      }
    });
  };

  if (!role) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <h1 className="text-4xl font-display font-bold text-center tracking-tight mb-2">Welcome to VentureLink</h1>
          <p className="text-lg text-muted-foreground text-center mb-12">How do you want to use the platform?</p>
          
          <div className="grid sm:grid-cols-2 gap-6">
            <Card 
              className="cursor-pointer hover:border-primary hover:shadow-md transition-all pt-6"
              onClick={() => setRole(CreateUserBodyRole.entrepreneur)}
            >
              <CardContent className="flex flex-col items-center text-center space-y-4">
                <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-2">
                  <Briefcase className="h-8 w-8" />
                </div>
                <h3 className="font-display font-bold text-xl">I'm an Entrepreneur</h3>
                <p className="text-muted-foreground text-sm">I want to showcase my startup and find the right investors.</p>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer hover:border-primary hover:shadow-md transition-all pt-6"
              onClick={() => setRole(CreateUserBodyRole.investor)}
            >
              <CardContent className="flex flex-col items-center text-center space-y-4">
                <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-2">
                  <UserCircle className="h-8 w-8" />
                </div>
                <h3 className="font-display font-bold text-xl">I'm an Investor</h3>
                <p className="text-muted-foreground text-sm">I want to discover and connect with promising startups.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-12 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">Set up your profile</h1>
        <p className="text-muted-foreground">Tell the network a bit about yourself.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
          </div>
          <div>
            <Label htmlFor="sector">Primary Sector</Label>
            <Input id="sector" placeholder="e.g. Fintech, SaaS" value={formData.sector} onChange={e => setFormData({...formData, sector: e.target.value})} />
          </div>
          
          {role === 'investor' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="range">Investment Range</Label>
                <Input id="range" placeholder="e.g. $100k-$500k" value={formData.investmentRange} onChange={e => setFormData({...formData, investmentRange: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="portfolio">Portfolio Size</Label>
                <Input id="portfolio" type="number" placeholder="Number of companies" value={formData.portfolioSize} onChange={e => setFormData({...formData, portfolioSize: e.target.value})} />
              </div>
            </div>
          )}
          
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea 
              id="bio" 
              className="h-32" 
              placeholder="Tell your story..."
              value={formData.bio} 
              onChange={e => setFormData({...formData, bio: e.target.value})} 
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-4">
          <Button variant="ghost" type="button" onClick={() => setRole(null)}>Back</Button>
          <Button type="submit" disabled={createUser.isPending}>Complete Profile</Button>
        </div>
      </form>
    </div>
  );
}
