
import { z } from "zod";

export const createOrderSchema = z.object({
  quotation_id: z.number().int().positive(),

  items: z.array(
    z.object({
      quotation_item_id: z.number().int().positive(),
      quantity: z.number().int().positive(),
    })
  )
    .min(1)
    .max(50)
    .superRefine((items, ctx) => {
      const ids = new Set<number>();

      items.forEach((item, index) => {
        if (ids.has(item.quotation_item_id)) {
          ctx.addIssue({
            code: "custom",
            path: [index, "quotation_item_id"],
            message: "A quotation item can only be selected once",
          });
        }

        ids.add(item.quotation_item_id);
      });
    }),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
