const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function inspect() {
  try {
    console.log('Listing tables in schema public...')
    const tables = await prisma.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type='BASE TABLE' ORDER BY table_name;`
    for (const row of tables) {
      const table = row.table_name || Object.values(row)[0]
      console.log('\n== Table:', table, '==')
      try {
        const rows = await prisma.$queryRawUnsafe(`SELECT * FROM "${table}" LIMIT 5;`)
        console.dir(rows, { depth: 2 })
      } catch (e) {
        console.error('  Error selecting from table', table, e.message)
      }
    }
  } catch (e) {
    console.error(e)
  } finally {
    await prisma.$disconnect()
  }
}

inspect()
