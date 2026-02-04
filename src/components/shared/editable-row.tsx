"use client";

import React, { useTransition, useState, ComponentProps } from "react";
import {
  useForm,
  Path,
  FieldValues,
  DefaultValues,
  UseFormReturn,
  Controller,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { cn } from "@/lib/utils";

interface GenericEditableRowProps<T extends FieldValues> {
  form: UseFormReturn<T, unknown, T>;
  label: string;
  fieldName: Path<T>;
  initialValue: string | null;
  disabled: boolean;
  placeholder: string;
  readonly?: boolean;
  inputType?: "input" | "textarea";
}

export function EditableRow<T extends FieldValues>({
  form,
  label,
  fieldName,
  initialValue,
  disabled,
  placeholder,
  readonly,
  inputType = "input",
}: GenericEditableRowProps<T>) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing && !readonly) {
    return (
      <div className="p-4 bg-muted/20 animate-in fade-in slide-in-from-top-1 duration-200 rounded-lg">
        <div className="space-y-3">
          <div className="flex flex-col gap-y-5">
            <Controller
              control={form.control}
              name={fieldName}
              render={({ field, fieldState }) => (
                <Field aria-disabled={fieldState.invalid}>
                  <FieldLabel className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {label}
                  </FieldLabel>
                  {inputType === "textarea" ? (
                    <Textarea
                      {...field}
                      // Ensure we treat the value as a string for the component
                      value={field.value ?? ""}
                      className="bg-background min-h-[100px] resize-none focus-visible:ring-1"
                      autoFocus
                      placeholder={placeholder}
                      disabled={disabled}
                    />
                  ) : (
                    <Input
                      {...field}
                      value={field.value ?? ""}
                      className="h-9 bg-background focus-visible:ring-1"
                      autoFocus
                      disabled={disabled}
                      placeholder={placeholder}
                    />
                  )}

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-8"
                onClick={() => {
                  setIsEditing(false);
                  form.reset();
                }}
                disabled={disabled}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 px-4"
                disabled={disabled}
              >
                {disabled && <Loader2 className="h-3 w-3 animate-spin mr-2" />}
                Save
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "p-4 flex items-center justify-between group transition-colors hover:bg-muted/10 rounded-lg",
        readonly && "opacity-70",
      )}
    >
      <div className="space-y-1 overflow-hidden">
        <Label className="text-[11px] uppercase tracking-wider font-bold text-muted-foreground">
          {label}
        </Label>
        <p className="text-sm font-medium leading-relaxed break-words whitespace-pre-wrap text-foreground">
          {initialValue || (
            <span className="text-muted-foreground italic font-normal">
              Not set
            </span>
          )}
        </p>
      </div>
      {!readonly && (
        <Button
          size="sm"
          onClick={() => setIsEditing(true)}
          className="opacity-0 group-hover:opacity-100 h-8 ml-4 shrink-0 transition-all border-muted-foreground/20"
        >
          Edit
        </Button>
      )}
    </div>
  );
}
