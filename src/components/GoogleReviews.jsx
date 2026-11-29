// src/components/GoogleReviews.jsx
// Hard-coded Google reviews copied from the Google Business Profile.
import { useRef } from 'react'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
// Update this list by hand when new reviews arrive.
const RATING = 5.0

const REVIEWS = [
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
        <span className="reviews__score">{RATING.toFixed(1)}</span>
        <Stars count={5} />
        <span className="reviews__label">Google reviews</span>
      </div>

      <div className="reviews__grid" ref={gridRef}>
        {REVIEWS.map((r) => (
          <figure className="reviews__card" key={r.author}>
            <div className="reviews__top">
              <span className="reviews__avatar" aria-hidden="true">{r.author.charAt(0)}</span>
              <div>
                <span className="reviews__name">{r.author}</span>
                <span className="reviews__meta">{r.meta}</span>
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
