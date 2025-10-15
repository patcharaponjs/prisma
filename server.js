const express = require('express')
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const app = express()
app.use(express.json())

app.get('/', (req, res) => res.send('Prisma API running'))

// seed endpoint - creates example data if not exists
app.post('/seed', async (req, res) => {
  try {
    const cat = await prisma.category.upsert({
      where: { name: 'Fiction' },
      update: {},
      create: { name: 'Fiction' },
    })
    const book = await prisma.book.upsert({
      where: { id: 1 },
      update: {},
      create: { title: 'Example Book', categoryId: cat.id },
    })
    res.json({ category: cat, book })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/books', async (req, res) => {
  const books = await prisma.book.findMany({ include: { category: true } })
  res.json(books)
})

app.get('/categories', async (req, res) => {
  const categories = await prisma.category.findMany({ include: { books: true } })
  res.json(categories)
})

// ------- Category CRUD -------
app.get('/categories/:id', async (req, res) => {
  const id = Number(req.params.id)
  const category = await prisma.category.findUnique({ where: { id }, include: { books: true } })
  if (!category) return res.status(404).json({ error: 'Category not found' })
  res.json(category)
})

app.post('/categories', async (req, res) => {
  const { name } = req.body
  if (!name) return res.status(400).json({ error: 'name is required' })
  const category = await prisma.category.create({ data: { name } })
  res.status(201).json(category)
})

app.put('/categories/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { name } = req.body
  try {
    const updated = await prisma.category.update({ where: { id }, data: { name } })
    res.json(updated)
  } catch (e) {
    res.status(404).json({ error: 'Category not found' })
  }
})

app.delete('/categories/:id', async (req, res) => {
  const id = Number(req.params.id)
  try {
    await prisma.category.delete({ where: { id } })
    res.status(204).end()
  } catch (e) {
    res.status(404).json({ error: 'Category not found or has dependent books' })
  }
})

// ------- Book CRUD -------
app.get('/books/:id', async (req, res) => {
  const id = Number(req.params.id)
  const book = await prisma.book.findUnique({ where: { id }, include: { category: true } })
  if (!book) return res.status(404).json({ error: 'Book not found' })
  res.json(book)
})

app.post('/books', async (req, res) => {
  const { title, categoryId } = req.body
  if (!title || !categoryId) return res.status(400).json({ error: 'title and categoryId are required' })
  try {
    const book = await prisma.book.create({ data: { title, categoryId } })
    res.status(201).json(book)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

app.put('/books/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { title, categoryId } = req.body
  try {
    const updated = await prisma.book.update({ where: { id }, data: { title, categoryId } })
    res.json(updated)
  } catch (e) {
    res.status(404).json({ error: 'Book not found' })
  }
})

app.delete('/books/:id', async (req, res) => {
  const id = Number(req.params.id)
  try {
    await prisma.book.delete({ where: { id } })
    res.status(204).end()
  } catch (e) {
    res.status(404).json({ error: 'Book not found' })
  }
})

const port = process.env.PORT || 8080
app.listen(port, () => console.log(`Server listening on http://localhost:${port}`))
