const letters = /^[اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]+$/u

export function normalize(word) {
  if (typeof word !== 'string') throw Error('Expected a string')
  const result = word.normalize('NFC').trim().replace(/ك/g,'ک').replace(/[يى]/g,'ی')
    .replace(/[\u0640\u064b-\u0652\u200c]/gu,'')
  if (!letters.test(result)) throw Error('Use Persian letters only')
  return result
}

export function score(answer, guess) {
  answer = normalize(answer)
  guess = normalize(guess)
  if (answer.length !== guess.length) throw Error('Word lengths differ')
  const remaining = new Map()
  const marks = [...guess].map((letter,i) => {
    if (letter === answer[i]) return 'exact'
    remaining.set(answer[i], (remaining.get(answer[i]) ?? 0) + 1)
    return 'absent'
  })
  for (const [i,letter] of [...guess].entries()) {
    if (marks[i] !== 'exact' && remaining.get(letter)) {
      remaining.set(letter, remaining.get(letter) - 1)
      marks[i] = 'present'
    }
  }
  return {guess, marks, solved: answer === guess}
}
