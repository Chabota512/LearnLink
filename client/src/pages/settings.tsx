import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";

export default function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(false);
  const [autoSave, setAutoSave] = useState(true);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="py-6">
        <h1 className="text-2xl font-semibold mb-1">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your preferences and account
        </p>
      </div>

      <div className="space-y-8 py-4">
        <div>
          <h2 className="text-lg font-semibold mb-4">Profile</h2>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name" className="text-xs text-muted-foreground">
                Name
              </Label>
              <Input
                id="name"
                defaultValue="John Doe"
                className="border-0 border-b rounded-none focus-visible:ring-0 text-sm"
                data-testid="input-name"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="email" className="text-xs text-muted-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                defaultValue="john@example.com"
                className="border-0 border-b rounded-none focus-visible:ring-0 text-sm"
                data-testid="input-email"
              />
            </div>
            <Button variant="default" size="sm" data-testid="button-save">
              Save Changes
            </Button>
          </div>
        </div>

        <Separator />

        <div>
          <h2 className="text-lg font-semibold mb-4">Notifications</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div className="space-y-0.5">
                <Label htmlFor="notifications" className="text-sm font-medium">
                  Push Notifications
                </Label>
                <p className="text-xs text-muted-foreground">
                  Get notified about new insights
                </p>
              </div>
              <Switch
                id="notifications"
                checked={notifications}
                onCheckedChange={setNotifications}
                data-testid="switch-notifications"
              />
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="space-y-0.5">
                <Label htmlFor="daily-reminder" className="text-sm font-medium">
                  Daily Learning Reminder
                </Label>
                <p className="text-xs text-muted-foreground">
                  Daily prompts to add new concepts
                </p>
              </div>
              <Switch
                id="daily-reminder"
                checked={dailyReminder}
                onCheckedChange={setDailyReminder}
                data-testid="switch-daily"
              />
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <h2 className="text-lg font-semibold mb-4">Preferences</h2>
          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5">
              <Label htmlFor="auto-save" className="text-sm font-medium">
                Auto-save Concepts
              </Label>
              <p className="text-xs text-muted-foreground">
                Save your work automatically
              </p>
            </div>
            <Switch
              id="auto-save"
              checked={autoSave}
              onCheckedChange={setAutoSave}
              data-testid="switch-autosave"
            />
          </div>
        </div>

        <Separator />

        <div>
          <h2 className="text-lg font-semibold mb-4">Data & Privacy</h2>
          <div className="space-y-2">
            <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-export">
              Export All Data
            </Button>
            <Button variant="destructive" size="sm" className="w-full justify-start" data-testid="button-delete">
              Delete Account
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
