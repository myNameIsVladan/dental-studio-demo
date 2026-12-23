// Pokret za prototipe: otkrivanje pri skrolu, paralaksa, zaglavlje i prikaz zakazivanja.
document.documentElement.classList.add('js')
const mirno = matchMedia('(prefers-reduced-motion: reduce)').matches

addEventListener('DOMContentLoaded', () => {
  const posmatrac = new IntersectionObserver(
    (z) => z.forEach((u) => u.isIntersecting && (u.target.classList.add('vidi'), posmatrac.unobserve(u.target))),
    { rootMargin: '0px 0px -8% 0px' },
  )
  document.querySelectorAll('[data-otkrij],[data-zavjesa]').forEach((e) => posmatrac.observe(e))

  const pomaci = [...document.querySelectorAll('[data-pomak]')]
  const zaglavlje = document.querySelector('[data-zaglavlje]')
  let ceka = false
  const crtaj = () => {
    ceka = false
    zaglavlje?.classList.toggle('spusteno', scrollY > 60)
    if (mirno) return
    for (const e of pomaci) {
      const r = e.parentElement.getBoundingClientRect()
      if (r.bottom < 0 || r.top > innerHeight) continue
      e.style.translate = `0 ${((r.top + r.height / 2 - innerHeight / 2) * +e.dataset.pomak).toFixed(1)}px`
    }
  }
  addEventListener('scroll', () => ceka || ((ceka = true), requestAnimationFrame(crtaj)), { passive: true })
  crtaj()

  if (mirno) document.querySelectorAll('video[autoplay]').forEach((v) => v.pause())

  // Poređenje prije i poslije: linija se sama kreće dok je posjetilac ne uzme u ruke.
  document.querySelectorAll('[data-prije-poslije]').forEach((okvir) => {
    const klizac = okvir.querySelector('input[type="range"]')
    const postavi = (v) => okvir.style.setProperty('--x', `${v}%`)
    let sam = !mirno
    let vidljiv = false
    let kadar = 0
    const korak = (t) => {
      if (!sam || !vidljiv) return (kadar = 0)
      const v = 50 + 34 * Math.sin(t / 1100)
      klizac.value = Math.round(v)
      postavi(v)
      kadar = requestAnimationFrame(korak)
    }
    const zaustavi = () => (sam = false)
    klizac.addEventListener('input', () => (zaustavi(), postavi(klizac.value)))
    klizac.addEventListener('pointerdown', zaustavi)
    klizac.addEventListener('focus', zaustavi)
    new IntersectionObserver(([u]) => {
      vidljiv = u.isIntersecting
      if (vidljiv && sam && !kadar) kadar = requestAnimationFrame(korak)
    }).observe(okvir)
  })

  document.querySelectorAll('.zk').forEach(zakazivanje)
})
