const languages = [
  ['sv', 'se', 'Svenska', '', 'Hjälp', 'Årskurs', 'Språk', 'Material', 'Ordlista', 'Välj årskurs och sedan språk. Öppna ett avsnitt för att läsa. Sök på svenska eller ditt språk i ordlistan.', 'Sök i ordlistan', 'Inga träffar', 'Designa din egen solstolsrygg', 'Sömmar och inspiration', 'Sy en överdel'],
  ['en', 'gb', 'English', 'Engelska', 'Help', 'Year', 'Language', 'Material', 'Glossary', 'Choose your year, then your language. Open a section to read it. Search the glossary in Swedish or English.', 'Search in English or Swedish', 'No matches', 'Design your own deckchair back', 'Stitches and inspiration', 'Sew a top'],
  ['hu', 'hu', 'Magyar', 'Ungerska', 'Súgó', 'Évfolyam', 'Nyelv', 'Tananyag', 'Szójegyzék', 'Válassz évfolyamot, majd nyelvet. Nyiss meg egy részt. A szójegyzékben magyarul vagy svédül kereshetsz.', 'Keresés magyarul vagy svédül', 'Nincs találat', 'Tervezd meg a nyugágyad háttámláját', 'Öltések és inspiráció', 'Varrj felsőt'],
  ['pl', 'pl', 'Polski', 'Polska', 'Pomoc', 'Klasa', 'Język', 'Materiały', 'Słowniczek', 'Wybierz klasę, potem język. Otwórz wybraną część. W słowniczku szukaj po polsku lub szwedzku.', 'Szukaj po polsku lub szwedzku', 'Brak wyników', 'Zaprojektuj własne oparcie leżaka', 'Ściegi i inspiracje', 'Uszyj bluzkę'],
  ['uk', 'ua', 'Українська', 'Ukrainska', 'Допомога', 'Клас', 'Мова', 'Матеріали', 'Словник', 'Обери клас, а потім мову. Відкрий потрібний розділ. Шукай у словнику українською або шведською.', 'Пошук українською або шведською', 'Нічого не знайдено', 'Створи дизайн спинки шезлонга', 'Стібки й натхнення', 'Зший кофту']
]
const pictures = {
  'Dutt med handtag / stöppel':'7-1.png', 'Stämpel':'7-2.jpg', 'Bokplast':'7-3.png',
  'Schablon':'7-4.jpg', 'Mask':'7-5.jpg', 'Maskeringstejp':'7-6.png'
}
const illustrations = {7:['7-7.png','7-8.jpg','7-9.jpg'], 9:['9-1.jpg','9-2.jpg','9-3.png']}
const main = document.querySelector('main')
const help = document.querySelector('#help')
const dialog = document.querySelector('dialog')
const arrow = '<span class="arrow" aria-hidden="true">→</span>'
const flag = language => `<img class="flag" alt="" src="assets/${language[1]}.svg">`
const swedish = word => document.documentElement.lang === 'sv' ? '' : `<span lang="sv" class="sw">(${word})</span>`

help.onclick = () => dialog.showModal()

function progress(grade) {
  return `<nav class="steps" aria-label="Steg">
    <a href="#" class="active"><b>${grade ? '✓' : 1}</b>Årskurs${grade ? ' '+grade : ''}</a>
    <i></i><span class="${grade ? 'active' : ''}"><b>2</b>Språk</span>
    <i></i><span><b>3</b>Material</span></nav>`
}

function start(grade, section) {
  if (!grade) {
    return progress() + `<h1>Välj din årskurs</h1>
      <p class="lead">Välj årskurs för att hitta dina slöjduppgifter och ordlistor.</p>
      <div class="grades">${[7,8,9].map(number => `
        <a class="grade g${number}" href="#${number}">
          <div class="fabric"><div class="digit"></div></div>
          <div class="caption">Årskurs ${number}${arrow}</div>
        </a>`).join('')}</div>`
  }
  return progress(grade) + `<h1>Välj ditt språk</h1>
    <div class="languages">${languages.map(language => `
      <a href="#${grade}/${language[0]}/${section}">${flag(language)}
        <div><strong lang="${language[0]}">${language[2]}</strong>${language[3]}</div>${arrow}
      </a>`).join('')}</div><a class="back" href="#">← Byt årskurs</a>`
}

