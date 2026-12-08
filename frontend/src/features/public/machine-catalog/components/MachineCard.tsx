
import { useState } from "react";
import { Package } from "lucide-react";
import { Link } from "react-router-dom";

import { formatNpr } from "../../../../utils/formatPrice";
import { getImageUrl } from "../../../../utils/imageUrl";

import type { Machine } from "../types/machine.types";

interface MachineCardProps {
  machine: Machine;
}

function MachineCard({ machine }: MachineCardProps) {
  const imageUrl = getImageUrl(machine.primary_image);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Link
      to={`/machines/${machine.id}`}
      className="group flex h-full flex-col rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-red"
    >
      {/* Image panel */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#EEEEEE] transition-shadow duration-300 group-hover:shadow-lg dark:bg-gray-800 dark:group-hover:shadow-black/40 sm:aspect-square">
       

        {/* Machine image */}
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={machine.name}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-contain p-8 pb-16 transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 pb-10 text-gray-400 dark:text-gray-500">
            <Package
              className="h-12 w-12 stroke-[1.2]"
              aria-hidden="true"
            />
            <span className="text-xs font-medium">
              Image unavailable
            </span>
          </div>
        )}

        {/* Bottom row: machine category */}
        <div className="absolute inset-x-4 bottom-4 z-10 flex items-center">
          {machine.category_name && (
            <span className="rounded-md bg-white px-3 py-1.5 text-sm font-medium text-gray-900 shadow-sm dark:bg-gray-950 dark:text-gray-100">
              {machine.category_name}
            </span>
          )}
        </div>
      </div>

      {/* Product info */}
      <div className="px-1 pt-3">
        <p className="truncate text-sm text-gray-500 dark:text-gray-400">
          Model {machine.model_number}
        </p>

        <div className="mt-0.5 flex items-start justify-between gap-4">
          <h2 className="line-clamp-2 text-base font-bold leading-snug text-gray-900 transition-colors group-hover:text-brand-red dark:text-gray-100">
            {machine.name}
          </h2>

          <div className="shrink-0 text-right">
            <p className="text-base font-medium text-gray-900 tabular-nums dark:text-white">
              {formatNpr(machine.price_npr)}
            </p>

           
          </div>
        </div>
      </div>
    </Link>
  );
}

export default MachineCard;
