"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { BIKES_BY_ID, CATEGORY_DOORS, type BikeId, type TypeDoorCategoryId } from "@/data/bikes";
import { formatInr } from "@/lib/formatInr";
import { scrollDirector } from "@/lib/scrollDirector";
import { openBikeWithSlats, useShowroomStore } from "@/state/showroomStore";
import { Button } from "@/components/ui/Button";
import "./TypesSection.css";

export function TypesSection() {
  const isTouch = useShowroomStore((s) => s.isTouch);
  const [openDoorId, setOpenDoorId] = useState<TypeDoorCategoryId>("street");
  const [selectedModelByDoor, setSelectedModelByDoor] = useState<Record<TypeDoorCategoryId, BikeId>>({
    adventure: "ktm-390-adventure-r",
    naked: "ktm-390-duke",
    enduro: "350-exc-f",
    street: "rc-390",
    touring: "1290-super-adventure-s",
  });
  const hoverTimerRef = useRef<number | null>(null);

  const scheduleHoverOpen = (doorId: TypeDoorCategoryId) => {
    if (isTouch) return;
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => setOpenDoorId(doorId), 90);
  };

  const cancelHoverOpen = () => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  return (
    <section
      id="types"
      data-section-sleep="true"
      data-asleep="false"
      className="ktm-types"
      aria-label="KTM motorcycle category doors"
    >
      <div className="ktm-doors-row">
        {CATEGORY_DOORS.map((door) => {
          const isOpen = openDoorId === door.id;
          const activeBikeId = selectedModelByDoor[door.id] ?? door.bikeIds[0];
          const activeBike = BIKES_BY_ID[activeBikeId];
          const leadPhoto = activeBike.gallery[0];

          return (
            <article
              key={door.id}
              className="ktm-door"
              data-door-id={door.id}
              data-open={isOpen ? "true" : "false"}
              onMouseEnter={() => scheduleHoverOpen(door.id)}
              onMouseLeave={cancelHoverOpen}
            >
              {!isOpen && (
                <button
                  type="button"
                  className="ktm-door-closed-trigger"
                  aria-label={`Open ${door.label} category`}
                  aria-expanded="false"
                  onClick={() => setOpenDoorId(door.id)}
                />
              )}

              <div className="ktm-door-inner">
                <h2 className="ktm-door-title">{door.label}</h2>

                <div className="ktm-door-visual">
                  <div className={`ktm-door-photo-wrap ${leadPhoto.isCutout ? "is-cutout" : "is-framed"}`}>
                    <img
                      src={leadPhoto.src}
                      alt={`${activeBike.name} — ${leadPhoto.label}`}
                      className="ktm-door-real-img"
                    />
                  </div>
                </div>

                <div
                  className="ktm-door-body"
                  aria-hidden={!isOpen}
                  ref={(el) => {
                    if (el) el.inert = !isOpen;
                  }}
                >
                  <div className="ktm-door-copy-col">
                    <p className="ktm-door-desc">{door.description}</p>
                    <div className="ktm-door-cta-row">
                      <Button
                        label="Inspect in Showroom"
                        variant="dark"
                        onClick={(e) =>
                          openBikeWithSlats(
                            activeBikeId,
                            () => scrollDirector.scrollTo("bikes", { immediate: true }),
                            { triggerEl: e.currentTarget }
                          )
                        }
                      />
                      <Link href={`/models/${activeBike.slug}`} className="ktm-door-spec-link">
                        Full Model Dossier →
                      </Link>
                    </div>
                  </div>

                  <div className="ktm-door-models" role="group" aria-label={`${door.label} category models`}>
                    {door.bikeIds.map((bid) => {
                      const b = BIKES_BY_ID[bid];
                      const selected = bid === activeBikeId;
                      return (
                        <button
                          key={bid}
                          type="button"
                          className="ktm-door-model-btn"
                          data-selected={selected ? "true" : "false"}
                          aria-pressed={selected}
                          onClick={() =>
                            setSelectedModelByDoor((prev) => ({
                              ...prev,
                              [door.id]: bid,
                            }))
                          }
                        >
                          <span>
                            {b.name}
                            {b.indiaStatus !== "Active India Retail" && (
                              <span className="ktm-door-model-note"> · {b.indiaStatus}</span>
                            )}
                          </span>
                          <span className="ktm-door-model-price">{formatInr(b.priceInr)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
