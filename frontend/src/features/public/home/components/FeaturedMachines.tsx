
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Boxes } from "lucide-react";

import Container from "../../../../components/layout/Container";
import { buttonStyles } from "../../../../components/ui/Button";
import { getMachines } from "../../../../services/api/machines.api";

import type { Machine } from "../../machine-catalog/types/machine.types";
import MachineCard from "../../machine-catalog/components/MachineCard";

function FeaturedMachines() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchMachines() {
      try {
        setLoading(true);
        setError(false);

        const response = await getMachines();

        if (!cancelled) {
          setMachines(response.machines.slice(0, 3));
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMachines();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="bg-surface py-12 sm:py-16 lg:py-20">
      <Container>
        {/* Section heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-accent sm:text-3xl">
              Featured machines
            </h2>

            <p className="mt-2 text-sm leading-6 text-fg-muted sm:text-base">
              Explore some of our available vending machines.
            </p>
          </div>

          <Link
            to="/machines"
            className="hidden shrink-0 items-center gap-2 text-sm font-semibold text-accent transition-colors hover:underline sm:inline-flex"
          >
            See all machines
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 sm:mt-9">
          {/* Loading skeleton */}
          {loading && (
            <div
              role="status"
              aria-label="Loading featured machines"
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
            >
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="overflow-hidden rounded-xl border border-line bg-card p-3 shadow-sm"
                >
                  <div className="aspect-[4/3] animate-pulse rounded-lg bg-hover" />

                  <div className="space-y-3 p-2 pt-4">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-hover" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-hover" />
                    <div className="h-9 w-full animate-pulse rounded-lg bg-hover" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-10 text-center dark:border-red-500/30 dark:bg-red-500/10">
              <p className="font-medium text-red-700 dark:text-red-400">
                Unable to load featured machines.
              </p>

              <p className="mt-2 text-sm text-fg-muted">
                Please visit our catalogue to explore available machines.
              </p>

              <Link
                to="/machines"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
              >
                Browse catalogue
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {/* Machine cards */}
          {!loading && !error && machines.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {machines.map((machine) => (
                <MachineCard key={machine.id} machine={machine} />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && machines.length === 0 && (
            <div className="rounded-xl border border-dashed border-line bg-surface-alt px-5 py-12 text-center sm:py-14">
              <Boxes
                className="mx-auto h-10 w-10 text-fg-muted"
                aria-hidden="true"
              />

              <p className="mt-4 font-medium text-fg">
                No machines available yet
              </p>

              <p className="mt-1 text-sm text-fg-muted">
                Please check back soon.
              </p>
            </div>
          )}
        </div>

        {/* Mobile: View all machines */}
        <div className="mt-7 text-center sm:hidden">
          <Link
            to="/machines"
            className={buttonStyles({ variant: "secondary" })}
          >
            Browse all machines
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  );
}

export default FeaturedMachines;
