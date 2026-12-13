export function validateActivity(values) {
  const errors = {}
  if (!values.title?.trim()) errors.title = 'Add a short activity title.'
  if (!Number.isFinite(Number(values.duration)) || Number(values.duration) <= 0) {
    errors.duration = 'Duration must be greater than zero.'
  }
  if (!Number.isFinite(Number(values.cost)) || Number(values.cost) < 0) {
    errors.cost = 'Cost cannot be negative.'
  }
  if (!values.category) errors.category = 'Choose a category.'
  return errors
}

export function validateBudget(value) {
  return Number.isFinite(Number(value)) && Number(value) >= 0
}
