import { Link } from "react-router-dom";
import { useClientsStore } from "@/store/clients";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { nanoid } from "nanoid";

const Clients = () => {
  const { clients, addClient, updateClient } = useClientsStore();
  const [newClient, setNewClient] = useState({ companyName: "", clientName: "", email: "", phone: "", linkedin: "" });

  const onAdd = () => {
    if (!newClient.companyName || !newClient.clientName || !newClient.email) return;
    addClient({ id: nanoid(), companyName: newClient.companyName, clientName: newClient.clientName, email: newClient.email, phone: newClient.phone, linkedin: newClient.linkedin, socials: [] });
    setNewClient({ companyName: "", clientName: "", email: "", phone: "", linkedin: "" });
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Clients</h1>
        <Button asChild variant="secondary"><Link to="/">Back</Link></Button>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">Add client</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-5 gap-3">
            <div>
              <Label>Company</Label>
              <Input value={newClient.companyName} onChange={(e) => setNewClient({ ...newClient, companyName: e.target.value })} />
            </div>
            <div>
              <Label>Client</Label>
              <Input value={newClient.clientName} onChange={(e) => setNewClient({ ...newClient, clientName: e.target.value })} />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={newClient.email} onChange={(e) => setNewClient({ ...newClient, email: e.target.value })} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={newClient.phone} onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })} />
            </div>
            <div>
              <Label>LinkedIn</Label>
              <Input value={newClient.linkedin} onChange={(e) => setNewClient({ ...newClient, linkedin: e.target.value })} />
            </div>
          </div>
          <div className="mt-3">
            <Button onClick={onAdd}>Add</Button>
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">Client list</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>LinkedIn</TableHead>
                <TableHead>Socials</TableHead>
                <TableHead>Research</TableHead>
                <TableHead>Send Email</TableHead>
                <TableHead>Report</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>{c.companyName}</TableCell>
                  <TableCell>{c.clientName}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.phone || "-"}</TableCell>
                  <TableCell>
                    {c.linkedin ? (
                      <a href={c.linkedin} target="_blank" rel="noreferrer" className="underline text-primary">Profile</a>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    {c.socials && c.socials.length > 0 ? c.socials.map((s, i) => (
                      <a key={i} href={s} target="_blank" rel="noreferrer" className="underline text-primary mr-2">{new URL(s).hostname}</a>
                    )) : "-"}
                  </TableCell>
                  <TableCell>
                    <Button size="sm" onClick={() => updateClient(c.id, { researched: true })}>Research</Button>
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="secondary">Send Email</Button>
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant={c.caseStudyMd ? "default" : "outline"}>{c.caseStudyMd ? "View" : "Generate"}</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Clients;


