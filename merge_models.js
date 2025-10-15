const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main(){
  try{
    console.log('Checking for table "Book" in public schema...')
    const exists = await prisma.$queryRawUnsafe("SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name='Book') as exists;")
    const existsFlag = exists && exists[0] && (exists[0].exists === true || exists[0].exists === 't' || exists[0].exists === 1)
    if(!existsFlag){
      console.log('Table "Book" does not exist. Nothing to merge.')
      return
    }

    const cntRes = await prisma.$queryRawUnsafe('SELECT COUNT(*)::int AS cnt FROM "Book";')
    const cnt = cntRes && cntRes[0] && (cntRes[0].cnt || cntRes[0].count || cntRes[0].CNT)
    console.log('Rows in "Book":', cnt)

    if(cnt > 0){
      console.log('Table "Book" contains rows. To avoid data loss the script will not drop it automatically.')
      console.log('If you want, I can copy rows into "Books" — but I need a mapping of columns. Alternatively, manually confirm before dropping.')
      return
    }

    console.log('Table "Book" is empty. Dropping it now...')
    await prisma.$executeRawUnsafe('DROP TABLE "Book";')
    console.log('Dropped table "Book" successfully.')
  }catch(e){
    console.error('Error:', e.message)
  }finally{
    await prisma.$disconnect()
  }
}

main()
