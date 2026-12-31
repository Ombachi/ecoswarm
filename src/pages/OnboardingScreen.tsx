import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { ChevronRight, MapPin, User, Loader2 } from "lucide-react";
import { kenyanCounties } from "@/data/kenyanCounties";
import { INTERNATIONAL_COUNTY, isPlaceholderName, locationFor } from "@/lib/identity";
import { toast } from "sonner";
import { postLoginDestination } from "@/lib/postLoginPath";

export function OnboardingScreen() {
  const navigate = useNavigate();
  const { user, authUserId, isLoading, refreshUser } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [county, setCounty] = useState("Nairobi");
  const [country, setCountry] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user && !name && !isPlaceholderName(user.name)) setName(user.name);
  }, [user?.id]);

  if (isLoading) return null;
  if (!authUserId) return <Navigate to="/signup" replace />;

  const isInternational = county === INTERNATIONAL_COUNTY;
  const canContinue = step === 0 ? name.trim().length > 0 : Boolean(county) && (!isInternational || country.trim().length > 0);

  const save = async () => {
    setIsSaving(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({ name: name.trim(), county, location: locationFor(county, country) })
        .eq("user_id", authUserId)
        .select("user_id");
      if (error) throw error;
      if (!data || data.length === 0) throw new Error("Your profile was not found");
      await refreshUser();
      navigate(postLoginDestination("/dashboard"));
    } catch (error) {
      toast.error(`Could not save your details: ${(error as Error)?.message || "please try again"}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleNext = () => {
    if (step === 0) setStep(1);
    else void save();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="p-4">
        <div className="flex gap-2">
          {[0, 1].map((i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>
      </div>

      <div className="flex-1 px-6 py-8 max-w-md mx-auto w-full">
        {step === 0 ? (
          <div className="animate-slide-up">
            <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center mb-6 mx-auto">
              <User className="w-10 h-10 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">What is your full name?</h1>
            <p className="text-muted-foreground mb-6">It appears on your profile and on your certificates.</p>
            <label htmlFor="onboarding-name" className="sr-only">Full name</label>
            <input
              id="onboarding-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="eco-input text-center text-lg"
              autoFocus
            />
          </div>
        ) : (
          <div className="animate-slide-up">
            <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center mb-6 mx-auto">
              <MapPin className="w-10 h-10 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Where are you based?</h1>
            <p className="text-muted-foreground mb-6">We use it for deliveries and to show your county on your profile.</p>
            <div className="space-y-2">
              <label htmlFor="onboarding-county" className="text-sm text-muted-foreground">County</label>
              <select
                id="onboarding-county"
                value={county}
                onChange={(e) => { setCounty(e.target.value); if (e.target.value !== INTERNATIONAL_COUNTY) setCountry(""); }}
                className="eco-input"
              >
                {kenyanCounties.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            {isInternational && (
              <div className="space-y-2 mt-3">
                <label htmlFor="onboarding-country" className="text-sm text-muted-foreground">Your Country</label>
                <input
                  id="onboarding-country"
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Uganda, Tanzania, Nigeria..."
                  className="eco-input"
                  autoFocus
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-6 max-w-md mx-auto w-full">
        <button
          onClick={handleNext}
          disabled={!canContinue || isSaving}
          className="w-full eco-button-primary py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
          {step === 0 ? "Continue" : "Save and continue"}
          {!isSaving && <ChevronRight className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
