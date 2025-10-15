console.log('--- RUNNING example_crud.js (diagnostic) ---')
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main(){
  console.log('--- Start example CRUD ---')

  // 1) Create a category
  const cat = await prisma.category.create({ data: { name: 'Sci-Fi' } })
  console.log('Created category:', cat)

  // 2) Create a book linked to category
  const book = await prisma.book.create({ data: { title: 'Dune', categoryId: cat.id } })
  console.log('Created book:', book)

  // 3) Read books with category
  const booksWithCategory = await prisma.book.findMany({ include: { category: true } })
  console.log('\nBooks with category:')
  console.dir(booksWithCategory, { depth: null })

  // 4) Update the book title
  const updated = await prisma.book.update({ where: { id: book.id }, data: { title: 'Dune (Updated)' } })
  console.log('\nUpdated book:', updated)

  // 5) Delete the book
  const deleted = await prisma.book.delete({ where: { id: book.id } })
  console.log('\nDeleted book:', deleted)

  // 6) Cleanup: delete the category
  const delCat = await prisma.category.delete({ where: { id: cat.id } })
  console.log('\nDeleted category:', delCat)

  console.log('--- End example CRUD ---')
}

main()
  .catch(e => {
    console.error('Error in example CRUD:', e.message)
  })
  .finally(() => prisma.$disconnect())
