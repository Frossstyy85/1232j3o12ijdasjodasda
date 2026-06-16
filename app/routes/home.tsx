import { useRef, useState } from "react";
import { FileIcon, PaperclipIcon, UploadIcon, XIcon } from "lucide-react";
import type { Route } from "./+types/home";
import { Alert, AlertDescription } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";
import { submitTicket as submitTicketRequest } from "../tickets-api";

type TicketFile = {
  id: string;
  name: string;
};

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Ticket" },
    { name: "description", content: "Submit a support ticket" },
  ];
}

export default function Home() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<TicketFile[]>([]);
  const [category, setCategory] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackType, setFeedbackType] = useState<"success" | "error">(
    "success",
  );

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;

    setFiles((current) => [
      ...current,
      ...Array.from(fileList).map((file) => ({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        name: file.name,
      })),
    ]);
  }

  function removeFile(id: string) {
    setFiles((current) => current.filter((file) => file.id !== id));
  }

  async function submitTicket(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const subject = String(formData.get("subject") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const selectedCategory = String(formData.get("category") || "").trim();

    if (!subject || !description || !selectedCategory) {
      setFeedbackType("error");
      setFeedback("Please fill in the required fields.");
      return;
    }

    try {
      setIsSubmitting(true);
      await submitTicketRequest({
        title: subject,
        description,
        category: selectedCategory,
      });
      setFeedbackType("success");
      setFeedback("Ticket submitted.");
      form.reset();
      setCategory("");
      setFiles([]);
    } catch (error) {
      setFeedbackType("error");
      setFeedback(error instanceof Error ? error.message : "Submit failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground">
      <section className="mx-auto w-full max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">New ticket</CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={submitTicket} noValidate className="space-y-6">
              {feedback && (
                <Alert
                  variant={feedbackType === "error" ? "destructive" : "default"}
                  className={
                    feedbackType === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : undefined
                  }
                >
                  <AlertDescription>{feedback}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  name="subject"
                  required
                  type="text"
                  onChange={() => setFeedback("")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  required
                  rows={6}
                  onChange={() => setFeedback("")}
                />
              </div>

              <div className="space-y-2">
                <Label id="category-label">Category</Label>
                <input type="hidden" name="category" value={category} />
                <Select
                  value={category}
                  onValueChange={(value) => {
                    setCategory(value);
                    setFeedback("");
                  }}
                >
                  <SelectTrigger
                    aria-labelledby="category-label"
                    className="w-full"
                  >
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectGroup>
                      <SelectItem value="technical">Technical</SelectItem>
                      <SelectItem value="billing">Billing</SelectItem>
                      <SelectItem value="account">Account</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="files">Additional files</Label>
                <input
                  ref={fileInputRef}
                  id="files"
                  type="file"
                  multiple
                  onChange={(event) => {
                    addFiles(event.currentTarget.files);
                    event.currentTarget.value = "";
                    setFeedback("");
                  }}
                  className="hidden"
                />

                <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 transition-colors hover:bg-muted/50">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-background">
                        <PaperclipIcon className="size-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Attach files</p>
                        <p className="text-sm text-muted-foreground">
                          {files.length
                            ? `${files.length} file${files.length === 1 ? "" : "s"} selected`
                            : "Add screenshots or documents"}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full sm:w-auto"
                    >
                      <UploadIcon className="size-4" />
                      Choose files
                    </Button>
                  </div>

                  {files.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {files.map((file) => (
                        <Badge
                          key={file.id}
                          variant="outline"
                          className="h-8 max-w-full gap-2 rounded-md px-2"
                        >
                          <FileIcon className="size-3 shrink-0 text-muted-foreground" />
                          <span className="max-w-[220px] truncate sm:max-w-[320px]">
                            {file.name}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => removeFile(file.id)}
                            aria-label={`Remove ${file.name}`}
                            className="-mr-1 size-5 rounded-sm text-muted-foreground hover:text-foreground"
                          >
                            <XIcon className="size-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting
                  ? "Submitting..."
                  : feedback === "Ticket submitted."
                    ? "Submitted"
                    : "Submit"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
