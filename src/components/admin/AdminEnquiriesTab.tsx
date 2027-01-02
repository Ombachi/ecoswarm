import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Briefcase, Mail, Phone, Users, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function AdminEnquiriesTab() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEnquiries() {
      setLoading(true);
      const { data } = await (supabase as any)
        .from("training_enquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) setEnquiries(data);
      setLoading(false);
    }
    fetchEnquiries();
  }, []);

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary" />
          Corporate ESG & Team Training Enquiries ({enquiries.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Loading enquiries...</p>
        ) : enquiries.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No corporate training enquiries yet.</p>
        ) : (
          <div className="divide-y divide-border/40">
            {enquiries.map((e) => (
              <div key={e.id} className="py-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-foreground">{e.company}</span>
                    <Badge variant="secondary" className="text-[10px]">{e.team_size} team members</Badge>
                  </div>
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(e.created_at).toLocaleDateString("en-GB")}
                  </span>
                </div>
                <p className="text-xs text-foreground font-medium">Contact: {e.contact_name}</p>
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <a href={`mailto:${e.email}`} className="flex items-center gap-1 text-primary hover:underline">
                    <Mail className="w-3.5 h-3.5" /> {e.email}
                  </a>
                  {e.phone && (
                    <a href={`tel:${e.phone}`} className="flex items-center gap-1 hover:underline">
                      <Phone className="w-3.5 h-3.5" /> {e.phone}
                    </a>
                  )}
                </div>
                {e.focus && <p className="text-xs text-muted-foreground"><span className="font-semibold">Focus:</span> {e.focus}</p>}
                {e.message && <p className="text-xs italic text-muted-foreground bg-muted/40 p-2 rounded-lg mt-1">{e.message}</p>}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
