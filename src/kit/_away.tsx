'use client'

import { useEffect, useRef, useState } from 'react'
import { Button } from '@ui-sdk/react/button'
import { ArrowLeft, ArrowRight, ArrowUpRight, Heart, Shuffle, X } from 'lucide-react'
import { GravityField, GravityPad, useGravity, type GravityItem } from './gravity'
import { Island, type IslandId } from './_away-island'
import './_away.css'

type Destination = GravityItem & {
  id: IslandId
  country: string
  days: readonly [string, string, string]
}

const places = [
  {
    id: 'santorini',
    label: 'Santorini',
    country: 'Greece',
    weights: [52, 36, 12],
    days: [
      'Wander the cliff paths of Fira and stop for sunset in Imerovigli.',
      'Explore the ruins of Akrotiri, then stretch out on the black sand at Perissa.',
      'Visit the galleries in Oia and follow the steps down to Ammoudi Bay.',
    ],
  },
  {
    id: 'kyoto',
    label: 'Kyoto',
    country: 'Japan',
    weights: [3, 83, 14],
    days: [
      'Follow the stone lanes of Higashiyama to the terrace at Kiyomizu-dera.',
      'Walk through the Arashiyama bamboo grove and cross the river on Togetsukyo Bridge.',
      'Start early at Fushimi Inari, then take a tea break in Gion.',
    ],
  },
  {
    id: 'bora',
    label: 'Bora Bora',
    country: 'French Polynesia',
    weights: [91, 2, 7],
    days: [
      'Spend the afternoon on the soft sand at Matira Beach.',
      'Join a guided lagoon tour for coral gardens and a picnic on a motu.',
      'Explore Vaitape by bike and watch the sun dip behind the reef.',
    ],
  },
  {
    id: 'marrakech',
    label: 'Marrakech',
    country: 'Morocco',
    weights: [4, 48, 48],
    days: [
      'Discover the courtyards of Bahia Palace and wander the medina.',
      'Head out to the foothills of the Atlas Mountains for a guided village walk.',
      'See the colors of Jardin Majorelle, then sample the food stalls at Jemaa el-Fna.',
    ],
  },
  {
    id: 'zermatt',
    label: 'Zermatt',
    country: 'Switzerland',
    weights: [2, 6, 92],
    days: [
      'Walk the timber-lined streets of Hinterdorf and visit the Matterhorn Museum.',
      'Take the cog railway to Gornergrat for a panorama of the glaciers.',
      'Hike to the alpine lakes above Sunnegga and return for a village fondue.',
    ],
  },
] as const satisfies readonly Destination[]

const key = 'forma.away.saved'
function useSavedTrips() {
  const [saved, setSaved] = useState<IslandId[]>([])
  useEffect(() => {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem(key) || '[]')
      if (Array.isArray(ids)) setSaved(places.map((p) => p.id).filter((id) => ids.includes(id)))
    } catch {
      // Keep the collection usable in memory when storage isn't available.
    }
  }, [])
  function toggle(id: IslandId) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id]
    setSaved(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {}
  }
  return { saved, toggle }
}

function Save({ place, saved, toggle }: { place: Destination } & ReturnType<typeof useSavedTrips>) {
  const pinned = saved.includes(place.id)
  return (
    <Button
      type="button"
      className="aw-heart"
      aria-pressed={pinned}
      aria-label={pinned ? 'Unsave ' + place.label : 'Save ' + place.label}
      onClick={() => toggle(place.id)}
    >
      <Heart size={21} fill={pinned ? 'currentColor' : 'none'} />
    </Button>
  )
}

type AwayProps = { depth?: number; motion?: boolean; accent?: string }

