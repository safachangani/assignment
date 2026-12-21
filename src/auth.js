const DEMO = { 'aanya@example.com': 'Password@123' }

const read = () => {
  try { return JSON.parse(localStorage.getItem('accounts')) || {} }
  catch { return {} }
}

const all = () => ({ ...DEMO, ...read() })
const key = (e) => e.trim().toLowerCase()

export const accountExists = (email) => key(email) in all()

export const checkPassword = (email, pw) => all()[key(email)] === pw

export const createAccount = (email, pw) => {
  const db = read()
  db[key(email)] = pw
  localStorage.setItem('accounts', JSON.stringify(db))
}