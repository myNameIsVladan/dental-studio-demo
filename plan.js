// Stomatološki dizajn "Plan osmijeha": rečenica koja se otkriva pri skrolu, 3D put implanta
// čiji kadrovi prate skrol (sa brojačem koraka i oznakama), traka teksta i lista koraka sa slikom.
// Bez skripte je sve vidljivo: rečenica je cijela, a uz implant stoji nepomična slika.
addEventListener('DOMContentLoaded', () => {
  const mirno = matchMedia('(prefers-reduced-motion: reduce)').matches
  const naSkrol = (fn) => {
    let ceka = false
    addEventListener(
      'scroll',
      () =>
        ceka ||
        ((ceka = true),
        requestAnimationFrame(() => {
          ceka = false
          fn()
        })),
      { passive: true },
    )
    addEventListener('resize', fn)
    fn()
  }

  const recenica = document.querySelector('[data-otkrivanje]')
  if (recenica && !mirno) {
    const rijeci = recenica.textContent.trim().split(/\s+/)
    recenica.textContent = ''
    const komadi = rijeci.map((r) => {
      const s = document.createElement('span')
      s.textContent = r
      recenica.append(s, ' ')
      return s
    })
    naSkrol(() => {
      const r = recenica.getBoundingClientRect()
      const dio = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)
      const dokle = Math.round(Math.min(1, Math.max(0, dio)) * komadi.length)
      komadi.forEach((k, i) => k.classList.toggle('upaljena', i < dokle))
    })
  }

  // Traka sa krupnim tekstom klizi u stranu dok se stranica pomjera.
  const traka = document.querySelector('[data-traka]')
  if (traka && !mirno) {
    naSkrol(() => {
      const r = traka.getBoundingClientRect()
      traka.style.transform = `translateX(${(r.top - innerHeight) * 0.35}px)`
    })
  }

  // Lista koraka: aktivna je stavka na sredini ekrana, uz nju se mijenja slika.
  const koraci = document.querySelector('[data-koraci]')
  if (koraci) {
    const stavke = [...koraci.querySelectorAll('ol > li')]
    const slike = [...koraci.querySelectorAll('.slike img')]
    const postavi = (i) => {
      stavke.forEach((s, j) => s.classList.toggle('aktivan', j === i))
      slike.forEach((s, j) => s.classList.toggle('aktivna', j === i))
    }
    postavi(0)
    const posmatrac = new IntersectionObserver(
      (u) => u.forEach((x) => x.isIntersecting && postavi(stavke.indexOf(x.target))),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    stavke.forEach((s) => posmatrac.observe(s))
  }

  document.querySelectorAll('[data-sekvenca]').forEach((sekvenca) => {
  const platno = sekvenca.querySelector('canvas')
  if (platno && !mirno) {
    const broj = Number(sekvenca.dataset.okvira) || 72
    const cifre = Number(sekvenca.dataset.cifre) || 2
    const put = sekvenca.dataset.put
    const koraciImplanta = [...sekvenca.querySelectorAll('[data-korak]')]
    const oznake = [...sekvenca.querySelectorAll('[data-za]')]
    const brojKoraka = sekvenca.querySelector('[data-broj]')
    const imeKoraka = sekvenca.querySelector('[data-ime-koraka]')
    const tok = sekvenca.querySelector('[data-tok]')
    const slike = []
    const ctx = platno.getContext('2d')
    let zadnji = -1
    let zadnjiKorak = -1
    sekvenca.classList.add('ima-platno')

    const napredak = () => {
      const r = sekvenca.getBoundingClientRect()
      const hod = r.height - innerHeight
      return hod <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / hod))
    }
    const iscrtaj = (i) => {
      let im = slike[i]
      for (let k = 1; k < broj && !(im?.complete && im.naturalWidth); k++) {
        const a = slike[i - k]
        const b = slike[i + k]
        im = a?.complete && a.naturalWidth ? a : b
      }
      if (!im?.complete || !im.naturalWidth) return
      if (platno.width !== im.naturalWidth) {
        platno.width = im.naturalWidth
        platno.height = im.naturalHeight
      }
      ctx.clearRect(0, 0, platno.width, platno.height)
      ctx.drawImage(im, 0, 0)
      zadnji = i
    }
    const osvjezi = () => {
      const p = napredak()
      const i = Math.round(p * (broj - 1))
      if (i !== zadnji) iscrtaj(i)
      const n = koraciImplanta.length
      let a = Math.min(n - 1, Math.floor(p * n))
      if (koraciImplanta.every((k) => k.dataset.od !== undefined)) {
        a = 0
        koraciImplanta.forEach((k, j) => {
          if (Number(k.dataset.od) <= p) a = j
        })
      }
      if (tok) tok.style.setProperty('--p', String(p))
      if (a === zadnjiKorak) return
      zadnjiKorak = a
      koraciImplanta.forEach((k, j) => {
        k.classList.toggle('aktivan', j === a)
        k.classList.toggle('prosao', j < a)
      })
      oznake.forEach((o) => o.classList.toggle('vidljiva', Number(o.dataset.za) === a))
      if (brojKoraka) brojKoraka.textContent = String(a + 1).padStart(2, '0')
      if (imeKoraka) imeKoraka.textContent = koraciImplanta[a]?.querySelector('h3')?.textContent ?? ''
    }
    const ucitaj = (i) => {
      if (slike[i]) return
      const im = new Image()
      im.onload = () => (zadnji < 0 || i === Math.round(napredak() * (broj - 1))) && iscrtaj(i)
      im.src = `${put}${String(i).padStart(cifre, '0')}.webp`
      slike[i] = im
    }
    const pokreni = () => {
      ;[0, Math.floor(broj / 2), broj - 1].forEach(ucitaj)
      let j = 0
      const sljedeca = () => {
        if (j >= broj) return
        ucitaj(j++)
        setTimeout(sljedeca, 12)
      }
      sljedeca()
    }
    new IntersectionObserver(
      (u, o) => {
        if (!u[0].isIntersecting) return
        o.disconnect()
        pokreni()
      },
      { rootMargin: '900px' },
    ).observe(sekvenca)
    naSkrol(osvjezi)
  }
  })
})
