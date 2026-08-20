import { useState } from "react";
import { AdminLayout } from "./layout";
import { useListAdminUsers, getListAdminUsersQueryKey, useUpdateAdminUser } from "@workspace/api-client-react";
import { Users, Search, Loader2, Mail, Phone, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useListAdminUsers({
    query: {
      queryKey: getListAdminUsersQueryKey(),
      refetchInterval: 10000,
    }
  });

  const updateUser = useUpdateAdminUser({
    mutation: {
      onSuccess: () => {
        toast({ title: "User Updated", description: "Customer account status has been updated." });
        queryClient.invalidateQueries();
      }
    }
  });

  const handleToggleStatus = (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "disabled" : "active";
    updateUser.mutate({
      id,
      data: { status: newStatus as any }
    });
  };

  const filteredUsers = users?.filter((u: any) => {
    return !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.phone && u.phone.includes(search));
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
            Customer Accounts
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            View registered showroom patrons, manage account statuses, and review customer profiles.
          </p>
        </div>

        {/* Toolbar */}
        <div className="bg-background border border-border p-3 rounded-xs flex items-center justify-between gap-4 shadow-xs">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patrons by name, email, phone..."
              className="pl-9 text-xs h-9"
            />
          </div>
          <div className="text-xs text-muted-foreground">
            Total Registered Users: <strong className="text-foreground">{users?.length || 0}</strong>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-background border border-border rounded-xs overflow-hidden shadow-xs">
          {isLoading ? (
            <div className="flex items-center justify-center p-16">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredUsers && filteredUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 uppercase tracking-wider text-[10px] text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3.5">Patron Name</th>
                    <th className="p-3.5">Contact Details</th>
                    <th className="p-3.5">Role</th>
                    <th className="p-3.5">Registration Date</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredUsers.map((u: any) => (
                    <tr key={u.id} className="hover:bg-accent/30 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                            {u.name?.charAt(0) || "U"}
                          </div>
                          <div>
                            <span className="font-semibold text-foreground block">{u.name}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">ID: #{u.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="text-muted-foreground flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {u.email}
                        </div>
                        {u.phone && (
                          <div className="text-muted-foreground font-mono flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3" /> {u.phone}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className="capitalize font-semibold text-foreground px-2 py-0.5 bg-muted rounded-xs text-[10px]">
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3.5 text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded-xs ${
                          u.status === "active"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-red-500/15 text-red-700 dark:text-red-300"
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {u.role !== "admin" && (
                          <button
                            onClick={() => handleToggleStatus(u.id, u.status)}
                            disabled={updateUser.isPending}
                            className={`px-3 py-1 text-[10px] uppercase font-bold rounded-xs transition-colors ${
                              u.status === "active"
                                ? "border border-border text-muted-foreground hover:text-destructive"
                                : "bg-emerald-600 hover:bg-emerald-500 text-white"
                            }`}
                          >
                            {u.status === "active" ? "Disable" : "Enable"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-xs text-muted-foreground">
              No customer accounts found.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
