export function getVisibleRankedGladiators(gladiators, showDead = true) {
  return gladiators
    .map((gladiator, index) => ({ gladiator, rank: index + 1 }))
    .filter(({ gladiator }) => showDead || gladiator.status !== 'Dead')
}

export function summarizeGladiators(gladiators) {
  const total = gladiators.length
  const living = gladiators.filter(({ status }) => status === 'Alive').length
  return { total, living, deceased: total - living }
}
