"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createShopAction } from "./actions";

export default function OnboardingForm() {
  const [state, action, pending] = useActionState(createShopAction, {});

  return (
    <form action={action} className="mt-6 flex flex-col gap-4">
      <div className="grid gap-2">
        <Label htmlFor="shopName">Shop name</Label>
        <Input
          id="shopName"
          name="shopName"
          required
          minLength={2}
          maxLength={80}
          placeholder="e.g. Khan Clothing Store"
          className="h-11"
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">
          Description{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="description"
          name="description"
          rows={3}
          maxLength={300}
          placeholder="What do you sell?"
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="h-11">
        {pending ? "Creating shop…" : "Create my shop"}
      </Button>
    </form>
  );
}
