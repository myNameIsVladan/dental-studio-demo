// Prikaz zakazivanja: usluga → barber → datum → slobodni termini. Termini su izmišljeni, ništa se ne šalje.
const DANI = ['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned']
const MJESECI = ['Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun', 'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar']
// Stranica za stranu firmu ima lang="en"; tada su i natpisi zakazivanja na engleskom.
const EN = document.documentElement.lang === 'en'
const jz = (nas, engleski) => (EN ? engleski : nas)
if (EN) {
  DANI.splice(0, 7, 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun')
  MJESECI.splice(0, 12, 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December')
}
const VREMENA = ['09:00', '09:45', '10:30', '11:15', '12:00', '13:00', '13:45', '14:30', '15:15', '16:00', '16:45', '17:30', '18:15', '19:00']
// Slike se traže pored ove skripte, pa rade i na demo adresi i u prototipu.
const OSNOVA = new URL('.', document.currentScript.src).pathname

// Osoblje po vrsti radnje; stranica bira preko data-osoblje.
const OSOBLJE = {
  barber: { naslov: 'Barber', clanovi: [
    { ime: 'Barber 1', opis: jz('fade i brada', 'fade and beard'), slika: 'mediji/barber.webp' },
    { ime: 'Barber 2', opis: jz('klasik i britva', 'classic and razor'), slika: 'mediji/majstor.webp' },
    { ime: 'Barber 3', opis: jz('makaze', 'scissors'), slika: 'mediji/portret.webp' },
  ] },
  doktor: { naslov: jz('Doktor', 'Dentist'), clanovi: [
    { ime: jz('Doktor 1', 'Dentist 1'), opis: jz('pregledi i plombe', 'check-ups and fillings'), slika: 'mediji/stomatolog/t1.webp' },
    { ime: jz('Doktor 2', 'Dentist 2'), opis: jz('protetika i implanti', 'prosthetics and implants'), slika: 'mediji/stomatolog/t2.webp' },
    { ime: jz('Doktor 3', 'Dentist 3'), opis: jz('ortodoncija', 'orthodontics'), slika: 'mediji/stomatolog/t3.webp' },
  ] },
  frizerka: { naslov: jz('Frizerka', 'Stylist'), clanovi: [
    { ime: jz('Frizerka 1', 'Stylist 1'), opis: jz('boja i pramenovi', 'colour and highlights'), slika: 'mediji/salon/stilistkinja.webp' },
    { ime: jz('Frizerka 2', 'Stylist 2'), opis: jz('šišanje', 'haircuts'), slika: 'mediji/salon/druga.webp' },
    { ime: jz('Frizerka 3', 'Stylist 3'), opis: jz('svečane frizure', 'occasion styles'), slika: 'mediji/salon/rad.webp' },
  ] },
}

/** Isti barber i datum uvijek daju iste „slobodne“ termine. */
function slobodni(datum, barber, cfg = {}) {
  if (!cfg.sveDane && datum.getDay() === 0) return []
  // Ponuđene opcije (npr. broj noćenja) su iste svakog dana.
  if (cfg.fiksni) return cfg.fiksni
  let n = datum.getFullYear() * 372 + datum.getMonth() * 31 + datum.getDate()
  const vremena = !cfg.sveDane && datum.getDay() === 6 ? VREMENA.slice(0, 10) : VREMENA
  const za = (b) =>
    vremena.filter((_, i) => {
      const x = Math.sin(n * 12.9898 + i * 78.233 + b * 37.719) * 43758.5453
      return x - Math.floor(x) > (((n + b) % 9 === 0) ? 1 : 0.55)
    })
  if (barber) return za(barber)
  return vremena.filter((v) => [1, 2, 3].some((b) => za(b).includes(v)))
}

function zakazivanje(zk) {
  const usluge = zk.dataset.usluge.split('|')
  // Podešavanje preko data atributa: tim (JSON) ili stari data-osoblje; bez tima nema izbora osobe.
  const cfg = { sveDane: 'sveDane' in zk.dataset, fiksni: zk.dataset.termini ? JSON.parse(zk.dataset.termini) : null }
  const osoblje = 'bezTima' in zk.dataset
    ? null
    : zk.dataset.tim
      ? { naslov: zk.dataset.naslovOsobe || jz('Osoba', 'Person'), clanovi: JSON.parse(zk.dataset.tim) }
      : OSOBLJE[zk.dataset.osoblje || 'barber']
  const ljudi = osoblje
    ? [{ ime: jz('Svejedno', 'Anyone'), opis: jz('prvi slobodan', 'first free'), slika: null }, ...osoblje.clanovi]
    : [{ ime: '', opis: '', slika: null }]
  let korak = 0
  const putanja = (slika) => (slika.startsWith('/') ? slika : OSNOVA + slika)
  const id = zk.id
  const danas = new Date()
  danas.setHours(0, 0, 0, 0)
  let mjesec = new Date(danas.getFullYear(), danas.getMonth(), 1)
  let datum = null
  let termin = null

  const radio = (grupa, i, sadrzaj, klasa = '') =>
    `<span class="${klasa}"><input type="radio" name="${id}-${grupa}" id="${id}-${grupa}${i}" value="${i}"${i ? '' : ' checked'}><label for="${id}-${grupa}${i}">${sadrzaj}</label></span>`

  zk.innerHTML = `
    <fieldset><legend>${++korak} · ${zk.dataset.naslovUsluge || jz('Usluga', 'Service')}</legend><div class="niz">${usluge.map((u, i) => radio('u', i, u)).join('')}</div></fieldset>
    ${osoblje ? `<fieldset><legend>${++korak} · ${osoblje.naslov} <span class="primjer">${jz('primjer', 'example')}</span></legend><div class="barberi">${ljudi.map((b, i) =>
      radio('b', i, `${b.slika && !('bezSlika' in zk.dataset) ? `<img src="${putanja(b.slika)}" alt="" loading="lazy">` : `<i aria-hidden="true">${b.slika ? i : '✦'}</i>`}<b>${b.ime}</b><small>${b.opis}</small>`),
    ).join('')}</div></fieldset>` : ''}
    <fieldset><legend>${++korak} · ${zk.dataset.naslovDatuma || jz('Datum', 'Date')}</legend>
      <div class="kal">
        <div class="kal-glava"><button type="button" data-mj="-1" aria-label="${jz('Prethodni mjesec', 'Previous month')}">‹</button><strong aria-live="polite"></strong><button type="button" data-mj="1" aria-label="${jz('Sljedeći mjesec', 'Next month')}">›</button></div>
        <div class="kal-mreza"></div>
      </div>
    </fieldset>
    <fieldset><legend>${++korak} · ${zk.dataset.naslovTermina || jz('Slobodni termini', 'Free times')}</legend><div class="termini" aria-live="polite"></div></fieldset>
    <button type="button" class="potvrdi" disabled>${zk.dataset.dugme || jz('Zakaži termin', 'Book a time')}</button>
    <p class="poruka" role="status"></p>
    <small>${jz('Prikaz zakazivanja: osoblje i termini su primjer i ništa se ne šalje.', 'Booking demo: staff and times are examples and nothing is sent.')}</small>`

  const barber = () => +(zk.querySelector(`[name="${id}-b"]:checked`)?.value ?? 0)
  const dugme = zk.querySelector('.potvrdi')
  const ponisti = () => {
    zk.classList.remove('gotovo')
    dugme.disabled = termin === null
  }

  function crtajTermine() {
    const mjesto = zk.querySelector('.termini')
    if (!datum) {
      mjesto.innerHTML = `<p class="prazno">${jz('Izaberite datum da vidite slobodne termine.', 'Choose a date to see the free times.')}</p>`
      return
    }
    const lista = slobodni(datum, barber(), cfg)
    if (!lista.includes(termin)) termin = null
    mjesto.innerHTML = lista.length
      ? `<div class="niz">${lista.map((v) => `<button type="button" data-termin="${v}" aria-pressed="${v === termin}">${v}</button>`).join('')}</div>`
      : `<p class="prazno">${jz('Za ovaj dan nema slobodnih termina. Probajte drugi datum ili drugu osobu.', 'No free times on this day. Try another date or person.')}</p>`
  }

  function crtajKalendar() {
    zk.querySelector('.kal-glava strong').textContent = `${MJESECI[mjesec.getMonth()]} ${mjesec.getFullYear()}${jz('.', '')}`
    zk.querySelector('[data-mj="-1"]').disabled = mjesec <= new Date(danas.getFullYear(), danas.getMonth(), 1)
    zk.querySelector('[data-mj="1"]').disabled = mjesec >= new Date(danas.getFullYear(), danas.getMonth() + 2, 1)
    const pomak = (mjesec.getDay() + 6) % 7
    const dana = new Date(mjesec.getFullYear(), mjesec.getMonth() + 1, 0).getDate()
    let html = DANI.map((d) => `<span class="kal-dan">${d}</span>`).join('') + '<span></span>'.repeat(pomak)
    for (let d = 1; d <= dana; d++) {
      const x = new Date(mjesec.getFullYear(), mjesec.getMonth(), d)
      const prosao = x <= danas
      const zatvoreno = x.getDay() === 0
      const popunjeno = !prosao && !zatvoreno && !slobodni(x, barber(), cfg).length
      const stanje = zatvoreno ? jz('neradni dan', 'closed') : popunjeno ? jz('popunjeno', 'fully booked') : prosao ? jz('nije dostupno', 'not available') : jz('ima termina', 'times available')
      html += `<button type="button" data-dan="${d}" class="${popunjeno ? 'puno' : ''}" ${prosao || zatvoreno || popunjeno ? 'disabled' : ''} aria-pressed="${datum?.getTime() === x.getTime()}" aria-label="${d}. ${MJESECI[x.getMonth()].toLowerCase()}, ${stanje}">${d}</button>`
    }
    zk.querySelector('.kal-mreza').innerHTML = html
  }

  zk.addEventListener('click', (e) => {
    const t = e.target.closest('button')
    if (!t) return
    if (t.dataset.mj) {
      mjesec = new Date(mjesec.getFullYear(), mjesec.getMonth() + +t.dataset.mj, 1)
      crtajKalendar()
    } else if (t.dataset.dan) {
      datum = new Date(mjesec.getFullYear(), mjesec.getMonth(), +t.dataset.dan)
      termin = null
      crtajKalendar()
      crtajTermine()
      ponisti()
    } else if (t.dataset.termin) {
      termin = t.dataset.termin
      crtajTermine()
      ponisti()
    } else if (t === dugme) {
      const usluga = usluge[+zk.querySelector(`[name="${id}-u"]:checked`).value]
      const kada = cfg.fiksni
        ? jz(`${datum.getDate()}. ${datum.getMonth() + 1}. · ${termin}`, `${datum.getDate()} ${MJESECI[datum.getMonth()]} · ${termin}`)
        : jz(`${datum.getDate()}. ${datum.getMonth() + 1}. u ${termin}`, `${datum.getDate()} ${MJESECI[datum.getMonth()]} at ${termin}`)
      zk.querySelector('.poruka').textContent = `${[usluga, osoblje ? ljudi[barber()].ime : '', kada].filter(Boolean).join(' · ')}. ${'pacijent' in zk.dataset
        ? jz('Ovako bi pacijent zakazao; na vašem pravom sajtu zahtjev bi stigao vama.', 'This is how a patient would book; on your real website the request would reach you.')
        : jz('Ovako bi mušterija zakazala; na vašem pravom sajtu zahtjev bi stigao vama.', 'This is how a client would book; on your real website the request would reach you.')}`
      zk.classList.add('gotovo')
    }
  })
  zk.addEventListener('change', (e) => {
    if (e.target.name === `${id}-b`) {
      if (datum && !slobodni(datum, barber(), cfg).length) datum = null
      crtajKalendar()
      crtajTermine()
    }
    ponisti()
  })

  crtajKalendar()
  crtajTermine()
}
