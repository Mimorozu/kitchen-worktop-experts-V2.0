// src/components/GoogleReviews.jsx
// Shows Google reviews. Uses live reviews from /api/reviews when that is
// configured. Otherwise falls back to the list below, which is typed in by hand
// from the Google Business Profile. Update the fallback when new reviews arrive.
import { useEffect, useRef, useState } from 'react'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'

const FALLBACK_RATING = 5.0

const FALLBACK_REVIEWS = [
  {
    author: 'Dan Round',
    meta: '1 review',
    when: 'a week ago',
    rating: 5,
    text: 'Really easy to work with! Results are great. Would recommend!',
  },
  {
    author: 'Lu Blades',
    meta: 'Local Guide · 15 reviews',
    when: '6 hours ago',
    rating: 5,
    text: 'Great team, who did a fantastic job. They helped me pick the right stone. Thank you!',
  },
  {
    author: 'Zach Nicholson',
    meta: '11 reviews · 8 photos',
    rating: 5,
    text: 'Great team and workmanship! I used the lads for my recent renovation and will definitely use you again.',
  },
  {
    author: 'Holly Frampton',
    meta: '6 reviews',
    rating: 5,
    text: "I just had my new worktops installed and I love it! The team walked me through what stones would achieve the aesthetic I was looking for and made it easy for me. I'm not a designer, so this really helped me!",
  },
]

function Stars({ count }) {
  return (
    <span className="reviews__stars" aria-label={`${count} out of 5 stars`}>
      {'★'.repeat(count)}
    </span>
  )
}

export default function GoogleReviews() {
  const gridRef = useRef(null)
  const [live, setLive] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/reviews')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json?.reviews?.length) setLive(json)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const rating = live?.rating ?? FALLBACK_RATING
  const reviews = live
    ? live.reviews.map((r) => ({ ...r, meta: '' }))
    : FALLBACK_REVIEWS

  function scrollByCard(direction) {
    const grid = gridRef.current
    if (!grid) return
    const card = grid.querySelector('.reviews__card')
    const step = (card?.offsetWidth ?? 300) + 20
    grid.scrollBy({ left: direction * step, behavior: 'smooth' })
  }

  return (
    <section className="reviews" aria-label="Google reviews">
      <div className="reviews__head">
        <span className="reviews__score">{rating.toFixed(1)}</span>
        <Stars count={5} />
        <span className="reviews__label">Google reviews</span>
      </div>

      <div className="reviews__grid" ref={gridRef}>
        {reviews.map((r, i) => (
          <figure className="reviews__card" key={`${r.author}-${i}`}>
            <img className="reviews__g" src="/google-g.png" alt="Google" width="18" height="18" />
            <div className="reviews__top">
              <span className="reviews__avatar" aria-hidden="true">{r.author.charAt(0)}</span>
              <div>
                <span className="reviews__name">{r.author}</span>
                {r.meta && <span className="reviews__meta">{r.meta}</span>}
              </div>
            </div>
            <Stars count={r.rating} />
            <blockquote className="reviews__text">{r.text}</blockquote>
          </figure>
        ))}
      </div>

      <div className="reviews__controls">
        <button className="reviews__arrow" onClick={() => scrollByCard(-1)} aria-label="Previous review">
          <CaretLeft size={20} weight="bold" />
        </button>
        <button className="reviews__arrow" onClick={() => scrollByCard(1)} aria-label="Next review">
          <CaretRight size={20} weight="bold" />
        </button>
      </div>
    </section>
  )
}
