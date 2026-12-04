"use client";

import { useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ProductVariantFields({
  control,
  errors,
  field,
  index,
  register,
  canRemove,
  onRemove,
}) {
  const attributeArrayName = `variants.${index}.attributes`;
  const {
    fields: attributes,
    append,
    remove,
  } = useFieldArray({
    control,
    name: attributeArrayName,
  });
  const variantErrors = errors.variants?.[index];

  return (
    <fieldset className="space-y-4 rounded-lg border border-zinc-200 p-4">
      <legend className="px-1 text-sm font-semibold text-zinc-900">
        Variant {index + 1}
        {field.variantId ? " · existing" : " · new"}
      </legend>

      {field.variantId && (
        <input
          type="hidden"
          {...register(`variants.${index}.variantId`)}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <label
            htmlFor={`variant-${index}-sku`}
            className="text-sm font-medium"
          >
            SKU
          </label>
          <Input
            id={`variant-${index}-sku`}
            maxLength={64}
            aria-invalid={Boolean(variantErrors?.sku)}
            {...register(`variants.${index}.sku`)}
          />
          {variantErrors?.sku && (
            <p className="text-sm text-destructive">
              {variantErrors.sku.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor={`variant-${index}-price`}
            className="text-sm font-medium"
          >
            Price (PKR)
          </label>
          <Input
            id={`variant-${index}-price`}
            type="number"
            min="0"
            step="0.01"
            aria-invalid={Boolean(variantErrors?.price)}
            {...register(`variants.${index}.price`, {
              valueAsNumber: true,
            })}
          />
          {variantErrors?.price && (
            <p className="text-sm text-destructive">
              {variantErrors.price.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor={`variant-${index}-stock`}
            className="text-sm font-medium"
          >
            Stock
          </label>
          <Input
            id={`variant-${index}-stock`}
            type="number"
            min="0"
            step="1"
            aria-invalid={Boolean(variantErrors?.stock)}
            {...register(`variants.${index}.stock`, {
              valueAsNumber: true,
            })}
          />
          {variantErrors?.stock && (
            <p className="text-sm text-destructive">
              {variantErrors.stock.message}
            </p>
          )}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input
          type="checkbox"
          className="size-4 accent-zinc-900"
          {...register(`variants.${index}.isActive`)}
        />
        Variant is active
      </label>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">Options</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              append({ key: "", value: "", valueType: "text" })
            }
          >
            <Plus aria-hidden="true" />
            Add option
          </Button>
        </div>

        {attributes.length === 0 && (
          <p className="text-xs text-zinc-500">
            Options are optional, for example size or color.
          </p>
        )}

        {attributes.map((attribute, attributeIndex) => {
          const attributeError =
            variantErrors?.attributes?.[attributeIndex];
          const attributeBase = `${attributeArrayName}.${attributeIndex}`;

          return (
            <div
              key={attribute.id}
              className="grid gap-2 sm:grid-cols-[1fr_1fr_9rem_auto]"
            >
              <div>
                <Input
                  aria-label={`Variant ${index + 1} option name`}
                  placeholder="Option name (e.g. Size)"
                  aria-invalid={Boolean(attributeError?.key)}
                  {...register(`${attributeBase}.key`)}
                />
                {attributeError?.key && (
                  <p className="mt-1 text-xs text-destructive">
                    {attributeError.key.message}
                  </p>
                )}
              </div>
              <div>
                <select
                  aria-label={`Variant ${index + 1} option value type`}
                  className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  {...register(`${attributeBase}.valueType`)}
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="boolean">Boolean</option>
                  <option value="json">JSON</option>
                </select>
                {attributeError?.valueType && (
                  <p className="mt-1 text-xs text-destructive">
                    {attributeError.valueType.message}
                  </p>
                )}
              </div>
              <div>
                <Input
                  aria-label={`Variant ${index + 1} option value`}
                  placeholder="Option value"
                  aria-invalid={Boolean(attributeError?.value)}
                  {...register(`${attributeBase}.value`)}
                />
                {attributeError?.value && (
                  <p className="mt-1 text-xs text-destructive">
                    {attributeError.value.message}
                  </p>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove option from variant ${index + 1}`}
                onClick={() => remove(attributeIndex)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          );
        })}
      </div>

      {canRemove && !field.variantId && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={onRemove}
          >
            <Trash2 aria-hidden="true" />
            Remove new variant
          </Button>
        </div>
      )}
    </fieldset>
  );
}