function readSections(grade, index) {
  const sections = []
  for (const line of material[grade].split('\n')) {
    const columns = line.split('|')
    const key = columns[0]
    if (key.startsWith('#')) {
      sections.push({title:columns[index + 1], sv:key.slice(1), notes:[], terms:[]})
      continue
    }
    const current = sections.at(-1)
    if (key.startsWith('=')) {
      current.terms.push(sections.flatMap(s => s.terms).find(term => term.sv === key.slice(1)))
    } else if (['!', '+', '?', '-'].includes(key)) {
      current.notes.push({type:key, body:columns[index + 1], sv:columns[1]})
    } else {
      const [name, definition] = columns[index + 1].split('~')
      current.terms.push({sv:key, name, definition})
    }
  }
  return sections
}

function notesHtml(notes) {
  let number = 0
  return notes.map(({type,body,sv}) => {
    if (type === '+') return `<h3>${body} ${swedish(sv)}</h3>`
    const text = document.documentElement.lang === 'sv' ? body : body.replace(/\(([a-zåäö -]+)\)/gi, (match, word) =>
      /^(medium|közepes|średnia)$/.test(word) ? match : swedish(word))
    if (type === '?') return `<p class="question"><b>${++number}</b>${text}</p>`
    if (type === '-') return `<p class="example">• ${text}</p>`
    return `<p>${text}</p>`
  }).join('')
}

function termsHtml(terms, grade) {
  return terms.map(({sv,name,definition}) => {
    const image = grade === 7 && pictures[sv]
    return `<article>${image ? `<img src="assets/${image}" alt="">` : ''}
      <div><strong>${name}</strong> ${swedish(sv)}
      ${definition ? `<p>${definition}</p>` : ''}</div></article>`
  }).join('')
}

function lesson(grade, index, section) {
  const language = languages[index]
  const sections = readSections(grade,index)
  const base = '#' + grade + '/' + language[0] + '/'
  const words = section === 'words'
  const active = sections[section] || sections[0]
  const picture = illustrations[grade]?.[section]
  const glossary = `${language[8]} ${swedish('Ordlista')}`
  const tabs = [...sections.map(s => `${s.title} ${swedish(s.sv)}`), glossary]
  main.innerHTML = `<div class="lesson">
    <div class="choices"><a href="#">← ${language[5]} ${grade}</a>
    <a href="#${grade}//${section}">${flag(language)}${language[2]} ⌄</a></div>
    <h1>${language[grade+5]} ${swedish(languages[0][grade+5])}</h1>
    <nav class="tabs">${tabs.map((title,i) => {
      const id = i === sections.length ? 'words' : String(i)
      return `<a href="${base+id}" ${section === id ? 'aria-current="page"' : ''}>${title}</a>`
    }).join('')}</nav>
    <section>${words ? `<h2>${glossary}</h2>
      <input type="search" aria-label="${language[10]}" placeholder="${language[10]}"><div id="results" aria-live="polite"></div>` :
      `${picture ? `<img class="photo" src="assets/${picture}" alt="">` : ''}
      <h2>${active.title} ${swedish(active.sv)}</h2>
      ${notesHtml(active.notes)}
      <h3 class="terms">${glossary}</h3>${termsHtml(active.terms,grade)}`}
    </section></div>`
  if (words) {
    const terms = [...new Set(sections.flatMap(s => s.terms))].sort((a,b) => a.name.localeCompare(b.name,language[0]))
    const input = main.querySelector('input')
    const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ł','l')
    input.oninput = () => {
      const query = normalize(input.value.trim())
      const matches = terms.filter(term => normalize(term.name+' '+term.sv).includes(query))
      main.querySelector('#results').innerHTML = termsHtml(matches,grade) || `<p>${language[11]}</p>`
    }
    input.oninput()
  }
}

function render() {
  const [year,code,part] = location.hash.slice(1).split('/')
  const grade = ['7','8','9'].includes(year) ? Number(year) : null
  const index = grade ? languages.findIndex(item => item[0] === code) : -1
  const section = ['0','1','words'].includes(part) || (part === '2' && grade !== 8) ? part : '0'
  const language = languages[index] ?? languages[0]
  document.documentElement.lang = language[0]
  help.querySelector('span').textContent = dialog.querySelector('h2').textContent = language[4]
  dialog.querySelector('#guide').innerHTML = (index >= 0 ? [language] : languages).map(item =>
    `<p lang="${item[0]}"><strong>${item[2]}</strong><br>${item[9]}</p>`).join('')
  if (index >= 0) lesson(grade,index,section)
  else main.innerHTML = start(grade,section)
  const title = main.querySelector('h1')
  title.tabIndex = -1
  title.focus({preventScroll:true})
  window.scrollTo(0,0)
}
window.addEventListener('hashchange',render)
render()
