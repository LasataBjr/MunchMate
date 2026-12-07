import { useState } from "react";
import { ArrowUpRight, Package } from "lucide-react";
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
      className="group flex h-full flex-col overflow-hidden border border-gray-200 bg-white text-gray-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-red/40 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-red dark:border-gray-800 dark:bg-gray-900 dark:text-gray-100 dark:shadow-none dark:hover:border-brand-red/60 dark:hover:shadow-black/40"
    >
      {/* Product image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F7F7F7] dark:bg-gray-800">
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={machine.name}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-contain p-5 transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-400 dark:text-gray-500">
            <Package className="h-12 w-12 stroke-[1.2]" aria-hidden="true" />
            <span className="text-xs font-medium">Image unavailable</span>
          </div>
        )}
      </div>

      {/* Product information */}
      <div className="flex flex-1 flex-col p-5">
        <div>
          <h2 className="line-clamp-2 text-lg font-semibold leading-snug tracking-tight text-gray-900 transition-colors group-hover:text-brand-red dark:text-gray-100">
            {machine.name}
          </h2>

          {machine.model_number && (
            <p className="mt-2 mb-4 text-xs font-medium tracking-wider text-gray-500 dark:text-gray-400">
              MODEL {machine.model_number}
            </p>
          )}
        </div>

        {/* Price and action */}
        <div className="mt-5 flex items-end justify-between gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">
          <div>
            <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
              Starting from
            </p>

            <p className="text-lg font-bold tracking-tight text-gray-900 tabular-nums dark:text-white">
              {formatNpr(machine.price_npr)}
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-red transition-all group-hover:gap-3">
            View machine
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default MachineCard;