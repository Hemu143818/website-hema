import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useLogin, useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Loader2, Sparkles, ShieldCheck, Store, KeyRound } from "lucide-react";

export default function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const { login } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token);
        toast({ title: "Welcome back!", description: `Logged in as ${data.user.name} (${data.user.role}).` });
        
        if (data.user.role === "admin") {
          setLocation("/admin");
        } else if (data.user.role === "seller") {
          setLocation("/seller");
        } else {
          setLocation("/");
        }
      },
      onError: (err: any) => {
        toast({ 
          title: "Sign in failed", 
          description: err?.data?.error || "Invalid email or password.", 
          variant: "destructive" 
        });
      },
    },
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: (data) => {
        login(data.token);
        toast({ title: "Welcome to Bhaskar Jewellery!", description: "Account created successfully." });
        setLocation("/");
      },
      onError: (err: any) => {
        toast({ 
          title: "Registration failed", 
          description: err?.data?.error || "Could not register account.", 
          variant: "destructive" 
        });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      loginMutation.mutate({ data: { email: form.email.trim(), password: form.password } });
    } else {
      registerMutation.mutate({ 
        data: { 
          name: form.name.trim(), 
          email: form.email.trim(), 
          phone: form.phone.trim() || undefined, 
          password: form.password 
        } 
      });
    }
  };

  const handleFillDemo = (email: string) => {
    setMode("login");
    setForm({
      name: "",
      email,
      phone: "",
      password: "(hemanth)1234",
    });
  };

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <span className="text-xs tracking-[0.3em] uppercase text-primary font-bold">
            <Sparkles className="w-3.5 h-3.5 inline-block mr-1" /> Bhaskar Jewellery
          </span>
          <h1 className="text-3xl font-serif font-bold mt-2 text-foreground">
            {mode === "login" ? "Showroom Sign In" : "Create Patron Account"}
          </h1>
          <p className="text-muted-foreground text-xs mt-2">
            {mode === "login"
              ? "Access your showroom pre-orders, direct seller chat, and saved pieces."
              : "Register to pre-order jewellery for in-store pickup and track custom bookings."}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex border-b border-border mb-6">
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-3 text-xs tracking-widest uppercase font-semibold transition-colors ${
                mode === m ? "text-primary border-b-2 border-primary -mb-px" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m === "login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="space-y-1">
              <label className="text-[11px] tracking-wider uppercase font-semibold text-muted-foreground">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ramesh Kumar"
                className="w-full bg-card border border-border px-3.5 py-2.5 text-xs focus:outline-hidden focus:border-primary transition-colors rounded-xs"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] tracking-wider uppercase font-semibold text-muted-foreground">Email Address *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="name@example.com"
              className="w-full bg-card border border-border px-3.5 py-2.5 text-xs focus:outline-hidden focus:border-primary transition-colors rounded-xs"
            />
          </div>

          {mode === "register" && (
            <div className="space-y-1">
              <label className="text-[11px] tracking-wider uppercase font-semibold text-muted-foreground">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+91 98765 43210"
                className="w-full bg-card border border-border px-3.5 py-2.5 text-xs focus:outline-hidden focus:border-primary transition-colors rounded-xs font-mono"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] tracking-wider uppercase font-semibold text-muted-foreground">Password *</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="••••••••"
                className="w-full bg-card border border-border px-3.5 py-2.5 pr-10 text-xs focus:outline-hidden focus:border-primary transition-colors rounded-xs font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground py-3.5 text-xs tracking-widest uppercase font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-2 rounded-xs"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === "login" ? "Sign In to Account" : "Create Patron Account"}
          </button>
        </form>

        {/* Demo Credentials Quick Fill */}
        <div className="mt-8 pt-6 border-t border-border/80">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold block text-center mb-3">
            <KeyRound className="w-3 h-3 inline-block mr-1" /> Quick Demo Credentials
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleFillDemo("hemanthy770@gmail.com")}
              className="p-2.5 border border-border hover:border-primary/60 bg-card rounded-xs text-left transition-colors text-xs flex flex-col"
            >
              <span className="font-semibold text-primary flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Account
              </span>
              <span className="text-[10px] text-muted-foreground truncate">hemanthy770@gmail.com</span>
            </button>

            <button
              onClick={() => handleFillDemo("hemanthy426@gmail.com")}
              className="p-2.5 border border-border hover:border-amber-500/60 bg-card rounded-xs text-left transition-colors text-xs flex flex-col"
            >
              <span className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Store className="w-3.5 h-3.5" /> Seller Account
              </span>
              <span className="text-[10px] text-muted-foreground truncate">hemanthy426@gmail.com</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