export function Away({ depth = 0.84, motion = true }: AwayProps) {
  const gravity = useGravity({ items: places, defaultWeights: places[0].weights })
  const { active } = gravity
  const collection = useSavedTrips()
  const favorites = places.filter((place) => collection.saved.includes(place.id))
  const [panel, setPanel] = useState<'saved' | 'trip' | null>(null)
  const modal = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!panel) return
    const dialog = modal.current!
    dialog.showModal()
    return () => dialog.close()
  }, [panel])

  function move(step: number) {
    const next = (places.indexOf(active) + step + places.length) % places.length
    gravity.setWeights(places[next].weights)
  }

  return (
    <section className="fm-away" data-fm-motion={motion ? 'on' : 'off'} aria-label="Away trip finder">
      <div className="aw-page" data-place={active.id}>
        <div className="aw-sky" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <header className="aw-head">
          <div className="aw-logo">
            <svg aria-hidden="true" viewBox="0 0 48 42" width="41" height="37">
              <circle cx="24" cy="20" r="16" fill="#ff6c36" />
              <path fill="#143e4c" d="M1 37L21 10l5 8 4-5 17 24H29l-9-12-5 6h10l5 6Z" />
            </svg>
            Away
          </div>
          <Button
            type="button"
            aria-label="Surprise me"
            onClick={() => move(1 + Math.floor(Math.random() * (places.length - 1)))}
          >
            <Shuffle size={17} /> <span>Surprise me</span>
          </Button>
          <Button
            type="button"
            className="aw-saved"
            aria-label="Saved trips"
            onClick={() => setPanel('saved')}
          >
            <Heart size={17} /> <span>Saved</span>({favorites.length})
          </Button>
        </header>
        <div className="aw-body">
          <h2>
            Find your <em>escape.</em>
          </h2>
          <div className="aw-blend">
            <p>Drag the dot toward your kind of trip.</p>
            <GravityPad
              gravity={gravity}
              axes={['Beach', 'Culture', 'Adventure']}
              label="Vacation preferences"
            />
          </div>
          <GravityField
            label="Destinations"
            className="aw-field"
            gravity={gravity}
            motion={motion}
            depth={depth}
            renderItem={(place, current) => (
              <>
                <Island place={place.id} />
                {!current && <span className="aw-caption">{place.label}</span>}
              </>
            )}
          />
          <div className="aw-current">
            <div className="aw-step">
              <Button type="button" aria-label="Previous destination" onClick={() => move(-1)}>
                <ArrowLeft size={19} />
              </Button>
              <Button type="button" aria-label="Next destination" onClick={() => move(1)}>
                <ArrowRight size={19} />
              </Button>
            </div>
            <div className="aw-name">
              <h3>{active.label}</h3>
              <span>{active.country}</span>
            </div>
            <Save {...collection} place={active} />
            <Button type="button" className="aw-action" onClick={() => setPanel('trip')}>
              View trip <ArrowUpRight size={18} />
            </Button>
          </div>
        </div>
        {panel && (
          <dialog
            ref={modal}
            className="aw-modal"
            aria-label={panel === 'saved' ? 'Saved trips' : active.label + ' itinerary'}
            onCancel={() => setPanel(null)}
            onClick={(e) => {
              if (e.target === e.currentTarget) setPanel(null)
            }}
          >
            <div className="aw-sheet">
              <div className="aw-sheet-top">
                {panel === 'saved' ? 'Saved trips' : 'Three days in ' + active.country}
                <Button type="button" aria-label="Close" onClick={() => setPanel(null)}>
                  <X size={19} />
                </Button>
              </div>
              {panel === 'saved' ? (
                favorites.length ? (
                  favorites.map((place) => (
                    <div className="aw-choice" key={place.id}>
                      <Button
                        type="button"
                        aria-label={'Open ' + place.label + ' itinerary'}
                        onClick={() => {
                          gravity.setWeights(place.weights)
                          setPanel('trip')
                        }}
                      >
                        <Island place={place.id} />
                        <span>
                          {place.label}
                          <small>{place.country}</small>
                        </span>
                      </Button>
                      <Save place={place} {...collection} />
                    </div>
                  ))
                ) : (
                  <p>Tap the heart beside a destination to save it here.</p>
                )
              ) : (
                <>
                  <div className="aw-summary">
                    <Island place={active.id} />
                    <h3>{active.label}</h3>
                    <Save place={active} {...collection} />
                  </div>
                  <ol>
                    {active.days.map((day, i) => (
                      <li key={i}>
                        <strong>Day {i + 1}</strong>
                        {day}
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          </dialog>
        )}
      </div>
    </section>
  )
}
